import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// HandsOn production database path (read-only)
// On production Mac: /Users/iris/handson-data/db/handson.db
// On dev Windows: look for local data/db/handson.db
const PROD_DB_PATH = '/Users/iris/handson-data/db/handson.db';
const DEV_DB_PATH = path.resolve('..', 'data', 'db', 'handson.db');

function getHandsOnDbPath(): string {
	if (fs.existsSync(PROD_DB_PATH)) return PROD_DB_PATH;
	if (fs.existsSync(DEV_DB_PATH)) return DEV_DB_PATH;
	throw new Error(`HandsOn database not found at ${PROD_DB_PATH} or ${DEV_DB_PATH}`);
}

let _handsonDb: Database.Database | null = null;

export function getHandsOnDb(): Database.Database {
	if (!_handsonDb) {
		const dbPath = getHandsOnDbPath();
		_handsonDb = new Database(dbPath, { readonly: true });
		_handsonDb.pragma('journal_mode = WAL');
	}
	return _handsonDb;
}

// Helper to safely query - returns empty array if DB not available
export function safeQuery<T>(fn: (db: Database.Database) => T, fallback: T): T {
	try {
		const db = getHandsOnDb();
		return fn(db);
	} catch (e) {
		console.warn('HandsOn DB query failed:', (e as Error).message);
		return fallback;
	}
}

// --- User queries ---

export function getTotalUsers(): number {
	return safeQuery(
		(db) => (db.prepare('SELECT COUNT(*) as count FROM auth_users WHERE deleted_at IS NULL').get() as any)?.count ?? 0,
		0
	);
}

export function getNewUsersThisWeek(): number {
	return safeQuery(
		(db) =>
			(db.prepare("SELECT COUNT(*) as count FROM auth_users WHERE deleted_at IS NULL AND created_at >= datetime('now', '-7 days')").get() as any)?.count ?? 0,
		0
	);
}

export function getNewUsersThisMonth(): number {
	return safeQuery(
		(db) =>
			(db.prepare("SELECT COUNT(*) as count FROM auth_users WHERE deleted_at IS NULL AND created_at >= datetime('now', '-30 days')").get() as any)?.count ?? 0,
		0
	);
}

export function getActiveUsers(days: number = 7): number {
	return safeQuery(
		(db) =>
			(db.prepare(`SELECT COUNT(*) as count FROM auth_users WHERE deleted_at IS NULL AND updated_at >= datetime('now', '-${days} days')`).get() as any)?.count ?? 0,
		0
	);
}

export function getAllUsers(): any[] {
	return safeQuery(
		(db) =>
			db.prepare(`
				SELECT u.id, u.name, u.email, u.image, u.created_at, u.updated_at,
					(SELECT COUNT(*) FROM assets WHERE user_id = u.id AND deleted_at IS NULL) as asset_count,
					(SELECT provider FROM auth_accounts WHERE "userId" = u.id LIMIT 1) as provider
				FROM auth_users u
				WHERE u.deleted_at IS NULL
				ORDER BY u.created_at DESC
			`).all(),
		[]
	);
}

export function getUserById(userId: string): any {
	return safeQuery(
		(db) =>
			db.prepare(`
				SELECT u.id, u.name, u.email, u.image, u.created_at, u.updated_at,
					(SELECT provider FROM auth_accounts WHERE "userId" = u.id LIMIT 1) as provider
				FROM auth_users u
				WHERE u.id = ? AND u.deleted_at IS NULL
			`).get(userId),
		null
	);
}

export function getUserAssets(userId: string): any[] {
	return safeQuery(
		(db) =>
			db.prepare(`
				SELECT id, name, type, make, model, year, created_at
				FROM assets
				WHERE user_id = ? AND deleted_at IS NULL
				ORDER BY created_at DESC
			`).all(userId),
		[]
	);
}

