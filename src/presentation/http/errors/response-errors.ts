import {
  ApplicationError,
  EntityNotFoundError,
  ExternalServiceError,
  NotImplementedFranchiseError,
} from "../../../application/errors/application-error";
import type { ErrorResponseDescriptor } from "./error-response";

export type ErrorResponse = ErrorResponseDescriptor &
  Readonly<{
    shouldLog: boolean;
  }>;

export const toErrorResponse = (error: unknown): ErrorResponse => {
  if (error instanceof EntityNotFoundError) {
    return { status: 404, message: error.message, shouldLog: false };
  }

  if (error instanceof NotImplementedFranchiseError) {
    return { status: 501, message: error.message, shouldLog: false };
  }

  if (error instanceof ExternalServiceError) {
    return { status: 502, message: error.message, shouldLog: false };
  }

  if (error instanceof ApplicationError) {
    return { status: 500, message: error.message, shouldLog: false };
  }

  return {
    status: 500,
    message: "Internal server error",
    shouldLog: true,
  };
};
