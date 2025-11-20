# Remaining Features Implementation Plan

## ✅ Completed Features
- Authentication (Login/Register)
- Admin Dashboard (with real data)
- Student Dashboard (with real data)
- Exams Management (Full CRUD)

## 🔄 Features to Implement

### 1. Question Bank (High Priority)

**File:** `client/src/pages/question-bank.tsx`

**Features Needed:**
- ✅ Add Question Dialog
  - Question text (textarea)
  - Options A, B, C, D (inputs)
  - Correct answer (select)
  - Explanation (textarea)
  - Marks (number)
  - Difficulty (select: easy/medium/hard)
  - Topics (multi-select or tags)
  - Exam/Section assignment

- ✅ Edit Question
  - Pre-fill form with existing data
  - Update question

- ✅ Delete Question
  - Confirmation dialog
  - Remove from database

- ✅ Search & Filter
  - Search by question text
  - Filter by difficulty
  - Filter by exam
  - Filter by topic

**API Endpoints Needed:**
```typescript
GET /api/questions - Get all questions
POST /api/questions - Create question
PUT /api/questions/:id - Update question
DELETE /api/questions/:id - Delete question
GET /api/questions/exam/:examId - Get questions by exam
```

**Implementation Steps:**
1. Create question form dialog
2. Add mutations for CRUD operations
3. Implement search and filters
4. Add question to exam functionality
5. Bulk import from CSV/JSON

---

### 2. AI Generator (High Priority)

**File:** `client/src/pages/ai-generator.tsx`

**Features Needed:**
- ✅ Generation Form
  - Topics input (comma-separated or tags)
  - Difficulty selection
  - Number of questions (slider 1-50)
  - Context/Document upload
  - Exam selection (to add questions to)

- ✅ Generate Questions
  - Call Gemini AI API
  - Show loading state
  - Display generated questions

- ✅ Preview & Edit
  - Show generated questions in cards
  - Edit before saving
  - Select which to keep

- ✅ Save to Question Bank
  - Add selected questions to database
  - Optionally add to specific exam

**API Endpoints:**
```typescript
POST /api/mcq/generate - Generate questions (already exists)
POST /api/questions/bulk - Bulk create questions
POST /api/documents - Upload document for context
```

**Implementation Steps:**
1. Create generation form
2. Integrate with existing AI endpoint
3. Add preview cards for generated questions
4. Implement edit functionality
5. Add bulk save to question bank
6. Add to exam functionality

---

### 3. Analytics (Medium Priority)

**File:** `client/src/pages/analytics.tsx`

**Features Needed:**
- ✅ Overview Cards
  - Total students
  - Total exams
  - Total revenue
  - Average score

- ✅ Charts
  - Exam completion rate (pie chart)
  - Student performance over time (line chart)
  - Revenue over time (bar chart)
  - Top performing students (table)

- ✅ Filters
  - Date range picker
  - Exam filter
  - Student filter

- ✅ Export
  - Export to PDF
  - Export to Excel/CSV

**API Endpoints:**
```typescript
GET /api/analytics/overview - Platform stats (already exists)
GET /api/analytics/exams - Exam statistics
GET /api/analytics/students - Student performance
GET /api/analytics/revenue - Revenue data
```

**Libraries Needed:**
- recharts (already installed)
- jsPDF for PDF export
- xlsx for Excel export

**Implementation Steps:**
1. Create analytics cards
2. Add charts with recharts
3. Implement date range filter
4. Add export functionality
5. Create detailed reports

---

### 4. Proctoring (Medium Priority)

**File:** `client/src/pages/proctoring.tsx`

**Features Needed:**
- ✅ Active Sessions List
  - Student name
  - Exam name
  - Start time
  - Violations count
  - Status indicator

- ✅ Session Details
  - Live video feed (if implemented)
  - Violation history
  - Activity log
  - Manual controls

- ✅ Actions
  - Flag violation
  - Send warning
  - Terminate session
  - View full history

**API Endpoints:**
```typescript
GET /api/proctoring/sessions - Active sessions (already exists)
GET /api/proctoring/violations/:sessionId - Violations (already exists)
POST /api/proctoring/violation - Log violation (already exists)
POST /api/proctoring/warning - Send warning
POST /api/proctoring/terminate - Terminate session
```

**Implementation Steps:**
1. Create sessions table
2. Add session details modal
3. Implement violation logging
4. Add manual controls
5. Real-time updates (WebSocket)

---

### 5. Students Management (Low Priority)

**File:** `client/src/pages/students.tsx` (new)

