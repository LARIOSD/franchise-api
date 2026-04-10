import type { NextFunction, Request, Response } from "express";
import type { ObjectSchema, ValidationError, ValidationErrorItem } from "joi";
import {
  buildErrorResponse,
  FranchiseErrorResponse,
  getErrorRequestContext,
} from "../errors/error-response";

export type RequestSource = "body" | "query" | "params" | "headers";

type RequestPayload = Record<RequestSource, unknown>;

type SourceSchemas = Partial<Record<RequestSource, ObjectSchema>>;

type CompositeRequestSchema = Readonly<{
  request: ObjectSchema;
}>;

export type RequestSchemas = SourceSchemas | CompositeRequestSchema;

type ValidatedValues = Partial<Record<RequestSource, unknown>>;

type ValidationDetail = Readonly<{
  source: RequestSource;
  messages: ReadonlyArray<string>;
}>;

export type ValidationLocals = {
  validated?: ValidatedValues;
  auditErrorMessage?: string;
};

const validationOptions = {
  abortEarly: false,
  allowUnknown: true,
  convert: true,
  stripUnknown: true,
} as const;

const REQUEST_SOURCES: ReadonlyArray<RequestSource> = [
  "params",
  "query",
  "body",
  "headers",
];

function hasCompositeRequestSchema(
  schemas: RequestSchemas,
): schemas is CompositeRequestSchema {
  return "request" in schemas;
}

function toMessages(details: ReadonlyArray<ValidationErrorItem>): ReadonlyArray<string> {
  return details.map((detail) => detail.message);
}

function getRequestPayload(req: Request): RequestPayload {
  return {
    body: req.body,
    query: req.query,
    params: req.params,
    headers: req.headers,
  };
}

function validateCompositeRequestSchema(
  req: Request,
  schema: ObjectSchema,
): { error?: ValidationError; value?: ValidatedValues } {
  const { error, value } = schema.validate(getRequestPayload(req), validationOptions);

  if (error) {
    return { error };
  }

  return {
    value: value as ValidatedValues,
  };
}

function toValidationDetails(error: ValidationError): ReadonlyArray<ValidationDetail> {
  const groupedMessages = new Map<RequestSource, string[]>();

  for (const detail of error.details) {
    const source = detail.path[0];

    if (!isRequestSource(source)) {
      continue;
    }

    const messages = groupedMessages.get(source) ?? [];
    messages.push(detail.message);
    groupedMessages.set(source, messages);
  }

  if (groupedMessages.size === 0) {
    return [
      {
        source: "params",
        messages: toMessages(error.details),
      },
    ];
  }

  return Array.from(groupedMessages.entries()).map(([source, messages]) => ({
    source,
    messages,
  }));
}

function toValidationMessage(error: ValidationError): string {
  const details = toValidationDetails(error);

  if (details.length === 0) {
    return "Validation failed";
  }

  return details
    .flatMap((detail) => detail.messages)
    .filter((message, index, messages) => messages.indexOf(message) === index)
    .join(", ");
}

function isRequestSource(value: unknown): value is RequestSource {
  return typeof value === "string" && REQUEST_SOURCES.includes(value as RequestSource);
}

export function validateSchema(schemas: RequestSchemas) {
  return (
    req: Request,
    res: Response<FranchiseErrorResponse, ValidationLocals>,
    next: NextFunction,
  ): void => {
    const details: ValidationDetail[] = [];
    const validated: ValidatedValues = {};

    if (hasCompositeRequestSchema(schemas)) {
      const { error, value } = validateCompositeRequestSchema(req, schemas.request);

      if (error) {
        const message = toValidationMessage(error);
        res.locals.auditErrorMessage = message;
        res.status(400).json(
          buildErrorResponse({
            error: {
              status: 400,
              message,
            },
            context: getErrorRequestContext(req),
          }),
        );
        return;
      }

      res.locals.validated = value;
      next();
      return;
    }

    const context = getRequestPayload(req);

    for (const source of REQUEST_SOURCES) {
      const schema = schemas[source];

      if (!schema) {
        continue;
      }

      const { error, value } = schema.validate(
        context[source],
        {
          ...validationOptions,
          context,
        },
      );

      if (error) {
        details.push({
          source,
          messages: toMessages(error.details),
        });
        continue;
      }

      validated[source] = value;
      context[source] = value;
    }

    if (details.length > 0) {
      const message = details
        .flatMap((detail) => detail.messages)
        .filter((message, index, messages) => messages.indexOf(message) === index)
        .join(", ");
      res.locals.auditErrorMessage = message;
      res.status(400).json(
        buildErrorResponse({
          error: {
            status: 400,
            message,
          },
          context: getErrorRequestContext(req),
        }),
      );
      return;
    }

    res.locals.validated = validated;
    next();
  };
}
