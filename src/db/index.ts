import {drizzle} from 'drizzle-orm/node-postgres';
import {Pool, type PoolConfig} from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

function getConnectionString(): string | undefined {
  return process.env.DATABASE_URL?.trim() || process.env.POSTGRES_URL?.trim() || undefined;
}

export const isDatabaseConfigured = (): boolean => {
  if (getConnectionString()) return true;
  return Boolean(
    process.env.SQL_HOST &&
      process.env.SQL_USER &&
      process.env.SQL_PASSWORD &&
      process.env.SQL_DB_NAME,
  );
};

function buildPoolConfig(): PoolConfig {
  const connectionString = getConnectionString();
  const maxConnections = process.env.VERCEL ? 3 : 10;

  if (connectionString) {
    const isLocal =
      connectionString.includes('localhost') ||
      connectionString.includes('127.0.0.1') ||
      connectionString.includes('sslmode=disable');

    return {
      connectionString,
      ssl: isLocal ? false : {rejectUnauthorized: false},
      max: maxConnections,
      connectionTimeoutMillis: 15000,
    };
  }

  return {
    host: process.env.SQL_HOST,
    port: process.env.SQL_PORT ? Number(process.env.SQL_PORT) : undefined,
    user: process.env.SQL_USER,
    password: process.env.SQL_PASSWORD,
    database: process.env.SQL_DB_NAME,
    ssl: process.env.SQL_SSL === 'true' ? {rejectUnauthorized: false} : false,
    max: maxConnections,
    connectionTimeoutMillis: 15000,
  };
}

export const createPool = (): Pool => {
  if (!global._postgresPool) {
    global._postgresPool = new Pool(buildPoolConfig());

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

let db: ReturnType<typeof drizzle<typeof schema>>;
try {
  const pool = createPool();
  db = drizzle(pool, {schema});
} catch (err) {
  console.warn('[AI Studio] Database not connected — using mock fallback:', err);
  const noOp = {
    findMany: async () => [],
    findFirst: async () => null,
    findUnique: async () => null,
    create: async (d: {data?: unknown}) => d?.data ?? {},
    update: async (d: {data?: unknown}) => d?.data ?? {},
    delete: async () => ({}),
  };
  db = new Proxy(
    {},
    {
      get: (_target, prop) =>
        prop === 'query'
          ? new Proxy({}, {get: () => noOp})
          : async () => [],
    },
  ) as unknown as ReturnType<typeof drizzle<typeof schema>>;
}

export {db};
