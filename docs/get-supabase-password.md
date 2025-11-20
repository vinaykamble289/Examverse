# Get Your Supabase Database Password

## 🎯 Quick Steps

Your Supabase project is ready! You just need the database password.

### Visual Guide

```
1. Open Browser
   ↓
2. Go to: https://supabase.com/dashboard
   ↓
3. Login to your account
   ↓
4. Click on project: zmgbtexcicyivkwberoe
   ↓
5. Click Settings ⚙️ (left sidebar)
   ↓
6. Click "Database"
   ↓
7. Scroll to "Database password"
   ↓
8. Click "Reset database password"
   ↓
9. Enter new password (save it!)
   ↓
10. Copy the password
   ↓
11. Update .env file
```

## 📝 Update .env File

Open `.env` and replace `[YOUR-PASSWORD]` with your actual password:

### Before:
```env
DATABASE_URL=postgresql://postgres.zmgbtexcicyivkwberoe:[YOUR-PASSWORD]@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true

DIRECT_URL=postgresql://postgres.zmgbtexcicyivkwberoe:[YOUR-PASSWORD]@aws-0-ap-south-1.pooler.supabase.com:5432/postgres
```

### After (example with password "MyPass123"):
```env
DATABASE_URL=postgresql://postgres.zmgbtexcicyivkwberoe:MyPass123@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true

DIRECT_URL=postgresql://postgres.zmgbtexcicyivkwberoe:MyPass123@aws-0-ap-south-1.pooler.supabase.com:5432/postgres
```

## ✅ Test Connection

After updating the password:

```bash
npm run test:db
```

Expected output:
```
✅ Successfully connected to Supabase!
PostgreSQL version: PostgreSQL 15.x ...
```

## 🚀 Setup Database

Once connection works:

```bash
npm run db:push
```

Expected output:
```
[✓] Pulling schema from database...
[✓] Changes applied successfully!
```

## 🎉 Start Development

```bash
npm run dev
```

Open: http://localhost:5000

## ⚠️ Important Notes

1. **Save your password securely** - You'll need it again
2. **Never commit .env** - It's already in .gitignore
3. **Use strong password** - Mix of letters, numbers, symbols
4. **URL encode special chars** - If password has @, #, etc.

## 🆘 Having Issues?

### Can't access Supabase Dashboard?
- Make sure you're logged in
- Check if you have access to the project
- Try clearing browser cache

### Password reset not working?
- Wait a few seconds and try again
- Check your email for confirmation
- Contact Supabase support if needed

### Connection still failing?
- Double-check password is correct
- Make sure no extra spaces in .env
- Verify project is not paused
- Check internet connection

## 📞 Need Help?

- **Detailed Guide:** See `DATABASE_SETUP.md`
- **Supabase Docs:** https://supabase.com/docs
- **Support:** https://supabase.com/support

---

**Quick Summary:**
1. Go to https://supabase.com/dashboard
2. Select project → Settings → Database
3. Reset password
4. Update `.env` file
5. Run `npm run test:db`
6. Run `npm run db:push`
7. Run `npm run dev`
8. Done! 🎉
