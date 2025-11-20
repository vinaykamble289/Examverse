# 🎓 Certificate Generation Guide

## How It Works

The certificate system now generates beautiful HTML certificates that can be viewed, printed, and saved.

## Certificate Flow

### 1. Student Passes Exam
- Student completes an exam
- Score is calculated
- If score >= passing marks, `passed = true`

### 2. Certificate Becomes Available
- Certificate can be downloaded from:
  - Student Profile page
  - Exam Results page
  - Student Dashboard

### 3. Certificate Generation
When student clicks "Download Certificate":

1. **API Call:** `GET /api/certificates/generate/:sessionId`
2. **Check:** Verifies exam was passed
3. **Generate:** Creates certificate record in database
4. **Return:** Returns URL to view certificate
5. **Open:** Certificate opens in new browser tab

### 4. Certificate Display
- **URL:** `/api/certificates/view/:sessionId`
- **Format:** Full HTML page
- **Features:**
  - Professional design
  - Student name
  - Exam title
  - Score and percentage
  - Certificate ID
  - Date of achievement
  - Printable format

## Testing the Certificate

### Step 1: Pass an Exam
```
1. Login as student
2. Register for an exam
3. Take the exam
4. Score >= passing marks
5. Submit exam
```

### Step 2: View Results
```
1. Go to Student Dashboard
2. Find completed exam
3. Click "View Results"
4. See pass/fail status
```

### Step 3: Download Certificate
```
From Results Page:
- Click "Download Certificate" button

From Profile Page:
- Go to "My Profile"
- Scroll to "My Certificates"
- Click "Download" on any certificate

From Dashboard:
- Find passed exam
- Click "Download Certificate"
```

### Step 4: View Certificate
```
1. Certificate opens in new tab
2. Shows beautiful certificate design
3. Can be printed (Ctrl+P or Cmd+P)
4. Can be saved as PDF (Print > Save as PDF)
```

## Certificate Features

### Design Elements
- **Header:** Certificate title with graduation cap icon
- **Student Name:** Large, prominent display
- **Exam Title:** Clear exam identification
- **Score:** Highlighted score with percentage
- **Certificate ID:** Unique identifier
- **Date:** Date of achievement
- **Signatures:** Authorized signature sections
- **Border:** Professional double border design

### Colors
- Primary: Purple gradient (#667eea to #764ba2)
- Text: Dark gray for readability
- Accents: Gold/purple for highlights
- Background: White for printing

### Print Features
- Optimized for A4/Letter size
- High-quality typography
- Professional layout
- No background colors when printing
- Clean, crisp borders

## API Endpoints

### Generate Certificate
```
GET /api/certificates/generate/:sessionId

Response:
{
  "certificateId": "CERT-1234567890-5",
  "certificateUrl": "/api/certificates/view/5",
  "issuedAt": "2024-01-15T10:30:00.000Z"
}
```

### View Certificate
```
GET /api/certificates/view/:sessionId

Response: HTML page (certificate)
```

## Database Schema

```sql
certificates table:
- id: serial primary key
- sessionId: integer (references student_exam_sessions)
- certificateId: text unique (e.g., "CERT-1234567890-5")
- pdfUrl: text (URL to view certificate)
- issuedAt: timestamp (auto-generated)
```

## Troubleshooting

### Certificate Not Showing

**Issue:** "Certificate not found" error

**Solutions:**
1. Make sure exam was passed
2. Check if session exists
3. Try generating again
4. Check server logs

### Certificate Not Opening

**Issue:** Button clicks but nothing happens

**Solutions:**
1. Check browser popup blocker
2. Try right-click > Open in new tab
3. Check browser console for errors
4. Verify API endpoint is accessible

### Certificate Looks Wrong

**Issue:** Design is broken or incomplete

**Solutions:**
1. Hard refresh the page (Ctrl+Shift+R)
2. Clear browser cache
3. Try different browser
4. Check if CSS is loading

### Can't Print Certificate

**Issue:** Print button doesn't work

**Solutions:**
1. Use browser print (Ctrl+P or Cmd+P)
2. Select "Save as PDF" as printer
3. Adjust print settings (margins, scale)
4. Try "Print to PDF" option

## Customization

### Change Certificate Design

Edit the `generateCertificateHTML` function in `server/routes.ts`:

```typescript
function generateCertificateHTML(data: {
  studentName: string;
  examTitle: string;
  score: number;
  totalMarks: number;
  date: string;
  certificateId: string;
}) {
  // Modify HTML and CSS here
  return `<!DOCTYPE html>...`;
}
```

### Add Logo

Add an image tag in the certificate HTML:
```html
<img src="your-logo-url" alt="Logo" class="logo" />
```

### Change Colors

Modify the CSS in `generateCertificateHTML`:
```css
.certificate {
  background: linear-gradient(135deg, #your-color-1, #your-color-2);
}
```

## Production Considerations

### For Production Use:

1. **PDF Generation:**
   - Use a library like `puppeteer` or `pdfkit`
   - Generate actual PDF files
   - Store in cloud storage (S3, Cloudinary)

2. **Security:**
   - Add watermarks
   - Digital signatures
   - QR codes for verification

3. **Storage:**
   - Store PDFs in cloud storage
   - Keep URLs in database
   - Implement expiry if needed

4. **Verification:**
   - Public verification page
   - Certificate ID lookup
   - QR code scanning

## Example Usage

### In Student Profile Component:
```typescript
const handleDownloadCertificate = async (sessionId: number) => {
  const token = localStorage.getItem("token");
  const response = await fetch(`/api/certificates/generate/${sessionId}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  
  const data = await response.json();
  window.open(data.certificateUrl, "_blank");
};
```

### In Results Page:
```typescript
<Button onClick={() => handleDownloadCertificate(session.id)}>
  <Award className="h-4 w-4 mr-2" />
  Download Certificate
</Button>
```

## Success Indicators

Certificate is working when:
- ✅ Button click opens new tab
- ✅ Certificate displays with all details
- ✅ Student name is correct
- ✅ Exam title is correct
- ✅ Score and percentage are accurate
- ✅ Certificate ID is unique
- ✅ Date is correct
- ✅ Design looks professional
- ✅ Can be printed
- ✅ Can be saved as PDF

## Summary

The certificate system is now fully functional:
- Generates on first request
- Stores in database
- Opens in new tab
- Beautiful professional design
- Print-ready format
- Unique certificate IDs
- Verification ready

Students can now download and share their achievements! 🎉
