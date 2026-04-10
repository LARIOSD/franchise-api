import type { IMapper } from "../../../domain/ports/mapper.port";
import type { DigimonApiResponse } from "../../external/dto/digimon-api-response.dto";
import type { IDigimonExternalResponseDto } from "../../external/dto/digimon-response.dto";
import type { Evolution } from "../../external/dto/evolution.dto";
import type { Skill } from "../../external/dto/skill.dto";
import { asObject, toArray, toNumber, toString } from "./shared/mapper-primitives";

export class DigimonMapperImpl
  implements IMapper<DigimonApiResponse, IDigimonExternalResponseDto>
{
  mapTo(payload: DigimonApiResponse): IDigimonExternalResponseDto {
    return {
      id: toNumber(payload.id),
      name: toString(payload.name),
      skills: toArray(payload.skills).map(this.mapSkill),
      priorEvolutions: toArray(payload.priorEvolutions).map(this.mapEvolution),
      nextEvolutions: toArray(payload.nextEvolutions).map(this.mapEvolution),
    };
  }

  private readonly mapSkill = (value: unknown): Skill => {
    const valueObject = asObject(value);

    return {
      id: toNumber(valueObject.id),
      skill: toString(valueObject.skill),
      translation: toString(valueObject.translation),
      description: toString(valueObject.description),
    };
  };

  private readonly mapEvolution = (value: unknown): Evolution => {
    const valueObject = asObject(value);

    return {
      id: toNumber(valueObject.id),
      digimon: toString(valueObject.digimon),
      condition: toString(valueObject.condition),
      image: toString(valueObject.image),
      url: toString(valueObject.url),
    };
  };
}