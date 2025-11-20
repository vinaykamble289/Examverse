# ExamVerse Deployment Guide

## 🚀 Quick Start - Vercel Deployment

### Prerequisites
- Node.js 20.x or higher installed
- Vercel account (free tier works)
- Supabase account with PostgreSQL database
- Google Gemini API key

### Step-by-Step Deployment

#### 1. Prepare Your Project

```bash
# Install dependencies
npm install

# Test build locally
npm run build

# Test production build locally
npm run preview
```

If the build succeeds, you're ready to deploy!

#### 2. Set Up Database (Supabase)

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the database to be provisioned
3. Go to **Project Settings** → **Database**
4. Copy the **Connection String** (URI format)
5. Make sure to replace `[YOUR-PASSWORD]` with your actual database password
6. Run database migrations:

```bash
# Set your DATABASE_URL in .env
echo "DATABASE_URL=your-connection-string-here" > .env

# Push schema to database
npm run db:push
```

#### 3. Deploy to Vercel

**Option A: Using Vercel CLI (Recommended)**

```bash
# Install Vercel CLI globally
npm install -g vercel

# Login to Vercel
vercel login

# Deploy (follow the prompts)
vercel

# For production deployment
vercel --prod
```

**Option B: Using Vercel Dashboard**

1. Go to [vercel.com](https://vercel.com)
2. Click **"Add New Project"**
3. Import your Git repository
4. Vercel will auto-detect the settings
5. Click **"Deploy"**

#### 4. Configure Environment Variables

In Vercel Dashboard:
1. Go to your project
2. Click **Settings** → **Environment Variables**
3. Add the following variables:

```env
DATABASE_URL=postgresql://user:password@host:5432/database?sslmode=require
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
GEMINI_API_KEY=your-gemini-api-key
NODE_ENV=production

# Optional: Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

**Important Notes:**
- `JWT_SECRET` should be at least 32 characters long and random
- For Gmail SMTP, use an [App Password](https://support.google.com/accounts/answer/185833)
- Ensure `DATABASE_URL` includes `?sslmode=require` at the end

#### 5. Redeploy with Environment Variables

After adding environment variables:

```bash
# Trigger a new deployment
vercel --prod
```

Or use the Vercel Dashboard:
- Go to **Deployments** tab
- Click the three dots on the latest deployment
- Click **"Redeploy"**

#### 6. Verify Deployment

1. Visit your Vercel URL (e.g., `https://your-app.vercel.app`)
2. You should see the ExamVerse landing page
3. Test the API: `https://your-app.vercel.app/api/exams`
4. Try registering a new user

---

## 🔧 Troubleshooting

### Issue: "Cannot GET /api/..."

**Solution:** The serverless function might not be deployed correctly.

```bash
# Rebuild and redeploy
npm run build
vercel --prod --force
```

### Issue: Database Connection Error

**Solution:** Check your DATABASE_URL

1. Ensure the connection string is correct
2. Make sure it includes `?sslmode=require`
3. Verify the password is correct (no special characters that need encoding)
4. Test connection locally:

```bash
npm run db:check
```

### Issue: "Module not found" errors

**Solution:** Ensure all dependencies are in `dependencies`, not `devDependencies`

```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Issue: Build fails on Vercel

**Solution:** Check build logs

1. Go to Vercel Dashboard → Deployments
2. Click on the failed deployment
3. Check the build logs for specific errors
4. Common fixes:
   - Ensure TypeScript has no errors: `npm run check`
   - Clear cache and rebuild: `vercel --prod --force`

### Issue: API returns 404

**Solution:** Check vercel.json configuration

Ensure `vercel.json` has correct rewrites:

```json
{
  "rewrites": [
    {
      "source": "/api/(.*)",
      "destination": "/api/serverless"
    }
  ]
}
```

### Issue: CORS errors in production

**Solution:** Update CORS settings in `server/serverless.ts`

Replace `*` with your actual domain:

```typescript
res.header("Access-Control-Allow-Origin", "https://your-domain.vercel.app");
```

---

## 🌐 Alternative Deployment Options

### Railway

1. Go to [railway.app](https://railway.app)
2. Create new project from GitHub repo
3. Add PostgreSQL database service
4. Set environment variables
5. Deploy automatically on push

**Start Command:** `npm start`
**Build Command:** `npm run build`

### Render

1. Go to [render.com](https://render.com)
2. Create new Web Service
3. Connect your repository
4. Set build command: `npm run build`
5. Set start command: `npm start`
6. Add environment variables
7. Deploy

### DigitalOcean App Platform

1. Go to [digitalocean.com](https://digitalocean.com)
2. Create new App
3. Connect GitHub repository
4. Configure build settings:
   - Build Command: `npm run build`
   - Run Command: `npm start`
5. Add environment variables
6. Deploy

---

## 📊 Post-Deployment Setup

### 1. Create Admin User

After deployment, create your first admin user:

```bash
# Use the API endpoint
curl -X POST https://your-app.vercel.app/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@yourcompany.com",
    "password": "SecurePassword123!",
    "name": "Admin User",
    "role": "super_admin"
  }'
