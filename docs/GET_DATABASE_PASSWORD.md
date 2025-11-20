# Get Your Database Password

## ✅ Good News!

Your Supabase project exists and is active:
- **Project URL:** https://zmgbtexcicyivkwberoe.supabase.co
- **Project Reference:** zmgbtexcicyivkwberoe

## 🔑 You Need Your Database Password

The only missing piece is your database password. Here's how to get it:

## Option 1: If You Remember Your Password

If you remember the password you set when creating the project:

1. Open your `.env` file
2. Find this line:
   ```env
   DATABASE_URL=postgresql://postgres:[YOUR_PASSWORD]@db.zmgbtexcicyivkwberoe.supabase.co:5432/postgres
   ```
3. Replace `[YOUR_PASSWORD]` with your actual password
4. Save the file

**Example:**
```env
DATABASE_URL=postgresql://postgres:MySecurePass123@db.zmgbtexcicyivkwberoe.supabase.co:5432/postgres
```

Then test it:
```bash
npm run test:db
```

## Option 2: If You Forgot Your Password (Most Common)

### Step 1: Go to Supabase Dashboard

1. Open: https://supabase.com/dashboard
2. Login to your account
3. Click on your project (the one with reference `zmgbtexcicyivkwberoe`)

### Step 2: Reset Database Password

1. Click the **Settings** icon (⚙️) in the left sidebar
2. Click **Database** in the settings menu
3. Scroll down to the **Database password** section
4. Click **"Reset database password"**
5. Enter a new password (make it strong!)
6. **IMPORTANT:** Copy and save this password somewhere safe!
7. Click **"Reset password"**

### Step 3: Update Your .env File

1. Open your `.env` file in the project
2. Find the `DATABASE_URL` line
3. Replace `[YOUR_PASSWORD]` with the new password you just set
4. Save the file

**Example:**
```env
# If your new password is: MyNewPassword123
DATABASE_URL=postgresql://postgres:MyNewPassword123@db.zmgbtexcicyivkwberoe.supabase.co:5432/postgres
```

### Step 4: Test Connection

```bash
npm run test:db
```

You should see:
```
✅ Successfully connected to Supabase!
```

### Step 5: Push Database Schema

```bash
npm run db:push
```

This will create all the tables in your database.

## 🎯 Complete .env Example

After you add your password, your `.env` should look like this:

```env
# Database Configuration (Supabase)
DATABASE_URL=postgresql://postgres:YourActualPassword@db.zmgbtexcicyivkwberoe.supabase.co:5432/postgres

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://zmgbtexcicyivkwberoe.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InptZ2J0ZXhjaWN5aXZrd2Jlcm9lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM1NTMzNjIsImV4cCI6MjA3OTEyOTM2Mn0.n2D4SgXfYfBqBMwZHn3LNNB5p87BEWoWb8s-h1KpcYk

# JWT Configuration
JWT_SECRET=examverse-secret-key-change-in-production-12345678901234567890

# Gemini AI Configuration
GEMINI_API_KEY=AIzaSyCvxvZVqoEDuJ65m7uw_IjehK03ojCpt2g

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=vinaykamble289@gmail.com
SMTP_PASS=wzow kium flgd wxxq
SMTP_FROM=noreply@examverse.com

# Application Configuration
APP_URL=http://localhost:5000
PORT=5000
NODE_ENV=development
```

## ⚠️ Special Characters in Password?

If your password contains special characters, you need to URL encode them:

| Character | Encoded |
|-----------|---------|
| @         | %40     |
| #         | %23     |
| $         | %24     |
| %         | %25     |
| &         | %26     |
| +         | %2B     |
| =         | %3D     |
| ?         | %3F     |

**Example:**
- Password: `Pass@123#`
- Encoded: `Pass%40123%23`
- Full URL: `postgresql://postgres:Pass%40123%23@db.zmgbtexcicyivkwberoe.supabase.co:5432/postgres`

## 🚀 After Successful Connection

Once everything is set up:

1. ✅ Test connection: `npm run test:db`
2. ✅ Push schema: `npm run db:push`
3. ✅ Start server: `npm run dev`
4. ✅ Open browser: http://localhost:5000
5. ✅ Register and start using the app!

## 🆘 Troubleshooting

### Error: "password authentication failed"
- Your password is incorrect
- Reset it following Option 2 above

### Error: "ENOTFOUND"
- Check your internet connection
- Verify the project is not paused in Supabase dashboard

### Error: "too many connections"
- Your connection pool is full
- Wait a few minutes and try again
- Or restart your Supabase project

## 📞 Need Help?

- Supabase Docs: https://supabase.com/docs
- Supabase Discord: https://discord.supabase.com
- Check project status: https://status.supabase.com

---

**Quick Summary:**
1. Go to https://supabase.com/dashboard
2. Select your project
3. Settings → Database → Reset password
4. Copy the new password
5. Update `.env` file
6. Run `npm run test:db`
7. Run `npm run db:push`
8. Done! 🎉
