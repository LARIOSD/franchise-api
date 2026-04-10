import type { IMapper } from "../../../domain/ports/mapper.port";
import type { PokemonEvolutionChainApiResponse } from "../../external/dto/pokemon-evolution-chain-api-response.dto";
import type {
  IPokemonEvolutionChainExternalResponseDto,
  PokemonEvolutionChainNodeDto,
} from "../../external/dto/pokemon-evolution-chain-response.dto";
import { mapPokemonSpecies } from "./pokemon/pokemon-reference.mapper";
import { asObject, toArray } from "./shared/mapper-primitives";

export class PokemonEvolutionChainMapperImpl
  implements
    IMapper<PokemonEvolutionChainApiResponse, IPokemonEvolutionChainExternalResponseDto>
{
  mapTo(
    payload: PokemonEvolutionChainApiResponse,
  ): IPokemonEvolutionChainExternalResponseDto {
    return {
      chain: this.mapEvolutionChainNode(payload.chain),
    };
  }

  private readonly mapEvolutionChainNode = (
    value: unknown,
  ): PokemonEvolutionChainNodeDto => {
    const evolutionNode = asObject(value);

    return {
      species: mapPokemonSpecies(evolutionNode.species),
      evolvesTo: toArray(evolutionNode.evolves_to).map(this.mapEvolutionChainNode),
    };
  };
}
