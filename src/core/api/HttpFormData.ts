// src/core/api/HttpClient.ts
import axios, { AxiosError, AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosHeaders } from "axios";
import { HttpStatusCode } from "./http-status-code";
import { AccessDeniedError, BadRequestError, ConflictError, NotFoundError, UnauthorizedError, UnavailableError, UnexpectedError, UnknownError } from "../errors";
import Config from "../../main/app/configuration/config";

class HttpClientFormData {
  private instance: AxiosInstance;
  private readonly timeout = 50000;
  private readonly apiUrl = Config.api_url;

  constructor() {
    this.instance = axios.create({
      baseURL: this.apiUrl,
      timeout: this.timeout,
      xsrfCookieName: 'csrftoken',
      xsrfHeaderName: 'X-CSRFTOKEN',
    });

    this.initializeRequestInterceptor();
    this.initializeResponseInterceptor();
  }

  private initializeRequestInterceptor() {
    this.instance.interceptors.request.use(
      (config) => {
        // Si los datos son de tipo FormData, establecer el Content-Type como multipart/form-data
        if (config.data instanceof FormData) {
          config.headers = AxiosHeaders.from({
            ...config.headers, // Mantener los encabezados existentes
            "Content-Type": "multipart/form-data", // Establecer el encabezado adecuado para FormData
          });
        }
        config.xsrfCookieName = "csrftoken";
        config.xsrfHeaderName = "X-CSRFTOKEN";
        return config;
      },
      (error) => Promise.reject(error)
    );
  }

  private initializeResponseInterceptor() {
    this.instance.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      (error) => {
        return this.handleError(error);
      }
    );
  }

  // Método GET
  public get<T>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.instance.get(url, config);
  }

  // Método POST
  public post<T>(url: string, data: unknown, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.instance.post(url, data, config);
  }

  // Método PUT
  public put<T>(url: string, data: unknown, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.instance.put(url, data, config);
  }

  // Método PATCH
  public patch<T>(url: string, data: unknown, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.instance.patch(url, data, config);
  }

  // Método DELETE
  public delete<T>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.instance.delete(url, config);
  }

  // Método POST con FormData
  public postFormData<T>(url: string, data: FormData): Promise<AxiosResponse<T>> {
    return this.instance.post(url, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  }

  // Método genérico para otras solicitudes
  public request<T>(config: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.instance.request(config);
  }

  private handleError(error: AxiosError) {
    const httpErrors: Record<number, Error> = {
      [HttpStatusCode.NotFound]: new NotFoundError(),
      [HttpStatusCode.Unauthorized]: new UnauthorizedError(),
      [HttpStatusCode.InternalServerError]: new UnexpectedError(),
      [HttpStatusCode.ServiceUnavailable]: new UnavailableError(),
      [HttpStatusCode.BadRequest]: new BadRequestError(),
      [HttpStatusCode.Forbidden]: new AccessDeniedError(),
      [HttpStatusCode.Conflict]: new ConflictError(),
    };
    return Promise.reject(httpErrors[error.response?.status ?? 0] ?? new UnknownError(error.response?.status ?? -1));
  }
}

export default new HttpClientFormData();
