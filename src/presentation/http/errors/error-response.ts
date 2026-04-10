import type { Request } from "express";
import type { GetFranchiseValidatedRequest } from "../contract/get-franchise.contract";

export type RequestContext = Readonly<{
  franchise: string | null;
  version: string | null;
  metadata: unknown | null;
}>;

export type ErrorRequestContext = RequestContext;

export type ErrorResponseDescriptor = Readonly<{
  status: number;
  message: string;
}>;

export type FranchiseErrorResponse = Readonly<{
  franchise: string | null;
  version: string | null;
  metadata: unknown | null;
  timestamp: string;
  status: number;
  message: string;
}>;

type BuildErrorResponseInput = Readonly<{
  error: ErrorResponseDescriptor;
  context: ErrorRequestContext;
  timestamp?: string;
}>;

function getSingleString(value: unknown): string | null {
  if (typeof value === "string") {
    return value;
  }

  if (Array.isArray(value) && typeof value[0] === "string") {
    return value[0];
  }

  return null;
}

function tryParseMetadata(rawMetadata: string | null): unknown | null {
  if (rawMetadata === null) {
    return null;
  }

  try {
    return JSON.parse(rawMetadata);
  } catch {
    return rawMetadata;
  }
}

export function getRequestContext(
  req: Request,
  validatedRequest?: GetFranchiseValidatedRequest,
): RequestContext {
  if (validatedRequest) {
    return {
      franchise: validatedRequest.params.franchise,
      version: validatedRequest.params.version,
      metadata: validatedRequest.query.metadata,
    };
  }

  return {
    franchise: getSingleString(req.params.franchise),
    version: getSingleString(req.params.version),
    metadata: tryParseMetadata(getSingleString(req.query.metadata)),
  };
}

export function getErrorRequestContext(
  req: Request,
  validatedRequest?: GetFranchiseValidatedRequest,
): ErrorRequestContext {
  return getRequestContext(req, validatedRequest);
}

export function buildErrorResponse({
  error,
  context,
  timestamp = new Date().toISOString(),
}: BuildErrorResponseInput): FranchiseErrorResponse {
  return {
    franchise: context.franchise,
    version: context.version,
    metadata: context.metadata,
    timestamp,
    status: error.status,
    message: error.message,
  };
}
