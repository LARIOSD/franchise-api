import { FRANCHISE } from "../../../domain/constants/franchise.constants";
import type { GetFranchiseCommand } from "../../../application/dto/get-franchise.command";
import { GetFranchiseValidatedRequest } from "../contract/get-franchise.contract";

type PokemonValidatedRequest = Extract<
  GetFranchiseValidatedRequest,
  { params: { franchise: typeof FRANCHISE.POKEMON } }
>;

function isPokemonValidatedRequest(
  validatedRequest: GetFranchiseValidatedRequest,
): validatedRequest is PokemonValidatedRequest {
  return validatedRequest.params.franchise === FRANCHISE.POKEMON;
}

export function buildCommand(
  validatedRequest: GetFranchiseValidatedRequest,
): GetFranchiseCommand {
  if (isPokemonValidatedRequest(validatedRequest)) {
    return {
      franchise: FRANCHISE.POKEMON,
      version: validatedRequest.params.version,
      criteria: {
        name: validatedRequest.query.metadata.name,
      },
      config: validatedRequest.query.config,
    };
  }

  return {
    franchise: FRANCHISE.DIGIMON,
    version: validatedRequest.params.version,
    criteria: {
      id: validatedRequest.query.metadata.id,
    },
    config: validatedRequest.query.config,
  };
}