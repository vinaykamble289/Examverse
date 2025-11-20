# Deployment Guide

## Prerequisites

- Node.js 20.x or higher
- Supabase account with a configured database
- Google Gemini API key
- SMTP credentials (optional, for email features)

## Environment Setup

### 1. Configure Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Database (Supabase)
DATABASE_URL=postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres

# JWT Secret (generate with: openssl rand -base64 64)
JWT_SECRET=your-secure-random-string

# Google Gemini AI
GEMINI_API_KEY=your-gemini-api-key

# Email (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@yourdomain.com

# Application
APP_URL=https://yourdomain.com
PORT=5000
NODE_ENV=production
```

### 2. Database Setup

Push the database schema to Supabase:

```bash
npm run db:push
```

This will create all necessary tables in your Supabase database.

## Deployment Options

### Option 1: Vercel (Recommended)

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Login to Vercel:
```bash
vercel login
```

3. Deploy:
```bash
vercel --prod
```

4. Configure environment variables in Vercel dashboard

### Option 2: Railway

1. Install Railway CLI:
```bash
npm i -g @railway/cli
```

2. Login:
```bash
railway login
```

3. Initialize project:
```bash
railway init
```

4. Add environment variables:
```bash
railway variables set DATABASE_URL="your-database-url"
railway variables set JWT_SECRET="your-jwt-secret"
# ... add other variables
```

5. Deploy:
```bash
railway up
```

### Option 3: Render

1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Configure:
   - Build Command: `npm run build`
   - Start Command: `npm start`
4. Add environment variables in Render dashboard
5. Deploy

### Option 4: DigitalOcean App Platform

1. Create a new App on DigitalOcean
2. Connect your repository
3. Configure:
   - Build Command: `npm run build`
   - Run Command: `npm start`
4. Add environment variables
5. Deploy

### Option 5: VPS (Ubuntu/Debian)

1. SSH into your server:
```bash
ssh user@your-server-ip
```

2. Install Node.js:
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

3. Clone repository:
```bash
git clone <your-repo-url>
cd examverse
```

4. Install dependencies:
```bash
npm install
```

5. Create `.env` file with production variables

6. Build the application:
```bash
npm run build
```

7. Install PM2 for process management:
```bash
sudo npm install -g pm2
```

8. Start the application:
```bash
pm2 start npm --name "examverse" -- start
pm2 save
pm2 startup
```

9. Configure Nginx as reverse proxy:
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

10. Enable SSL with Let's Encrypt:
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

## Post-Deployment

### 1. Verify Database Connection

Check that the application can connect to Supabase:
- Visit your deployed URL
- Try to register a new user
- Check Supabase dashboard for new records

### 2. Test Core Features

- User registration and login
- Exam creation (for teachers)
- Exam taking (for students)
- AI question generation
- Email notifications (if configured)

### 3. Monitor Application

- Check application logs for errors
- Monitor database performance in Supabase
- Set up error tracking (e.g., Sentry)
- Configure uptime monitoring

### 4. Security Checklist

- [ ] Strong JWT_SECRET configured
- [ ] Database credentials secured
- [ ] HTTPS enabled
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Input validation working
- [ ] SQL injection protection verified

## Troubleshooting

### Database Connection Issues

If you see "DATABASE_URL must be set" error:
1. Verify `.env` file exists and is properly formatted
2. Check that `dotenv` package is installed
3. Ensure environment variables are loaded in hosting platform

### Build Failures

If build fails:
1. Check Node.js version (must be 20.x+)
2. Clear node_modules and reinstall: `rm -rf node_modules && npm install`
3. Check for TypeScript errors: `npm run check`

### Runtime Errors

If application crashes at runtime:
1. Check logs for specific error messages
2. Verify all environment variables are set
3. Test database connection manually
4. Check Supabase project status

## Scaling Considerations

### Database

- Supabase automatically scales with your plan
- Consider upgrading to Pro plan for production
- Enable connection pooling for high traffic

### Application

- Use horizontal scaling (multiple instances)
- Enable caching for frequently accessed data
- Consider CDN for static assets
- Implement rate limiting

### Monitoring

- Set up application monitoring (e.g., New Relic, Datadog)
- Configure error tracking (e.g., Sentry)
- Monitor database performance
- Set up alerts for critical issues

## Backup Strategy

### Database Backups

Supabase provides automatic backups:
- Daily backups on Pro plan
- Point-in-time recovery available
- Manual backups via Supabase dashboard

### Application Backups

- Keep code in version control (Git)
- Document environment variables
- Backup uploaded files (if any)
- Export critical data regularly

## Support

For issues or questions:
- Check documentation in README.md
- Review SUPABASE_MIGRATION.md for database setup
- Open an issue on GitHub
- Contact support team
