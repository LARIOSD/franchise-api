import "reflect-metadata";
import type { RequestHandler, Router } from "express";
import { Container } from "inversify";
import { config } from "../../config/config";
import { TYPES } from "../../container/types";
import { ConsoleLogger, type Logger } from "../../infrastructure/logging/console-logger";
import { FranchiseController } from "../http/controllers/franchise.controller";
import { createApiRouter } from "../http/routes";
import { MyServer } from "../../server";
import { PokemonApiHttpAdapter } from "../../infrastructure/external/pokemon/pokemon-api-http.adapter";
import { DigimonApiHttpAdapter } from "../../infrastructure/external/digimon/digimon-api-http.adapter";
import { LegacyFranchiseResolver } from "../../infrastructure/external/legacy/legacy-franchise.resolver";
import { GetFranchiseUseCase } from "../../application/use-cases/get-franchise-by-version.use-case";
import { createRequestAuditMiddleware } from "../http/middlewares/request-audit.middleware";
import { createRateLimitMiddleware } from "../http/middlewares/rate-limit.middleware";
import type { RequestAuditRepository } from "../../domain/ports/request-audit-repository.port";
import type {
  FranchiseResolver,
  LegacyFranchiseStrategy,
} from "../../application/ports/franchise-resolver.port";
import type { AppConfig } from "../../config/config";
import { SqliteRequestAuditRepository } from "../../infrastructure/persistence/sqlite/sqlite-request-audit.repository";

const container = new Container();

container.bind(TYPES.Config).toConstantValue(config);
container.bind<Logger>(TYPES.Logger).to(ConsoleLogger).inSingletonScope();
container
  .bind<RequestAuditRepository>(TYPES.RequestAuditRepository)
  .to(SqliteRequestAuditRepository)
  .inSingletonScope();
container
  .bind<LegacyFranchiseStrategy>(TYPES.LegacyFranchiseStrategy)
  .to(PokemonApiHttpAdapter)
  .inSingletonScope();
container
  .bind<LegacyFranchiseStrategy>(TYPES.LegacyFranchiseStrategy)
  .to(DigimonApiHttpAdapter)
  .inSingletonScope();
container
  .bind<FranchiseResolver>(TYPES.FranchiseResolver)
  .to(LegacyFranchiseResolver)
  .inSingletonScope();
container
  .bind<GetFranchiseUseCase>(TYPES.GetFranchiseUseCase)
  .to(GetFranchiseUseCase)
  .inSingletonScope();
container.bind(FranchiseController).toSelf().inSingletonScope();
container.bind<Router>(TYPES.ApiRouter).toDynamicValue((context) => {
  const franchiseController = context.container.get(FranchiseController);
  return createApiRouter(franchiseController);
});
container.bind<RequestHandler>(TYPES.RequestAuditMiddleware).toDynamicValue((context) => {
  const requestAuditRepository = context.container.get<RequestAuditRepository>(
    TYPES.RequestAuditRepository,
  );
  const logger = context.container.get<Logger>(TYPES.Logger);

  return createRequestAuditMiddleware(requestAuditRepository, logger);
});
container.bind<RequestHandler>(TYPES.RateLimitMiddleware).toDynamicValue((context) => {
  const logger = context.container.get<Logger>(TYPES.Logger);
  const appConfig = context.container.get<AppConfig>(TYPES.Config);

  return createRateLimitMiddleware({
    logger,
    settings: appConfig.rateLimit,
  });
});
container.bind<MyServer>(TYPES.MyServer).to(MyServer).inSingletonScope();

export { container };
