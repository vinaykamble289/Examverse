# ExamVerse Design Guidelines

## Design Approach: Material Design System (Productivity Variant)

**Rationale**: ExamVerse is a utility-focused, information-dense educational platform requiring clarity, trust, and efficiency across multiple user roles. Material Design provides excellent patterns for dashboards, data tables, forms, and focused task completion—ideal for exam management and administration.

---

## Typography System

**Font Stack**: 
- Primary: Inter (via Google Fonts) - clean, highly legible for UI and data
- Monospace: JetBrains Mono - for exam tokens, IDs, and technical data

**Hierarchy**:
- Page Titles: text-4xl font-bold (36px)
- Section Headers: text-2xl font-semibold (24px)
- Card Titles: text-lg font-medium (18px)
- Body Text: text-base (16px)
- Labels/Metadata: text-sm font-medium (14px)
- Captions: text-xs (12px)

---

## Layout System

**Spacing Scale**: Consistent use of Tailwind units: **2, 4, 6, 8, 12, 16, 20**
- Component padding: p-6 (cards, forms)
- Section spacing: py-12 to py-20
- Element gaps: gap-4 to gap-8
- Generous whitespace for exam-taking interface to reduce cognitive load

**Grid Structure**:
- Dashboard: 12-column grid for flexible layouts (grid-cols-12)
- Analytics: 3-4 column stats cards (grid-cols-1 md:grid-cols-3 lg:grid-cols-4)
- Exam questions: Single column, max-w-4xl for focused reading
- Admin tables: Full-width with responsive horizontal scroll

---

## Core Component Library

### Navigation & Layout

**Admin/Examiner Dashboard**:
- Persistent sidebar navigation (w-64) with role-based menu items
- Top bar with user profile, notifications bell, quick actions
- Breadcrumb navigation for deep hierarchies
- Collapsible sidebar on mobile

**Student Interface**:
- Minimal top navigation during exams (timer, question counter, submit button)
- Dashboard view shows available exams as cards with key info (date, duration, status)

### Exam-Taking Interface

**Critical Design**: Maximum focus, minimal distraction
- Clean white workspace with single question displayed
- Question palette sidebar showing: answered (check icon), flagged (flag icon), unanswered (empty circle)
- Fixed header: Timer (bold, prominent), Question N of M, Submit button (right-aligned)
- Large, clear option buttons with radio/checkbox indicators
- Generous line-height (leading-relaxed) for question text
- "Flag for Review" and "Clear Response" secondary actions below options
- No decorative elements, animations, or distracting visuals

### Data Display Components

**Tables** (for student lists, exam results, payment history):
- Striped rows for readability
- Sortable column headers with arrow indicators
- Row hover state for interactivity feedback
- Pagination controls at bottom
- Action buttons (view, edit, delete) as icon buttons in last column
- Search/filter bar above table

**Analytics Cards**:
- Stat cards with large numbers, icons, and trend indicators (↑ 12% vs last month)
- Chart cards using responsive chart library (Chart.js or Recharts)
- Grid layout: grid-cols-1 md:grid-cols-2 lg:grid-cols-4

**Question Bank Management**:
- List view with question preview, difficulty badge, topic tags
- Multi-select for bulk operations
- Filter sidebar: difficulty, topic, question type, date range

### Forms & Inputs

**Exam Creation Wizard**:
- Multi-step form with progress indicator
- Sections: Basic Info → Questions/Sections → Rules & Scheduling → Review
- Clear labels above inputs
- Helper text below inputs for guidance
- Validation errors inline and prominent

**MCQ Generator Interface**:
- Two-column layout: Configuration (left) + Preview (right)
- Topic multi-select with tags
- Difficulty slider or radio group
- Document selector with checkbox list
- "Generate Questions" primary action button
- Generated questions appear in scrollable preview with edit capabilities

### Feedback & Status

**Status Badges**:
- Exam Status: Scheduled (blue), Live (green), Completed (gray), Cancelled (red)
- Payment Status: Pending (yellow), Success (green), Failed (red)
- Question Difficulty: Easy (green), Medium (yellow), Hard (red)
- Rounded-full, px-3 py-1, text-xs font-medium

**Toast Notifications**:
- Top-right positioned, auto-dismiss (5s)
- Success (green), Error (red), Warning (yellow), Info (blue)
- Icons + message + optional action button

**Loading States**:
- Skeleton screens for data tables and cards
- Spinner for form submissions
- Progress bar for long operations (PDF generation, bulk uploads)

### Proctoring Dashboard

**Real-time Monitoring**:
- Grid of student thumbnails (if using webcam snapshots from frontend)
- Violation flags (red badge) on student cards
- Side panel with detailed violation log (timestamp, type, severity)
- Live exam status: Active students count, suspicious activity count
- Filter/sort by violation score

---

## Responsive Behavior

- **Desktop (lg:)**: Full sidebar, multi-column layouts, expanded tables
- **Tablet (md:)**: Collapsible sidebar, 2-column grids, horizontal scroll tables
- **Mobile (base)**: Hidden sidebar (hamburger menu), single column, stacked forms

---

## Iconography

**Icon Library**: Heroicons (outline and solid variants via CDN)
- Navigation: home, chart-bar, clipboard-list, users, cog
- Actions: pencil, trash, eye, download, upload
- Status: check-circle, x-circle, exclamation-triangle, clock
- Exam: flag, bookmark, lock, unlock

---

## Images

**Marketing Landing Page** (optional public-facing site):
- Hero section with large image showing students taking exams or celebrating success
- Feature sections with supporting illustrations (exam creation, analytics dashboard screenshots)

**Application Dashboards**:
- Empty states with friendly illustrations ("No exams scheduled yet")
- Certificate preview thumbnails
- User profile avatars with fallback initials

---

## Special Considerations

**Accessibility**:
- High contrast text (WCAG AA minimum)
- Keyboard navigation fully supported in exam interface
- Screen reader labels for all interactive elements
- Focus indicators visible and clear

**Exam Session Design**:
- Timer must be always visible but not anxiety-inducing
- Auto-save indicator ("Last saved: 2 minutes ago")
- Warning modal before tab switch with clear consequences
- Submission requires explicit confirmation (double-check modal)

**Certificate Design**:
- Professional, printable PDF layout
- Institution logo, student name, exam title, score, date
- Unique certificate ID for verification