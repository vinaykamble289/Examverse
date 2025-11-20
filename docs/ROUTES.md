# Application Routes

## Public Routes (Unauthenticated Users)

### Landing & Authentication
- `/` - Landing page with platform overview and features
- `/login` - Login page for all users
- `/register` - Redirects to registration options
- `/register/admin` - Admin/Teacher/Proctor registration
- `/register/student` - Student registration with detailed form

## Protected Routes (Authenticated Users)

### Dashboard Routes
- `/` - Redirects to appropriate dashboard based on role
- `/dashboard` - Main dashboard (role-based)
  - Admin/Teacher: Admin Dashboard
  - Student: Student Dashboard
- `/student/dashboard` - Student-specific dashboard
- `/student/exams` - Student exam listing

### Exam Management
- `/exams` - Exam listing and management
- `/exam/:id` - Take/view specific exam
- `/questions` - Question bank management
- `/ai-generator` - AI-powered question generation

### Monitoring & Analytics
- `/proctoring` - Real-time proctoring dashboard
- `/analytics` - Performance analytics and reports

### Settings
- `/settings` - User settings and preferences

### Error Pages
- `*` (404) - Not found page

## Route Access by Role

### Student Routes
- `/` (Dashboard)
- `/student/dashboard`
- `/student/exams`
- `/exam/:id` (take exam)
- `/analytics` (view own performance)
- `/settings`

### Teacher/Examiner Routes
- `/` (Dashboard)
- `/exams` (create/manage)
- `/questions` (manage question bank)
- `/ai-generator` (generate questions)
- `/analytics` (view student performance)
- `/proctoring` (monitor exams)
- `/settings`

### Admin Routes
- All routes (full access)
- `/dashboard` (admin overview)
- `/exams` (full management)
- `/questions` (full access)
- `/ai-generator`
- `/analytics` (platform-wide)
- `/proctoring` (all exams)
- `/settings` (system settings)

### Proctor Routes
- `/proctoring` (monitor assigned exams)
- `/analytics` (view monitoring data)
- `/settings`

## Navigation Flow

### New User Registration
1. Visit `/` (Landing page)
2. Click "Register as Student" → `/register/student`
   - OR click "Register as Admin/Teacher" → `/register/admin`
3. Complete registration form
4. Redirect to `/login`
5. Login → Redirect to role-based dashboard

### Existing User Login
1. Visit `/` or `/login`
2. Enter credentials
3. Redirect to:
   - Student: `/student/dashboard`
   - Admin/Teacher: `/dashboard`
   - Proctor: `/proctoring`

### Taking an Exam
1. Student logs in → `/student/dashboard`
2. Browse available exams → `/student/exams`
3. Select exam → `/exam/:id`
4. Complete exam
5. View results → `/analytics`

### Creating an Exam (Teacher)
1. Teacher logs in → `/dashboard`
2. Navigate to `/exams`
3. Click "Create Exam"
4. Optionally use `/ai-generator` for questions
5. Publish exam
6. Monitor via `/proctoring`

## Route Guards

### Authentication Guard
- Unauthenticated users can only access:
  - `/`
  - `/login`
  - `/register/admin`
  - `/register/student`
- All other routes redirect to `/login`

### Role-Based Access
- Routes check user role from auth context
- Unauthorized access redirects to appropriate dashboard
- Admin has access to all routes

## URL Parameters

### Dynamic Routes
- `/exam/:id` - Exam ID parameter
  - Example: `/exam/123`
  - Used for taking/viewing specific exam

## Query Parameters (Future Enhancement)

Potential query parameters for filtering and navigation:
- `/exams?status=active` - Filter exams by status
- `/analytics?period=month` - Filter analytics by time period
- `/questions?subject=math` - Filter questions by subject

## Deep Linking

All routes support deep linking:
- Unauthenticated users are redirected to login with return URL
- After login, users are redirected to originally requested page
- Example: `/exam/123` → `/login?redirect=/exam/123` → `/exam/123`

## Route Aliases

Current aliases:
- `/register` → Shows registration options
- `/` (authenticated) → Role-based dashboard

## Mobile Routes

All routes are responsive and work on mobile devices:
- Sidebar collapses to hamburger menu
- Forms adapt to smaller screens
- Tables become scrollable

## API Routes (Backend)

Backend API routes (not frontend routes):
- `/api/auth/login` - Login endpoint
- `/api/auth/register` - Registration endpoint
- `/api/exams` - Exam CRUD operations
- `/api/questions` - Question management
- `/api/ai/generate` - AI question generation
- `/api/proctoring` - Proctoring data
- `/api/analytics` - Analytics data

## Route Testing

To test routes:
1. Start dev server: `npm run dev`
2. Visit `http://localhost:5000`
3. Navigate through the application
4. Test authentication flows
5. Test role-based access

## Future Routes (Planned)

Potential future routes:
- `/profile` - User profile management
- `/notifications` - Notification center
- `/help` - Help and documentation
- `/support` - Support ticket system
- `/payments` - Payment history
- `/certificates` - Certificate downloads
- `/courses` - Course management
- `/calendar` - Exam calendar view
