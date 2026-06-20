import initSqlJs, { Database as SqlJsDatabase } from 'sql.js';
import fs from 'fs'; import path from 'path'; import { config } from '../config';

let db: SqlJsDatabase | null = null;
export function getDb() { if (!db) throw new Error('DB not init'); return db; }

export async function initDb() {
  const SQL = await initSqlJs();
  const dir = path.dirname(config.database.filename);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  db = fs.existsSync(config.database.filename)
    ? new SQL.Database(fs.readFileSync(config.database.filename))
    : new SQL.Database();
  db.run('PRAGMA foreign_keys=ON');
  return db;
}

function saveDb() { if (db) fs.writeFileSync(config.database.filename, Buffer.from(db.export())); }

export function run(sql: string, params?: unknown[]) { getDb().run(sql, params); saveDb(); }
export function get(sql: string, params?: unknown[]) { const s = getDb().prepare(sql); if (params) s.bind(params); const r = s.step() ? s.getAsObject() : undefined; s.free(); return r; }
export function all(sql: string, params?: unknown[]) { const r: Record<string, unknown>[] = []; const s = getDb().prepare(sql); if (params) s.bind(params); while (s.step()) r.push(s.getAsObject()); s.free(); return r; }
export function exec(sql: string) { getDb().exec(sql); saveDb(); }
