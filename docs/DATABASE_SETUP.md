# Database Setup with Supabase

## ✅ Supabase Integration Complete

Your project is now properly configured to use Supabase with:
- ✅ Supabase client library installed
- ✅ Server-side and client-side Supabase clients
- ✅ Drizzle ORM configured for Supabase
- ✅ Connection pooling optimized
- ✅ Migration scripts ready

## 🔑 Get Your Database Password

### Step 1: Access Supabase Dashboard

1. Go to: https://supabase.com/dashboard
2. Login to your account
3. Select your project: **zmgbtexcicyivkwberoe**

### Step 2: Get Database Password

**Option A: Find existing password**
- Check your email for the project creation confirmation
- Look for saved passwords in your password manager

**Option B: Reset password (recommended)**
1. In Supabase Dashboard, click **Settings** (⚙️)
2. Click **Database** in the left menu
3. Scroll to **Database password** section
4. Click **"Reset database password"**
5. Enter a new strong password
6. **IMPORTANT:** Copy and save this password!
7. Click **"Reset password"**

### Step 3: Update Environment Variables

Open your `.env` file and replace `[YOUR-PASSWORD]` in both connection strings:

```env
# Replace [YOUR-PASSWORD] with your actual password
DATABASE_URL=postgresql://postgres.zmgbtexcicyivkwberoe:YOUR_ACTUAL_PASSWORD@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true

DIRECT_URL=postgresql://postgres.zmgbtexcicyivkwberoe:YOUR_ACTUAL_PASSWORD@aws-0-ap-south-1.pooler.supabase.com:5432/postgres
```

**Example:**
```env
DATABASE_URL=postgresql://postgres.zmgbtexcicyivkwberoe:MySecurePass123@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true

DIRECT_URL=postgresql://postgres.zmgbtexcicyivkwberoe:MySecurePass123@aws-0-ap-south-1.pooler.supabase.com:5432/postgres
```

## 🗄️ Database Migration

### Understanding the Connection Strings

**DATABASE_URL** (Port 6543 - Connection Pooler)
- Used for runtime database queries
- Uses PgBouncer for connection pooling
- Better performance for many concurrent connections
- Used by your application

**DIRECT_URL** (Port 5432 - Direct Connection)
- Used for database migrations
- Direct connection to PostgreSQL
- Required for schema changes
- Used by Drizzle Kit

### Migration Commands

#### 1. Generate Migration Files
Creates SQL migration files from your schema:
```bash
npm run db:generate
```

This will:
- Read your schema from `shared/schema.ts`
- Generate SQL migration files in `migrations/` folder
- Create timestamped migration files

#### 2. Push Schema Directly (Recommended for Development)
Pushes your schema directly to the database without generating migration files:
```bash
npm run db:push
```

This will:
- Read your schema from `shared/schema.ts`
- Compare with current database state
- Apply changes directly
- ✅ **Use this for quick development**

#### 3. Apply Migrations (Production)
Applies generated migration files:
```bash
npm run db:migrate
```

This will:
- Read migration files from `migrations/` folder
- Apply them in order
- Track applied migrations
- ✅ **Use this for production deployments**

#### 4. Open Drizzle Studio
Visual database browser:
```bash
npm run db:studio
```

Opens a web interface at `https://local.drizzle.studio` to:
- Browse your tables
- View and edit data
- Run queries
- Inspect schema

#### 5. Drop Migration
Remove a migration:
```bash
npm run db:drop
```

## 🚀 Quick Start

### For First-Time Setup:

```bash
# 1. Test connection
npm run test:db

# 2. Push schema to database
npm run db:push

# 3. Start development server
npm run dev
```

### Expected Output:

```bash
$ npm run db:push

> drizzle-kit push

Using 'pg' driver for database querying
[✓] Pulling schema from database...
[✓] Changes applied successfully!
```

## 📊 Database Schema

Your database will have these tables:

### Core Tables
- **users** - User accounts (students, teachers, admins)
- **exams** - Exam definitions
- **questions** - Question bank
- **exam_questions** - Questions assigned to exams
- **exam_attempts** - Student exam attempts
- **answers** - Student answers
- **proctoring_logs** - Proctoring events
- **payments** - Payment records
- **certificates** - Generated certificates

