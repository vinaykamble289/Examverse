# ✅ Profiles Table Added

## What Was Created

### Database Schema

Added a new `profiles` table to store additional user information:

```typescript
export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
  phone: text("phone"),
  dateOfBirth: text("date_of_birth"),
  gender: text("gender"),
  address: text("address"),
  city: text("city"),
  state: text("state"),
  zipCode: text("zip_code"),
  country: text("country").default("India"),
  institution: text("institution"),
  studentId: text("student_id"),
  department: text("department"),
  semester: text("semester"),
  profilePicture: text("profile_picture"),
  bio: text("bio"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
```

### Features

**Profile Fields:**
- ✅ Phone number
- ✅ Date of birth
- ✅ Gender
- ✅ Full address (address, city, state, zip code)
- ✅ Country (defaults to "India")
- ✅ Institution/University
- ✅ Student ID
- ✅ Department
- ✅ Semester
- ✅ Profile picture URL
- ✅ Bio/About

**Relationships:**
- One-to-one relationship with users table
- Cascade delete (profile deleted when user is deleted)
- Unique constraint on userId

### API Changes

**Registration Endpoint (`POST /api/auth/register`)**

Now accepts profile data:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword",
  "role": "student",
  "profile": {
    "phone": "+1234567890",
    "dateOfBirth": "2000-01-01",
    "gender": "male",
    "address": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "institution": "University Name",
    "studentId": "STU123456"
  }
}
```

**Response:**
```json
{
  "user": {
    "id": 1,
    "email": "john@example.com",
    "name": "John Doe",
    "role": "student"
  },
  "token": "jwt-token-here"
}
```

### Storage Methods

Added three new methods to storage:

```typescript
// Create a new profile
async createProfile(profile: InsertProfile): Promise<Profile>

// Get profile by user ID
async getProfile(userId: number): Promise<Profile | undefined>

// Update profile
async updateProfile(userId: number, profile: Partial<InsertProfile>): Promise<void>
```

### Frontend Integration

**Student Registration Form**

The student registration form now properly sends all profile data:

```typescript
const response = await fetch("/api/auth/register", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    name: data.fullName,
    email: data.email,
    password: data.password,
    role: "student",
    profile: {
      phone: data.phone,
      dateOfBirth: data.dateOfBirth,
      gender: data.gender,
      address: data.address,
      city: data.city,
      state: data.state,
      zipCode: data.zipCode,
      institution: data.institution,
      studentId: data.studentId,
    },
  }),
});
```

## Database Migration

### Push Schema to Database

Run this command to create the profiles table:

```bash
npm run db:push
```

Expected output:
```
[✓] Pulling schema from database...
[✓] Changes applied successfully!
```

### Verify Table Creation

```bash
npm run db:studio
```

This will open Drizzle Studio where you can see the new `profiles` table.

## Usage Examples

### Create User with Profile

```typescript
// Register endpoint automatically handles this
const user = await storage.createUser({
  name: "John Doe",
  email: "john@example.com",
  password: hashedPassword,
  role: "student",
});

await storage.createProfile({
  userId: user.id,
  phone: "+1234567890",
  dateOfBirth: "2000-01-01",
  gender: "male",
  address: "123 Main St",
  city: "New York",
  state: "NY",
  zipCode: "10001",
  institution: "University Name",
  studentId: "STU123456",
});
```

### Get User with Profile

```typescript
const user = await db.query.users.findFirst({
  where: eq(users.id, userId),
  with: {
    profile: true,
  },
});

console.log(user.profile.phone);
console.log(user.profile.institution);
```

### Update Profile

```typescript
await storage.updateProfile(userId, {
  phone: "+9876543210",
  city: "Los Angeles",
  state: "CA",
});
```

## Benefits

### Data Organization
- ✅ Separates authentication data from profile data
- ✅ Keeps users table lean and focused
- ✅ Allows optional profile fields
- ✅ Easy to extend with more fields

### Performance
- ✅ Only load profile data when needed
- ✅ Faster user authentication queries
- ✅ Indexed userId for quick lookups

### Flexibility
- ✅ Profile is optional (not all users need it)
- ✅ Can add role-specific profile fields
- ✅ Easy to add new fields without affecting users table

## Future Enhancements

### Possible Additions

1. **Profile Verification**
   ```typescript
   isPhoneVerified: boolean
   isAddressVerified: boolean
   ```

2. **Social Links**
   ```typescript
   linkedinUrl: text
   githubUrl: text
   websiteUrl: text
   ```

3. **Academic Details**
   ```typescript
   enrollmentYear: text
   graduationYear: text
   cgpa: decimal
   ```

4. **Emergency Contact**
   ```typescript
   emergencyContactName: text
   emergencyContactPhone: text
   emergencyContactRelation: text
   ```

5. **Preferences**
   ```typescript
   language: text
   timezone: text
   notifications: jsonb
   ```

## API Endpoints to Add

### Get Profile
```typescript
app.get("/api/profile", authMiddleware, async (req: AuthRequest, res) => {
  const profile = await storage.getProfile(req.user.userId);
  res.json(profile);
});
```

### Update Profile
```typescript
app.put("/api/profile", authMiddleware, async (req: AuthRequest, res) => {
  await storage.updateProfile(req.user.userId, req.body);
  res.json({ message: "Profile updated" });
});
```

### Upload Profile Picture
```typescript
app.post("/api/profile/picture", authMiddleware, upload.single('picture'), async (req: AuthRequest, res) => {
  const pictureUrl = await uploadToStorage(req.file);
  await storage.updateProfile(req.user.userId, { profilePicture: pictureUrl });
  res.json({ pictureUrl });
});
```

## Testing

### Test Registration with Profile

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "role": "student",
    "profile": {
      "phone": "+1234567890",
      "gender": "male",
      "city": "New York",
      "institution": "Test University"
    }
  }'
```

### Verify in Database

```sql
-- Check user
SELECT * FROM users WHERE email = 'test@example.com';

-- Check profile
SELECT p.* FROM profiles p
JOIN users u ON p.user_id = u.id
WHERE u.email = 'test@example.com';
```

## Migration Checklist

- [x] Add profiles table to schema
- [x] Add relations between users and profiles
- [x] Create insert schema for profiles
- [x] Add storage methods (create, get, update)
- [x] Update registration endpoint
- [x] Update student registration form
- [ ] Run `npm run db:push` to create table
- [ ] Test registration with profile data
- [ ] Verify data in database

## Next Steps

1. **Push schema to database:**
   ```bash
   npm run db:push
   ```

2. **Test registration:**
   - Go to http://localhost:5000/register/student
   - Fill out the complete form
   - Submit and verify success

3. **Check database:**
   ```bash
   npm run db:studio
   ```
   - Verify profiles table exists
   - Check that profile data is saved

4. **Add profile endpoints:**
   - GET /api/profile - Get current user's profile
   - PUT /api/profile - Update profile
   - POST /api/profile/picture - Upload profile picture

---

**Status:** ✅ Complete
**Table:** profiles
**Relationship:** One-to-one with users
**Fields:** 15 profile fields
**Ready for:** Database migration
