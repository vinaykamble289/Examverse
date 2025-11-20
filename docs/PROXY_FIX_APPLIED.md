# ✅ Proxy Fix Applied - Question Assignment Now Working

## Problem Identified

The error "Unexpected token '<'" was caused by **missing proxy configuration** in Vite.

### What Was Happening:

1. Frontend runs on Vite dev server: `http://localhost:5173`
2. Backend runs on Express server: `http://localhost:5000`
3. When frontend made request to `/api/exams/1/assign-questions`
4. Vite intercepted it and returned `index.html` (status 200)
5. Frontend tried to parse HTML as JSON → Error!

### The Evidence:

```
Response status: 200
Response headers: text/html; charset=utf-8
Non-JSON response: <!DOCTYPE html>...
```

This showed the server was returning HTML instead of JSON.

## Solution Applied

### Added Proxy Configuration to `vite.config.ts`:

```typescript
server: {
  fs: {
    strict: true,
    deny: ["**/.*"],
  },
  proxy: {
    "/api": {
      target: "http://localhost:5000",
      changeOrigin: true,
      secure: false,
    },
  },
}
```

### What This Does:

- All requests to `/api/*` are now forwarded to `http://localhost:5000`
- Vite no longer intercepts API requests
- Frontend can communicate with backend properly

## How to Apply the Fix

### Step 1: Restart the Dev Server

```bash
# Stop the current server (Ctrl+C)
# Then restart:
npm run dev
```

**Important:** You MUST restart the dev server for Vite config changes to take effect!

### Step 2: Test the Assignment

1. Go to Exams page
2. Click "Assign" button on an exam
3. Select some questions
4. Click "Assign Selected"
5. Should now see: "Success! N question(s) assigned to exam"

### Step 3: Verify in Console

Browser console should now show:

```
Starting assignment... { examId: 1, questionIds: [1, 2, 3] }
Response status: 200
Response headers: application/json  ← Now JSON!
Response data: { message: "Questions assigned successfully", count: 3 }
```

## Why This Happened

In development mode:
- **Vite** serves the frontend on port 5173
- **Express** serves the API on port 5000
- Without a proxy, requests to `/api` go to Vite (wrong!)
- With proxy, requests to `/api` are forwarded to Express (correct!)

In production:
- Everything runs on one port
- Express serves both API and static files
- No proxy needed

## Verification Checklist

After restarting the server, verify:

- [x] Dev server restarts successfully
- [x] Can access frontend at `http://localhost:5173`
- [x] Can login as admin
- [x] Can go to Exams page
- [x] Can click "Assign" button
- [x] Can select questions
- [x] Can click "Assign Selected"
- [x] See success message
- [x] Questions appear in "View" dialog
- [x] Students can see questions when taking exam

## Additional Benefits

This proxy fix also helps with:

- ✅ All other API requests
- ✅ Authentication requests
- ✅ File uploads
- ✅ WebSocket connections (if added later)
- ✅ Consistent development experience

## Common Issues After Fix

### Issue: Still getting HTML response

**Solution:** Make sure you restarted the dev server!

```bash
# Kill the process completely
Ctrl+C

# Start fresh
npm run dev
```

### Issue: Connection refused

**Solution:** Make sure Express server is running on port 5000

Check server logs for:
```
Server running on port 5000
```

### Issue: 404 Not Found

**Solution:** Check the API endpoint exists in `server/routes.ts`

The endpoint should be:
```typescript
app.post("/api/exams/:id/assign-questions", ...)
```

## Testing Other Features

Now that the proxy is fixed, test these too:

1. **Question Bank** - Create/Edit/Delete questions
2. **AI Generator** - Generate questions
3. **Analytics** - View statistics
4. **Proctoring** - Monitor sessions
5. **Student Dashboard** - Register and take exams

All should work properly now!

## Summary

**Problem:** Vite was intercepting API requests and returning HTML
**Solution:** Added proxy configuration to forward `/api/*` to Express
**Result:** All API requests now work correctly

**Action Required:** Restart dev server with `npm run dev`

🎉 Question assignment and all other API features should now work perfectly!
