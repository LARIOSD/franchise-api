import type { RequestLogEntry } from "../entities/request-log.types";

export interface RequestAuditRepository {
  save(entry: RequestLogEntry): Promise<void>;
}
