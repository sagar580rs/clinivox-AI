# Clinivox Quick Start Guide

## ⚡ 5-Minute Setup

### Step 1: Install Dependencies ✅
```bash
npm install groq-sdk supabase-js resend
```
**Status**: Already done. Skip if running `npm install`.

---

### Step 2: Get API Keys (15-20 minutes)

#### 🔑 Groq API Key
```
1. Go to https://console.groq.com
2. Sign up/login
3. Navigate to "Keys"
4. Click "Create API Key"
5. Copy the key
```

#### 🔑 Supabase Project
```
1. Go to https://supabase.com
2. Create new project (or use existing)
3. Go to Settings → API
4. Copy:
   - Project URL
   - Anon Key
   - Service Role Key (save securely)
```

*Email delivery is handled via Resend; no Gmail app password is required.*

---

### Step 3: Update `.env.local`

Edit `.env.local` in project root:

```env
# Existing settings (don't change)
NEXT_PUBLIC_FIREBASE_API_KEY=your_existing_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_existing_domain
# ... other Firebase vars ...

# NEW: Add these
GROQ_API_KEY=gsk_your_groq_key_here
GEMINI_API_KEY=your_gemini_api_key_here
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
RESEND_API_KEY=rmk_your_resend_key_here
# Optional: set sender address used by Resend
RESEND_EMAIL_FROM=your-email@domain.com
```

**⚠️ DO NOT commit .env.local to git!**

---

### Step 4: Create Database Tables

1. Login to Supabase dashboard
2. Go to SQL Editor
3. **Run each SQL script below**:

#### Script 1: Patients
```sql
CREATE TABLE patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  date_of_birth DATE,
  medical_history TEXT[],
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### Script 2: Doctors
```sql
CREATE TABLE doctors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  specialization TEXT NOT NULL,
  hospital TEXT NOT NULL,
  experience_years INTEGER,
  email TEXT,
  phone TEXT,
  available_slots TEXT[],
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### Script 3: Appointments
```sql
CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id TEXT NOT NULL,
  doctor_id TEXT,  -- optional now
  symptom_text TEXT NOT NULL,
  ai_summary TEXT,
  risk_level TEXT CHECK (risk_level IN ('low', 'medium', 'high')),
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  status TEXT CHECK (status IN ('scheduled', 'completed', 'cancelled')),
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### Script 4: Prescriptions
```sql
CREATE TABLE prescriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id TEXT NOT NULL,
  doctor_id TEXT NOT NULL,
  patient_id TEXT NOT NULL,
  medicines JSONB NOT NULL,
  follow_up_date TEXT,
  additional_notes TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### Script 5: Symptom Analysis
