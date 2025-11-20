# ExamVerse - Online Examination Platform Documentation

## 1. Introduction of Application

**ExamVerse** is a comprehensive full-stack online examination management platform designed to facilitate secure, AI-powered assessments with real-time proctoring capabilities. The platform serves educational institutions, corporate training centers, and certification bodies by providing a complete solution for creating, conducting, and evaluating online examinations.

### Key Highlights:
- **Multi-role System**: Supports Super Admin, Admin, Examiner, Student, and Proctor roles
- **AI-Powered**: Integrates Google Gemini AI for intelligent question generation
- **Secure Proctoring**: Real-time monitoring with webcam, screen recording, and violation detection
- **Payment Integration**: Secure payment processing for exam registration
- **Advanced Analytics**: Comprehensive reporting and performance tracking
- **Certificate Generation**: Automated digital certificate issuance for passed exams

### Technology Stack:
- **Frontend**: React 18 + TypeScript + Tailwind CSS + Radix UI
- **Backend**: Express.js + Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **AI Integration**: Google Gemini API
- **Authentication**: JWT-based with bcrypt password hashing
- **Email Service**: SMTP integration for notifications

---

## 2. Use Case Diagram in Text Format

### Actors:
1. **Super Admin** - Highest level administrator with full system access
2. **Admin** - System administrator managing platform operations
3. **Examiner/Teacher** - Creates and manages exams and questions
4. **Student** - Takes exams and views results
5. **Proctor** - Monitors live exam sessions and violations

### Use Case Functions:

#### Super Admin Use Cases:
- Manage all users (Create, Read, Update, Delete)
- Manage all exams and questions
- View system-wide analytics
- Configure system settings
- Access all proctoring logs
- Manage payment records

#### Admin Use Cases:
- Manage users (limited permissions)
- Create and manage exams
- View analytics and reports
- Monitor exam sessions
- Review proctoring violations
- Generate certificates

#### Examiner/Teacher Use Cases:
- Create and edit exams
- Create exam sections
- Add/edit/delete questions manually
- Generate AI-powered questions using documents
- Upload study documents
- Assign questions to exams
- View exam results and analytics
- Schedule exams

#### Student Use Cases:
- Register and create profile
- Login to platform
- Browse available exams
- Make payment for exam registration
- Start exam with exam token
- Take exam with proctoring
- Submit exam responses
- View exam results
- Download certificates (for passed exams)
- View exam history

#### Proctor Use Cases:
- Monitor active exam sessions
- View live student feeds
- Review violation logs
- Flag suspicious activities
- Generate proctoring reports

---

## 3. PostgreSQL Database Tables List

### Table: **users**
| Column Name | Data Type | Constraints |
|------------|-----------|-------------|
| id | SERIAL | PRIMARY KEY |
| email | TEXT | NOT NULL, UNIQUE |
| password | TEXT | NOT NULL |
| name | TEXT | NOT NULL |
| role | user_role (ENUM) | NOT NULL, DEFAULT 'student' |
| is_email_verified | BOOLEAN | NOT NULL, DEFAULT false |
| email_verification_token | TEXT | |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() |

### Table: **profiles**
| Column Name | Data Type | Constraints |
|------------|-----------|-------------|
| id | SERIAL | PRIMARY KEY |
| user_id | INTEGER | NOT NULL, UNIQUE, FK → users(id) CASCADE |
| phone | TEXT | |
| date_of_birth | TEXT | |
| gender | TEXT | |
| address | TEXT | |
| city | TEXT | |
| state | TEXT | |
| zip_code | TEXT | |
| country | TEXT | DEFAULT 'India' |
| institution | TEXT | |
| student_id | TEXT | |
| department | TEXT | |
| semester | TEXT | |
| profile_picture | TEXT | |
| bio | TEXT | |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() |

### Table: **exams**
| Column Name | Data Type | Constraints |
|------------|-----------|-------------|
| id | SERIAL | PRIMARY KEY |
| title | TEXT | NOT NULL |
| description | TEXT | |
| duration | INTEGER | NOT NULL (in minutes) |
| total_marks | INTEGER | NOT NULL |
| passing_marks | INTEGER | NOT NULL |
| negative_marking | DECIMAL(3,2) | DEFAULT 0 |
| instructions | TEXT | |
| status | exam_status (ENUM) | NOT NULL, DEFAULT 'draft' |
| scheduled_at | TIMESTAMP | |
| ends_at | TIMESTAMP | |
| created_by | INTEGER | NOT NULL, FK → users(id) |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() |

