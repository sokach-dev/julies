import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';

// This is a singleton pattern to ensure we only have one database connection.
let db: Database | null = null;

export async function getDb() {
  if (db) {
    return db;
  }

  // Use verbose mode for more detailed error messages during development.
  const sqlite3Verbose = sqlite3.verbose();

  db = await open({
    filename: './flomo.db', // The database file will be in the project root.
    driver: sqlite3Verbose.Database,
  });

  // Run table creation script on initial connection.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS memos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  return db;
}
