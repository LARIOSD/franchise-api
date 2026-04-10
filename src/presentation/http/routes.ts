import { Router } from "express";
import type { FranchiseController } from "./controllers/franchise.controller";
import { validateSchema } from "./middlewares/validate-schema.middleware";
import { getFranchiseSchema } from "./schemas/get-franchise.schema";

export function createApiRouter(franchiseController: FranchiseController): Router {
  const appRouter = Router();

  appRouter.get(
    "/:franchise/:version",
    validateSchema(getFranchiseSchema),
    franchiseController.getByFranchise.bind(franchiseController),
  );

  return appRouter;
}
