# Supabase Migration Guide

## Quick Setup Steps

### 1. Create Supabase Project
1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Click "New Project"
3. Choose your organization
4. Enter project name: `examverse`
5. Create a strong database password (save this!)
6. Select your region
7. Click "Create new project"

### 2. Get Database Connection String
1. Go to Project Settings (gear icon)
2. Click "Database" in the sidebar
3. Scroll to "Connection string"
4. Select "URI" format
5. Copy the connection string
6. Replace `[YOUR-PASSWORD]` with your actual database password

### 3. Update Environment Variables
Update your `.env` file:
```env
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres
```

### 4. Push Database Schema
Run the migration command:
```bash
npm run db:push
```

This will create all necessary tables in your Supabase database.

### 5. Verify Connection
Start your development server:
```bash
npm run dev
```

If everything is configured correctly, the server should start without database connection errors.

## What Changed

### Removed
- All Replit-specific configuration files (`.replit`)
- Replit Vite plugins from `package.json`
- Replit plugin imports from `vite.config.ts`

### Updated
- Database configuration in `server/db.ts` optimized for Supabase
- Environment variable examples updated with Supabase format
- README.md completed with full documentation

### Database Driver
The project uses `postgres` (postgres.js) which is a modern PostgreSQL client optimized for serverless and edge environments. It works perfectly with Supabase!

## Troubleshooting

### Connection Issues
- Verify your password is correct in the connection string
- Check that your IP is allowed (Supabase allows all by default)
- Ensure the connection string format is correct

### SSL Errors
If you encounter SSL errors, add `?sslmode=require` to your connection string:
```
DATABASE_URL=postgresql://postgres:[PASSWORD]@db.[REF].supabase.co:5432/postgres?sslmode=require
```

### Migration Errors
If `npm run db:push` fails:
1. Check your connection string is correct
2. Verify the database is accessible
3. Check Supabase project status (should be "Active")

## Next Steps

1. Update your `.env` file with real Supabase credentials
2. Run `npm run db:push` to create tables
3. Test the application with `npm run dev`
4. Deploy to your preferred hosting platform
