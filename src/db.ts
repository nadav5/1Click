import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

export type DB = Database.Database;

const MIGRATIONS: string[] = [
  `
  CREATE TABLE sessions (chat_key TEXT PRIMARY KEY, session_id TEXT NOT NULL, updated_at INTEGER NOT NULL);
  CREATE TABLE turns (
    id INTEGER PRIMARY KEY AUTOINCREMENT, chat_key TEXT NOT NULL, role TEXT NOT NULL,
    text TEXT NOT NULL, ts INTEGER NOT NULL
  );
  CREATE INDEX turns_ts ON turns(ts);
  CREATE TABLE audit (
    id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, actor TEXT NOT NULL,
    action TEXT NOT NULL, detail TEXT NOT NULL, outcome TEXT NOT NULL
  );
  CREATE TABLE facts (
    id INTEGER PRIMARY KEY AUTOINCREMENT, text TEXT NOT NULL, tag TEXT, created_at INTEGER NOT NULL
  );
  CREATE TABLE summaries (day TEXT PRIMARY KEY, summary TEXT NOT NULL, created_at INTEGER NOT NULL);
  CREATE TABLE tasks (
    id TEXT PRIMARY KEY, cron TEXT NOT NULL, prompt TEXT NOT NULL, description TEXT NOT NULL,
    chat_key TEXT NOT NULL, enabled INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL
  );
  CREATE TABLE wa_chats (
    jid TEXT PRIMARY KEY, name TEXT, is_group INTEGER NOT NULL DEFAULT 0,
    last_message_ts INTEGER NOT NULL DEFAULT 0, last_read_ts INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE wa_messages (
    id TEXT NOT NULL, chat_jid TEXT NOT NULL, sender TEXT NOT NULL, sender_name TEXT,
    from_me INTEGER NOT NULL, ts INTEGER NOT NULL, text TEXT NOT NULL, media_type TEXT,
    PRIMARY KEY (chat_jid, id)
  );
  CREATE INDEX wa_messages_ts ON wa_messages(chat_jid, ts);
  `,
];

export function openDb(file: string): DB {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  const current = db.pragma('user_version', { simple: true }) as number;
  for (let v = current; v < MIGRATIONS.length; v++) {
    db.transaction(() => {
      db.exec(MIGRATIONS[v]!);
      db.pragma(`user_version = ${v + 1}`);
    })();
  }
  return db;
}

export const now = () => Date.now();
