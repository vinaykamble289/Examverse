// Test Database Connection Script
import 'dotenv/config';
import postgres from 'postgres';

const connectionString = process.env.DATABASE_URL;

console.log('Testing database connection...');
console.log('Connection string:', connectionString ? 'Set ✓' : 'Not set ✗');

if (!connectionString) {
  console.error('❌ DATABASE_URL is not set');
  console.error('Please set DATABASE_URL in your .env file');
  process.exit(1);
}

try {
  const sql = postgres(connectionString, {
    max: 1,
    ssl: 'require',
    connect_timeout: 10,
  });

  console.log('Connecting...');
  const result = await sql`SELECT version()`;
  
  console.log('✅ Connection successful!');
  console.log('Database:', result[0].version);
  
  await sql.end({ timeout: 5 });
  process.exit(0);
} catch (error) {
  console.error('❌ Connection failed:', error.message);
  process.exit(1);
}
