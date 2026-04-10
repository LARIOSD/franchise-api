import type {
  GetFranchiseCommand,
  GetFranchiseResult,
} from "../dto/get-franchise.command";
import type { SupportedFranchise } from "../../domain/entities/franchise.types";

export interface LegacyFranchiseStrategy {
  supports(franchise: SupportedFranchise): boolean;
  getBy(command: GetFranchiseCommand): Promise<GetFranchiseResult>;
}

export interface FranchiseResolver {
  getBy(command: GetFranchiseCommand): Promise<GetFranchiseResult>;
}
