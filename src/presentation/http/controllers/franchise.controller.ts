import type { Request, Response } from "express";
import { inject, injectable } from "inversify";
import type { Logger } from "../../../infrastructure/logging/console-logger";
import { TYPES } from "../../../container/types";
import {
  GetFranchiseUseCase,
} from "../../../application/use-cases/get-franchise-by-version.use-case";
import type { ValidationLocals } from "../middlewares/validate-schema.middleware";
import { toErrorResponse } from "../errors/response-errors";
import {
  buildErrorResponse,
  getErrorRequestContext,
} from "../errors/error-response";
import { buildCommand } from "../mappers/franchise-request.mapper";
import { GetFranchiseValidatedRequest } from "../contract/get-franchise.contract";

@injectable()
export class FranchiseController {
  constructor(
    @inject(TYPES.Logger) private readonly logger: Logger,
    @inject(TYPES.GetFranchiseUseCase)
    private readonly getFranchiseUseCase: GetFranchiseUseCase,
  ) {}
  async getByFranchise(
    req: Request,
    res: Response<unknown, ValidationLocals>,
  ): Promise<void> {
    try {
      const validatedRequest = res.locals.validated as GetFranchiseValidatedRequest;
      const command = buildCommand(validatedRequest);

      const result = await this.getFranchiseUseCase.execute(command);

      res.status(200).json(result);

    } catch (error: unknown) {
      const response = toErrorResponse(error);
      res.locals.auditErrorMessage = response.message;
      const errorPayload = buildErrorResponse({
        error: response,
        context: getErrorRequestContext(
          req,
          res.locals.validated as GetFranchiseValidatedRequest | undefined,
        ),
      });

      if (response.shouldLog) {
        this.logger.error("Unexpected error in franchise controller", error);
      }

      res.status(response.status).json(errorPayload);
    }
  }
}
