# 🐛 Debug Question Assignment Issue

## Current Status

The API returns **200 OK** but the UI shows an error. This suggests the assignment is working on the backend but there's a communication issue with the frontend.

## Debugging Steps

### 1. Check Browser Console

Open browser DevTools (F12) and check the Console tab when assigning questions:

```
Expected logs:
- "Assigning questions: { examId: 1, questionIds: [1, 2, 3] }"
- "Assignment response: { status: 200, data: {...} }"
- "Assignment successful: { message: '...', count: 3 }"
```

If you see an error instead, note the exact error message.

### 2. Check Network Tab

In DevTools, go to Network tab:

1. Click on the `assign-questions` request
2. Check the **Response** tab
3. Should see:
```json
{
  "message": "Questions assigned successfully",
  "count": 3
}
```

4. Check **Status Code**: Should be `200`
5. Check **Response Headers**: Should have `Content-Type: application/json`

### 3. Check Server Console

Look at your server terminal for these logs:

```
Assigning questions: { examId: 1, questionIds: [ 1, 2, 3 ] }
Successfully assigned 3 questions to exam 1
Sending response: { message: 'Questions assigned successfully', count: 3 }
```

### 4. Verify Database

Run the test script to check if questions are actually assigned:

```bash
node test-question-assignment.js
```

Expected output:
```
=== Testing Question Assignment ===

Total questions in database: 5

Questions assigned to exam 1: 3

Assigned questions:
1. ID: 1, Text: What is the time complexity...
2. ID: 2, Text: Which data structure uses...
3. ID: 3, Text: Explain the concept of...

Unassigned questions: 2
```

### 5. Manual Database Check

Connect to your database and run:

```sql
-- Check all questions
SELECT id, questionText, examId FROM questions;

-- Check questions for exam 1
SELECT id, questionText, examId FROM questions WHERE examId = 1;

-- Check unassigned questions
SELECT id, questionText, examId FROM questions WHERE examId IS NULL;
```

## Common Issues and Fixes

### Issue 1: CORS Error

**Symptom:** Browser console shows CORS error

**Fix:** Check server CORS configuration

### Issue 2: Authentication Error

**Symptom:** 401 Unauthorized

**Fix:** 
```javascript
// Check if token exists
console.log("Token:", localStorage.getItem("token"));

// If no token, login again
```

### Issue 3: Response Parsing Error

**Symptom:** "Failed to assign questions" even though API returns 200

**Fix:** The mutation might be throwing an error during response parsing

Check browser console for:
```
Assignment response: { status: 200, data: {...} }
```

If `data` is undefined or malformed, the issue is response parsing.

### Issue 4: Questions Already Assigned

**Symptom:** Questions show "Assigned" badge but can't be selected

**Fix:** Questions are already assigned. Check the "View" button to see assigned questions.

### Issue 5: Cache Issue

**Symptom:** UI doesn't update after assignment

**Fix:** 
1. Hard refresh the page (Ctrl+Shift+R)
2. Clear browser cache
3. Check if `queryClient.invalidateQueries` is called

## Testing the Fix

### Step 1: Create Questions

1. Go to Question Bank
2. Create 3-5 questions
3. Note their IDs from the list

### Step 2: Assign Questions

1. Go to Exams page
2. Click "Assign" button on an exam
3. Select 2-3 questions
4. Click "Assign Selected"
5. Watch browser console for logs

### Step 3: Verify Assignment

1. Click "View" button on the same exam
2. Should see the assigned questions
3. Or run: `node test-question-assignment.js`

### Step 4: Take Exam

1. Login as student
2. Register for the exam
3. Click "Take Exam"
4. Should see the assigned questions

## Expected Behavior

### Successful Assignment Flow:

1. **User Action:** Clicks "Assign Selected"
2. **Frontend:** 
   - Logs: "Assigning questions: ..."
   - Sends POST request
3. **Backend:**
   - Logs: "Assigning questions: ..."
   - Updates database
   - Logs: "Successfully assigned N questions..."
   - Returns: `{ message: "...", count: N }`
4. **Frontend:**
   - Logs: "Assignment response: { status: 200, ... }"
   - Logs: "Assignment successful: ..."
   - Shows toast: "Questions assigned successfully"
   - Closes dialog
   - Refreshes exam list
5. **Result:**
   - Questions now have examId set
   - "View" button shows assigned questions
   - Students can see questions when taking exam

## If Still Not Working

### Check These:

1. **Database Connection:**
```bash
# Test database connection
node check-database.js
```

2. **Question IDs:**
```javascript
// In browser console
console.log("Selected questions:", selectedQuestions);
// Should show array of numbers: [1, 2, 3]
```

3. **Exam ID:**
```javascript
// In browser console
console.log("Selected exam:", selectedExam);
// Should show exam object with id property
```

4. **API Response:**
```javascript
// In browser console, after assignment
// Check Network tab > assign-questions > Response
// Should be valid JSON
```

5. **Mutation State:**
```javascript
// Add this to the mutation:
onSettled: (data, error) => {
  console.log("Mutation settled:", { data, error });
}
```

## Quick Fix

If the issue persists, try this simplified version:

```typescript
// In client/src/pages/exams.tsx
const handleAssignQuestions = async () => {
  if (!selectedExam || selectedQuestions.length === 0) return;
  
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`/api/exams/${selectedExam.id}/assign-questions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify({ questionIds: selectedQuestions }),
    });
    
    const data = await response.json();
    console.log("Response:", { status: response.status, data });
    
    if (response.ok) {
      toast({ title: "Success!", description: `${data.count} questions assigned` });
      setIsQuestionsDialogOpen(false);
      setSelectedQuestions([]);
      queryClient.invalidateQueries({ queryKey: ["/api/exams"] });
    } else {
      toast({ title: "Error", description: data.message, variant: "destructive" });
    }
  } catch (error) {
    console.error("Error:", error);
    toast({ title: "Error", description: String(error), variant: "destructive" });
  }
};
```

## Contact Points

If you're still stuck, provide:

1. Browser console logs (full output)
2. Server console logs (full output)
3. Network tab screenshot (Response)
4. Database query results
5. Test script output

This will help identify the exact issue!
