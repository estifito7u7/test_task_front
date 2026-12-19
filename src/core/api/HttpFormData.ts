// src/core/api/HttpClient.ts
import { AxiosRequestConfig, AxiosResponse } from "axios";
import Http from "./Http";

class HttpClientFormData {
  private instance = {
    get: Http.get.bind(Http),
    post: Http.post.bind(Http),
    put: Http.put.bind(Http),
    patch: Http.patch.bind(Http),
    delete: Http.delete.bind(Http),
    request: Http.request.bind(Http),
  };

  // Método GET
  public get<T>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<AxiosResponse<T>> {
    return this.instance.get(url, config);
  }

  // Método POST
  public post<T>(
    url: string,
    data: unknown,
    config?: AxiosRequestConfig,
  ): Promise<AxiosResponse<T>> {
    return this.instance.post(url, data, config);
  }

  // Método PUT
  public put<T>(
    url: string,
    data: unknown,
    config?: AxiosRequestConfig,
  ): Promise<AxiosResponse<T>> {
    return this.instance.put(url, data, config);
  }

  // Método PATCH
  public patch<T>(
    url: string,
    data: unknown,
    config?: AxiosRequestConfig,
  ): Promise<AxiosResponse<T>> {
    return this.instance.patch(url, data, config);
  }

  // Método DELETE
  public delete<T>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<AxiosResponse<T>> {
    return this.instance.delete(url, config);
  }

  // Método POST con FormData
  public postFormData<T>(
    url: string,
    data: FormData,
  ): Promise<AxiosResponse<T>> {
    return this.instance.post(url, data, {
      timeout: 50000,
    });
  }

  // Método genérico para otras solicitudes
  public request<T>(config: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.instance.request(config);
  }
}

export default new HttpClientFormData();
