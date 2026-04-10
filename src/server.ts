import { readFileSync } from "node:fs";
import http from "node:http";
import https from "node:https";
import express, {
  type Request,
  type RequestHandler,
  type Response,
  type Router,
} from "express";
import { inject, injectable } from "inversify";
import type { ValidationLocals } from "./presentation/http/middlewares/validate-schema.middleware";
import { createErrorHandlerMiddleware } from "./presentation/http/middlewares/error-handler.middleware";
import { createRequestLoggingMiddleware } from "./presentation/http/middlewares/request-logging.middleware";
import { TYPES } from "./container/types";
import type { AppConfig } from "./config/config";
import type { Logger } from "./infrastructure/logging/console-logger";

@injectable()
export class MyServer {
  private readonly port: number;
  private readonly protocol: "http" | "https";
  private readonly tlsConfig: Pick<AppConfig["server"], "keyPath" | "certPath">;
  private readonly routes: Router;
  private readonly requestAuditMiddleware: RequestHandler;
  private readonly rateLimitMiddleware: RequestHandler;
  private readonly logger: Logger;
  private readonly app: express.Application;

  constructor(
    @inject(TYPES.Config) config: AppConfig,
    @inject(TYPES.ApiRouter) routes: Router,
    @inject(TYPES.RequestAuditMiddleware) requestAuditMiddleware: RequestHandler,
    @inject(TYPES.RateLimitMiddleware) rateLimitMiddleware: RequestHandler,
    @inject(TYPES.Logger) logger: Logger,
  ) {
    this.app = express();
    this.routes = routes;
    this.requestAuditMiddleware = requestAuditMiddleware;
    this.rateLimitMiddleware = rateLimitMiddleware;
    this.logger = logger;
    this.port = Number(config.server.port);
    this.protocol = config.server.protocol;
    this.tlsConfig = {
      keyPath: config.server.keyPath,
      certPath: config.server.certPath,
    };
    this.setupRoutes();
  }

  private setupRoutes(): void {
    this.app.use(createRequestLoggingMiddleware(this.logger));
    this.app.use(this.requestAuditMiddleware);
    this.app.use("/api", this.rateLimitMiddleware);
    this.app.use("/api", this.routes);

    this.app.get("/health-check", (_req: Request, res: Response) => {
      return res.status(200).json({ message: "Health check passed" });
    });

    this.app.use((_req: Request, res: Response<unknown, ValidationLocals>) => {
      res.locals.auditErrorMessage = "Not Found";
      return res.status(404).json({ message: "Not Found" });
    });

    this.app.use(createErrorHandlerMiddleware(this.logger));
  }

  private setupHttpsOptions(): https.ServerOptions | null {
    if (this.protocol !== "https") {
      return null;
    }

    return {
      key: readFileSync(this.tlsConfig.keyPath!),
      cert: readFileSync(this.tlsConfig.certPath!),
    };
  }

  private createServer(): http.Server | https.Server {
    const httpsOptions = this.setupHttpsOptions();

    if (httpsOptions) {
      return https.createServer(httpsOptions, this.app);
    }

    return http.createServer(this.app);
  }

  public run(): void {
    try {
      const server = this.createServer();
      server.listen(this.port, () => {
        this.logger.info(`${this.protocol.toUpperCase()} server running on port ${this.port}`);
      });
    } catch (error) {
      this.logger.error(`Failed to run server on port ${this.port}`, error);
    }
  }

  public getApp(): express.Application {
    return this.app;
  }
}