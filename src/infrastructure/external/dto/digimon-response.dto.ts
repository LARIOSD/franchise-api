import { Skill } from "./skill.dto";
import { Evolution } from "./evolution.dto";

export type IDigimonExternalResponseDto = Readonly<{
  id: number;
  name: string;
  skills: ReadonlyArray<Skill>;
  priorEvolutions: ReadonlyArray<Evolution>;
  nextEvolutions: ReadonlyArray<Evolution>;
}>;