export function getSignupsByProvider(): any[] {
	return safeQuery(
		(db) =>
			db.prepare(`
				SELECT COALESCE(a.provider, 'email') as provider, COUNT(*) as count
				FROM auth_users u
				LEFT JOIN auth_accounts a ON a."userId" = u.id
				WHERE u.deleted_at IS NULL
				GROUP BY provider
				ORDER BY count DESC
			`).all(),
		[]
	);
}

export function getSignupsByMonth(): any[] {
	return safeQuery(
		(db) =>
			db.prepare(`
				SELECT strftime('%Y-%m', created_at) as month, COUNT(*) as count
				FROM auth_users
				WHERE deleted_at IS NULL
				GROUP BY month
				ORDER BY month
			`).all(),
		[]
	);
}

// --- Asset queries ---

export function getTotalAssets(): number {
	return safeQuery(
		(db) => (db.prepare('SELECT COUNT(*) as count FROM assets WHERE deleted_at IS NULL').get() as any)?.count ?? 0,
		0
	);
}

export function getAssetsByType(): any[] {
	return safeQuery(
		(db) =>
			db.prepare(`
				SELECT type, COUNT(*) as count
				FROM assets
				WHERE deleted_at IS NULL
				GROUP BY type
				ORDER BY count DESC
			`).all(),
		[]
	);
}

export function getAssetsByMonth(): any[] {
	return safeQuery(
		(db) =>
			db.prepare(`
				SELECT strftime('%Y-%m', created_at) as month, COUNT(*) as count
				FROM assets
				WHERE deleted_at IS NULL
				GROUP BY month
				ORDER BY month
			`).all(),
		[]
	);
}

export function getAvgAssetsPerUser(): number {
	return safeQuery(
		(db) => {
			const result = db.prepare(`
				SELECT ROUND(AVG(cnt), 1) as avg
				FROM (SELECT COUNT(*) as cnt FROM assets WHERE deleted_at IS NULL GROUP BY user_id)
			`).get() as any;
			return result?.avg ?? 0;
		},
		0
	);
}

export function getAvgWorkPerAssetType(): any[] {
	return safeQuery(
		(db) =>
			db.prepare(`
				SELECT a.type, ROUND(AVG(work_count), 1) as avg_work
				FROM assets a
				LEFT JOIN (
					SELECT asset_id, COUNT(*) as work_count
					FROM service_logs
					GROUP BY asset_id
				) s ON s.asset_id = a.id
				WHERE a.deleted_at IS NULL
				GROUP BY a.type
				ORDER BY avg_work DESC
			`).all(),
		[]
	);
}

export function getPhotoCount(): number {
	return safeQuery(
		(db) => (db.prepare('SELECT COUNT(*) as count FROM asset_photos').get() as any)?.count ?? 0,
		0
	);
}

export function getDocumentCount(): number {
	return safeQuery(
		(db) => (db.prepare('SELECT COUNT(*) as count FROM asset_documents').get() as any)?.count ?? 0,
		0
	);
}

// --- AI usage queries (from HandsOn's ai_usage table) ---

export function getAIUsageStats(period: string = 'today'): any {
	let dateFilter = '';
	switch (period) {
		case 'today':
			dateFilter = "AND timestamp >= datetime('now', 'start of day')";
			break;
		case 'week':
			dateFilter = "AND timestamp >= datetime('now', '-7 days')";
			break;
		case 'month':
			dateFilter = "AND timestamp >= datetime('now', '-30 days')";
			break;
		default:
			dateFilter = '';
	}

	return safeQuery(
		(db) =>
			db.prepare(`
				SELECT
					COUNT(*) as total_calls,
					SUM(CASE WHEN tokens_in > 0 OR tokens_out > 0 THEN 1 ELSE 0 END) as successful_calls,
					SUM(tokens_in) as total_tokens_in,
					SUM(tokens_out) as total_tokens_out,
					SUM(estimated_cost) as total_cost
				FROM ai_usage
				WHERE 1=1 ${dateFilter}
			`).get(),
		{ total_calls: 0, successful_calls: 0, total_tokens_in: 0, total_tokens_out: 0, total_cost: 0 }
	);
}

