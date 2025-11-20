# Quick Start Guide

Get ExamVerse up and running in 5 minutes!

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Set Up Supabase Database

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Copy your database connection string from Project Settings > Database
4. The connection string looks like:
   ```
   postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres
   ```

## Step 3: Configure Environment Variables

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and update these required values:
   ```env
   DATABASE_URL=your-supabase-connection-string
   JWT_SECRET=any-long-random-string-here
   GEMINI_API_KEY=your-google-gemini-api-key
   ```

   **Getting a Gemini API Key:**
   - Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Click "Create API Key"
   - Copy and paste into `.env`

## Step 4: Initialize Database

Push the database schema to Supabase:

```bash
npm run db:push
```

You should see output confirming tables were created.

## Step 5: Start Development Server

```bash
npm run dev
```

The application will start at `http://localhost:5000`

## Step 6: Create Your First Account

1. Open `http://localhost:5000` in your browser
2. Click "Register" or go to `/student-registration`
3. Fill out the registration form
4. Login with your credentials

## What's Next?

### For Students
- Browse available exams
- Take practice tests
- View your results and analytics

### For Teachers
- Create new exams
- Generate AI-powered questions
- Monitor student performance
- Review exam analytics

### For Admins
- Manage users and roles
- Configure system settings
- View platform analytics
- Manage payments and subscriptions

## Common Issues

### "DATABASE_URL must be set" Error

**Solution:** Make sure your `.env` file exists and contains a valid `DATABASE_URL`

### "Cannot connect to database" Error

**Solution:** 
1. Check your Supabase project is active
2. Verify the connection string is correct
3. Ensure your password doesn't contain special characters that need URL encoding

### Port 5000 Already in Use

**Solution:** Change the port in `.env`:
```env
PORT=3000
```

### TypeScript Errors

**Solution:** Run type checking:
```bash
npm run check
```

## Project Structure

```
examverse/
├── client/              # React frontend
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Page components
│   │   └── hooks/       # Custom React hooks
├── server/              # Express backend
│   ├── routes.ts        # API routes
│   ├── db.ts           # Database configuration
│   └── lib/            # Server utilities
├── shared/             # Shared code
│   └── schema.ts       # Database schema
└── .env                # Environment variables
```

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run check` - Type check with TypeScript
- `npm run db:push` - Push database schema changes

## Features Overview

### 🎓 Exam Management
- Create and schedule exams
- Multiple question types (MCQ, True/False, Short Answer)
- Time limits and attempt restrictions
- Randomized question order

### 🤖 AI-Powered
- Generate questions using Google Gemini AI
- Automatic grading for objective questions
- Smart question suggestions

### 🔒 Secure Proctoring
- Webcam monitoring
- Screen recording
- Tab switching detection
- Copy-paste prevention

### 📊 Analytics
- Student performance tracking
- Exam statistics
- Progress reports
- Comparative analysis

### 💳 Payment Integration
- Subscription management
- Course purchases
- Payment history
- Invoice generation

## Need Help?

- 📖 Read the full [README.md](README.md)
- 🗄️ Check [SUPABASE_MIGRATION.md](SUPABASE_MIGRATION.md) for database setup
- 🚀 See [DEPLOYMENT.md](DEPLOYMENT.md) for production deployment
- 💬 Open an issue on GitHub

## Tips for Development

1. **Use TypeScript**: The project is fully typed - leverage autocomplete!
2. **Check Diagnostics**: Run `npm run check` before committing
3. **Database Changes**: Always run `npm run db:push` after schema changes
4. **Environment Variables**: Never commit `.env` file to version control
5. **Hot Reload**: The dev server automatically reloads on file changes

Happy coding! 🎉