### Table: **sections**
| Column Name | Data Type | Constraints |
|------------|-----------|-------------|
| id | SERIAL | PRIMARY KEY |
| exam_id | INTEGER | NOT NULL, FK → exams(id) CASCADE |
| title | TEXT | NOT NULL |
| description | TEXT | |
| order_index | INTEGER | NOT NULL, DEFAULT 0 |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() |

### Table: **questions**
| Column Name | Data Type | Constraints |
|------------|-----------|-------------|
| id | SERIAL | PRIMARY KEY |
| section_id | INTEGER | FK → sections(id) CASCADE |
| exam_id | INTEGER | FK → exams(id) CASCADE |
| question_text | TEXT | NOT NULL |
| options | JSONB | NOT NULL (array of strings) |
| correct_answer | TEXT | NOT NULL |
| explanation | TEXT | |
| difficulty | difficulty (ENUM) | NOT NULL, DEFAULT 'medium' |
| marks | INTEGER | NOT NULL, DEFAULT 1 |
| order_index | INTEGER | NOT NULL, DEFAULT 0 |
| topics | TEXT[] | ARRAY |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() |

### Table: **student_exam_sessions**
| Column Name | Data Type | Constraints |
|------------|-----------|-------------|
| id | SERIAL | PRIMARY KEY |
| student_id | INTEGER | NOT NULL, FK → users(id) |
| exam_id | INTEGER | NOT NULL, FK → exams(id) |
| exam_token | TEXT | NOT NULL, UNIQUE |
| started_at | TIMESTAMP | |
| submitted_at | TIMESTAMP | |
| auto_submitted | BOOLEAN | DEFAULT false |
| score | INTEGER | |
| total_marks | INTEGER | |
| passed | BOOLEAN | |
| violation_score | INTEGER | DEFAULT 0 |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() |

### Table: **responses**
| Column Name | Data Type | Constraints |
|------------|-----------|-------------|
| id | SERIAL | PRIMARY KEY |
| session_id | INTEGER | NOT NULL, FK → student_exam_sessions(id) CASCADE |
| question_id | INTEGER | NOT NULL, FK → questions(id) |
| selected_answer | TEXT | |
| is_flagged | BOOLEAN | DEFAULT false |
| is_correct | BOOLEAN | |
| marks_obtained | INTEGER | DEFAULT 0 |
| answered_at | TIMESTAMP | DEFAULT NOW() |

### Table: **payments**
| Column Name | Data Type | Constraints |
|------------|-----------|-------------|
| id | SERIAL | PRIMARY KEY |
| student_id | INTEGER | NOT NULL, FK → users(id) |
| exam_id | INTEGER | NOT NULL, FK → exams(id) |
| amount | DECIMAL(10,2) | NOT NULL |
| currency | TEXT | NOT NULL, DEFAULT 'INR' |
| razorpay_order_id | TEXT | |
| razorpay_payment_id | TEXT | |
| razorpay_signature | TEXT | |
| status | payment_status (ENUM) | NOT NULL, DEFAULT 'pending' |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() |

### Table: **documents**
| Column Name | Data Type | Constraints |
|------------|-----------|-------------|
| id | SERIAL | PRIMARY KEY |
| title | TEXT | NOT NULL |
| description | TEXT | |
| content | TEXT | NOT NULL |
| uploaded_by | INTEGER | NOT NULL, FK → users(id) |
| topics | TEXT[] | ARRAY |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() |

### Table: **document_chunks**
| Column Name | Data Type | Constraints |
|------------|-----------|-------------|
| id | SERIAL | PRIMARY KEY |
| document_id | INTEGER | NOT NULL, FK → documents(id) CASCADE |
| chunk_text | TEXT | NOT NULL |
| chunk_index | INTEGER | NOT NULL |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() |

### Table: **chunk_embeddings**
| Column Name | Data Type | Constraints |
|------------|-----------|-------------|
| id | SERIAL | PRIMARY KEY |
| chunk_id | INTEGER | NOT NULL, FK → document_chunks(id) CASCADE |
| embedding | TEXT | NOT NULL (JSON string) |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() |

### Table: **proctor_logs**
| Column Name | Data Type | Constraints |
|------------|-----------|-------------|
| id | SERIAL | PRIMARY KEY |
| session_id | INTEGER | NOT NULL, FK → student_exam_sessions(id) CASCADE |
| event_type | TEXT | NOT NULL |
| event_data | JSONB | |
| timestamp | TIMESTAMP | NOT NULL, DEFAULT NOW() |

### Table: **violations**
| Column Name | Data Type | Constraints |
|------------|-----------|-------------|
| id | SERIAL | PRIMARY KEY |
| session_id | INTEGER | NOT NULL, FK → student_exam_sessions(id) CASCADE |
| violation_type | violation_type (ENUM) | NOT NULL |
| severity | INTEGER | NOT NULL, DEFAULT 1 |
| description | TEXT | |
| timestamp | TIMESTAMP | NOT NULL, DEFAULT NOW() |

