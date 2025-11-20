import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from "@shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Please configure your Supabase database connection string.",
  );
}

// Create postgres connection for Supabase
// This uses the postgres.js library which is optimized for serverless and edge environments
const connectionString = process.env.DATABASE_URL;

// Configure postgres client with connection pooling
export const client = postgres(connectionString, {
  max: 10, // Maximum number of connections in the pool
  idle_timeout: 30, // Close idle connections after 30 seconds
  connect_timeout: 10, // Connection timeout in seconds
  ssl: 'require', // Require SSL for Supabase connections
  prepare: false, // Disable prepared statements for compatibility with PgBouncer
});

// Initialize Drizzle ORM with postgres.js client
export const db = drizzle(client, { schema });

// Graceful shutdown - close database connections
const shutdown = async () => {
  console.log('Closing database connections...');
  await client.end({ timeout: 5 });
  console.log('Database connections closed');
  process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// Export for backward compatibility
export const pool = client;
