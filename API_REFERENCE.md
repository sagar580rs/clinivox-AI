# Clinivox API Reference & Troubleshooting

## 📡 API Endpoints

### 1. Analyze Symptoms (Groq AI)

**Endpoint**: `POST /api/analyze-symptoms`

**Request Body**:
```json
{
  "symptom_text": "I have a high fever, headache, and body aches",
  "patient_id": "user123",
  "appointment_id": "appt456"
}
```

**Response** (Success - 200):
```json
{
  "success": true,
  "analysis": {
    "symptoms": ["fever", "headache", "body aches"],
    "possible_condition": "viral infection",
    "risk_level": "medium",
    "recommendation": "Schedule doctor consultation within 24 hours"
  },
  "saved_id": "analysis123"
}
```

**Response** (Error - 400/500):
```json
{
  "success": false,
  "error": "Missing symptom_text parameter"
}
```

**Parameters**:
- `symptom_text` (required): Patient's symptom description
- `patient_id` (optional): For database persistence
- `appointment_id` (optional): Link to appointment

---

### 2. Book Appointment

**Endpoint**: `POST /api/book-appointment`

**Request Body**:
```json
{
  "patient_id": "user123",
  "doctor_id": "doc456",
  "symptom_text": "I have a persistent cough",
  "date": "2024-02-15",
  "time": "14:30"
}
```

**Response** (Success - 200):
```json
{
  "success": true,
  "appointment": {
    "id": "appt789",
    "patient_id": "user123",
    "doctor_id": "doc456",
    "symptom_text": "I have a persistent cough",
    "ai_summary": "Possible respiratory infection...",
    "risk_level": "low",
    "date": "2024-02-15",
    "time": "14:30",
    "status": "scheduled",
    "created_at": "2024-02-10T10:00:00Z"
  },
  "aiAnalysis": {
    "symptoms": ["cough"],
    "possible_condition": "respiratory infection",
    "risk_level": "low",
    "recommendation": "Rest and hydration"
  }
}
```

**Parameters**:
- `patient_id` (required): Patient ID from Firebase
- `doctor_id` (optional): Doctor ID from Supabase (can be omitted for generic appointments)
- `symptom_text` (required): Symptom description
- `date` (required): Format YYYY-MM-DD
- `time` (required): Format HH:MM

---

### 3. Get Doctors List

**Endpoint**: `GET /api/doctors`

**Query Parameters**: None

**Response** (Success - 200):
```json
{
  "success": true,
  "doctors": [
    {
      "id": "doc456",
      "name": "Dr. Sarah Chen",
      "specialization": "Cardiologist",
      "hospital": "City Medical Center",
      "experience_years": 12,
      "email": "sarah@example.com",
      "phone": "555-0101",
      "created_at": "2024-01-15T00:00:00Z"
    },
    {
      "id": "doc457",
      "name": "Dr. James Wilson",
      "specialization": "Neurologist",
      "hospital": "St. Mary Hospital",
      "experience_years": 8,
      "email": "james@example.com",
      "phone": "555-0102",
      "created_at": "2024-01-15T00:00:00Z"
    }
  ]
}
```

---

### 4. Get Appointments

**Endpoint**: `GET /api/appointments`

**Query Parameters**:
- `patient_id` or `patientId`: Get patient's appointments
- `doctor_id` or `doctorId`: Get doctor's appointments

**Example**: `GET /api/appointments?patient_id=user123`

**Response** (Success - 200):
```json
{
  "success": true,
  "appointments": [
    {
      "id": "appt789",
      "patient_id": "user123",
      "doctor_id": "doc456",
      "doctor_name": "Dr. Sarah Chen",
      "symptom_text": "High fever and cough",
      "ai_summary": "Possible viral respiratory infection",
      "risk_level": "medium",
      "date": "2024-02-15",
      "time": "14:30",
      "status": "scheduled",
      "created_at": "2024-02-10T10:00:00Z"
    }
  ]
}
```

**For Doctor View** (sorted by risk level):
`GET /api/appointments?doctor_id=doc456`
- Returns appointments sorted by risk_level DESC
- HIGH risk first, then MEDIUM, then LOW

---

### 5. Create Appointment (Alternative Method)

**Endpoint**: `POST /api/appointments`

**Request Body**:
```json
{
  "patient_id": "user123",
  "doctor_id": "doc456",
  "symptom_text": "Sharp chest pain",
  "date": "2024-02-15",
  "time": "10:00"
}
```

**Response** (Success - 200):
```json
{
  "success": true,
  "appointment": {
    "id": "appt790",
    "patient_id": "user123",
    "doctor_id": "doc456",
    "risk_level": "high",
    "status": "scheduled",
    ...
  }
}
```

---

### 6. Create Prescription

*(email delivery now uses Resend instead of Nodemailer)*

**Endpoint**: `POST /api/prescriptions`

**Request Body**:
```json
{
  "appointment_id": "appt789",
  "doctor_id": "doc456",
  "patient_id": "user123",
  "medicines": [
    {
      "name": "Amoxicillin",
      "dosage": "500mg",
      "instructions": "Take 3 times daily with food"
    },
    {
      "name": "Paracetamol",
      "dosage": "500mg",
      "instructions": "Take as needed for fever"
    }
  ],
  "follow_up_date": "2024-02-22",
  "additional_notes": "Stop if any allergic reactions occur"
}
```