export function getAIUsageByEndpoint(period: string = 'today'): any[] {
	let dateFilter = '';
	switch (period) {
		case 'today':
			dateFilter = "AND timestamp >= datetime('now', 'start of day')";
			break;
		case 'week':
			dateFilter = "AND timestamp >= datetime('now', '-7 days')";
			break;
		case 'month':
			dateFilter = "AND timestamp >= datetime('now', '-30 days')";
			break;
		default:
			dateFilter = '';
	}

	return safeQuery(
		(db) =>
			db.prepare(`
				SELECT endpoint, COUNT(*) as calls, SUM(tokens_in) as tokens_in,
					SUM(tokens_out) as tokens_out, SUM(estimated_cost) as cost
				FROM ai_usage
				WHERE 1=1 ${dateFilter}
				GROUP BY endpoint
				ORDER BY calls DESC
			`).all(),
		[]
	);
}

export function getAIUsageByDay(days: number = 30): any[] {
	return safeQuery(
		(db) =>
			db.prepare(`
				SELECT date(timestamp) as day, COUNT(*) as calls,
					SUM(estimated_cost) as cost
				FROM ai_usage
				WHERE timestamp >= datetime('now', '-${days} days')
				GROUP BY day
				ORDER BY day
			`).all(),
		[]
	);
}

export function getAITopUsers(limit: number = 10): any[] {
	return safeQuery(
		(db) =>
			db.prepare(`
				SELECT au.user_id, u.name, u.email, COUNT(*) as calls,
					SUM(au.estimated_cost) as total_cost
				FROM ai_usage au
				LEFT JOIN auth_users u ON u.id = au.user_id
				WHERE au.timestamp >= datetime('now', '-30 days')
				GROUP BY au.user_id
				ORDER BY calls DESC
				LIMIT ?
			`).all(limit),
		[]
	);
}

export function getRecentAICalls(limit: number = 50): any[] {
	return safeQuery(
		(db) =>
			db.prepare(`
				SELECT au.*, u.name as user_name, u.email as user_email
				FROM ai_usage au
				LEFT JOIN auth_users u ON u.id = au.user_id
				ORDER BY au.timestamp DESC
				LIMIT ?
			`).all(limit),
		[]
	);
}

// --- Request log queries ---

export function getRequestStats(period: string = 'today'): any {
	let dateFilter = '';
	switch (period) {
		case 'today':
			dateFilter = "AND timestamp >= datetime('now', 'start of day')";
			break;
		case 'week':
			dateFilter = "AND timestamp >= datetime('now', '-7 days')";
			break;
		default:
			dateFilter = '';
	}

	return safeQuery(
		(db) =>
			db.prepare(`
				SELECT COUNT(*) as total_requests,
					AVG(duration_ms) as avg_duration,
					SUM(CASE WHEN status_code >= 500 THEN 1 ELSE 0 END) as errors
				FROM request_log
				WHERE 1=1 ${dateFilter}
			`).get(),
		{ total_requests: 0, avg_duration: 0, errors: 0 }
	);
}

// --- Recent activity ---

export function getRecentSignups(limit: number = 10): any[] {
	return safeQuery(
		(db) =>
			db.prepare(`
				SELECT id, name, email, created_at
				FROM auth_users
				WHERE deleted_at IS NULL
				ORDER BY created_at DESC
				LIMIT ?
			`).all(limit),
		[]
	);
}

export function getRecentAssets(limit: number = 10): any[] {
	return safeQuery(
		(db) =>
			db.prepare(`
				SELECT a.id, a.name, a.type, a.created_at, u.name as user_name
				FROM assets a
				LEFT JOIN auth_users u ON u.id = a.user_id
				WHERE a.deleted_at IS NULL
				ORDER BY a.created_at DESC
				LIMIT ?
			`).all(limit),
		[]
	);
}

export function getDbSize(): number {
	return safeQuery(
		(db) => {
			const result = db.prepare("SELECT page_count * page_size as size FROM pragma_page_count(), pragma_page_size()").get() as any;
			return result?.size ?? 0;
		},
		0
	);
}
