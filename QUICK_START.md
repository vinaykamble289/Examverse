# ExamVerse - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Environment Variables
```bash
# Copy the example file
cp .env.example .env

# Edit .env and add your credentials
# Minimum required:
# - DATABASE_URL (from Supabase)
# - JWT_SECRET (any random 32+ character string)
# - GEMINI_API_KEY (from Google AI Studio)
```

### 3. Set Up Database
```bash
# Push database schema to Supabase
npm run db:push
```

### 4. Start Development Server
```bash
npm run dev
```

Visit: http://localhost:5000

---

## 🎯 First Steps After Starting

### Create Your First Admin User

1. Go to http://localhost:5000/register
2. Fill in the registration form:
   - **Email:** admin@example.com
   - **Password:** Admin@123
   - **Name:** Admin User
   - **Role:** Select "Admin" or "Super Admin"

3. Login with your credentials

### Create Your First Exam

1. Login as Admin
2. Go to **Admin Dashboard**
3. Click **"Create New Exam"**
4. Fill in exam details:
   - Title: "Sample Quiz"
   - Duration: 30 minutes
   - Total Marks: 100
   - Passing Marks: 40

5. Add questions manually or use AI generator

### Test as Student

1. Open incognito/private window
2. Register as a student
3. Browse available exams
4. Take the exam
5. View results

---

## 📦 Build for Production

### Test Production Build Locally
```bash
# Build the project
npm run build

# Start production server
npm run preview
```

Visit: http://localhost:5000

### Deploy to Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Deploy to production
vercel --prod
```

See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for detailed deployment instructions.

---

## 🔑 Getting API Keys

### Supabase (Database)
1. Go to [supabase.com](https://supabase.com)
2. Create new project
3. Go to Settings → Database
4. Copy connection string (URI format)
5. Replace `[YOUR-PASSWORD]` with your actual password

### Google Gemini API
1. Go to [ai.google.dev](https://ai.google.dev)
2. Click "Get API Key"
3. Create new API key
4. Copy the key

### Gmail SMTP (Optional)
1. Enable 2-Factor Authentication on your Google account
2. Go to [App Passwords](https://myaccount.google.com/apppasswords)
3. Generate new app password
4. Use this password in SMTP_PASS

---

## 🛠️ Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Test production build locally
npm run start        # Start production server
npm run check        # TypeScript type checking
npm run db:push      # Push database schema
npm run db:studio    # Open Drizzle Studio (database GUI)
```

---

## 📁 Project Structure

```
examverse/
├── client/          # React frontend
│   └── src/
│       ├── pages/   # Page components
│       └── components/  # Reusable components
├── server/          # Express backend
│   ├── routes.ts    # API routes
│   ├── db.ts        # Database config
│   └── lib/         # Utilities
├── shared/          # Shared types
│   └── schema.ts    # Database schema
└── api/             # Vercel serverless functions
```

---

## 🐛 Common Issues

### "Database connection failed"
- Check DATABASE_URL in .env
- Ensure database is running
- Verify password is correct
- Add `?sslmode=require` to connection string

### "Port 5000 already in use"
- Change PORT in .env
- Or kill the process using port 5000

### "Module not found"
- Run `npm install` again
- Delete node_modules and reinstall: `rm -rf node_modules && npm install`

### Build fails
- Run `npm run check` to see TypeScript errors
- Ensure all dependencies are installed
- Check Node.js version (requires 20.x+)

---

## 📚 Next Steps

1. Read [APPLICATION_DOCUMENTATION.md](./APPLICATION_DOCUMENTATION.md) for full feature list
2. Check [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for deployment instructions
3. Explore the admin dashboard
4. Create sample exams and questions
5. Test the AI question generator
6. Try the proctoring features

---

## 🆘 Need Help?

- Check the documentation files
- Review error messages in console
- Verify environment variables
- Test database connection: `npm run db:check`

---

**Happy Coding! 🎉**
