/**
 * app.js - Activity 5
 * Express application with a layered structure:
 *   middleware -> routers -> 404 -> error handler
 * The data store is injected, so the same app runs with the memory driver
 * (A5) or the MySQL driver (A6), and tests can supply their own store.
 */
import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import logger from './middleware/logger.js';
import notFoundHandler from './middleware/not-found.js';
import errorHandler from './middleware/error-handler.js';
import apiRoutes from './routes/index.js';
import { createMemoryStore } from './data/memory-store.js';
import { createStoreFromEnv } from './data/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLIENT_DIR = path.resolve(__dirname, '../client');

export function createApp({ store = createMemoryStore(), staticDir = CLIENT_DIR } = {}) {
  const app = express();
  app.disable('x-powered-by');

  app.use(logger);
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false }));
  app.use(cookieParser());

  app.use(express.static(staticDir, { extensions: ['html'], index: 'index.html' }));
  app.use('/api', apiRoutes(store));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

export function startServer({ port = Number(process.env.PORT) || 3000, store = createStoreFromEnv() } = {}) {
  const app = createApp({ store });
  const server = app.listen(port, () => {
    console.log(`FACET API listening on http://localhost:${server.address().port}`);
  });
  return server;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) startServer();
