import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
} from "axios";
import { store } from "@/main/store/store";
import {
  refreshAccessToken,
  logOut,
} from "@/modules/authentification/presentation/slices/authSlice";
import Config from "@/main/app/configuration/config";

type RetryRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
  _sessionVersion?: number;
};
const publicEndpoints = new Set([
  "login",
  "refresh",
  "google-login",
  "logout",
  "register",
  "activate",
  "resend-activation",
  "password-reset",
  "csrf",
]);
const isPublicEndpoint = (url?: string) => {
  const path = (url || "").split("?")[0].replace(/\/+$/, "");
  return (
    /(?:^|\/)auth\/([^/]+)$/.test(path) &&
    publicEndpoints.has(path.split("/").pop()!)
  );
};
const getCookie = (name: string) => {
  const value = document.cookie
    .split(";")
    .map((v) => v.trim())
    .find((v) => v.startsWith(`${name}=`));
  return value ? decodeURIComponent(value.slice(name.length + 1)) : null;
};

class HttpClient {
  private instance: AxiosInstance;
  private refreshPromise: Promise<string> | null = null;
  private refreshVersion: number | null = null;
  private csrfPromise: Promise<string> | null = null;
  private sessionQueue: Promise<unknown> = Promise.resolve();
  private signingOut = false;

  private withSessionLock<T>(operation: () => Promise<T>): Promise<T> {
    const run = () =>
      typeof navigator !== "undefined" && navigator.locks
        ? navigator.locks.request("task-auth-session", operation)
        : operation();
    const pending = this.sessionQueue.then(run, run);
    this.sessionQueue = pending.catch(() => undefined);
    return pending;
  }

  private csrfToken(): Promise<string> {
    if (!this.csrfPromise) {
      this.csrfPromise = this.instance
        .get<{ csrfToken: string }>("auth/csrf/")
        .then((response) => {
          if (!response.data.csrfToken) throw new Error("Missing CSRF token");
          return response.data.csrfToken;
        })
        .finally(() => {
          this.csrfPromise = null;
        });
    }
    return this.csrfPromise;
  }

  private async postSession<T>(url: string, data: unknown = {}) {
    const send = async () => {
      const csrf = await this.csrfToken();
      return this.instance.post<T>(url, data, {
        headers: { "X-CSRFToken": csrf },
      });
    };
    try {
      return await send();
    } catch (error) {
      // Django rejects CSRF before executing the operation. Retry only that rejection.
      if (
        !axios.isAxiosError(error) ||
        error.response?.status !== 403 ||
        !/csrf/i.test(String(error.response.data?.detail ?? ""))
      )
        throw error;
      return send();
    }
  }

  sessionPost<T>(url: string, data: unknown = {}) {
    return this.withSessionLock(async () => {
      const response = await this.postSession<T>(url, data);
      this.signingOut = false;
      return response;
    });
  }

  logout() {
    this.signingOut = true;
    store.dispatch(logOut());
    return this.withSessionLock(async () => {
      return this.postSession("auth/logout/");
    });
  }

  constructor() {
    this.instance = axios.create({
      baseURL: Config.api_url || "http://localhost:8000/",
      timeout: 15000,
      withCredentials: true,
    });
    this.instance.interceptors.request.use((config: RetryRequestConfig) => {
      const auth = store.getState().auth;
      config._sessionVersion ??= auth.sessionVersion;
      if (!isPublicEndpoint(config.url) && auth.access)
        config.headers.set("Authorization", `Bearer ${auth.access}`);
      else config.headers.delete("Authorization");
      if (
        ["POST", "PUT", "PATCH", "DELETE"].includes(
          config.method?.toUpperCase() || "",
        )
      ) {
        const csrf = getCookie("csrftoken");
        if (csrf && !config.headers.has("X-CSRFToken"))
          config.headers.set("X-CSRFToken", csrf);
      }
      return config;
    });
    this.instance.interceptors.response.use(
      (res) => {
        const config = res.config as RetryRequestConfig;
        if (
          !isPublicEndpoint(config.url) &&
          config._sessionVersion !== store.getState().auth.sessionVersion
        ) {
          throw new axios.CanceledError("Session changed");
        }
        return res;
      },
      async (error: AxiosError) => {
        const config = error.config as RetryRequestConfig | undefined;
        if (
          config &&
          !isPublicEndpoint(config.url) &&
          config._sessionVersion === store.getState().auth.sessionVersion &&
          typeof window !== "undefined"
        ) {
          if (
            error.response?.status === 403 &&
            config.method?.toLowerCase() === "get"
          )
            window.dispatchEvent(new Event("api:forbidden"));
          if (error.response?.status === 429)
            window.dispatchEvent(new Event("api:rate-limited"));
        }
        if (
          !config ||
          error.response?.status !== 401 ||
          isPublicEndpoint(config.url)
        )
          throw error;
        const auth = store.getState().auth;
        if (config._sessionVersion !== auth.sessionVersion) throw error;
        if (config._retry) {
          if (config.headers.get("Authorization") === `Bearer ${auth.access}`)
            store.dispatch(logOut());
          throw error;
        }
        config._retry = true;
        // A late 401 from the old token can reuse a token already renewed by another request.
        const sentToken = config.headers.get("Authorization");
        const token =
          auth.access && sentToken !== `Bearer ${auth.access}`
            ? auth.access
            : await this.refreshAccess();
        if (config._sessionVersion !== store.getState().auth.sessionVersion)
          throw error;
        config.headers.set("Authorization", `Bearer ${token}`);
        return this.instance.request(config);
      },
    );
  }

  refreshAccess(): Promise<string> {
    if (this.signingOut)
      return Promise.reject(new Error("Session is signing out"));
    const version = store.getState().auth.sessionVersion;
    if (this.refreshPromise && this.refreshVersion === version)
      return this.refreshPromise;
    const pending = this.withSessionLock(async () => {
      try {
        if (store.getState().auth.sessionVersion !== version)
          throw new Error("Session changed before refresh");
        const response = await this.postSession<{ access: string }>(
          "auth/refresh/",
        );
        const access = response.data?.access;
        if (typeof access !== "string" || !access.trim())
          throw new Error("Refresh response missing access token");
        if (store.getState().auth.sessionVersion !== version)
          throw new Error("Session changed during refresh");
        store.dispatch(refreshAccessToken(access));
        return access;
      } catch (error) {
        if (
          axios.isAxiosError(error) &&
          error.response?.status === 401 &&
          store.getState().auth.sessionVersion === version
        )
          store.dispatch(logOut());
        throw error;
      }
    });
    this.refreshVersion = version;
    this.refreshPromise = pending;
    const clear = () => {
      if (this.refreshPromise === pending) {
        this.refreshPromise = null;
        this.refreshVersion = null;
      }
    };
    pending.then(clear, clear);
    return pending;
  }

  request<T>(config: AxiosRequestConfig) {
    return this.instance.request<T>(config);
  }
  get<T>(url: string, config?: AxiosRequestConfig) {
    return this.instance.get<T>(url, config);
  }
  post<T>(url: string, data?: unknown, config?: AxiosRequestConfig) {
    return this.instance.post<T>(url, data, config);
  }
  patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig) {
    return this.instance.patch<T>(url, data, config);
  }
  put<T>(url: string, data?: unknown, config?: AxiosRequestConfig) {
    return this.instance.put<T>(url, data, config);
  }
  delete<T>(url: string, config?: AxiosRequestConfig) {
    return this.instance.delete<T>(url, config);
  }
}
export default new HttpClient();
