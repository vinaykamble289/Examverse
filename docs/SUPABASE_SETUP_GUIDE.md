# Supabase Setup Guide - Step by Step

## Error: Cannot Connect to Database

You're seeing this error because the Supabase project cannot be found:
```
Error: getaddrinfo ENOTFOUND db.zmgbtexcicyivkwberoe.supabase.co
```

This means you need to either:
1. Create a new Supabase project, OR
2. Verify your existing project details

## Option 1: Create a New Supabase Project (Recommended)

### Step 1: Sign Up / Login to Supabase

1. Go to [https://supabase.com](https://supabase.com)
2. Click "Start your project" or "Sign In"
3. Sign up with GitHub, Google, or Email

### Step 2: Create a New Project

1. Once logged in, click "New Project"
2. Fill in the details:
   - **Name:** `examverse` (or any name you prefer)
   - **Database Password:** Create a strong password (SAVE THIS!)
   - **Region:** Choose closest to you (e.g., `Southeast Asia (Singapore)`)
   - **Pricing Plan:** Free (sufficient for development)
3. Click "Create new project"
4. Wait 2-3 minutes for the project to be provisioned

### Step 3: Get Your Connection String

1. Once the project is ready, go to **Project Settings** (gear icon in sidebar)
2. Click **Database** in the left menu
3. Scroll down to **Connection string**
4. Select **URI** format
5. Copy the connection string - it looks like:
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres
   ```
6. Replace `[YOUR-PASSWORD]` with the password you created in Step 2

### Step 4: Update Your .env File

1. Open your `.env` file
2. Replace the `DATABASE_URL` line with your new connection string:
   ```env
   DATABASE_URL=postgresql://postgres:YOUR_ACTUAL_PASSWORD@db.YOUR_PROJECT_REF.supabase.co:5432/postgres
   ```

**Example:**
```env
DATABASE_URL=postgresql://postgres:MySecurePass123@db.abcdefghijklmnop.supabase.co:5432/postgres
```

### Step 5: Push Database Schema

Now run the migration command:
```bash
npm run db:push
```

You should see output like:
```
✓ Pulling schema from database...
✓ Changes applied successfully!
```

## Option 2: Verify Existing Project

If you already have a Supabase project:

### Step 1: Check Project Status

1. Login to [https://supabase.com](https://supabase.com)
2. Look for your project in the dashboard
3. Check if the project is **Active** (green indicator)
4. If paused, click "Resume" to activate it

### Step 2: Verify Connection String

1. Go to **Project Settings** → **Database**
2. Copy the connection string (URI format)
3. Make sure the password is correct
4. Update your `.env` file

### Step 3: Test Connection

Try pushing the schema again:
```bash
npm run db:push
```

## Common Issues & Solutions

### Issue 1: "ENOTFOUND" Error
**Cause:** Project doesn't exist or wrong project reference
**Solution:** Create a new project or verify the project reference

### Issue 2: "Password authentication failed"
**Cause:** Wrong password in connection string
**Solution:** 
1. Go to Supabase Dashboard → Settings → Database
2. Click "Reset database password"
3. Update your `.env` file with the new password

### Issue 3: "Connection timeout"
**Cause:** Network issues or firewall blocking connection
**Solution:**
1. Check your internet connection
2. Try disabling VPN if using one
3. Check if your firewall allows outbound connections to Supabase

### Issue 4: Special Characters in Password
**Cause:** Password contains special characters that need URL encoding
**Solution:** URL encode special characters:
- `@` → `%40`
- `#` → `%23`
- `$` → `%24`
- `%` → `%25`
- `&` → `%26`

**Example:**
If password is `Pass@123#`, use `Pass%40123%23` in the connection string

## Quick Test Connection

After updating your `.env`, test if the connection works:

```bash
# Stop the dev server (Ctrl+C)
# Start it again
npm run dev
```

If the server starts without database errors, your connection is working!

## Alternative: Use Local PostgreSQL (For Development)

If you want to develop locally without Supabase:

### Step 1: Install PostgreSQL

**Windows:**
1. Download from [https://www.postgresql.org/download/windows/](https://www.postgresql.org/download/windows/)
2. Run installer
3. Remember the password you set for `postgres` user

**Mac:**
```bash
brew install postgresql
brew services start postgresql
```

**Linux:**
```bash
sudo apt-get install postgresql
sudo systemctl start postgresql
```

### Step 2: Create Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE examverse;

# Exit
\q
```

### Step 3: Update .env

```env
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/examverse
```

### Step 4: Push Schema

```bash
npm run db:push
```

## Need Help?

### Check Supabase Status
Visit [https://status.supabase.com](https://status.supabase.com) to see if there are any outages

### Supabase Documentation
- [Getting Started](https://supabase.com/docs/guides/getting-started)
- [Database Connection](https://supabase.com/docs/guides/database/connecting-to-postgres)

### Contact Support
- Supabase Discord: [https://discord.supabase.com](https://discord.supabase.com)
- Supabase Support: support@supabase.io

## Next Steps After Successful Connection

Once `npm run db:push` succeeds:

1. ✅ Your database tables are created
2. ✅ Start the dev server: `npm run dev`
3. ✅ Open http://localhost:5000
4. ✅ Register a new account
5. ✅ Start using ExamVerse!

---

**Pro Tip:** Always keep your database password secure and never commit your `.env` file to version control!
