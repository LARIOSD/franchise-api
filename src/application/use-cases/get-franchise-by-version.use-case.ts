import { inject, injectable } from "inversify";
import { TYPES } from "../../container/types";
import type {
  GetFranchiseCommand,
  GetFranchiseResult,
} from "../dto/get-franchise.command";
import type { FranchiseResolver } from "../ports/franchise-resolver.port";

@injectable()
export class GetFranchiseUseCase {
  constructor(
    @inject(TYPES.FranchiseResolver)
    private readonly franchiseResolver: FranchiseResolver,
  ) {}

  async execute(command: GetFranchiseCommand): Promise<GetFranchiseResult> {
    return this.franchiseResolver.getBy(command);
  }
}
