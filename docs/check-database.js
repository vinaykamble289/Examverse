// Check database connection and tables
import 'dotenv/config';
import postgres from 'postgres';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error('❌ DATABASE_URL is not set');
  process.exit(1);
}

console.log('Checking database...\n');

try {
  const sql = postgres(connectionString, {
    max: 1,
    ssl: 'require',
    connect_timeout: 10,
  });

  // Check connection
  const version = await sql`SELECT version()`;
  console.log('✅ Connected to database');
  console.log('PostgreSQL:', version[0].version.split(' ')[1]);
  console.log('');

  // Check tables
  const tables = await sql`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public'
    ORDER BY table_name
  `;

  console.log('📊 Tables in database:');
  if (tables.length === 0) {
    console.log('   ⚠️  No tables found!');
    console.log('');
    console.log('   Run this command to create tables:');
    console.log('   npm run db:push');
  } else {
    tables.forEach(t => {
      console.log('   ✓', t.table_name);
    });
  }
  console.log('');

  // Check if profiles table exists
  const hasProfiles = tables.some(t => t.table_name === 'profiles');
  const hasUsers = tables.some(t => t.table_name === 'users');

  if (!hasUsers) {
    console.log('❌ users table is missing!');
    console.log('   Run: npm run db:push');
  } else if (!hasProfiles) {
    console.log('⚠️  profiles table is missing!');
    console.log('   Run: npm run db:push');
  } else {
    console.log('✅ All required tables exist');
  }

  await sql.end({ timeout: 5 });
  process.exit(0);
} catch (error) {
  console.error('❌ Error:', error.message);
  process.exit(1);
}
