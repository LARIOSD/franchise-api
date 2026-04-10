import { FRANCHISE } from "../constants/franchise.constants";

export type SupportedFranchise = (typeof FRANCHISE)[keyof typeof FRANCHISE];

export type FranchiseVersion = string;

export type PokemonSearchCriteria = Readonly<{
  name: string;
}>;

export type DigimonSearchCriteria = Readonly<{
  id: number;
}>;

export type PokemonFranchiseRequest = Readonly<{
  franchise: typeof FRANCHISE.POKEMON;
  version: FranchiseVersion;
  criteria: PokemonSearchCriteria;
}>;

export type DigimonFranchiseRequest = Readonly<{
  franchise: typeof FRANCHISE.DIGIMON;
  version: FranchiseVersion;
  criteria: DigimonSearchCriteria;
}>;

export type FranchiseRequest =
  | PokemonFranchiseRequest
  | DigimonFranchiseRequest;

export type FranchiseStandardizedResponse = Readonly<{
  name: string;
  weight?: number;
  powers: ReadonlyArray<string>;
  evolutions: ReadonlyArray<string>;
}>;