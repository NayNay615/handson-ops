import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import fs from 'fs';
import path from 'path';

export const POST: RequestHandler = async () => {
	const PROD_DB = '/Users/iris/handson-data/db/handson.db';
	const DEV_DB = path.resolve('..', 'data', 'db', 'handson.db');
	const dbPath = fs.existsSync(PROD_DB) ? PROD_DB : DEV_DB;

	const PROD_BACKUPS = '/Users/iris/handson-data/backups';
	const DEV_BACKUPS = path.resolve('..', 'data', 'backups');
	const backupDir = fs.existsSync(PROD_BACKUPS) ? PROD_BACKUPS : DEV_BACKUPS;

	if (!fs.existsSync(dbPath)) {
		return json({ error: 'Database not found' }, { status: 404 });
	}

	if (!fs.existsSync(backupDir)) {
		fs.mkdirSync(backupDir, { recursive: true });
	}

	const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
	const backupName = `handson-manual-${timestamp}.db`;
	const backupPath = path.join(backupDir, backupName);

	try {
		fs.copyFileSync(dbPath, backupPath);
		return json({ success: true, name: backupName });
	} catch (e) {
		return json({ error: (e as Error).message }, { status: 500 });
	}
};