```sql
CREATE TABLE symptom_analysis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id TEXT NOT NULL,
  appointment_id TEXT,
  symptoms TEXT[],
  possible_condition TEXT,
  risk_level TEXT CHECK (risk_level IN ('low', 'medium', 'high')),
  recommendation TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

✅ All tables created!

---

### Step 5: Add Sample Doctors

Run this in Supabase SQL Editor:

```sql
INSERT INTO doctors (name, specialization, hospital, experience_years, email, phone) VALUES
('Dr. Sarah Chen', 'Cardiologist', 'City Medical Center', 12, 'sarah@example.com', '555-0101'),
('Dr. James Wilson', 'Neurologist', 'St. Mary Hospital', 8, 'james@example.com', '555-0102'),
('Dr. Priya Patel', 'Pediatrician', 'Children''s Hospital', 10, 'priya@example.com', '555-0103'),
('Dr. Michael Brown', 'Orthopedist', 'Sports Medicine Clinic', 15, 'michael@example.com', '555-0104'),
('Dr. Emily Davis', 'General Practitioner', 'Main Street Clinic', 6, 'emily@example.com', '555-0105');
```

✅ Sample doctors added!

---

### Step 6: Start the App

```bash
# Development mode (with hot reload)
npm run dev
```

Then open: **http://localhost:3000**

---

## 🧪 Test the Full Workflow

### As a Patient:

1. **Sign up** → Create new account with Firebase
2. **Go to Dashboard** → `/dashboard`
3. **Browse Doctors** → `/doctors`
4. **Select a Doctor** → Click doctor card
5. **Book Appointment**:
   - Describe symptoms (use 🎤 microphone or type)
   - Select date & time
   - Click "Book Appointment"
6. ✅ Check email for confirmation

### As a Doctor:

1. **Sign up as Doctor** (create separate Firebase account or modify )
2. **Go to Doctor Dashboard** → `/doctor-dashboard`
3. **View Appointments**:
   - See list sorted by risk level
   - 🔴 High Risk first
4. **Write Prescription**:
   - Click "Write Prescription"
   - Add medicine + dosage
   - Save follow-up date
   - Submit
5. ✅ Patient receives prescription email

---

## 🚀 Verify Setup Works

### Check 1: Build Succeeds
```bash
npm run build
```
Should see: ✅ Compiled successfully

### Check 2: API Routes Accessible (dev mode running)
```bash
# In terminal while npm run dev is running:
curl http://localhost:3000/api/doctors
```
Should return JSON with doctors

### Check 3: Email Sends (dev mode running)

1. Book an appointment
2. Check your email inbox
3. Confirmation email should arrive in 10-30 seconds

---

## ⚠️ Common Issues & Fixes

### "Supabase connection failed"
- ✅ Check SUPABASE_URL is correct in `.env.local`
- ✅ Check SUPABASE_ANON_KEY is correct
- ✅ Restart dev server after .env changes

### "Groq API key invalid"  
- ✅ Check GROQ_API_KEY doesn't have typos
- ✅ Verify key is active at console.groq.com
- ✅ Restart dev server

### "Email not sending"
- ✅ Verify RESEND_API_KEY is set and valid
- ✅ Ensure RESEND_EMAIL_FROM (if used) is a verified sender
- ✅ Check inbox and spam folders for the message

### "Voice input not working"
- ✅ Check browser is Chrome/Edge/Firefox
- ✅ Check browser console for errors (F12)
- ✅ Grant microphone permission
- ✅ Use HTTPS in production

---

## 📊 Architecture Overview

```
Patient Login (Firebase) 
    ↓
    → Dashboard (see appointments)
    → Doctors List (search, filter)
    → Book Appointment (voice/text input)
        ↓
        → Groq AI (analyze symptoms)
        → Supabase (save appointment)
        → Resend (send confirmation)
    → View Prescription

Doctor Login (Firebase)
    ↓
    → Doctor Dashboard (see patients by risk)
    → Write Prescription
        ↓
        → Supabase (save prescription)
        → Resend (send to patient)
```

---

## 🎯 Core Files Changed

**New Service Files:**
- `lib/services/groq-service.ts` - AI analysis
- `lib/services/database-service.ts` - Supabase queries
- `lib/services/email-service.ts` - Email sending

**New Pages:**
- `app/dashboard/page.tsx` - Patient home
- `app/doctors/page.tsx` - Doctor directory
- `app/book-appointment/page.tsx` - Booking form
- `app/doctor-dashboard/page.tsx` - Doctor view

**New API Routes:**
- `app/api/analyze-symptoms/route.ts`
- `app/api/doctors/route.ts`
- `app/api/appointments/route.ts` (extended)
- `app/api/prescriptions/route.ts`

**New Components:**
- `components/voice-input.tsx` - Microphone recorder
- `components/dashboard-cards.tsx` - Quick links
- `components/doctor-card.tsx` - Doctor info
- `components/appointment-card.tsx` - Appointment display

---

## 📞 Support Resources

### Groq API Docs
https://console.groq.com/docs

### Supabase Docs
https://supabase.com/docs

### Resend Docs
https://resend.com/docs

### Web Speech API
https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API

---

## ✅ Done!

Your Clinivox Healthcare Platform is ready! 🎉

**Next:** `npm run dev` and start testing!
