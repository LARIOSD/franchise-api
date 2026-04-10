import Joi from "joi";
import type { ExternalApiConfigInput } from "../../../application/dto/external-api-config.input";
import { FRANCHISE } from "../../../domain/constants/franchise.constants";
import type {
  DigimonSearchCriteria,
  PokemonSearchCriteria,
  SupportedFranchise,
} from "../../../domain/entities/franchise.types";
import type { RequestSchemas } from "../middlewares/validate-schema.middleware";
import type {
  GetFranchiseRequestInput,
  GetFranchiseValidatedRequest,
  RawMetadataQuery,
} from "../contract/get-franchise.contract";

const SUPPORTED_FRANCHISES = Object.values(FRANCHISE);
const metadataValidationOptions = {
  abortEarly: false,
  allowUnknown: false,
  convert: true,
  stripUnknown: true,
} as const;
const configValidationOptions = {
  abortEarly: false,
  allowUnknown: true,
  convert: true,
  stripUnknown: false,
} as const;

const paramsSchema = Joi.object<GetFranchiseRequestInput["params"]>({
  franchise: Joi.string()
    .trim()
    .lowercase()
    .valid(...SUPPORTED_FRANCHISES)
    .required(),
  version: Joi.string().trim().lowercase().valid("v1").required(),
});

const rawMetadataQuerySchema = Joi.object<RawMetadataQuery>({
  metadata: Joi.string().trim().required(),
  config: Joi.string().trim().required(),
});

const pokemonMetadataSchema = Joi.object<PokemonSearchCriteria>({
  name: Joi.string().trim().min(1).required(),
});

const digimonMetadataSchema = Joi.object<DigimonSearchCriteria>({
  id: Joi.number().integer().positive().required(),
});

const configSchema = Joi.object<ExternalApiConfigInput>({
  baseUrl: Joi.string().trim().uri({ scheme: ["http", "https"] }).required(),
  apiKey: Joi.string().trim().min(1).optional(),
  headers: Joi.object()
    .pattern(Joi.string(), Joi.string().required())
    .optional(),
}).unknown(true);

type CustomValidationError = ReturnType<Joi.CustomHelpers["error"]>;
type ValidationResult<T> =
  | Readonly<{ ok: true; value: T }>
  | Readonly<{ ok: false; error: CustomValidationError }>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseJsonObject(value: string): Record<string, unknown> | null {
  try {
    const parsedValue = JSON.parse(value);

    if (!isRecord(parsedValue)) {
      return null;
    }

    return parsedValue;
  } catch {
    return null;
  }
}

function getMetadataSchemaByFranchise(franchise: SupportedFranchise) {
  if (franchise === FRANCHISE.POKEMON) {
    return pokemonMetadataSchema;
  }

  return digimonMetadataSchema;
}

function createValidationError(
  helpers: Joi.CustomHelpers,
  message: string,
): CustomValidationError {
  return helpers.error("any.custom", { message });
}

function parseJsonField(
  rawValue: string,
  fieldPath: "query.metadata" | "query.config",
  helpers: Joi.CustomHelpers,
): ValidationResult<Record<string, unknown>> {
  const parsedValue = parseJsonObject(rawValue);

  if (!parsedValue) {
    return {
      ok: false,
      error: createValidationError(
        helpers,
        `"${fieldPath}" must be a valid JSON object`,
      ),
    };
  }

  return {
    ok: true,
    value: parsedValue,
  };
}

function validateMetadata(
  franchise: SupportedFranchise,
  parsedMetadata: Record<string, unknown>,
  helpers: Joi.CustomHelpers,
): ValidationResult<PokemonSearchCriteria | DigimonSearchCriteria> {
  const metadataSchema = getMetadataSchemaByFranchise(franchise);
  const { error, value } = metadataSchema.validate(
    parsedMetadata,
    metadataValidationOptions,
  );

  if (error) {
    return {
      ok: false,
      error: createValidationError(
        helpers,
        error.details.map((detail) => detail.message).join(", "),
      ),
    };
  }

  return {
    ok: true,
    value:
      franchise === FRANCHISE.POKEMON
        ? (value as PokemonSearchCriteria)
        : (value as DigimonSearchCriteria),
  };
}

function validateConfig(
  parsedConfig: Record<string, unknown>,
  helpers: Joi.CustomHelpers,
): ValidationResult<ExternalApiConfigInput> {
  const { error, value } = configSchema.validate(
    parsedConfig,
    configValidationOptions,
  );

  if (error) {
    return {
      ok: false,
      error: createValidationError(
        helpers,
        error.details.map((detail) => detail.message).join(", "),
      ),
    };
  }

  return {
    ok: true,
    value: value as ExternalApiConfigInput,
  };
}

function buildValidatedRequest(
  value: GetFranchiseRequestInput,
  metadata: PokemonSearchCriteria | DigimonSearchCriteria,
  config: ExternalApiConfigInput,
): GetFranchiseValidatedRequest {
  const version = value.params.version as "v1";

  if (value.params.franchise === FRANCHISE.POKEMON) {
    return {
      params: {
        franchise: FRANCHISE.POKEMON,
        version,
      },
      query: {
        metadata: metadata as PokemonSearchCriteria,
        config,
      },
    };
  }

  return {
    params: {
      franchise: FRANCHISE.DIGIMON,
      version,
    },
    query: {
      metadata: metadata as DigimonSearchCriteria,
      config,
    },
  };
}

const requestSchema = Joi.object<GetFranchiseRequestInput>({
  params: paramsSchema.required(),
  query: rawMetadataQuerySchema.required(),
})
  .custom((value: GetFranchiseRequestInput, helpers) => {
    const metadataPayload = parseJsonField(
      value.query.metadata,
      "query.metadata",
      helpers,
    );

    if (!metadataPayload.ok) {
      return metadataPayload.error;
    }

    const configPayload = parseJsonField(
      value.query.config,
      "query.config",
      helpers,
    );

    if (!configPayload.ok) {
      return configPayload.error;
    }

    const metadataResult = validateMetadata(
      value.params.franchise,
      metadataPayload.value,
      helpers,
    );

    if (!metadataResult.ok) {
      return metadataResult.error;
    }

    const configResult = validateConfig(configPayload.value, helpers);

    if (!configResult.ok) {
      return configResult.error;
    }

    return buildValidatedRequest(
      value,
      metadataResult.value,
      configResult.value,
    ) satisfies GetFranchiseValidatedRequest;
  })
  .messages({
    "any.custom": "{{#message}}",
  });

export const getFranchiseSchema: RequestSchemas = {
  request: requestSchema,
};