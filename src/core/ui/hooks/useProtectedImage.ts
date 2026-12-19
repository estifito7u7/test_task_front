import { useEffect, useState } from "react";
import Http from "@/core/api/Http";
import Config from "@/main/app/configuration/config";

const CACHE_LIMIT = 60;

/**
 * Cache de object URLs. Las mismas fotos (avatar del responsable, foto del
 * proyecto) se repiten en varias tarjetas, así que se descargan una sola vez.
 */
const objectUrlCache = new Map<string, string>();

const isDirectImageSource = (source?: string | null): boolean => {
  const trimmed = source?.trim();
  if (!trimmed) return false;
  if (/^(?:data:image\/|blob:)/i.test(trimmed)) return true;
  if (!/^(?:https?:)?\/\//i.test(trimmed)) return false;

  const fallbackApiUrl = "http://localhost:8000/";
  const apiUrl = new URL(
    Config.api_url || fallbackApiUrl,
    typeof window === "undefined" ? fallbackApiUrl : window.location.origin,
  );
  return new URL(trimmed, apiUrl).origin !== apiUrl.origin;
};

const cacheUrl = (url: string, objectUrl: string): void => {
  objectUrlCache.set(url, objectUrl);
  while (objectUrlCache.size > CACHE_LIMIT) {
    const oldest = objectUrlCache.keys().next().value;
    if (oldest === undefined) break;
    const stale = objectUrlCache.get(oldest);
    objectUrlCache.delete(oldest);
    if (stale) URL.revokeObjectURL(stale);
  }
};

/**
 * Normaliza las referencias de archivos del backend a una URL servible:
 * - URL absoluta  -> se usa tal cual
 * - /media/...     -> se antepone la base de la API
 * - ruta relativa  -> se antepone la base de la API + /media
 */
export const resolveProtectedUrl = (source?: string | null): string => {
  if (!source) return "";
  const trimmed = source.trim();
  if (!trimmed) return "";
  if (/^(?:data:image\/|blob:)/i.test(trimmed)) return trimmed;
  if (/^(https?:)?\/\//i.test(trimmed)) return trimmed;

  const base = (Config.api_url || "http://localhost:8000/").replace(/\/+$/, "");
  const path = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return path.startsWith("/media/") ? `${base}${path}` : `${base}/media${path}`;
};

/**
 * Descarga un archivo protegido con el cliente autenticado.
 */
export const fetchProtectedBlob = async (
  source?: string | null,
): Promise<Blob | null> => {
  const url = resolveProtectedUrl(source);
  if (!url) return null;
  const response = await Http.get<Blob>(url, { responseType: "blob" });
  return response.data ?? null;
};

/**
 * El backend protege /media/ exigiendo el encabezado Authorization, que un
 * <img src> no puede enviar. Por eso el archivo se descarga con el cliente
 * autenticado y se expone un object URL temporal.
 */
export const useProtectedImage = (source?: string | null): string => {
  const [resolved, setResolved] = useState("");
  const directUrl = isDirectImageSource(source) ? (source?.trim() ?? "") : "";
  const url = directUrl || resolveProtectedUrl(source);

  useEffect(() => {
    if (!url) {
      setResolved("");
      return;
    }
    if (directUrl) {
      setResolved(directUrl);
      return;
    }

    const cached = objectUrlCache.get(url);
    if (cached) {
      setResolved(cached);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();

    Http.get<Blob>(url, { responseType: "blob", signal: controller.signal })
      .then((response) => {
        if (cancelled || !response.data) return;
        const objectUrl = URL.createObjectURL(response.data);
        cacheUrl(url, objectUrl);
        setResolved(objectUrl);
      })
      .catch(() => {
        if (!cancelled) setResolved("");
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [url, directUrl]);

  return directUrl || resolved;
};
