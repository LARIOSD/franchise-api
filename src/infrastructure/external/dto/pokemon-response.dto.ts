export type PokemonSpeciesDto = Readonly<{
  name: string;
  url: string;
}>;

export type PokemonAbilityDto = Readonly<{
  ability: PokemonSpeciesDto | null;
  is_hidden: boolean;
  slot: number;
}>;

export type IPokemonExternalResponseDto = Readonly<{
  abilities: ReadonlyArray<PokemonAbilityDto>;
  id: number;
  name: string;
  species: PokemonSpeciesDto;
  weight: number;
}>;
