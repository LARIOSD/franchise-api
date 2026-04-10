import type { NextFunction, Request, Response } from "express";
import type { Logger } from "../../../infrastructure/logging/console-logger";
import { type GetFranchiseValidatedRequest } from "../contract/get-franchise.contract";
import {
  buildErrorResponse,
  getErrorRequestContext,
} from "../errors/error-response";
import { toErrorResponse } from "../errors/response-errors";
import type { ValidationLocals } from "./validate-schema.middleware";

export function createErrorHandlerMiddleware(logger: Logger) {
  return (
    error: unknown,
    req: Request,
    res: Response<unknown, ValidationLocals>,
    _next: NextFunction,
  ): void => {
    if (res.headersSent) {
      return;
    }

    const response = toErrorResponse(error);
    res.locals.auditErrorMessage = response.message;

    if (response.shouldLog) {
      logger.error("Unexpected error in server request pipeline", error);
    }

    res.status(response.status).json(
      buildErrorResponse({
        error: response,
        context: getErrorRequestContext(
          req,
          res.locals.validated as GetFranchiseValidatedRequest | undefined,
        ),
      }),
    );
  };
}
