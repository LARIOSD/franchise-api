import type {
  ExternalRequestConfig,
  ExternalRequestHeaders,
} from "./external-request.types";

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/+$/u, "");
}

function normalizeResourcePath(resourcePath: string): string {
  return resourcePath.replace(/^\/+/u, "");
}

export function buildExternalRequestUrl(
  baseUrl: string,
  resourcePath: string,
): string {
  return `${normalizeBaseUrl(baseUrl)}/${normalizeResourcePath(resourcePath)}`;
}

export function buildExternalRequestHeaders(
  config: ExternalRequestConfig,
): ExternalRequestHeaders | undefined {
  const headers: Record<string, string> = {
    ...(config.headers ?? {}),
  };

  if (config.apiKey && !("x-api-key" in headers)) {
    headers["x-api-key"] = config.apiKey;
  }

  return Object.keys(headers).length > 0 ? headers : undefined;
}
