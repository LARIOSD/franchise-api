import { FRANCHISE } from "../../domain/constants/franchise.constants";
import type {
  DigimonSearchCriteria,
  FranchiseStandardizedResponse,
  FranchiseVersion,
  PokemonSearchCriteria,
} from "../../domain/entities/franchise.types";
import type { ExternalApiConfigInput } from "./external-api-config.input";

export type PokemonGetFranchiseCommand = Readonly<{
  franchise: typeof FRANCHISE.POKEMON;
  version: FranchiseVersion;
  criteria: PokemonSearchCriteria;
  config: ExternalApiConfigInput;
}>;

export type DigimonGetFranchiseCommand = Readonly<{
  franchise: typeof FRANCHISE.DIGIMON;
  version: FranchiseVersion;
  criteria: DigimonSearchCriteria;
  config: ExternalApiConfigInput;
}>;

export type GetFranchiseCommand =
  | PokemonGetFranchiseCommand
  | DigimonGetFranchiseCommand;

export type GetFranchiseResult = FranchiseStandardizedResponse;