```

Or register through the UI and manually update the role in the database:

```sql
UPDATE users SET role = 'super_admin' WHERE email = 'admin@yourcompany.com';
```

### 2. Test All Features

- ✅ User registration and login
- ✅ Exam creation
- ✅ Question management
- ✅ AI question generation
- ✅ Exam taking flow
- ✅ Results and certificates
- ✅ Payment integration (if configured)
- ✅ Email notifications (if SMTP configured)

### 3. Configure Custom Domain (Optional)

In Vercel Dashboard:
1. Go to **Settings** → **Domains**
2. Add your custom domain
3. Follow DNS configuration instructions
4. Wait for SSL certificate provisioning

### 4. Set Up Monitoring

Consider adding:
- **Vercel Analytics** - Built-in analytics
- **Sentry** - Error tracking
- **LogRocket** - Session replay
- **Uptime monitoring** - UptimeRobot or similar

---

## 🔒 Security Checklist

Before going live:

- [ ] Change all default passwords
- [ ] Use strong JWT_SECRET (32+ characters)
- [ ] Enable SSL/HTTPS (automatic on Vercel)
- [ ] Configure CORS for your domain only
- [ ] Set up rate limiting (consider Vercel Edge Config)
- [ ] Enable database SSL mode
- [ ] Review and limit API permissions
- [ ] Set up backup strategy for database
- [ ] Configure environment variables (never commit .env)
- [ ] Enable 2FA on Vercel and Supabase accounts

---

## 📈 Performance Optimization

### Vercel-Specific Optimizations

1. **Enable Edge Caching**
   - Add cache headers to static assets
   - Use Vercel's Edge Network

2. **Optimize Images**
   - Use Next.js Image component or similar
   - Compress images before upload

3. **Database Connection Pooling**
   - Use Supabase connection pooling
   - Configure max connections appropriately

4. **Monitor Function Duration**
   - Check Vercel Analytics for slow functions
   - Optimize database queries
   - Add indexes where needed

---

## 🆘 Support

If you encounter issues:

1. Check the [Troubleshooting](#-troubleshooting) section
2. Review Vercel deployment logs
3. Check database connection and logs
4. Verify all environment variables are set correctly
5. Test locally with `npm run preview`

---

## 📝 Deployment Checklist

Use this checklist for each deployment:

- [ ] Code is committed and pushed to Git
- [ ] `npm run build` succeeds locally
- [ ] `npm run check` passes (no TypeScript errors)
- [ ] Database schema is up to date (`npm run db:push`)
- [ ] Environment variables are configured in Vercel
- [ ] Deployment succeeds on Vercel
- [ ] Landing page loads correctly
- [ ] API endpoints respond correctly
- [ ] User registration/login works
- [ ] Database operations work
- [ ] Email notifications work (if configured)
- [ ] All critical features tested

---

**Last Updated:** November 20, 2025  
**Version:** 1.0
