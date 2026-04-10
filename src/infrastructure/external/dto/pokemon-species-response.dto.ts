export type PokemonEvolutionChainReferenceDto = Readonly<{
  url: string;
}>;

export type IPokemonSpeciesExternalResponseDto = Readonly<{
  evolutionChain: PokemonEvolutionChainReferenceDto;
}>;
