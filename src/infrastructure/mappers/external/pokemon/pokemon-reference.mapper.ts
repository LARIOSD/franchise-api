import type { PokemonSpeciesDto } from "../../../external/dto/pokemon-response.dto";
import { asObject, toString } from "../shared/mapper-primitives";

export function mapPokemonSpecies(value: unknown): PokemonSpeciesDto {
  const species = asObject(value);

  return {
    name: toString(species.name),
    url: toString(species.url),
  };
}
