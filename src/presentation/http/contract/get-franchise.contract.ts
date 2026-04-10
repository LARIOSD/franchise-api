import { FRANCHISE } from "../../../domain/constants/franchise.constants";
import type {
  DigimonSearchCriteria,
  FranchiseVersion,
  PokemonSearchCriteria,
  SupportedFranchise,
} from "../../../domain/entities/franchise.types";
import type { ExternalApiConfigInput } from "../../../application/dto/external-api-config.input";

export type PokemonRouteParams = Readonly<{
  franchise: typeof FRANCHISE.POKEMON;
  version: "v1";
}>;

export type DigimonRouteParams = Readonly<{
  franchise: typeof FRANCHISE.DIGIMON;
  version: "v1";
}>;

export type RawMetadataQuery = Readonly<{
  metadata: string;
  config: string;
}>;

export type GetFranchiseValidatedRequest =
  | Readonly<{
      params: PokemonRouteParams;
      query: Readonly<{
        metadata: PokemonSearchCriteria;
        config: ExternalApiConfigInput;
      }>;
    }>
  | Readonly<{
      params: DigimonRouteParams;
      query: Readonly<{
        metadata: DigimonSearchCriteria;
        config: ExternalApiConfigInput;
      }>;
    }>;

export type GetFranchiseRequestInput = Readonly<{
  params: Readonly<{
    franchise: SupportedFranchise;
    version: FranchiseVersion;
  }>;
  query: RawMetadataQuery;
}>;