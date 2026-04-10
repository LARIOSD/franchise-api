export type ExternalApiHeadersInput = Readonly<Record<string, string>>;

export type ExternalApiConfigInput = Readonly<{
  baseUrl: string;
  apiKey?: string;
  headers?: ExternalApiHeadersInput;
  [key: string]: unknown;
}>;