**Response** (Success - 200):
```json
{
  "success": true,
  "prescription": {
    "id": "presc123",
    "appointment_id": "appt789",
    "doctor_id": "doc456",
    "patient_id": "user123",
    "medicines": [
      {
        "name": "Amoxicillin",
        "dosage": "500mg",
        "instructions": "Take 3 times daily with food"
      },
      {
        "name": "Paracetamol",
        "dosage": "500mg",
        "instructions": "Take as needed for fever"
      }
    ],
    "follow_up_date": "2024-02-22",
    "additional_notes": "Stop if any allergic reactions occur",
    "created_at": "2024-02-15T15:00:00Z"
  },
  "email_sent": true
}
```

---

### 7. Get Prescriptions

**Endpoint**: `GET /api/prescriptions`

**Query Parameters**:
- `patient_id` or `patientId`: Get prescriptions for patient

**Example**: `GET /api/prescriptions?patient_id=user123`

**Response** (Success - 200):
```json
{
  "success": true,
  "prescriptions": [
    {
      "id": "presc123",
      "appointment_id": "appt789",
      "doctor_id": "doc456",
      "doctor_name": "Dr. Sarah Chen",
      "patient_id": "user123",
      "medicines": [
        {
          "name": "Amoxicillin",
          "dosage": "500mg",
          "instructions": "Take 3 times daily with food"
        }
      ],
      "follow_up_date": "2024-02-22",
      "additional_notes": "Stop if any allergic reactions occur",
      "created_at": "2024-02-15T15:00:00Z"
    }
  ]
}
```

---

## 🐛 Troubleshooting Guide

### Issue: "Cannot connect to Supabase"

**Symptoms**:
- API returns 500 error
- Backend logs show "Invalid supabaseUrl"
- Database queries timeout

**Fixes**:
1. **Check .env.local**:
   ```bash
   # Verify this file exists and has:
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxxx
   ```

2. **Verify Supabase Project is Active**:
   - Go to supabase.com dashboard
   - Check project status (should be "Active")
   - If suspended, upgrade plan if needed

3. **Test Connection**:
   ```bash
   # In dev console (npm run dev running)
   curl http://localhost:3000/api/doctors
   ```
   Should return doctor list, not error

4. **Restart Dev Server**:
   ```bash
   # Stop: Ctrl+C
   # Start: npm run dev
   ```

---

### Issue: "Groq API key is invalid"

**Symptoms**:
- POST /api/analyze-symptoms returns 401 error
- Logs show "Unauthorized" or "Invalid authentication"

**Fixes**:
1. **Verify API Key Format**:
   ```bash
   # Should start with "gsk_" and be ~60 chars
   GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   ```

2. **Check Key is Active**:
   - Go to https://console.groq.com
   - Navigate to "API Keys"
   - Your key should show "Active" status

3. **Test API Key**:
   ```bash
   # In terminal, replace YOUR_KEY
   curl -X POST https://api.groq.com/analyze \
     -H "Authorization: Bearer gsk_YOUR_KEY"
   ```

4. **Regenerate Key**:
   - Go to console.groq.com → Keys
   - Delete old key
   - Create new key
   - Update .env.local

---

### Issue: "Email not sending"

**Symptoms**:
- Prescription created but patient doesn't receive email
- No error message in console
- Email arrives 5+ minutes later or not at all

**Common Causes & Fixes**:

1. **Resend API Key Missing/Invalid**:
   ```
   - Check RESEND_API_KEY in .env.local
   - Ensure it starts with "re_" and is active on resend.com
   ```

2. **Sender Address Not Verified**:
   ```
   - If you override RESEND_EMAIL_FROM, make sure the address is verified
   - Otherwise Resend will default to no-reply@clinivox.com
   ```

3. **Wrong Recipient Email**:
   - Check the patient’s email in the database
   - No typos or formatting errors

4. **Test Email Service**:
   - Create `/test-email.js`:
   ```javascript
   const { Resend } = require("resend");
   const resend = new Resend(process.env.RESEND_API_KEY);
   resend.emails.send({
     from: process.env.RESEND_EMAIL_FROM || "no-reply@clinivox.com",
     to: "test@example.com",
     subject: "Test",
     html: "<p>Test email</p>",
   }).then(r => console.log("sent", r)).catch(console.error);
   ```

   - Run: `node test-email.js`

---

### Issue: "Voice input not working"

**Symptoms**:
- Microphone button doesn't respond
- No transcript appears
- Browser console shows errors

**Fixes**:

1. **Check Browser Support**:
   - ✅ Chrome/Chromium
   - ✅ Edge
   - ✅ Firefox (partial)
   - ❌ Safari (not supported)

2. **Microphone Permission**:
   - Click microphone in address bar
   - Select "Allow"
   - Reload page

3. **Check Browser Console** (F12):
   ```javascript
   // In console, check:
   typeof webkitSpeechRecognition
   // Should return "function", NOT "undefined"
   ```