### Table: **certificates**
| Column Name | Data Type | Constraints |
|------------|-----------|-------------|
| id | SERIAL | PRIMARY KEY |
| session_id | INTEGER | NOT NULL, FK → student_exam_sessions(id) |
| certificate_id | TEXT | NOT NULL, UNIQUE |
| pdf_url | TEXT | |
| issued_at | TIMESTAMP | NOT NULL, DEFAULT NOW() |

### Table: **notifications**
| Column Name | Data Type | Constraints |
|------------|-----------|-------------|
| id | SERIAL | PRIMARY KEY |
| user_id | INTEGER | NOT NULL, FK → users(id) |
| title | TEXT | NOT NULL |
| message | TEXT | NOT NULL |
| is_read | BOOLEAN | DEFAULT false |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() |

### Enums:
- **user_role**: super_admin, admin, examiner, student, proctor
- **exam_status**: draft, scheduled, live, completed, cancelled
- **payment_status**: pending, success, failed, refunded
- **difficulty**: easy, medium, hard
- **violation_type**: tab_switch, face_mismatch, multiple_faces, no_face_detected, suspicious_activity

---

## 4. Project Directory Structure with List of File Names

```
examverse/
│
├── client/                          # Frontend React Application
│   ├── public/
│   │   └── favicon.png
│   ├── src/
│   │   ├── components/              # Reusable React components
│   │   ├── hooks/                   # Custom React hooks
│   │   ├── lib/                     # Utility libraries
│   │   ├── pages/
│   │   │   ├── admin-dashboard.tsx
│   │   │   ├── ai-generator.tsx
│   │   │   ├── analytics.tsx
│   │   │   ├── exam-interface.tsx
│   │   │   ├── exam-results.tsx
│   │   │   ├── exams.tsx
│   │   │   ├── landing.tsx
│   │   │   ├── login.tsx
│   │   │   ├── not-found.tsx
│   │   │   ├── proctoring.tsx
│   │   │   ├── question-bank.tsx
│   │   │   ├── register.tsx
│   │   │   ├── settings.tsx
│   │   │   ├── student-dashboard.tsx
│   │   │   ├── student-profile.tsx
│   │   │   ├── student-registration.tsx
│   │   │   └── students.tsx
│   │   ├── App.tsx                  # Main App component
│   │   ├── index.css                # Global styles
│   │   └── main.tsx                 # React entry point
│   └── index.html                   # HTML template
│
├── server/                          # Backend Express Application
│   ├── lib/
│   │   ├── auth.ts                  # Authentication & JWT utilities
│   │   ├── gemini.ts                # Google Gemini AI integration
│   │   ├── mail.ts                  # Email service (SMTP)
│   │   └── supabase.ts              # Supabase client configuration
│   ├── db.ts                        # Database connection & Drizzle setup
│   ├── index.ts                     # Server entry point
│   ├── routes.ts                    # API route definitions
│   ├── storage.ts                   # Database query functions
│   └── vite.ts                      # Vite middleware for dev
│
├── shared/                          # Shared code between client & server
│   └── schema.ts                    # Database schema & Zod validators
│
├── dist/                            # Production build output
├── node_modules/                    # Dependencies
├── test/                            # Test files
│
├── .env                             # Environment variables (not in git)
├── .env.example                     # Environment variables template
├── .gitignore                       # Git ignore rules
├── components.json                  # Shadcn UI configuration
├── drizzle.config.ts                # Drizzle ORM configuration
├── package.json                     # NPM dependencies & scripts
├── package-lock.json                # Locked dependency versions
├── postcss.config.js                # PostCSS configuration
├── README.md                        # Project documentation
├── tailwind.config.ts               # Tailwind CSS configuration
├── tsconfig.json                    # TypeScript configuration
└── vite.config.ts                   # Vite build configuration
```

---

## 5. Application Testing URLs with User Credentials

### Base URL:
```
Development: http://localhost:5000
Production: [Your deployed URL]
```

### Authentication Endpoints:

#### 1. User Registration
**URL**: `POST /api/auth/register`
```json
{
  "email": "student@example.com",
  "password": "password123",
  "name": "John Doe",
  "role": "student"
}
```

#### 2. User Login
**URL**: `POST /api/auth/login`
```json
{
  "email": "student@example.com",
  "password": "password123"
}
```

### Sample User Credentials:

#### Super Admin
- **Role**: super_admin
- **Username**: superadmin@examverse.com
- **Password**: SuperAdmin@123
- **Access**: Full system access

#### Admin
- **Role**: admin
- **Username**: admin@examverse.com
- **Password**: Admin@123
- **Access**: User management, exam management, analytics

