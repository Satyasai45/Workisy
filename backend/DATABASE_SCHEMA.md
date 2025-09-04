# Workisy Database Schema - PostgreSQL

## Database Configuration
- **Database Name**: `workisy`
- **Host**: `localhost`
- **Port**: `5432`
- **Username**: `postgres`
- **Password**: `Sai@123`
- **Connection URL**: `postgresql://postgres:Sai@123@localhost:5432/workisy`

## Tables Overview

### 1. Users Table (`users`)
```sql
CREATE TABLE users (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    name TEXT,
    phone TEXT,
    password TEXT,
    profileImg TEXT,
    isVerified BOOLEAN DEFAULT false,
    createdAt TIMESTAMP DEFAULT NOW(),
    updatedAt TIMESTAMP DEFAULT NOW()
);
```

**Fields:**
- `id`: Unique identifier (CUID)
- `email`: User's email address (unique)
- `name`: User's full name
- `phone`: User's phone number
- `password`: Hashed password (nullable for OTP-only users)
- `profileImg`: Profile image URL
- `isVerified`: Email verification status
- `createdAt`: Account creation timestamp
- `updatedAt`: Last update timestamp

### 2. OTPs Table (`otps`)
```sql
CREATE TABLE otps (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL,
    phone TEXT,
    otpCode TEXT NOT NULL,
    isUsed BOOLEAN DEFAULT false,
    expiresAt TIMESTAMP NOT NULL,
    createdAt TIMESTAMP DEFAULT NOW()
);
```

**Fields:**
- `id`: Unique identifier (CUID)
- `email`: Email address for OTP
- `phone`: Phone number for OTP
- `otpCode`: 6-digit OTP code
- `isUsed`: Whether OTP has been used
- `expiresAt`: OTP expiration time (5 minutes)
- `createdAt`: OTP creation timestamp

### 3. Jobs Table (`jobs`)
```sql
CREATE TABLE jobs (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    location TEXT NOT NULL,
    description TEXT NOT NULL,
    requirements TEXT NOT NULL,
    salary TEXT,
    jobType TEXT NOT NULL,
    experienceLevel TEXT NOT NULL,
    workMode TEXT NOT NULL,
    postedDate TIMESTAMP DEFAULT NOW(),
    isActive BOOLEAN DEFAULT true
);
```

**Fields:**
- `id`: Unique identifier (CUID)
- `title`: Job title
- `company`: Company name
- `location`: Job location
- `description`: Job description
- `requirements`: Job requirements
- `salary`: Salary range (optional)
- `jobType`: Full-time, Part-time, Contract, etc.
- `experienceLevel`: Entry, Mid, Senior
- `workMode`: Remote, Hybrid, On-site
- `postedDate`: Job posting date
- `isActive`: Whether job is active

### 4. Resumes Table (`resumes`)
```sql
CREATE TABLE resumes (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
    userId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    fileName TEXT NOT NULL,
    filePath TEXT NOT NULL,
    fileSize INTEGER NOT NULL,
    uploadedAt TIMESTAMP DEFAULT NOW()
);
```

**Fields:**
- `id`: Unique identifier (CUID)
- `userId`: Reference to user who uploaded
- `fileName`: Stored file name
- `filePath`: Full file path
- `fileSize`: File size in bytes
- `uploadedAt`: Upload timestamp

### 5. Job Matches Table (`job_matches`)
```sql
CREATE TABLE job_matches (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
    resumeId TEXT NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
    jobId TEXT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    matchScore FLOAT NOT NULL,
    matchedAt TIMESTAMP DEFAULT NOW(),
    UNIQUE(resumeId, jobId)
);
```

**Fields:**
- `id`: Unique identifier (CUID)
- `resumeId`: Reference to resume
- `jobId`: Reference to job
- `matchScore`: AI-calculated match score (0-100)
- `matchedAt`: Match calculation timestamp

### 6. Job Applications Table (`job_applications`)
```sql
CREATE TABLE job_applications (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
    userId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    jobId TEXT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'applied',
    appliedAt TIMESTAMP DEFAULT NOW(),
    UNIQUE(userId, jobId)
);
```

