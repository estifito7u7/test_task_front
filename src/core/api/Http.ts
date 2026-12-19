import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
} from "axios";
import { store } from "@/main/store/store";
import { refreshAccessToken, logOut } from "@/modules/authentification/presentation/slices/authSlice";

type QueuePromise = {
  resolve: (value: string) => void;
  reject: (error: unknown) => void;
};

type RetryRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean };

const hasUnsafeMethod = (method?: string) => {
  const normalized = method?.toUpperCase();
  return normalized === "POST" || normalized === "PUT" || normalized === "PATCH" || normalized === "DELETE";
};

const getCookie = (name: string): string | null => {
  const escaped = name.replace(/([.$?*|{}()[\]\\/+^])/g, "\\$1");
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
};

class HttpClient {
  private instance: AxiosInstance;
  private isRefreshing = false;
  private failedQueue: QueuePromise[] = [];

  constructor() {
    this.instance = axios.create({
      baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/",
      timeout: 15000,
      withCredentials: true,
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    this.instance.interceptors.request.use((config) => {
      const token = store.getState().auth.access;
      const isAuthRoute = ["refresh", "login", "google"].some((route) => config.url?.includes(route));

      if (token && !isAuthRoute) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      if (hasUnsafeMethod(config.method)) {
        const csrfToken = getCookie("csrftoken");
        if (csrfToken) {
          config.headers["X-CSRFToken"] = csrfToken;
        }
      }

      return config;
    });

    this.instance.interceptors.response.use(
      (res) => res,
      async (error: AxiosError) => {
        const originalRequest = error.config as RetryRequestConfig | undefined;
        if (!originalRequest) {
          return Promise.reject(error);
        }
        const isAuthRoute = ["login", "refresh", "google", "logout"].some((route) =>
          originalRequest?.url?.includes(route),
        );

        if (error.response?.status === 401 && !originalRequest?._retry && !isAuthRoute) {
          if (this.isRefreshing) {
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            })
              .then((token) => {
                if (originalRequest?.headers) {
                  originalRequest.headers.Authorization = `Bearer ${token}`;
                }
                return this.instance(originalRequest);
              })
              .catch((err) => Promise.reject(err));
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            const refreshRes = await this.instance.post("auth/refresh/", {});
            const newAccess = refreshRes.data?.access;

            if (!newAccess) {
              throw new Error("Refresh response missing access token");
            }

            store.dispatch(refreshAccessToken(newAccess));

            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newAccess}`;
            }
            this.failedQueue.forEach((p) => p.resolve(newAccess));
            this.failedQueue = [];

            return this.instance(originalRequest);
          } catch (refreshErr) {
            this.failedQueue.forEach((p) => p.reject(refreshErr));
            this.failedQueue = [];

            store.dispatch(logOut());
            return Promise.reject(refreshErr);
          } finally {
            this.isRefreshing = false;
          }
        }

        return Promise.reject(error);
      },
    );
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
