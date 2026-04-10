export const TYPES = {
  MyServer: Symbol.for("MyServer"),
  Config: Symbol.for("Config"),
  ApiRouter: Symbol.for("ApiRouter"),
  RequestAuditMiddleware: Symbol.for("RequestAuditMiddleware"),
  RateLimitMiddleware: Symbol.for("RateLimitMiddleware"),
  Logger: Symbol.for("Logger"),
  RequestAuditRepository: Symbol.for("RequestAuditRepository"),
  FranchiseResolver: Symbol.for("FranchiseResolver"),
  LegacyFranchiseStrategy: Symbol.for("LegacyFranchiseStrategy"),
  GetFranchiseUseCase: Symbol.for("GetFranchiseUseCase"),
} as const;
