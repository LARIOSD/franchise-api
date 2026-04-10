import { STATUS_CODES } from "node:http";
import type { NextFunction, Request, Response } from "express";
import type { RequestLogEntry, RequestLogStatus } from "../../../domain/entities/request-log.types";
import type { RequestAuditRepository } from "../../../domain/ports/request-audit-repository.port";
import type { Logger } from "../../../infrastructure/logging/console-logger";
import type { GetFranchiseValidatedRequest } from "../contract/get-franchise.contract";
import { getRequestContext } from "../errors/error-response";
import type { ValidationLocals } from "./validate-schema.middleware";

function getRequestLogStatus(statusCode: number): RequestLogStatus {
  return statusCode >= 400 ? "fail" : "success";
}

function getErrorMessage(
  status: RequestLogStatus,
  res: Response<unknown, ValidationLocals>,
): string | null {
  if (status === "success") {
    return null;
  }

  if (typeof res.locals.auditErrorMessage === "string") {
    return res.locals.auditErrorMessage;
  }

  return STATUS_CODES[res.statusCode] ?? "Request failed";
}

function buildLogEntry(
  req: Request,
  res: Response<unknown, ValidationLocals>,
): RequestLogEntry {
  const validatedRequest = res.locals.validated as
    | GetFranchiseValidatedRequest
    | undefined;
  const context = getRequestContext(req, validatedRequest);
  const status = getRequestLogStatus(res.statusCode);

  return {
    franchise: context.franchise,
    version: context.version,
    metadata: context.metadata,
    timestamp: new Date().toISOString(),
    status,
    httpStatus: res.statusCode,
    errorMessage: getErrorMessage(status, res),
  };
}

export function createRequestAuditMiddleware(
  requestAuditRepository: RequestAuditRepository,
  logger: Logger,
) {
  return (
    req: Request,
    res: Response<unknown, ValidationLocals>,
    next: NextFunction,
  ): void => {
    let wasLogged = false;

    const persistAuditLog = (): void => {
      if (wasLogged) {
        return;
      }

      wasLogged = true;

      const entry = buildLogEntry(req, res);

      void requestAuditRepository.save(entry).catch((error: unknown) => {
        logger.error("Failed to persist request audit log", error);
      });
    };

    res.on("finish", persistAuditLog);
    res.on("close", persistAuditLog);

    next();
  };
}
