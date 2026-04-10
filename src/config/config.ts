import * as dotenv from "dotenv";

dotenv.config();

export type ServerProtocol = "http" | "https";

export type ServerConfig = Readonly<{
  port: string | number;
  protocol: ServerProtocol;
  keyPath: string | null;
  certPath: string | null;
}>;

export type DatabaseConfig = Readonly<{
  sqliteDbPath: string;
}>;

export type ExternalApisConfig = Readonly<{
  allowInsecureTls: boolean;
}>;

export type RateLimitConfig = Readonly<{
  windowMs: number;
  maxRequests: number;
}>;

export type AppConfig = Readonly<{
  server: ServerConfig;
  database: DatabaseConfig;
  externalApis: ExternalApisConfig;
  rateLimit: RateLimitConfig;
}>;

export const config: AppConfig = {
  server: {
    port: process.env.PORT || 3000,
    protocol: process.env.IS_HTTPS === "true" ? "https" : "http",
    keyPath: process.env.HTTPS_KEY_PATH || null,
    certPath: process.env.HTTPS_CERT_PATH || null,
  },
  database: {
    sqliteDbPath: process.env.SQLITE_DB_PATH || "./data/franchise_audit.db",
  },
  externalApis: {
    allowInsecureTls: process.env.ALLOW_INSECURE_TLS === "true",
  },
  rateLimit: {
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 60_000),
    maxRequests: Number(process.env.RATE_LIMIT_MAX_REQUESTS || 30),
  },
};
