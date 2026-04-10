import type { IMapper } from "../../../domain/ports/mapper.port";
import type { PokemonApiResponse } from "../../external/dto/pokemon-api-response.dto";
import type {
  IPokemonExternalResponseDto,
  PokemonAbilityDto,
} from "../../external/dto/pokemon-response.dto";
import { mapPokemonSpecies } from "./pokemon/pokemon-reference.mapper";
import { asObject, toArray, toNumber, toString } from "./shared/mapper-primitives";

export class PokemonMapperImpl
  implements IMapper<PokemonApiResponse, IPokemonExternalResponseDto>
{
  mapTo(payload: PokemonApiResponse): IPokemonExternalResponseDto {
    return {
      abilities: toArray(payload.abilities).map(this.mapAbility),
      id: toNumber(payload.id),
      name: toString(payload.name),
      species: mapPokemonSpecies(payload.species),
      weight: toNumber(payload.weight),
    };
  }

  private readonly mapAbility = (value: unknown): PokemonAbilityDto => {
    const abilityData = asObject(value);
    const abilityValue = abilityData.ability;
    const ability = abilityValue === null ? null : mapPokemonSpecies(abilityValue);

    return {
      ability,
      is_hidden:
        typeof abilityData.is_hidden === "boolean" ? abilityData.is_hidden : false,
      slot: toNumber(abilityData.slot),
    };
  };
}