#### Examiner/Teacher
- **Role**: examiner
- **Username**: teacher@examverse.com
- **Password**: Teacher@123
- **Access**: Create exams, questions, AI generation

#### Student 1
- **Role**: student
- **Username**: student1@examverse.com
- **Password**: Student@123
- **Access**: Take exams, view results, certificates

#### Student 2
- **Role**: student
- **Username**: student2@examverse.com
- **Password**: Student@123
- **Access**: Take exams, view results, certificates

#### Proctor
- **Role**: proctor
- **Username**: proctor@examverse.com
- **Password**: Proctor@123
- **Access**: Monitor sessions, view violations

### Testing URLs by Role:

#### Student Testing URLs:
```
1. Landing Page: http://localhost:5000/
2. Student Registration: http://localhost:5000/register
3. Student Login: http://localhost:5000/login
4. Student Dashboard: http://localhost:5000/student-dashboard
5. Browse Exams: http://localhost:5000/exams
6. Student Profile: http://localhost:5000/student-profile
7. Take Exam: http://localhost:5000/exam-interface
8. View Results: http://localhost:5000/exam-results
9. Settings: http://localhost:5000/settings
```

#### Admin/Examiner Testing URLs:
```
1. Admin Dashboard: http://localhost:5000/admin-dashboard
2. Question Bank: http://localhost:5000/question-bank
3. AI Question Generator: http://localhost:5000/ai-generator
4. Analytics: http://localhost:5000/analytics
5. Student Management: http://localhost:5000/students
6. Exam Management: http://localhost:5000/exams
```

#### Proctor Testing URLs:
```
1. Proctoring Dashboard: http://localhost:5000/proctoring
2. Active Sessions: http://localhost:5000/proctoring/sessions
3. Violation Logs: http://localhost:5000/proctoring/violations
```

### API Testing Endpoints:

#### Exam Management:
```
GET    /api/exams                    - List all exams
POST   /api/exams                    - Create new exam (Admin/Examiner)
GET    /api/exams/:id                - Get exam details
PUT    /api/exams/:id                - Update exam (Admin/Examiner)
DELETE /api/exams/:id                - Delete exam (Admin)
```

#### Question Management:
```
GET    /api/questions                - List all questions
POST   /api/questions                - Create question (Admin/Examiner)
PUT    /api/questions/:id            - Update question (Admin/Examiner)
DELETE /api/questions/:id            - Delete question (Admin)
POST   /api/exams/:id/assign-questions - Assign questions to exam
```

#### AI Question Generation:
```
POST   /api/mcq/generate             - Generate AI questions
POST   /api/documents                - Upload document for AI
GET    /api/documents                - List documents
```

#### Exam Session:
```
POST   /api/exam-session/start       - Start exam with token
POST   /api/exam-session/response    - Submit answer
POST   /api/exam-session/submit      - Submit complete exam
GET    /api/student/sessions         - Get student sessions
GET    /api/exam-results/:sessionId  - View exam results
```

#### Proctoring:
```
POST   /api/proctoring/violation     - Log violation
GET    /api/proctoring/sessions      - Get active sessions (Proctor)
GET    /api/proctoring/violations/:sessionId - Get violations
```

#### Certificates:
```
GET    /api/certificates/:sessionId           - Get certificate info
GET    /api/certificates/generate/:sessionId  - Generate certificate
GET    /api/certificates/view/:sessionId      - View certificate HTML
```

#### Payment:
```
POST   /api/payments/create          - Create payment order
POST   /api/payments/verify          - Verify payment
```

#### Analytics (Admin):
```
GET    /api/analytics/overview       - System overview stats
GET    /api/users                    - List all users (Admin)
GET    /api/admin/all-sessions       - All exam sessions (Admin)
GET    /api/admin/student-sessions/:studentId - Student sessions
```

### Environment Variables Required:
```env
DATABASE_URL=postgresql://user:password@host:5432/examverse
JWT_SECRET=your-secret-key-here
GEMINI_API_KEY=your-gemini-api-key
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
NODE_ENV=development
```

### Testing Workflow:

1. **Setup**: Install dependencies with `npm install`
2. **Database**: Run `npm run db:push` to create tables
3. **Start Server**: Run `npm run dev`
4. **Register Users**: Create test users with different roles
5. **Create Exam**: Login as examiner, create exam with questions
6. **Student Flow**: Login as student, register for exam, take exam
7. **View Results**: Check results and generate certificate
8. **Proctoring**: Monitor sessions as proctor
9. **Analytics**: View system analytics as admin

---

**Document Version**: 1.0  
**Last Updated**: November 20, 2025  
**Platform**: ExamVerse Online Examination System
