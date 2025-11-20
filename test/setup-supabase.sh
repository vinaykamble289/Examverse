#!/bin/bash

# Supabase Setup Script for ExamVerse
# This script helps you set up your Supabase database

echo "================================"
echo "ExamVerse - Supabase Setup"
echo "================================"
echo ""

# Check if .env file exists
if [ ! -f .env ]; then
    echo "❌ .env file not found!"
    echo "Creating .env from .env.example..."
    cp .env.example .env
    echo "✅ .env file created"
    echo ""
fi

# Check if DATABASE_URL contains [YOUR-PASSWORD]
if grep -q "\[YOUR-PASSWORD\]" .env; then
    echo "⚠️  Database password not set!"
    echo ""
    echo "Please follow these steps:"
    echo "1. Go to: https://supabase.com/dashboard"
    echo "2. Select your project: zmgbtexcicyivkwberoe"
    echo "3. Go to Settings → Database"
    echo "4. Reset database password"
    echo "5. Update .env file with your password"
    echo ""
    echo "See: get-supabase-password.md for detailed instructions"
    echo ""
    exit 1
fi

echo "✅ Database password is set"
echo ""

# Test database connection
echo "Testing database connection..."
npm run test:db

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Database connection successful!"
    echo ""
    
    # Ask if user wants to push schema
    read -p "Do you want to push database schema now? (y/n) " -n 1 -r
    echo ""
    
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "Pushing database schema..."
        npm run db:push
        
        if [ $? -eq 0 ]; then
            echo ""
            echo "✅ Database schema pushed successfully!"
            echo ""
            echo "🎉 Setup complete! You can now run:"
            echo "   npm run dev"
            echo ""
        else
            echo ""
            echo "❌ Failed to push database schema"
            echo "Please check the error messages above"
            echo ""
            exit 1
        fi
    else
        echo ""
        echo "Skipping database schema push"
        echo "You can run it later with: npm run db:push"
        echo ""
    fi
else
    echo ""
    echo "❌ Database connection failed"
    echo ""
    echo "Please check:"
    echo "1. Your password is correct in .env"
    echo "2. No extra spaces in the connection string"
    echo "3. Your internet connection is working"
    echo "4. The Supabase project is not paused"
    echo ""
    echo "See: DATABASE_SETUP.md for troubleshooting"
    echo ""
    exit 1
fi