4. **HTTPS in Production**:
   - Web Speech API requires HTTPS
   - Works fine in localhost:3000
   - Must use HTTPS on production domain

5. **Clear Browser Cache**:
   ```bash
   # Chrome: Ctrl+Shift+Delete (Windows) or Cmd+Shift+Delete (Mac)
   # Select "All time" and "Clear data"
   ```

6. **Test Voice Input**:
   - Go to `/book-appointment`
   - Click 🎤 button
   - Speak clearly: "I have a fever"
   - Wait 2-3 seconds for transcription

---

### Issue: "Appointment not saving"

**Symptoms**:
- Form submits but appointment doesn't appear on dashboard
- No error message
- Reload doesn't show appointment

**Fixes**:

1. **Check Authentication**:
   - Confirm user is logged in (check Firebase)
   - Clear browser cache and login again

2. **Verify Doctor ID**:
   - Doctor must exist in Supabase doctors table
   - Check /api/doctors returns the selected doctor

3. **Check Date/Time Format**:
   ```javascript
   // Must be:
   date: "2024-02-15"  // YYYY-MM-DD
   time: "14:30"       // HH:MM (24-hour)
   ```

4. **Check Database Permissions**:
   - Go to Supabase dashboard
   - Check appointments table exists
   - Verify RLS policies allow inserts

5. **Review Network Tab**:
   - Open DevTools (F12)
   - Click Network tab
   - Submit appointment
   - Click /api/book-appointment request
   - Check Response tab for errors

---

### Issue: "Database tables not created"

**Symptoms**:
- API returns "Relation 'appointments' does not exist"
- GET /api/doctors returns empty or error
- Supabase queries timeout

**Fixes**:

1. **Verify Tables in Supabase**:
   - Go to Supabase dashboard
   - Click "Table Editor"
   - Should see: patients, doctors, appointments, prescriptions, symptom_analysis
   - If not, run SQL scripts in QUICK_START.md

2. **Run SQL Manually**:
   - Go to SQL Editor in Supabase
   - Paste table creation script
   - Click "Execute"
   - Repeat for all 5 tables

3. **Check Table Structure**:
   - Click on table name
   - Verify columns match expected fields
   - Check data types

---

### Issue: "Build fails with errors"

**Symptoms**:
- `npm run build` shows TypeScript errors
- "Cannot find module" errors
- Pages not compiling

**Fixes**:

1. **Clear Build Cache**:
   ```bash
   rm -rf .next node_modules
   npm install
   npm run build
   ```

2. **Check TypeScript Errors**:
   ```bash
   # Get specific error details
   npm run build 2>&1 | head -50
   ```

3. **Verify Imports**:
   - Check all files are in correct paths
   - Verify no circular imports
   - Check for typos in file names

4. **Manual Build Debug**:
   ```bash
   # Build with verbose output
   npm run build -- --debug
   ```

---

## 🔍 Debug Mode

### Enable Verbose Logging

Add to API route handlers:

```typescript
console.log("=== DEBUG: POST /api/book-appointment ===");
console.log("Request body:", body);
console.log("Patient ID:", patient_id);
console.log("Doctor ID:", doctor_id);

try {
  const result = await analyzeSymptoms(symptom_text);
  console.log("AI Analysis result:", result);
} catch (error) {
  console.error("AI Analysis failed:", error);
}
```

### Check Environment Variables

```bash
# In dev console (npm run dev running):
curl http://localhost:3000/api/env-check

# Or check manually:
node -e "console.log(process.env.GROQ_API_KEY)"
```

### Database Query Logging

```typescript
// Add to database-service.ts
const { data, error } = await supabase
  .from("appointments")
  .select("*");

if (error) {
  console.error("Query error:", error);
  console.error("Details:", error.message);
}
console.log("Query result:", data);
```

---

## ✅ Verification Checklist

- [ ] Dependencies installed: `npm install groq-sdk supabase-js resend`
- [ ] .env.local updated with all credentials
- [ ] Build succeeds: `npm run build`
- [ ] Dev server starts: `npm run dev`
- [ ] Can access http://localhost:3000
- [ ] Can login with Firebase
- [ ] Can view doctor list: GET /api/doctors
- [ ] Can create appointment: POST /api/book-appointment
- [ ] Can analyze symptoms: POST /api/analyze-symptoms
- [ ] Email sends on prescription: POST /api/prescriptions
- [ ] Voice input works on /book-appointment page
- [ ] All tables exist in Supabase
- [ ] Sample doctors appear in list
- [ ] Appointments appear on dashboard

---

## 📞 Quick Support

**API Documentation**: https://supabase.com/docs/reference/api
**Groq API Docs**: https://console.groq.com/docs
**Next.js Docs**: https://nextjs.org/docs
**Web Speech API**: https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API

**Common Error Codes**:
- `400` - Bad request (missing parameters)
- `401` - Unauthorized (invalid API key)
- `404` - Not found (resource doesn't exist)
- `500` - Server error (check logs)
- `ECONNREFUSED` - Cannot connect (check credentials)

