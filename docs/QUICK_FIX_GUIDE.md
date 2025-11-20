# 🔧 Quick Fix Guide - "Unexpected Token '<'" Error

## What This Error Means

The error "unexpected token '<'" means the server is returning HTML instead of JSON. This typically happens when:

1. The API endpoint doesn't exist (404 page)
2. There's a server error (500 error page)
3. Authentication fails and redirects to login page
4. CORS issues

## Immediate Checks

### 1. Check Server Console

Look for these logs when you click "Assign Selected":

```
Expected:
=== ASSIGN QUESTIONS ENDPOINT HIT ===
URL: /api/exams/1/assign-questions
Method: POST
Params: { id: '1' }
Body: { questionIds: [1, 2, 3] }
Assigning questions: { examId: 1, questionIds: [1, 2, 3] }
Successfully assigned 3 questions to exam 1
Sending response: { message: '...', count: 3 }
```

If you DON'T see "ENDPOINT HIT", the route isn't being reached.

### 2. Check Browser Console

Look for:
```
Starting assignment... { examId: 1, questionIds: [1, 2, 3] }
Response status: 200
Response headers: application/json
Response data: { message: '...', count: 3 }
```

If you see:
```
Response headers: text/html
```
Then the server is returning HTML, not JSON.

### 3. Check Network Tab

1. Open DevTools (F12)
2. Go to Network tab
3. Click "Assign Selected"
4. Find the `assign-questions` request
5. Click on it
6. Check **Response** tab

**If you see HTML:** The endpoint isn't working
**If you see JSON:** The endpoint is working, but frontend has an issue

## Common Fixes

### Fix 1: Server Not Running

**Check:** Is your server running?

```bash
# You should see:
npm run dev
# Server running on port 5000
```

**Solution:** Restart the server

### Fix 2: Wrong URL

**Check:** Browser console shows the URL being called

```javascript
// Should be:
POST http://localhost:5000/api/exams/1/assign-questions

// NOT:
POST http://localhost:5000/exams/1/assign-questions  // Missing /api
POST http://localhost:3000/api/exams/1/assign-questions  // Wrong port
```

**Solution:** Check the fetch URL in the code

### Fix 3: Authentication Issue

**Check:** Do you have a valid token?

```javascript
// In browser console:
localStorage.getItem("token")
// Should return a JWT token string
```

**Solution:** Login again if token is missing

### Fix 4: Route Not Registered

**Check:** Server logs show "ENDPOINT HIT"

**If NOT showing:**
1. Check if the route is in `server/routes.ts`
2. Check if it's after `registerRoutes` is called
3. Restart the server

### Fix 5: Middleware Blocking

**Check:** Server logs show authentication or role errors

**Solution:** Make sure you're logged in as admin/examiner

## Step-by-Step Debug

### Step 1: Verify Server is Running

```bash
# Terminal should show:
[express] Server running on port 5000
```

### Step 2: Test the Endpoint Directly

Open a new terminal and run:

```bash
# Get your token
# Login first, then copy the token from browser localStorage

# Test the endpoint
curl -X POST http://localhost:5000/api/exams/1/assign-questions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"questionIds":[1,2,3]}'
```

Expected response:
```json
{"message":"Questions assigned successfully","count":3}
```

### Step 3: Check Browser Request

In DevTools Network tab:
1. Request URL should be: `http://localhost:5000/api/exams/1/assign-questions`
2. Request Method: `POST`
3. Request Headers should include:
   - `Content-Type: application/json`
   - `Authorization: Bearer ...`
4. Request Payload: `{"questionIds":[1,2,3]}`

### Step 4: Check Response

In DevTools Network tab:
1. Status Code: Should be `200`
2. Response Headers: Should include `Content-Type: application/json`
3. Response Body: Should be JSON, not HTML

## If Still Not Working

### Option 1: Restart Everything

```bash
# Stop the server (Ctrl+C)
# Clear node modules cache
rm -rf node_modules/.cache

# Restart
npm run dev
```

### Option 2: Check Database Connection

```bash
node check-database.js
```

Should show successful connection.

### Option 3: Simplify the Request

Try this in browser console:

```javascript
const token = localStorage.getItem("token");
fetch("http://localhost:5000/api/exams/1/assign-questions", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
  },
  body: JSON.stringify({ questionIds: [1, 2, 3] })
})
.then(r => r.text())
.then(console.log)
.catch(console.error);
```

This will show you the raw response.

## Success Indicators

You'll know it's working when:

1. ✅ Server logs show "ENDPOINT HIT"
2. ✅ Server logs show "Successfully assigned N questions"
3. ✅ Browser console shows "Response status: 200"
4. ✅ Browser console shows "Response data: { message: ..., count: N }"
5. ✅ Toast notification shows "Success!"
6. ✅ Dialog closes
7. ✅ "View" button shows the assigned questions

## Still Stuck?

Provide these details:

1. **Server Console Output** (full logs when clicking assign)
2. **Browser Console Output** (full logs)
3. **Network Tab Screenshot** (showing the request and response)
4. **Response Body** (from Network tab)
5. **Your Code Version** (check if routes.ts has the endpoint)

This will help identify the exact issue!
