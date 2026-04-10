import { inject, injectable } from "inversify";
import { FRANCHISE } from "../../../domain/constants/franchise.constants";
import type {
  SupportedFranchise,
} from "../../../domain/entities/franchise.types";
import type { AppConfig } from "../../../config/config";
import { TYPES } from "../../../container/types";
import type {
  DigimonGetFranchiseCommand,
  GetFranchiseCommand,
  GetFranchiseResult,
} from "../../../application/dto/get-franchise.command";
import { ExternalServiceError } from "../../../application/errors/application-error";
import { DigimonMapperImpl } from "../../mappers/external/digimon.mapper";
import type { IDigimonExternalResponseDto } from "../dto/digimon-response.dto";
import type { DigimonApiResponse } from "../dto/digimon-api-response.dto";
import type { LegacyFranchiseStrategy } from "../../../application/ports/franchise-resolver.port";
import {
  buildExternalRequestHeaders,
  buildExternalRequestUrl,
} from "../http/external-request-config";
import type { ExternalRequestHeaders } from "../http/external-request.types";
import { ExternalHttpClient } from "../http/external-http.client";

@injectable()
export class DigimonApiHttpAdapter
  implements LegacyFranchiseStrategy
{
  private readonly httpClient: ExternalHttpClient;
  private readonly digimonMapper = new DigimonMapperImpl();

  constructor(@inject(TYPES.Config) config: AppConfig) {
    this.httpClient = new ExternalHttpClient(config.externalApis.allowInsecureTls);
  }

  supports(franchise: SupportedFranchise): boolean {
    return franchise === FRANCHISE.DIGIMON;
  }

  async getBy(command: GetFranchiseCommand): Promise<GetFranchiseResult> {
    if (command.franchise !== FRANCHISE.DIGIMON) {
      throw new ExternalServiceError("Digimon adapter received an invalid franchise");
    }

    const headers = buildExternalRequestHeaders(command.config);
    const payload = await this.fetchDigimonById(command, headers);
    const mappedResponse = this.digimonMapper.mapTo(payload);

    if (!mappedResponse.name) {
      throw new ExternalServiceError("Digimon API returned an invalid payload");
    }

    return {
      name: mappedResponse.name,
      powers: this.extractPowers(mappedResponse),
      evolutions: this.extractEvolutionNames(mappedResponse),
    };
  }

  private async fetchDigimonById(
    command: DigimonGetFranchiseCommand,
    headers: ExternalRequestHeaders | undefined,
  ): Promise<DigimonApiResponse> {
    const requestUrl = buildExternalRequestUrl(
      command.config.baseUrl,
      `digimon/${encodeURIComponent(command.criteria.id)}`,
    );

    return this.httpClient.get<DigimonApiResponse>({
      requestUrl,
      headers,
      notFoundMessage: `Digimon "${command.criteria.id}" was not found`,
      serviceName: "Digimon API",
    });
  }

  private extractPowers(
    mappedResponse: IDigimonExternalResponseDto,
  ): ReadonlyArray<string> {
    return mappedResponse.skills
      .map((skill) => skill.skill)
      .filter((skill): skill is string => Boolean(skill));
  }

  private extractEvolutionNames(
    mappedResponse: IDigimonExternalResponseDto,
  ): ReadonlyArray<string> {
    return [
      ...mappedResponse.priorEvolutions.map((evolution) => evolution.digimon),
      ...mappedResponse.nextEvolutions.map((evolution) => evolution.digimon),
    ].filter((evolution): evolution is string => Boolean(evolution));
  }
}
