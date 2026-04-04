import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const OPS_DB_DIR = path.resolve('data');
const OPS_DB_PATH = path.join(OPS_DB_DIR, 'ops.db');

// Ensure data directory exists
if (!fs.existsSync(OPS_DB_DIR)) {
	fs.mkdirSync(OPS_DB_DIR, { recursive: true });
}

// Dashboard's own database for ops data
export const opsDb = new Database(OPS_DB_PATH);
opsDb.pragma('journal_mode = WAL');
opsDb.pragma('foreign_keys = ON');

// Initialize schema
export function initOpsDb() {
	opsDb.exec(`
		CREATE TABLE IF NOT EXISTS restart_log (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			timestamp TEXT NOT NULL DEFAULT (datetime('now')),
			restart_number INTEGER,
			commit_hash TEXT,
			commit_message TEXT,
			triggered_by TEXT DEFAULT 'manual',
			notes TEXT
		);

		CREATE TABLE IF NOT EXISTS error_log (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			timestamp TEXT NOT NULL DEFAULT (datetime('now')),
			user_id TEXT,
			user_email TEXT,
			endpoint TEXT,
			error_message TEXT,
			stack_trace TEXT,
			request_body TEXT,
			resolved INTEGER DEFAULT 0,
			notes TEXT
		);

		CREATE TABLE IF NOT EXISTS api_usage (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			timestamp TEXT NOT NULL DEFAULT (datetime('now')),
			provider TEXT,
			endpoint TEXT,
			tokens_in INTEGER DEFAULT 0,
			tokens_out INTEGER DEFAULT 0,
			cost_estimate REAL DEFAULT 0,
			success INTEGER DEFAULT 1,
			latency_ms INTEGER DEFAULT 0,
			user_id TEXT
		);

		CREATE TABLE IF NOT EXISTS daily_stats (
			date TEXT PRIMARY KEY,
			total_users INTEGER DEFAULT 0,
			new_users INTEGER DEFAULT 0,
			active_users INTEGER DEFAULT 0,
			total_assets INTEGER DEFAULT 0,
			api_calls INTEGER DEFAULT 0,
			api_cost REAL DEFAULT 0,
			errors INTEGER DEFAULT 0
		);

		CREATE TABLE IF NOT EXISTS user_notes (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			user_id TEXT NOT NULL,
			note TEXT NOT NULL,
			created_at TEXT NOT NULL DEFAULT (datetime('now'))
		);

		CREATE TABLE IF NOT EXISTS alert_rules (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			name TEXT NOT NULL,
			condition_type TEXT NOT NULL,
			threshold INTEGER NOT NULL,
			window_minutes INTEGER NOT NULL DEFAULT 5,
			destination TEXT NOT NULL DEFAULT 'log',
			destination_url TEXT,
			enabled INTEGER DEFAULT 1,
			created_at TEXT NOT NULL DEFAULT (datetime('now'))
		);

		CREATE TABLE IF NOT EXISTS alert_history (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			rule_id INTEGER,
			timestamp TEXT NOT NULL DEFAULT (datetime('now')),
			message TEXT,
			FOREIGN KEY (rule_id) REFERENCES alert_rules(id)
		);

		CREATE TABLE IF NOT EXISTS app_settings (
			key TEXT PRIMARY KEY,
			value TEXT NOT NULL,
			updated_at TEXT NOT NULL DEFAULT (datetime('now'))
		);

		CREATE TABLE IF NOT EXISTS feedback (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			timestamp TEXT NOT NULL DEFAULT (datetime('now')),
			user_id TEXT,
			user_email TEXT,
			message TEXT NOT NULL,
			read INTEGER DEFAULT 0,
			addressed INTEGER DEFAULT 0,
			notes TEXT
		);

		CREATE TABLE IF NOT EXISTS feature_usage (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			timestamp TEXT NOT NULL DEFAULT (datetime('now')),
			user_id TEXT,
			feature TEXT NOT NULL,
			metadata TEXT
		);

		CREATE TABLE IF NOT EXISTS perf_log (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			timestamp TEXT NOT NULL DEFAULT (datetime('now')),
			endpoint TEXT NOT NULL,
			method TEXT,
			duration_ms REAL NOT NULL,
			status_code INTEGER,
			user_id TEXT
		);
	`);
}

initOpsDb();
