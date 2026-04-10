import type { Request, RequestHandler, Response } from "express";
import rateLimit from "express-rate-limit";
import type { AppConfig } from "../../../config/config";
import type { Logger } from "../../../infrastructure/logging/console-logger";
import type { GetFranchiseValidatedRequest } from "../contract/get-franchise.contract";
import {
  buildErrorResponse,
  type FranchiseErrorResponse,
  getErrorRequestContext,
} from "../errors/error-response";
import type { ValidationLocals } from "./validate-schema.middleware";

type CreateRateLimitMiddlewareInput = Readonly<{
  logger: Logger;
  settings: AppConfig["rateLimit"];
}>;

export function createRateLimitMiddleware({
  logger,
  settings,
}: CreateRateLimitMiddlewareInput): RequestHandler {
  return rateLimit({
    windowMs: settings.windowMs,
    limit: settings.maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      const response = buildRateLimitResponse(req, res);

      res.locals.auditErrorMessage = response.message;
      logger.info(`Rate limit exceeded for ${req.method} ${req.originalUrl}`);
      res.status(response.status).json(response);
    },
  });
}

function buildRateLimitResponse(
  req: Request,
  res: Response<unknown, ValidationLocals>,
): FranchiseErrorResponse {
  return buildErrorResponse({
    error: {
      status: 429,
      message: "Too many requests",
    },
    context: getErrorRequestContext(
      req,
      res.locals.validated as GetFranchiseValidatedRequest | undefined,
    ),
  });
}