**Features Needed:**
- ✅ Students List
  - Name, email, registration date
  - Exams taken
  - Average score
  - Status (active/suspended)

- ✅ Student Details
  - Profile information
  - Exam history
  - Payment history
  - Performance charts

- ✅ Actions
  - View profile
  - Suspend/Activate
  - Reset password
  - Send email

**API Endpoints:**
```typescript
GET /api/students - Get all students
GET /api/students/:id - Get student details
PUT /api/students/:id - Update student
POST /api/students/:id/suspend - Suspend student
POST /api/students/:id/reset-password - Reset password
```

---

### 6. Settings (Low Priority)

**File:** `client/src/pages/settings.tsx`

**Features Needed:**
- ✅ Profile Settings
  - Update name, email
  - Change password
  - Profile picture

- ✅ System Settings
  - Platform name
  - Logo upload
  - Theme settings
  - Timezone

- ✅ Email Settings
  - SMTP configuration
  - Email templates
  - Test email

- ✅ Payment Settings
  - Payment gateway config
  - Currency settings
  - Tax settings

- ✅ Security Settings
  - Session timeout
  - Password policy
  - Two-factor authentication

**API Endpoints:**
```typescript
GET /api/settings - Get all settings
PUT /api/settings - Update settings
POST /api/settings/test-email - Test email
POST /api/settings/upload-logo - Upload logo
```

---

## Implementation Priority

### Phase 1 (Immediate)
1. ✅ Question Bank - Full CRUD
2. ✅ AI Generator - Working generation

### Phase 2 (This Week)
3. ✅ Analytics - Basic charts
4. ✅ Proctoring - Session monitoring

### Phase 3 (Next Week)
5. ✅ Students Management
6. ✅ Settings Page

---

## Quick Implementation Guide

### For Each Feature:

1. **Create State Management**
```typescript
const [isDialogOpen, setIsDialogOpen] = useState(false);
const [formData, setFormData] = useState({...});
```

2. **Add Queries**
```typescript
const { data, isLoading } = useQuery({
  queryKey: ["/api/endpoint"],
});
```

3. **Add Mutations**
```typescript
const createMutation = useMutation({
  mutationFn: async (data) => {
    const token = localStorage.getItem("token");
    const response = await fetch("/api/endpoint", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify(data),
    });
    return response.json();
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["/api/endpoint"] });
    toast({ title: "Success" });
  },
});
```

4. **Create Dialogs/Forms**
```typescript
<Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
  <DialogContent>
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
    </form>
  </DialogContent>
</Dialog>
```

5. **Add Error Handling**
```typescript
try {
  // operation
} catch (error) {
  toast({
    title: "Error",
    description: error.message,
    variant: "destructive",
  });
}
```

---

## Code Templates

### Question Form Template
```typescript
const questionFormData = {
  questionText: "",
  options: ["", "", "", ""],
  correctAnswer: "",
  explanation: "",
  marks: 1,
  difficulty: "medium",
  topics: [],
  examId: null,
  sectionId: null,
};
```

### AI Generation Template
```typescript
const generateQuestions = async () => {
  const response = await fetch("/api/mcq/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      topics: selectedTopics,
      difficulty: selectedDifficulty,
      numQuestions: questionCount,
      context: documentContext,
    }),
  });
  return response.json();
};
```

### Analytics Chart Template
```typescript
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

<LineChart data={data}>
  <CartesianGrid strokeDasharray="3 3" />
  <XAxis dataKey="date" />
  <YAxis />
  <Tooltip />
  <Legend />
  <Line type="monotone" dataKey="score" stroke="#8884d8" />
</LineChart>
```

---

## Testing Checklist

For each feature:
- [ ] Create operation works
- [ ] Read/List operation works
- [ ] Update operation works
- [ ] Delete operation works
- [ ] Search/Filter works
- [ ] Loading states show
- [ ] Error handling works
- [ ] Toast notifications appear
- [ ] Data refreshes after operations

---

## Summary

All features follow the same pattern:
1. State management with useState
2. Data fetching with useQuery
3. Mutations with useMutation
4. Forms with dialogs
5. Error handling with toast
6. Loading states
7. Token authentication

The Exams page is a complete reference implementation that can be used as a template for all other features.

**Next Steps:**
1. Implement Question Bank (highest priority)
2. Implement AI Generator
3. Add Analytics charts
4. Complete Proctoring monitoring
5. Add Students management
6. Create Settings page

Each feature should take 2-4 hours to implement following the established patterns.
