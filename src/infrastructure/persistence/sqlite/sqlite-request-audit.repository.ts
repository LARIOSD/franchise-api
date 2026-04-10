import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync, type StatementSync } from "node:sqlite";
import { inject, injectable } from "inversify";
import type { RequestLogEntry } from "../../../domain/entities/request-log.types";
import type { RequestAuditRepository } from "../../../domain/ports/request-audit-repository.port";
import { TYPES } from "../../../container/types";
import type { AppConfig } from "../../../config/config";

@injectable()
export class SqliteRequestAuditRepository implements RequestAuditRepository {
  private readonly database: DatabaseSync;
  private readonly insertStatement: StatementSync;

  constructor(@inject(TYPES.Config) config: AppConfig) {
    const databasePath = config.database.sqliteDbPath;

    mkdirSync(dirname(databasePath), { recursive: true });

    this.database = new DatabaseSync(databasePath, {
      timeout: 5000,
    });

    this.configureJournalMode();

    this.database.exec(`
      CREATE TABLE IF NOT EXISTS franchise_request_audit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        franchise TEXT NULL CHECK (length(franchise) <= 50),
        version TEXT NULL CHECK (length(version) <= 10),
        metadata TEXT CHECK (json_valid(metadata)),
        requested_at INTEGER NOT NULL DEFAULT (strftime('%s','now')),
        status TEXT NOT NULL CHECK (status IN ('success', 'fail')),
        http_status INTEGER NOT NULL,
        error_message TEXT
      );
      CREATE INDEX IF NOT EXISTS idx_franchise_request_audit_logs_requested_at
      ON franchise_request_audit_logs (requested_at);
    `);

    this.insertStatement = this.database.prepare(`
      INSERT INTO franchise_request_audit_logs (
        franchise,
        version,
        metadata,
        requested_at,
        status,
        http_status,
        error_message
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
  }

  public async save(entry: RequestLogEntry): Promise<void> {
    this.insertStatement.run(
      entry.franchise,
      entry.version,
      this.serializeMetadata(entry.metadata),
      entry.timestamp,
      entry.status,
      entry.httpStatus,
      entry.errorMessage,
    );
  }

  private serializeMetadata(metadata: unknown | null): string | null {
    if (metadata === null) {
      return null;
    }

    return JSON.stringify(metadata);
  }

  private configureJournalMode(): void {
    try {
      this.database.exec("PRAGMA journal_mode = WAL;");
    } catch {
      // Docker bind mounts on Windows may reject WAL sidecar files.
      this.database.exec("PRAGMA journal_mode = DELETE;");
    }
  }
}
