# Database Setup - Quick Guide

## ⚠️ Current Issue

Your connection string points to a Supabase project that doesn't exist:
```
db.zmgbtexcicyivkwberoe.supabase.co
```

## 🔧 Fix This in 3 Steps

### Step 1: Go to Supabase Dashboard

Open your browser and go to: **https://supabase.com**

### Step 2: Get Your Connection String

**Option A: If you have an existing project**
1. Login to Supabase
2. Select your project from the dashboard
3. Click the **Settings** icon (⚙️) in the left sidebar
4. Click **Database**
5. Scroll to **Connection string** section
6. Select **URI** tab
7. Copy the connection string
8. It will look like: `postgresql://postgres:[YOUR-PASSWORD]@db.xxxxxxxxxxxxx.supabase.co:5432/postgres`

**Option B: If you need to create a new project**
1. Login to Supabase
2. Click **"New Project"**
3. Fill in:
   - **Name:** examverse
   - **Database Password:** Create a strong password (SAVE THIS!)
   - **Region:** Choose closest to you
4. Click **"Create new project"**
5. Wait 2-3 minutes for setup
6. Then follow Option A steps above

### Step 3: Update Your .env File

1. Open the `.env` file in your project
2. Find the line starting with `DATABASE_URL=`
3. Replace it with your actual connection string
4. Make sure to replace `[YOUR-PASSWORD]` with your actual password

**Example:**
```env
# Before (won't work):
DATABASE_URL=postgresql://postgres:[YOUR_PASSWORD]@db.zmgbtexcicyivkwberoe.supabase.co:5432/postgres

# After (with your actual values):
DATABASE_URL=postgresql://postgres:MySecurePassword123@db.abcdefghijklmnop.supabase.co:5432/postgres
```

## ✅ Test Your Connection

After updating `.env`, run:

```bash
node test-supabase-connection.js
```

If successful, you'll see:
```
✅ Successfully connected to Supabase!
```

Then run:
```bash
npm run db:push
```

## 🆘 Still Having Issues?

### Issue: "Password authentication failed"
**Solution:** Your password is incorrect
1. Go to Supabase Dashboard > Settings > Database
2. Click "Reset database password"
3. Set a new password
4. Update your `.env` file

### Issue: "ENOTFOUND" error
**Solution:** Project reference is wrong
1. Double-check you copied the correct connection string
2. Make sure the project exists and is active (not paused)
3. Verify the project reference matches your Supabase dashboard

### Issue: Special characters in password
**Solution:** URL encode special characters
- If your password is `Pass@123`, use `Pass%40123`
- `@` → `%40`
- `#` → `%23`
- `$` → `%24`
- `%` → `%25`

### Issue: Project is paused
**Solution:** Resume the project
1. Go to Supabase Dashboard
2. Find your project
3. Click "Resume" if it shows as paused

## 📝 Important Notes

1. **Never commit your `.env` file** - It contains sensitive credentials
2. **Save your database password** - You'll need it to connect
3. **Free tier limits** - Supabase free tier is sufficient for development
4. **Connection pooling** - Already configured in the project

## 🎯 What Happens After Setup?

Once your database connection works:

1. ✅ `npm run db:push` creates all tables
2. ✅ `npm run dev` starts the server
3. ✅ You can register users and use the app
4. ✅ All data is stored in Supabase

## 🔗 Helpful Links

- Supabase Dashboard: https://supabase.com/dashboard
- Supabase Docs: https://supabase.com/docs
- Connection Guide: https://supabase.com/docs/guides/database/connecting-to-postgres
- Status Page: https://status.supabase.com

---

**Need more help?** Check `SUPABASE_SETUP_GUIDE.md` for detailed instructions.