**Fields:**
- `id`: Unique identifier (CUID)
- `userId`: Reference to user
- `jobId`: Reference to job
- `status`: applied, reviewed, interviewed, rejected, accepted
- `appliedAt`: Application timestamp

### 7. Search History Table (`search_history`)
```sql
CREATE TABLE search_history (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
    userId TEXT REFERENCES users(id) ON DELETE SET NULL,
    searchQuery TEXT NOT NULL,
    filters JSONB,
    searchedAt TIMESTAMP DEFAULT NOW()
);
```

**Fields:**
- `id`: Unique identifier (CUID)
- `userId`: Reference to user (nullable for anonymous searches)
- `searchQuery`: Search query text
- `filters`: JSON object with search filters
- `searchedAt`: Search timestamp

## Relationships

### One-to-Many Relationships:
- `users` → `resumes` (1 user can have multiple resumes)
- `users` → `job_applications` (1 user can apply to multiple jobs)
- `users` → `search_history` (1 user can have multiple search history entries)
- `jobs` → `job_applications` (1 job can have multiple applications)
- `jobs` → `job_matches` (1 job can match multiple resumes)
- `resumes` → `job_matches` (1 resume can match multiple jobs)

### Many-to-Many Relationships:
- `users` ↔ `jobs` (through `job_applications`)
- `resumes` ↔ `jobs` (through `job_matches`)

## Indexes

### Recommended Indexes for Performance:
```sql
-- Users table
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone);

-- Jobs table
CREATE INDEX idx_jobs_company ON jobs(company);
CREATE INDEX idx_jobs_location ON jobs(location);
CREATE INDEX idx_jobs_jobType ON jobs(jobType);
CREATE INDEX idx_jobs_experienceLevel ON jobs(experienceLevel);
CREATE INDEX idx_jobs_workMode ON jobs(workMode);
CREATE INDEX idx_jobs_postedDate ON jobs(postedDate);
CREATE INDEX idx_jobs_isActive ON jobs(isActive);

-- Job Applications
CREATE INDEX idx_job_applications_userId ON job_applications(userId);
CREATE INDEX idx_job_applications_jobId ON job_applications(jobId);
CREATE INDEX idx_job_applications_status ON job_applications(status);

-- Job Matches
CREATE INDEX idx_job_matches_resumeId ON job_matches(resumeId);
CREATE INDEX idx_job_matches_jobId ON job_matches(jobId);
CREATE INDEX idx_job_matches_score ON job_matches(matchScore);

-- Search History
CREATE INDEX idx_search_history_userId ON search_history(userId);
CREATE INDEX idx_search_history_searchedAt ON search_history(searchedAt);

-- OTPs
CREATE INDEX idx_otps_email ON otps(email);
CREATE INDEX idx_otps_expiresAt ON otps(expiresAt);
```

## Sample Data

### Job Types:
- Full-time
- Part-time
- Contract
- Freelance
- Internship

### Experience Levels:
- Entry
- Mid
- Senior
- Lead
- Principal

### Work Modes:
- Remote
- Hybrid
- On-site

### Application Statuses:
- applied
- reviewed
- interviewed
- rejected
- accepted

## Database Commands

### Connect to Database:
```bash
psql -h localhost -U postgres -d workisy
```

### Backup Database:
```bash
pg_dump -h localhost -U postgres workisy > workisy_backup.sql
```

### Restore Database:
```bash
psql -h localhost -U postgres -d workisy < workisy_backup.sql
```

### Reset Database:
```bash
npx prisma db push --force-reset
```

### Seed Sample Data:
```bash
node seed-jobs.js
```

## Environment Variables

```env
DATABASE_URL="postgresql://postgres:Sai@123@localhost:5432/workisy"
JWT_SECRET="your-super-secret-jwt-key-workisy-2024"
NODE_ENV="development"
PORT=5000
FRONTEND_URL="http://localhost:5173"
```

## Prisma Commands

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to database
npx prisma db push

# Open Prisma Studio
npx prisma studio

# Reset database
npx prisma db push --force-reset

# Create migration
npx prisma migrate dev --name init
```
