import type { IMapper } from "../../../domain/ports/mapper.port";
import type { PokemonSpeciesApiResponse } from "../../external/dto/pokemon-species-api-response.dto";
import type {
  IPokemonSpeciesExternalResponseDto,
  PokemonEvolutionChainReferenceDto,
} from "../../external/dto/pokemon-species-response.dto";
import { asObject, toString } from "./shared/mapper-primitives";

export class PokemonSpeciesMapperImpl
  implements IMapper<PokemonSpeciesApiResponse, IPokemonSpeciesExternalResponseDto>
{
  mapTo(payload: PokemonSpeciesApiResponse): IPokemonSpeciesExternalResponseDto {
    return {
      evolutionChain: this.mapEvolutionChainReference(payload.evolution_chain),
    };
  }

  private readonly mapEvolutionChainReference = (
    value: unknown,
  ): PokemonEvolutionChainReferenceDto => {
    const evolutionChain = asObject(value);

    return {
      url: toString(evolutionChain.url),
    };
  };
}
