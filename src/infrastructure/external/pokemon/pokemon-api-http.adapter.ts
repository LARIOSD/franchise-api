import { inject, injectable } from "inversify";
import { FRANCHISE } from "../../../domain/constants/franchise.constants";
import type {
  SupportedFranchise,
} from "../../../domain/entities/franchise.types";
import type { AppConfig } from "../../../config/config";
import { TYPES } from "../../../container/types";
import type {
  GetFranchiseCommand,
  GetFranchiseResult,
} from "../../../application/dto/get-franchise.command";
import {
  EntityNotFoundError,
  ExternalServiceError,
} from "../../../application/errors/application-error";
import { PokemonEvolutionChainMapperImpl } from "../../mappers/external/pokemon-evolution-chain.mapper";
import { PokemonMapperImpl } from "../../mappers/external/pokemon.mapper";
import { PokemonSpeciesMapperImpl } from "../../mappers/external/pokemon-species.mapper";
import type { PokemonEvolutionChainApiResponse } from "../dto/pokemon-evolution-chain-api-response.dto";
import type { PokemonApiResponse } from "../dto/pokemon-api-response.dto";
import type { PokemonEvolutionChainNodeDto } from "../dto/pokemon-evolution-chain-response.dto";
import type { PokemonSpeciesApiResponse } from "../dto/pokemon-species-api-response.dto";
import type { LegacyFranchiseStrategy } from "../../../application/ports/franchise-resolver.port";
import {
  buildExternalRequestHeaders,
  buildExternalRequestUrl,
} from "../http/external-request-config";
import type { ExternalRequestHeaders } from "../http/external-request.types";
import { ExternalHttpClient } from "../http/external-http.client";

@injectable()
export class PokemonApiHttpAdapter
  implements LegacyFranchiseStrategy
{
  private readonly httpClient: ExternalHttpClient;
  private readonly pokemonEvolutionChainMapper =
    new PokemonEvolutionChainMapperImpl();
  private readonly pokemonMapper = new PokemonMapperImpl();
  private readonly pokemonSpeciesMapper = new PokemonSpeciesMapperImpl();

  constructor(@inject(TYPES.Config) config: AppConfig) {
    this.httpClient = new ExternalHttpClient(
      config.externalApis.allowInsecureTls,
    );
  }

  supports(franchise: SupportedFranchise): boolean {
    return franchise === FRANCHISE.POKEMON;
  }

  async getBy(command: GetFranchiseCommand): Promise<GetFranchiseResult> {
    if (command.franchise !== FRANCHISE.POKEMON) {
      throw new ExternalServiceError("Pokemon adapter received an invalid franchise");
    }

    const headers = buildExternalRequestHeaders(command.config);
    const payload = await this.fetchPokemonByName(
      command.criteria.name,
      command.config.baseUrl,
      headers,
    );

    const mappedResponse = this.pokemonMapper.mapTo(payload);

    if (!mappedResponse.name) {
      throw new ExternalServiceError("Pokemon API returned an invalid payload");
    }

    const evolutions = await this.resolveEvolutionNames(
      mappedResponse.species.url,
      headers,
    );

    return {
      name: mappedResponse.name,
      weight: mappedResponse.weight,
      powers: mappedResponse.abilities
        .map((ability) => ability.ability?.name)
        .filter((name): name is string => Boolean(name)),
      evolutions,
    };
  }

  private async fetchPokemonByName(
    pokemonName: string,
    baseUrl: string,
    headers: ExternalRequestHeaders | undefined,
  ): Promise<PokemonApiResponse> {
    const requestUrl = buildExternalRequestUrl(
      baseUrl,
      `pokemon/${encodeURIComponent(pokemonName)}`,
    );

    return this.httpClient.get<PokemonApiResponse>({
      requestUrl,
      headers,
      notFoundMessage: `Pokemon "${pokemonName}" was not found`,
      serviceName: "Pokemon API",
    });
  }

  private async resolveEvolutionNames(
    speciesUrl: string,
    headers: ExternalRequestHeaders | undefined,
  ): Promise<ReadonlyArray<string>> {
    if (!speciesUrl) {
      return [];
    }

    try {
      const speciesPayload = await this.httpClient.get<PokemonSpeciesApiResponse>({
        requestUrl: speciesUrl,
        headers,
        serviceName: "Pokemon API",
      });
      const mappedSpecies = this.pokemonSpeciesMapper.mapTo(speciesPayload);

      if (!mappedSpecies.evolutionChain.url) {
        return [];
      }

      const evolutionChainPayload =
        await this.httpClient.get<PokemonEvolutionChainApiResponse>({
          requestUrl: mappedSpecies.evolutionChain.url,
          headers,
          serviceName: "Pokemon API",
        });
      const mappedEvolutionChain =
        this.pokemonEvolutionChainMapper.mapTo(evolutionChainPayload);

      return this.extractEvolutionNames(mappedEvolutionChain.chain);
    } catch (error: unknown) {
      if (
        error instanceof EntityNotFoundError ||
        error instanceof ExternalServiceError
      ) {
        return [];
      }

      throw error;
    }
  }

  private extractEvolutionNames(
    chain: PokemonEvolutionChainNodeDto,
  ): ReadonlyArray<string> {
    const evolutionNames = new Set<string>();

    this.collectEvolutionNames(chain, evolutionNames);

    return [...evolutionNames];
  }

  private collectEvolutionNames(
    chain: PokemonEvolutionChainNodeDto,
    evolutionNames: Set<string>,
  ): void {
    if (chain.species.name) {
      evolutionNames.add(chain.species.name);
    }

    chain.evolvesTo.forEach((nextEvolution) => {
      this.collectEvolutionNames(nextEvolution, evolutionNames);
    });
  }
}
