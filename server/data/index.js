import { createMemoryStore } from './memory-store.js';
import { createMysqlStore } from './mysql-store.js';

/**
 * DB_DRIVER=memory is the zero-configuration default so the REST API can be
 * demonstrated without a database server. Set DB_DRIVER=mysql in .env after
 * running `npm run seed` to use the real FACET database.
 */
export function createStoreFromEnv(env = process.env) {
  const driver = (env.DB_DRIVER || 'memory').toLowerCase();
  if (driver === 'mysql') return createMysqlStore(env);
  if (driver === 'memory') return createMemoryStore();
  throw new Error(`Unknown DB_DRIVER: ${driver}`);
}

export default createStoreFromEnv;