### Relationships
- Users → Exam Attempts (one-to-many)
- Exams → Questions (many-to-many through exam_questions)
- Exam Attempts → Answers (one-to-many)
- Exam Attempts → Proctoring Logs (one-to-many)

## 🔒 Security Features

### Row Level Security (RLS)
Supabase supports RLS for fine-grained access control. To enable:

1. Go to Supabase Dashboard → Database → Tables
2. Select a table
3. Enable RLS
4. Add policies

Example policy (students can only see their own attempts):
```sql
CREATE POLICY "Students can view own attempts"
ON exam_attempts
FOR SELECT
USING (auth.uid() = user_id);
```

### Connection Security
- ✅ SSL/TLS encryption enabled
- ✅ Connection pooling for performance
- ✅ Service role key for admin operations
- ✅ Anon key for client operations

## 🛠️ Troubleshooting

### Error: "password authentication failed"
**Solution:**
1. Reset your password in Supabase Dashboard
2. Update both `DATABASE_URL` and `DIRECT_URL` in `.env`
3. Make sure there are no extra spaces

### Error: "ENOTFOUND"
**Solution:**
1. Check your internet connection
2. Verify the project reference is correct: `zmgbtexcicyivkwberoe`
3. Check if project is paused in Supabase Dashboard

### Error: "too many connections"
**Solution:**
1. Use `DATABASE_URL` (port 6543) for queries - it has connection pooling
2. Close unused connections
3. Restart your application

### Error: "relation does not exist"
**Solution:**
1. Run `npm run db:push` to create tables
2. Check if migrations were applied successfully
3. Verify you're connected to the correct database

### Special Characters in Password
If your password contains special characters, URL encode them:
- `@` → `%40`
- `#` → `%23`
- `$` → `%24`
- `%` → `%25`
- `&` → `%26`

## 📈 Best Practices

### Development
1. Use `npm run db:push` for quick schema changes
2. Test changes locally first
3. Use Drizzle Studio to inspect data
4. Keep `.env` file secure (never commit)

### Production
1. Use `npm run db:generate` to create migration files
2. Review generated SQL before applying
3. Use `npm run db:migrate` to apply migrations
4. Keep migration files in version control
5. Test migrations on staging first

### Performance
1. Use connection pooler (port 6543) for queries
2. Use direct connection (port 5432) only for migrations
3. Close connections when done
4. Monitor connection pool usage

## 🔄 Migration Workflow

### Adding a New Table

1. **Update Schema**
   ```typescript
   // shared/schema.ts
   export const newTable = pgTable('new_table', {
     id: serial('id').primaryKey(),
     name: text('name').notNull(),
   });
   ```

2. **Generate Migration** (Production)
   ```bash
   npm run db:generate
   ```

3. **Or Push Directly** (Development)
   ```bash
   npm run db:push
   ```

4. **Verify Changes**
   ```bash
   npm run db:studio
   ```

### Modifying Existing Table

1. Update schema in `shared/schema.ts`
2. Run `npm run db:push` (dev) or `npm run db:generate` (prod)
3. Review changes carefully
4. Apply and test

## 📚 Additional Resources

- **Supabase Docs:** https://supabase.com/docs
- **Drizzle ORM Docs:** https://orm.drizzle.team
- **PostgreSQL Docs:** https://www.postgresql.org/docs/
- **Connection Pooling:** https://supabase.com/docs/guides/database/connecting-to-postgres#connection-pooler

## ✅ Verification Checklist

Before starting development:

- [ ] Database password updated in `.env`
- [ ] `npm run test:db` succeeds
- [ ] `npm run db:push` completes successfully
- [ ] `npm run dev` starts without errors
- [ ] Can register a new user
- [ ] Can login successfully
- [ ] Data persists in Supabase

## 🎉 You're Ready!

Once all checks pass, your database is properly configured and you can start developing!

```bash
npm run dev
```

Open http://localhost:5000 and start building! 🚀
