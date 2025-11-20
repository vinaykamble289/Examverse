@echo off
REM Supabase Setup Script for ExamVerse (Windows)

echo ================================
echo ExamVerse - Supabase Setup
echo ================================
echo.

REM Check if .env file exists
if not exist .env (
    echo Creating .env from .env.example...
    copy .env.example .env
    echo Done!
    echo.
)

REM Check if password is set
findstr /C:"[YOUR-PASSWORD]" .env >nul
if %errorlevel% equ 0 (
    echo WARNING: Database password not set!
    echo.
    echo Please follow these steps:
    echo 1. Go to: https://supabase.com/dashboard
    echo 2. Select your project: zmgbtexcicyivkwberoe
    echo 3. Go to Settings - Database
    echo 4. Reset database password
    echo 5. Update .env file with your password
    echo.
    echo See: get-supabase-password.md for detailed instructions
    echo.
    pause
    exit /b 1
)

echo Database password is set
echo.

REM Test database connection
echo Testing database connection...
call npm run test:db

if %errorlevel% equ 0 (
    echo.
    echo Database connection successful!
    echo.
    
    REM Ask if user wants to push schema
    set /p PUSH="Do you want to push database schema now? (y/n): "
    
    if /i "%PUSH%"=="y" (
        echo Pushing database schema...
        call npm run db:push
        
        if %errorlevel% equ 0 (
            echo.
            echo Setup complete! You can now run:
            echo    npm run dev
            echo.
        ) else (
            echo.
            echo Failed to push database schema
            echo Please check the error messages above
            echo.
            pause
            exit /b 1
        )
    ) else (
        echo.
        echo Skipping database schema push
        echo You can run it later with: npm run db:push
        echo.
    )
) else (
    echo.
    echo Database connection failed
    echo.
    echo Please check:
    echo 1. Your password is correct in .env
    echo 2. No extra spaces in the connection string
    echo 3. Your internet connection is working
    echo 4. The Supabase project is not paused
    echo.
    echo See: DATABASE_SETUP.md for troubleshooting
    echo.
    pause
    exit /b 1
)

pause
