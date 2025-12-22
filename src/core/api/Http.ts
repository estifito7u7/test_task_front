// src/core/api/Http.ts
import axios, { AxiosRequestConfig, AxiosError, AxiosInstance } from "axios";
import { store } from "@/main/store/store";
import { refreshAccessToken, logOut } from "@/modules/authentification/presentation/slices/authSlice";
import { jwtDecode } from "jwt-decode";

interface JwtPayload {
  exp: number;
  user_id: number;
}

interface QueueItem {
  resolve: (value: any) => void;
  reject: (error: any) => void;
  config: AxiosRequestConfig & { _retry?: boolean };
}

class HttpClient {
  private instance: AxiosInstance;
  private isRefreshing = false;
  private failedQueue: QueueItem[] = [];

  constructor() {
    this.instance = axios.create({
      baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api/",
      timeout: 15000,
    });

    this.setupInterceptors();
    this.setupProactiveRefresh();
  }

  // PROGRAMA REFRESH 1 MINUTO ANTES DE EXPIRAR
  private scheduleRefresh(exp: number) {
    const now = Date.now() / 1000;
    const delay = (exp - now - 60) * 1000; // 60 segundos antes

    if (delay > 0) {
      console.log(`Refresh programado en ${Math.round(delay / 1000)} segundos`);
      setTimeout(() => this.refreshToken(), delay);
    } else {
      // Si ya casi expiró, refresca YA
      this.refreshToken();
    }
  }

  // REFRESH TOKEN
  private async refreshToken(): Promise<string | null> {
    if (this.isRefreshing) return null;
    this.isRefreshing = true;

    const refresh = localStorage.getItem("refresh_token");
    if (!refresh) {
      console.warn("No hay refresh token → logout");
      this.handleRefreshFailure();
      return null;
    }

    try {
      console.log("Intentando refresh...");
      const response = await axios.post(
        `${this.instance.defaults.baseURL}auth/refresh/`,
        { refresh },
        { headers: { "Content-Type": "application/json" } }
      );

      const newAccess = response.data.access;
      console.log("Refresh exitoso");

      // GUARDA EN localStorage Y REDUX
      localStorage.setItem("access_token", newAccess);
      store.dispatch(refreshAccessToken(newAccess));

      // Programa próximo refresh
      const decoded = jwtDecode<JwtPayload>(newAccess);
      this.scheduleRefresh(decoded.exp);

      // Procesa cola
      this.processQueue(null, newAccess);
      return newAccess;
    } catch (err: any) {
      console.error("Refresh falló:", err.response?.data || err.message);
      this.handleRefreshFailure();
      return null;
    } finally {
      this.isRefreshing = false;
    }
  }

  private handleRefreshFailure() {
    this.processQueue(new Error("Sesión expirada"));
    store.dispatch(logOut());
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    window.location.href = "/login";
  }

  private processQueue(error: any, token: string | null = null) {
    this.failedQueue.forEach((prom) => {
      if (error) {
        prom.reject(error);
      } else if (token) {
        const config = {
          ...prom.config,
          headers: {
            ...prom.config.headers,
            Authorization: `JWT ${token}`, // o `Bearer ${token}`
          },
        };
        prom.resolve(this.instance(config));
      }
    });
    this.failedQueue = [];
  }

  // REFRESH PROACTIVO AL CARGAR
  private setupProactiveRefresh() {
    // Al iniciar
    const access = store.getState().auth.access;
    if (access) {
      try {
        const decoded = jwtDecode<JwtPayload>(access);
        this.scheduleRefresh(decoded.exp);
      } catch {
        console.warn("Token inválido al inicio");
      }
    }

    // Escucha cambios en Redux
    store.subscribe(() => {
      const prevAccess = (store.getState() as any).__prevAccess;
      const currentAccess = store.getState().auth.access;

      if (currentAccess && currentAccess !== prevAccess) {
        (store.getState() as any).__prevAccess = currentAccess;
        try {
          const decoded = jwtDecode<JwtPayload>(currentAccess);
          this.scheduleRefresh(decoded.exp);
        } catch {
          console.warn("Token corrupto tras login");
        }
      }
    });
  }

  // INTERCEPTORES
  private setupInterceptors() {
    // REQUEST: Añade token actual
    this.instance.interceptors.request.use((config) => {
      if (config.url?.includes("refresh")) return config;

      const token = store.getState().auth.access;
      if (token) {
        config.headers.Authorization = `JWT ${token}`;
      }
      return config;
    });

    // RESPONSE: Maneja 401
    this.instance.interceptors.response.use(
      (res) => res,
      async (error: AxiosError & { config: any }) => {
        const original = error.config;

        if (error.response?.status === 401 && original && !original._retry) {
          original._retry = true;

          if (this.isRefreshing) {
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject, config: original });
            });
          }

          this.isRefreshing = true;
          try {
            const newToken = await this.refreshToken();
            if (!newToken) throw new Error("No se pudo refrescar");

            original.headers.Authorization = `JWT ${newToken}`;
            return this.instance(original);
          } catch (err) {
            return Promise.reject(err);
          } finally {
            this.isRefreshing = false;
          }
        }

        return Promise.reject(error);
      }
    );
  }

  // MÉTODOS HTTP
  get<T>(url: string, config?: AxiosRequestConfig) {
    return this.instance.get<T>(url, config);
  }
  post<T>(url: string, data?: any, config?: AxiosRequestConfig) {
    return this.instance.post<T>(url, data, config);
  }
  put<T>(url: string, data?: any, config?: AxiosRequestConfig) {
    return this.instance.put<T>(url, data, config);
  }
  patch<T>(url: string, data?: any, config?: AxiosRequestConfig) {
    return this.instance.patch<T>(url, data, config);
  }
  delete<T>(url: string, config?: AxiosRequestConfig) {
    return this.instance.delete<T>(url, config);
  }
}

export default new HttpClient();