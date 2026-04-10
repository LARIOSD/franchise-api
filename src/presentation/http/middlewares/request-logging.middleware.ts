import type { NextFunction, Request, Response } from "express";
import type { Logger } from "../../../infrastructure/logging/console-logger";

export function createRequestLoggingMiddleware(logger: Logger) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const startedAt = Date.now();

    logger.info(`Incoming request ${req.method} ${req.originalUrl}`);

    res.on("finish", () => {
      logger.info(
        `Completed request ${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - startedAt}ms`,
      );
    });

    next();
  };
}
