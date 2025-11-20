// Quick test to verify Supabase connection using postgres.js
import 'dotenv/config';
import postgres from 'postgres';

const connectionString = process.env.DATABASE_URL;

console.log('Testing Supabase connection...');
console.log('Connection string format:', connectionString?.replace(/:[^:@]+@/, ':****@'));

if (!connectionString) {
  console.error('❌ DATABASE_URL is not set in .env file');
  process.exit(1);
}

try {
  // Create postgres client
  const sql = postgres(connectionString, {
    max: 1,
    ssl: 'require',
    connect_timeout: 10,
  });

  console.log('Connecting to database...');
  
  // Test query
  const result = await sql`SELECT version()`;
  
  console.log('✅ Successfully connected to Supabase!');
  console.log('PostgreSQL version:', result[0].version);
  
  // Test table query
  const tables = await sql`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public'
    LIMIT 5
  `;
  
  if (tables.length > 0) {
    console.log('\n📊 Existing tables:');
    tables.forEach(t => console.log('  -', t.table_name));
  } else {
    console.log('\n📊 No tables found. Run "npm run db:push" to create tables.');
  }
  
  await sql.end({ timeout: 5 });
  
  console.log('\n✅ Connection test passed! You can now run: npm run db:push');
  process.exit(0);
} catch (error) {
  console.error('❌ Connection failed:', error.message);
  console.error('\nPossible issues:');
  console.error('1. Database password is incorrect');
  console.error('2. Project reference is wrong');
  console.error('3. Project doesn\'t exist or is paused');
  console.error('4. Network/firewall blocking connection');
  console.error('5. Special characters in password need URL encoding');
  console.error('\nPlease check DATABASE_SETUP.md for help');
  process.exit(1);
}
