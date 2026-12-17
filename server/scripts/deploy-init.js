/**
 * deploy-init.js - Render startup helper
 * Runs before the Express server. It waits for MySQL, applies schema.sql and
 * seeds only an empty database, so redeploys do not erase live appointments.
 * When DB_DRIVER=memory it does nothing.
 */
import 'dotenv/config';
import mysql from 'mysql2/promise';
import { config, dbName, seed } from './init-db.js';

const driver = (process.env.DB_DRIVER || 'memory').toLowerCase();

if (driver !== 'mysql') {
  console.log(`DB_DRIVER=${driver}; skipping MySQL initialization.`);
} else {
  const waitForMysql = async () => {
    let lastError;
    for (let attempt = 1; attempt <= 30; attempt++) {
      try {
        const connection = await mysql.createConnection({ ...config, database: dbName });
        await connection.ping();
        await connection.end();
        console.log(`MySQL is reachable (attempt ${attempt}).`);
        return;
      } catch (error) {
        lastError = error;
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }
    throw lastError;
  };

  try {
    await waitForMysql();
    await seed({ reset: false });
  } catch (error) {
    console.error('Deploy initialization failed:', error.message);
    process.exitCode = 1;
  }
}
