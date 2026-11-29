import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const dbPath = path.resolve(process.env.DATABASE_PATH || './database/wvdh.sqlite');
const dbDir = path.dirname(dbPath);
const backupDir = path.join(dbDir, 'backups');

fs.mkdirSync(dbDir, { recursive: true });
fs.mkdirSync(backupDir, { recursive: true });

export const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.pragma('busy_timeout = 5000');

export function initializeDatabase(): void {
  const schemaPath = path.resolve('./database/schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schemaSql);

  const existingMigration = db
    .prepare('SELECT version FROM schema_migrations WHERE version = 1')
    .get();
  if (!existingMigration) {
    db.prepare('INSERT INTO schema_migrations (version, name) VALUES (?, ?)').run(
      1,
      'initial_wvdh_schema'
    );
  }
}

export function getDatabasePath(): string {
  return dbPath;
}

export function getBackupDirectory(): string {
  return backupDir;
}

export async function createDatabaseBackup(): Promise<{ filename: string; sizeBytes: number; createdAt: string }> {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `wvdh-backup-${stamp}.sqlite`;
  const target = path.join(backupDir, filename);
  await db.backup(target);
  const stat = fs.statSync(target);
  return {
    filename,
    sizeBytes: stat.size,
    createdAt: new Date().toISOString(),
  };
}

export function listDatabaseBackups(): Array<{ filename: string; sizeBytes: number; createdAt: string }> {
  if (!fs.existsSync(backupDir)) return [];
  return fs
    .readdirSync(backupDir)
    .filter((f) => f.endsWith('.sqlite'))
    .map((filename) => {
      const stat = fs.statSync(path.join(backupDir, filename));
      return {
        filename,
        sizeBytes: stat.size,
        createdAt: stat.mtime.toISOString(),
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function recordAuditLog(params: {
  actorUserId?: number | null;
  actorEmail?: string | null;
  actorRole?: string | null;
  action: string;
  entityType: string;
  entityId?: string | number | null;
  details?: Record<string, unknown>;
  ipAddress?: string | null;
}): void {
  db.prepare(
    `INSERT INTO audit_logs (actor_user_id, actor_email, actor_role, action, entity_type, entity_id, details_json, ip_address)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    params.actorUserId ?? null,
    params.actorEmail ?? null,
    params.actorRole ?? null,
    params.action,
    params.entityType,
    params.entityId != null ? String(params.entityId) : null,
    params.details ? JSON.stringify(params.details) : null,
    params.ipAddress ?? null
  );
}
