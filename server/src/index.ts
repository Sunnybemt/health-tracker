import { createApp } from './app'; import { config } from './config'; import { initDb, exec, get } from './db/connection';
import { seedIfEmpty } from './db/seed';

const SCHEMA = `
CREATE TABLE IF NOT EXISTS user_profile (
  id TEXT PRIMARY KEY, goal TEXT DEFAULT 'maintain', daily_calories INTEGER DEFAULT 2000,
  height REAL, target_weight REAL, age INTEGER, gender TEXT DEFAULT '',
  identity TEXT DEFAULT '', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS body_records (
  id TEXT PRIMARY KEY, date TEXT NOT NULL, weight REAL, height REAL,
  sleep_hours REAL, metrics TEXT DEFAULT '{}', note TEXT, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS custom_metrics (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, unit TEXT DEFAULT '', type TEXT DEFAULT 'number', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS ai_conversations (
  id TEXT PRIMARY KEY, role TEXT NOT NULL, content TEXT NOT NULL,
  extra TEXT, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS food_library (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL,
  calories_per_100g REAL, protein REAL, carbs REAL, fat REAL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS knowledge_cards (
  id TEXT PRIMARY KEY, title TEXT NOT NULL, content TEXT NOT NULL,
  category TEXT NOT NULL, source TEXT, verified INTEGER DEFAULT 0, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS knowledge_favorites (
  id TEXT PRIMARY KEY, card_id TEXT NOT NULL, created_at TEXT NOT NULL,
  FOREIGN KEY (card_id) REFERENCES knowledge_cards(id) ON DELETE CASCADE
);
`;

async function main() {
  console.log('🏋️ Starting Health Tracker...');
  await initDb(); exec(SCHEMA);
  try { exec('ALTER TABLE user_profile ADD COLUMN identity TEXT DEFAULT \'\''); } catch {}
  try { exec('ALTER TABLE user_profile ADD COLUMN age INTEGER'); } catch {}
  try { exec('ALTER TABLE user_profile ADD COLUMN gender TEXT DEFAULT \'\''); } catch {}
  seedIfEmpty(); console.log('[DB] Ready');
  const app = createApp();
  app.listen(config.port, () => console.log(`✅ http://localhost:${config.port}`));
}
main().catch(e => { console.error(e); process.exit(1); });
