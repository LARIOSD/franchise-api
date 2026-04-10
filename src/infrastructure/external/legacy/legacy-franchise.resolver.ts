import { injectable, multiInject } from "inversify";
import type {
  GetFranchiseCommand,
  GetFranchiseResult,
} from "../../../application/dto/get-franchise.command";
import type {
  FranchiseResolver,
  LegacyFranchiseStrategy,
} from "../../../application/ports/franchise-resolver.port";
import { NotImplementedFranchiseError } from "../../../application/errors/application-error";
import { TYPES } from "../../../container/types";

@injectable()
export class LegacyFranchiseResolver implements FranchiseResolver {
  constructor(
    @multiInject(TYPES.LegacyFranchiseStrategy)
    private readonly strategies: ReadonlyArray<LegacyFranchiseStrategy>,
  ) {}

  async getBy(
    command: GetFranchiseCommand,
  ): Promise<GetFranchiseResult> {
    const strategy = this.strategies.find((candidate) =>
      candidate.supports(command.franchise),
    );

    if (!strategy) {
      throw new NotImplementedFranchiseError(
        `Franchise "${command.franchise}" is not implemented yet`,
      );
    }

    return strategy.getBy(command);
  }
}
