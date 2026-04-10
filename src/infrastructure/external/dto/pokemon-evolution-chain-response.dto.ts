import type { PokemonSpeciesDto } from "./pokemon-response.dto";

export type PokemonEvolutionChainNodeDto = Readonly<{
  species: PokemonSpeciesDto;
  evolvesTo: ReadonlyArray<PokemonEvolutionChainNodeDto>;
}>;

export type IPokemonEvolutionChainExternalResponseDto = Readonly<{
  chain: PokemonEvolutionChainNodeDto;
}>;
