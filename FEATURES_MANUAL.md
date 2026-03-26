# Clinivox Features Manual

## 🎯 Complete Feature Overview & User Guide

---

## Feature 1️⃣: Patient Dashboard

### Location
`/dashboard`

### What It Does
Personalized homepage for patients showing:
- Welcome greeting with patient name
- Quick access cards
- Appointment management
- Prescription tracking

### How to Use

1. **Login** → Navigate to `/dashboard`
2. **See Dashboard Cards**:
   - 📅 **Book Appointment** - Jump to booking page
   - 📋 **My Appointments** - View scheduled appointments
   - 🏥 **Medical History** - See past consultations
   - 💊 **Prescriptions** - View received prescriptions

3. **View Appointments Section**:
   - **Upcoming**: Shows scheduled appointments (status = scheduled)
   - **Past Consultations**: Shows completed appointments

4. **Appointment Details Include**:
   - Doctor name and specialization
   - Appointment date & time
   - Symptoms described
   - AI analysis summary
   - Risk level badge 🔴🟡🟢

### Technical Details
- **Route**: `app/dashboard/page.tsx`
- **Data Source**: Supabase appointments table
- **Query**: `SELECT * FROM appointments WHERE patient_id = {userId}`
- **Components Used**: DashboardCards, AppointmentCard
- **Load Time**: < 500ms (from Supabase)

---

## Feature 2️⃣: Doctors Page (Directory)

### Location
`/doctors`

### What It Does
Browse and search for available doctors with filtering

### How to Use

1. **Navigate to Doctors Page**
   - Click "Browse Doctors" from dashboard
   - OR type `/doctors` in URL

2. **Search for Doctors**
   - Type doctor name: "Sarah"
   - Type specialization: "Cardiologist"
   - Type hospital: "City Medical"
   - Search updates in real-time

3. **View Doctor Information**
   - Doctor's full name
   - Medical specialization (badge)
   - Hospital/Clinic location
   - Years of experience
   - Star rating (1-5 based on experience)

4. **Book Appointment**
   - Click doctor card
   - Redirects to `/book-appointment?doctorId={id}`
   - Pre-selects the doctor

### Features
- ✅ Real-time search (client-side)
- ✅ Multiple filter options
- ✅ Responsive grid layout
- ✅ Quick one-click booking

### Technical Details
- **Route**: `app/doctors/page.tsx`
- **Data Source**: Supabase doctors table
- **Query**: `SELECT * FROM doctors ORDER BY experience_years DESC`
- **Search**: Client-side JavaScript filter
- **Component**: DoctorCard

---

## Feature 3️⃣: Book Appointment

### Location
`/book-appointment`

### What It Does
Complete appointment booking workflow with:
- Doctor selection
- Symptom input (voice or text)
- Date/time scheduling
- Automatic AI analysis
- Email confirmation

### How to Use - Step by Step

#### Step 1: Select a Doctor
```
[ ] Method A: Choose from dropdown list
[ ] Method B: Previously selected from doctors page
```
- Doctors sorted by experience
- Shows specialization and hospital

#### Step 2: Describe Your Symptoms
**Option A: Voice Input** 🎤
1. Click the **Microphone Button**
2. Grant microphone permission (first time)
3. Speak clearly: "I have a fever and headache"
4. Transcript appears in real-time
5. Click **Stop Recording** when done
6. Click **Use Transcript** to confirm

**Option B: Type Symptoms**
1. Click in the **Symptoms Textarea**
2. Type your symptoms:
   ```
   "I have been experiencing a persistent cough for the last 3 days,
    accompanied by a sore throat and mild fever."
   ```
3. Text appears as you type

#### Step 3: Select Date & Time
1. **Date Picker**: 
   - Can only select future dates
   - Minimum date: Today
   - Format: YYYY-MM-DD

2. **Time Picker**:
   - Format: HH:MM (24-hour)
   - Examples: 09:00, 14:30, 18:00

#### Step 4: Submit
1. Click **"Book Appointment"** button
2. System validates all fields
3. Button disabled until ready
4. Processing shows loading indicator

#### What Happens Next
```
Backend Processing (Automatic):
1. AI analyzes symptoms (Groq API)
2. Appointment saved to database
3. Risk level assigned
4. Confirmation email sent
5. Redirect to dashboard
```

### Form Validation
- ✅ Doctor must be selected
- ✅ Symptoms required (min 10 characters)
- ✅ Date must be today or later
- ✅ Time must be valid HH:MM format

### Example Flow
```
Patient: "I'll select Dr. Sarah Chen"
Patient: "I have fever and cough" (voice input)
Patient: "Select Feb 15, 2024"
Patient: "Set time to 2:30 PM"
System: "Analyzing symptoms... 🤖"
System: "Risk Level: MEDIUM ⚠️"
System: "Appointment booked! Check email ✅"
```

### Technical Details
- **Route**: `app/book-appointment/page.tsx`
- **Voice Recognition**: Web Speech API (useSpeechRecognition hook)
- **AI Analysis**: Groq API through `/api/analyze-symptoms`
- **Database**: Supabase appointments table
- **Email**: Resend via `/api/book-appointment` (formerly Nodemailer)
- **Validation**: React Hook Form + Zod

---

## Feature 4️⃣: Voice Symptom Input

### Location
Integrated in `/book-appointment` page

### What It Does
Converts spoken words into text using browser's built-in speech recognition

### How to Use

1. **Click Microphone Button** 🎤
   - Changes color to indicate listening mode
   - Shows "Listening..." indicator

2. **Speak Your Symptoms**
   - Use clear, natural language
   - No special commands needed
   - Examples:
     ```
     "I have a persistent cough for three weeks"
     "High fever, body aches, and fatigue"
     "Sharp chest pain when I breathe"
     ```

3. **What Happens While Speaking**
   - Real-time transcript displays
   - Interim results show in lighter color
   - Words accumulate as you speak

4. **Stop Recording**
   - Click the microphone button again
   - Transcription completes
   - Text becomes final

5. **Edit if Needed**
   - Click in textarea
   - Manually correct transcript
   - Delete and retype sections

6. **Use Confirmed Text**
   - Click "Use Transcript" button
   - Text locked for submission

### Browser Support
✅ **Works On**:
- Google Chrome (recommended)
- Microsoft Edge
- Mozilla Firefox

❌ **Doesn't Work On**:
- Safari
- Internet Explorer
- Mobile browsers (limited)

### Microphone Permission
- **First Time**: Browser asks "Allow microphone access?"
- **Grant Permission**: Select "Allow"
- **After Grant**: Always allowed until revoked
- **Revoke**: Browser settings → Site permissions

### Voice Quality Tips
- Speak clearly and at normal pace
- Minimize background noise
- Use specific medical terms
- Avoid mumbling or whispering
- Speak directly into microphone

### What Can Go Wrong
| Issue | Cause | Fix |
|-------|-------|-----|
| No sound captured | Microphone off | Turn on mic in system settings |
| "Permission denied" | Not allowed | Grant permission in browser |
| No transcript | Not speaking | Click button and speak |
| Wrong words | Unclear speech | Re-record by clearing and starting over |

### Technical Details
- **Implementation**: `hooks/use-speech-recognition.ts`
- **Browser API**: Web Speech API (SpeechRecognition)
- **Language**: English (en-US)
- **Continuous Mode**: Yes (captures multiple words)
- **Interim Results**: Yes (shows live transcription)

---

## Feature 5️⃣: AI Symptom Processing (Groq)

### Location
Backend: `/api/analyze-symptoms`

### What It Does
Uses Mixtral-8x7b AI model to:
- Understand patient symptoms
- Identify possible conditions
- Assess risk level (low/medium/high)
- Provide clinical recommendations

### How It Works (Behind the Scenes)

```
Patient Input:
"I have high fever, severe headache, and stiff neck for 2 days"
    ↓
Groq API (Mixtral Model)
    ↓
AI Analysis Output:
{
  "symptoms": ["high fever", "severe headache", "stiff neck"],
  "possible_condition": "meningitis (suspected)",
  "risk_level": "high",
  "recommendation": "Seek immediate emergency care. 
                    This requires urgent evaluation."
}
    ↓
Stored in Database
Displayed to Doctor
```

### Risk Level Meanings

🔴 **HIGH RISK**
- Severe conditions
- Requires urgent attention
- Doctor sees first on dashboard
- Recommendation: Emergency care

🟡 **MEDIUM RISK**
- Moderate conditions
- Standard appointment
- Doctor sees second on dashboard
- Recommendation: Schedule consultation

🟢 **LOW RISK**
- Minor conditions
- Routine appointment
- Doctor sees last on dashboard
- Recommendation: Follow-up as needed

### Example Analyses

#### Example 1: Common Cold
```
Input: "Sneezing, runny nose, mild cough"
Output:
- symptoms: ["sneezing", "runny nose", "mild cough"]
- condition: "upper respiratory infection"
- risk_level: "low"
- recommendation: "Rest, hydration, symptomatic treatment"
```

#### Example 2: Potential Appendicitis
```
Input: "Severe abdominal pain in lower right, fever, nausea"
Output:
- symptoms: ["severe abdominal pain", "fever", "nausea"]
- condition: "acute appendicitis (possible)"
- risk_level: "high"
- recommendation: "Urgent medical evaluation needed"
```

#### Example 3: Migraine
```
Input: "Intense head pain on one side, light sensitivity, nausea"
Output:
- symptoms: ["unilateral headache", "photophobia", "nausea"]
- condition: "migraine"
- risk_level: "medium"
- recommendation: "Schedule neurologist appointment"
```

### What the AI Considers
✅ Severity of symptoms
✅ Symptom combinations
✅ Duration mentioned
✅ Associated conditions

### Limitations
⚠️ Not a real diagnosis (informational only)
⚠️ Only uses provided symptoms
⚠️ Cannot perform physical examination
⚠️ Always recommend professional consultation

### Response Time
- Typical: 1-2 seconds
- Maximum: 5 seconds
- Caching: Results saved to prevent re-analysis

### Technical Details
- **API**: Groq Cloud API
- **Model**: mixtral-8x7b-32768
- **Temperature**: 0.7 (balanced)
- **Max Tokens**: 1000
- **Response Format**: JSON
- **Error Handling**: Graceful fallback with acknowledgment

---

## Feature 6️⃣: Appointment System

### Location
- Create: `/book-appointment` (patient)
- View (Doctor): `/doctor-dashboard`
- View (Patient): `/dashboard`
- API: `/api/appointments`

### What It Does
Manages complete appointment lifecycle:
- Creating appointments
- Storing appointment details
- Tracking appointment status
- Risk-based prioritization

### Appointment Statuses

| Status | Meaning | Used When |
|--------|---------|-----------|
| `scheduled` | Appointment is booked | Just after booking |
| `completed` | Consultation finished | After doctor consultation |
| `cancelled` | Appointment cancelled | Patient/doctor cancels |

### Appointment Information Stored
```json
{
  "id": "unique-id",
  "patient_id": "patient123",
  "doctor_id": "doctor456",
  "symptom_text": "Original symptoms described",
  "ai_summary": "AI analysis summary",
  "risk_level": "high|medium|low",
  "date": "2024-02-15",
  "time": "14:30",
  "status": "scheduled|completed|cancelled",
  "created_at": "2024-02-10T10:30:00Z"
}
```

### Patient View
```
Upcoming Appointments
├─ Dr. Sarah Chen - 2024-02-15 at 2:30 PM
│  └─ Symptoms: High fever, cough
│     Risk: MEDIUM ⚠️
│
├─ Dr. James Wilson - 2024-02-22 at 10:00 AM
│  └─ Symptoms: Sharp headaches
│     Risk: LOW
│
Past Consultations
├─ Dr. Priya Patel - 2024-01-20 at 3:00 PM (Completed ✅)
│  └─ Symptoms: Mild cold
│     Risk: LOW
```

### Doctor View
```
HIGH RISK (⚠️ Red Section)
├─ Patient: John Smith - 2024-02-15 at 2:30 PM
│  └─ Symptoms: Severe chest pain
│     AI Analysis: Possible acute myocarditis
│     [Write Prescription Button]

MEDIUM RISK (🟡 Yellow Section)
├─ Patient: Jane Doe - 2024-02-16 at 10:00 AM
│  └─ Symptoms: Persistent fever
│     AI Analysis: Viral infection
│     [Write Prescription Button]

LOW RISK (✅ Green Section)
├─ Patient: Bob Johnson - 2024-02-20 at 4:00 PM
│  └─ Symptoms: Mild cough
│     AI Analysis: Upper respiratory infection
│     [Write Prescription Button]
```

### Appointment Flow

```
1. Patient Books Appointment
   └─ All fields completed
   └─ Form submitted

2. Backend Processing
   ├─ Validate patient & doctor
   ├─ Analyze symptoms with Groq
   ├─ Calculate risk level
   ├─ Create appointment record
   └─ Send confirmation email

3. Appointment Visible
   ├─ Patient sees on dashboard
   ├─ Doctor sees on doctor-dashboard
   └─ Both see all details

4. During Consultation
   ├─ Status remains "scheduled"
   └─ Doctor views patient info

5. After Consultation
   ├─ Doctor prescribes medicines
   ├─ Status changes to "completed"
   └─ Patient receives prescription email

6. Archive
   ├─ Appointment moved to past
   └─ Still accessible for records
```

### Technical Details
- **Database**: Supabase appointments table
- **Sorting**: By risk_level DESC (high first)
- **Query**: `SELECT * FROM appointments WHERE patient_id = {id}`
- **Response Time**: < 500ms
- **Real-time**: N/A (page reload needed)

---

## Feature 7️⃣: Risk Prioritization

### Location
`/doctor-dashboard`

### What It Does
Automatically sorts appointments by urgency:
- HIGH RISK: Immediate attention
- MEDIUM RISK: Standard priority
- LOW RISK: Routine follow-up

### Risk Assessment Algorithm

```
Risk Score Calculation:
├─ Severity of symptoms (Groq analysis)
├─ Symptom combination danger
├─ Time sensitivity
└─ Clinical judgment of AI

Results:
HIGH (🔴)   → Emergency or severe
MEDIUM (🟡) → Moderate or urgent
LOW (🟢)    → Minor or routine
```

### Display Order on Doctor Dashboard

```
Doctor Opens Dashboard
    ↓
System Calculates:
├─ Count total appointments
├─ Count high-risk (show prominently)
├─ Count medium-risk
├─ Count low-risk
    ↓
Display Stats:
├─ Total Appointments: 15
├─ High Risk Patients: ⚠️ 3
├─ Medium Risk Patients: 🟡 7
├─ Low Risk Patients: ✅ 5
    ↓
Display Appointments:
1. HIGH RISK Section (Red background)
   ├─ Patient A - Risk: HIGH
   ├─ Patient B - Risk: HIGH
   └─ Patient C - Risk: HIGH

2. MEDIUM RISK Section (Yellow background)
   ├─ Patient D - Risk: MEDIUM
   ├─ Patient E - Risk: MEDIUM
   └─ ... 5 more

3. LOW RISK Section (Green background)
   ├─ Patient N - Risk: LOW
   ├─ Patient O - Risk: LOW
   └─ ... 3 more
```

### Doctor Workflow Benefits
✅ See urgent cases first
✅ Plan consultation order efficiently
✅ Emergency cases highlighted
✅ Manage time effectively

### Risk Indicators
- **Visual**: Color-coded badges
- **Position**: High-risk shown first
- **Statistics**: Count by risk level
- **Alerts**: Special formatting for critical

### Example Dashboard View

```
═══════════════════════════════════════════
DOCTOR DASHBOARD - Dr. Sarah Chen
═══════════════════════════════════════════

📊 Stats
┌─────────────────────────────────────────┐
│ Total Appointments: 15                  │
│ ⚠️  HIGH Risk: 3   🟡 MEDIUM: 7   ✅ LOW: 5 │
└─────────────────────────────────────────┘

═══════════════════════════════════════════
🚨 HIGH RISK PATIENTS (Urgent)
═══════════════════════════════════════════

1. 🔴 Patient: John Smith
   Date: 2024-02-15 at 2:30 PM
   Symptoms: Severe chest pain, shortness of breath
   AI Analysis: Possible acute myocarditis - needs urgent evaluation
   [Write Prescription] [View Details]

2. 🔴 Patient: Mary Johnson  
   Date: 2024-02-15 at 11:00 AM
   Symptoms: High fever 104°F, severe confusion, stiff neck
   AI Analysis: Possible meningitis - emergency care recommended
   [Write Prescription] [View Details]

═══════════════════════════════════════════
🟡 MEDIUM RISK PATIENTS (Standard)
═══════════════════════════════════════════

1. 🟡 Patient: Robert Williams
   Date: 2024-02-16 at 10:00 AM
   Symptoms: Persistent fever, cough, fatigue
   AI Analysis: Likely viral respiratory infection
   [Write Prescription] [View Details]

... (6 more medium risk patients)

═══════════════════════════════════════════
✅ LOW RISK PATIENTS (Routine)
═══════════════════════════════════════════

1. ✅ Patient: Linda Brown
   Date: 2024-02-20 at 4:00 PM
   Symptoms: Mild cough, sore throat
   AI Analysis: Upper respiratory infection - symptomatic treatment
   [Write Prescription] [View Details]

... (4 more low risk patients)
```

### Technical Implementation
- **Database Query**: `SELECT * FROM appointments ORDER BY risk_level DESC`
- **Risk Values**: high=1, medium=2, low=3 (for sorting)
- **Update Frequency**: Real-time display
- **Color Scheme**: 🔴 Red, 🟡 Yellow, 🟢 Green

---

## Feature 8️⃣: Doctor Dashboard

### Location
`/doctor-dashboard`

### What It Does
Personal dashboard for doctors showing:
- Prioritized patient list
- Appointment details
- AI analysis summaries
- Prescription writing interface

### Layout Overview

```
┌─────────────────────────────────────────────────┐
│  DOCTOR DASHBOARD - Dr. [Name]                  │
├─────────────────────────────────────────────────┤
│                                                 │
│  📊 Statistics Section                          │
│  ├─ Total Appointments: X                       │
│  ├─ ⚠️ High Risk: X                             │
│  ├─ 🟡 Medium Risk: X                           │
│  └─ ✅ Low Risk: X                              │
│                                                 │
├─────────────────────────────────────────────────┤
│                                                 │
│  🚨 HIGH RISK APPOINTMENTS (Red)                │
│  ├─ [Appointment Card]                         │
│  ├─ [Appointment Card]                         │
│  └─ [Appointment Card]                         │
│                                                 │
├─────────────────────────────────────────────────┤
│                                                 │
│  🟡 MEDIUM RISK APPOINTMENTS (Yellow)           │
│  ├─ [Appointment Card]                         │
│  ├─ [Appointment Card]                         │
│  └─ ... more                                    │
│                                                 │
├─────────────────────────────────────────────────┤
│                                                 │
│  ✅ LOW RISK APPOINTMENTS (Green)               │
│  ├─ [Appointment Card]                         │
│  └─ ... more                                    │
│                                                 │
└─────────────────────────────────────────────────┘
```

### How to Use

#### View Your Appointments
1. Login as doctor
2. Navigate to `/doctor-dashboard`
3. All your scheduled appointments appear
4. Sorted by risk level (HIGH first)

#### Review Patient Information
- Click on any appointment card
- See patient details:
  - Name
  - Original symptoms
  - AI analysis
  - Recommended risk level
  - Appointment date & time

#### Write Prescription
1. **Locate Patient**: Find in appropriate risk section
2. **Click "Write Prescription"**:
   ```
   Prescription Dialog Opens
   ├─ Medicine List Section
   │  ├─ [Add Medicine] button
   │  └─ Dynamic fields for each medicine
   │
   ├─ Medicine Details
   │  ├─ Medicine Name (text input)
   │  ├─ Dosage (text input)
   │  ├─ Instructions (text input)
   │  └─ [Remove] button
   │
   ├─ Follow-up Date (date picker)
   │
   ├─ Additional Notes (textarea)
   │
   └─ [Save Prescription] button
   ```

3. **Add Medicines**:
   - Click "[Add Medicine]" button
   - Fill medicine name: "Amoxicillin"
   - Fill dosage: "500mg"
   - Fill instructions: "Take 3 times daily with food"
   - Add more medicines as needed

4. **Set Follow-up**:
   - Select date for next visit
   - Pick date at least few days away

5. **Add Notes** (Optional):
   - Type any clinical notes
   - Special warnings or allergies
   - Lifestyle recommendations

6. **Submit**:
   - Click "[Save Prescription]"
   - Prescription saved to database
   - Patient receives confirmation email
   - Dialog closes

#### Email Notification
Patient automatically receives:
- ✅ All medicine names & dosages
- ✅ Instructions for each medicine
- ✅ Follow-up appointment date
- ✅ Any additional notes you added

### Key Features
- ✅ Sorted by urgency (HIGH → MEDIUM → LOW)
- ✅ Visual risk indicators (colors & icons)
- ✅ Statistics at a glance
- ✅ Quick prescription writing
- ✅ Automatic email notifications
- ✅ Professional formatting

### Example Prescription Interaction

```
Doctor Views HIGH RISK Patient:
"Patient: John Smith - Severe chest pain - Risk: HIGH"

Doctor Clicks [Write Prescription]:
Dialog Opens

Doctor Adds Three Medicines:
1. Atorvastatin - 20mg - Take once daily at night
2. Aspirin - 81mg - Take once daily with breakfast
3. Metoprolol - 50mg - Take twice daily

Doctor Sets Follow-up: 2024-02-28

Doctor Adds Note: "Reduce sodium intake. Call immediately if chest pain worsens."

Doctor Clicks [Submit]:
✅ Prescription saved
✅ John Smith receives email
✅ Dialog closes
```

### Technical Details
- **Route**: `app/doctor-dashboard/page.tsx`
- **Data**: Fetched on page load
- **Real-time**: Page reload needed for updates
- **Authentication**: Checks doctor_id matches logged-in user
- **Email**: Sent via Resend automatically on save

---

## Feature 9️⃣: Prescription System

### Location
- Create: `/doctor-dashboard` (doctor)
- View: `/dashboard` (patient)
- API: `/api/prescriptions`

### What It Does
Manages medication prescriptions:
- Doctor creates prescription
- Saves medicine list with dosages
- Tracks follow-up dates
- Links to appointments

### Prescription Components

#### Medicine Details
Each medicine includes:
```json
{
  "name": "Amoxicillin",
  "dosage": "500mg",
  "instructions": "Take 3 times daily with food"
}
```

#### Complete Prescription Record
```json
{
  "id": "presc789",
  "appointment_id": "appt123",
  "doctor_id": "doc456",
  "patient_id": "patient789",
  "medicines": [
    {
      "name": "Amoxicillin",
      "dosage": "500mg",
      "instructions": "Take 3 times daily with food"
    },
    {
      "name": "Paracetamol",
      "dosage": "500mg",
      "instructions": "Take as needed for pain/fever (max 4 times daily)"
    }
  ],
  "follow_up_date": "2024-02-25",
  "additional_notes": "If fever persists after 3 days, consult immediately",
  "created_at": "2024-02-20T14:30:00Z"
}
```

### Creating a Prescription (Doctor)

**Step-by-Step**:

1. **Find Patient on Doctor Dashboard**
   - Scroll to appropriate risk section
   - Click "[Write Prescription]"

2. **Add Medicines**
   ```
   [Add Medicine] button
        ↓
   Input fields appear:
   ├─ Medicine name: _________________
   ├─ Dosage: _______________________
   ├─ Instructions: __________________
   └─ [Remove] [+Add Another]
   ```

3. **Example: Common Cold**
   ```
   Medicine 1:
   ├─ Name: Amoxicillin
   ├─ Dosage: 500mg
   └─ Instructions: Take one tablet, three times daily with meals
   
   Medicine 2:
   ├─ Name: Paracetamol
   ├─ Dosage: 500mg
   └─ Instructions: Take one tablet, four to six times a day as needed
   
   Medicine 3:
   ├─ Name: Cough Syrup
   ├─ Dosage: 15ml
   └─ Instructions: Take two teaspoons, three times daily
   ```

4. **Set Follow-up Date**
   - Click date picker
   - Select: "2024-02-25"
   - Suggested: 3-7 days after prescription

5. **Add Clinical Notes** (Optional)
   ```
   "Avoid strenuous activities. 
    Keep bedroom moist with humidifier.
    Drink plenty of fluids.
    If symptoms worsen, seek immediate care."
   ```

6. **Submit**
   - Click "[Save Prescription]"
   - Validation checks all fields
   - Saves to database
   - Email sends automatically

### Viewing Prescriptions (Patient)

**Steps**:

1. **Login as Patient**
2. **Go to Dashboard** (`/dashboard`)
3. **Click "Prescriptions" Card**
4. **View Your Prescriptions**
   ```
   Prescription from Dr. Sarah Chen (2024-02-20)
   
   📋 Medicines:
   ├─ Amoxicillin 500mg
   │  └─ Take 3 times daily with food
   ├─ Paracetamol 500mg
   │  └─ Take as needed for fever
   └─ Cough Syrup 15ml
      └─ Take 2 teaspoons, 3 times daily
   
   📅 Follow-up: 2024-02-25
   
   📝 Doctor's Notes:
   "Avoid strenuous activities. Rest well. Call if symptoms persist."
   ```

### Medicine Database Schema
```sql
-- medicines stored as JSONB array in prescriptions table
medicines: [
  {
    "name": "string",
    "dosage": "string", 
    "instructions": "string"
  },
  ...
]
```

### Typical Prescriptions

#### Cold/Flu
```
1. Amoxicillin - 500mg - TDS (3x daily)
2. Paracetamol - 500mg - QID PRN (4x daily as needed)
3. Antihistamine - As needed
Follow-up: 5 days
```

#### Hypertension
```
1. Atorvastatin - 20mg - OD (once daily)
2. Amlodipine - 5mg - OD
3. Metoprolol - 50mg - BD (twice daily)
Follow-up: 2 weeks
```

#### Migraine
```
1. Ibuprofen - 400mg - TDS PRN
2. Sumatriptan - 50mg - As needed
Follow-up: 1 week
```

### Technical Details
- **Database Table**: prescriptions (Supabase)
- **Data Type**: JSONB for medicines array
- **API Endpoint**: `POST /api/prescriptions`
- **Email Service**: Resend
- **Response Time**: < 1 second save + email

---

## Feature 🔟: Email Prescription Delivery

### What It Does
Automatically sends prescription details to patient via email when doctor saves prescription

### Email Content

#### Email Header
```
Subject: Your Prescription from Dr. [Doctor Name]
From: Clinivox Medical System <system@clinivox.com>
To: patient@example.com
```

#### Email Body

```
═══════════════════════════════════════════════════════════
Your Prescription from Dr. Sarah Chen
═══════════════════════════════════════════════════════════

Dear John Smith,

Your doctor has provided you with a prescription during your
recent consultation. Here are the details:

───────────────────────────────────────────────────────────
DOCTOR INFORMATION
───────────────────────────────────────────────────────────
Doctor: Dr. Sarah Chen
Specialization: Cardiologist
Hospital: City Medical Center

───────────────────────────────────────────────────────────
MEDICINES
───────────────────────────────────────────────────────────

1. AMOXICILLIN
   Dosage: 500mg
   Instructions: Take one tablet, three times daily with food
   
2. PARACETAMOL  
   Dosage: 500mg
   Instructions: Take one tablet as needed for pain/fever
   (Maximum 4 tablets per day)
   
3. COUGH SYRUP
   Dosage: 15ml  
   Instructions: Take 2 teaspoons, 3 times daily before meals

───────────────────────────────────────────────────────────
FOLLOW-UP APPOINTMENT
───────────────────────────────────────────────────────────
Your next consultation is scheduled for: 2024-02-25

───────────────────────────────────────────────────────────
ADDITIONAL NOTES
───────────────────────────────────────────────────────────
"Avoid strenuous activities for the next week.
Keep your room moist with a humidifier.
Drink plenty of fluids to prevent dehydration.
If symptoms worsen or new symptoms develop, seek immediate care."

───────────────────────────────────────────────────────────
IMPORTANT
───────────────────────────────────────────────────────────
✓ Take all medicines as prescribed
✓ Complete the full course even if you feel better
✓ Keep track of any side effects
✓ Contact your doctor if you have questions

For emergencies, call 911 or visit the nearest emergency room.

Best regards,
Clinivox Medical Team
═══════════════════════════════════════════════════════════
```

### When Emails Are Sent

| Event | Email Sent | Recipient |
|-------|-----------|-----------|
| Appointment Booked | YES ✅ | Patient |
| Prescription Created | YES ✅ | Patient |
| Appointment Completed | NO | - |
| Appointment Cancelled | NO | - |

### Email Features

✅ **Content Included**:
- All medicine names
- Dosage for each medicine
- Detailed instructions
- Follow-up date
- Doctor's clinical notes
- Hospital/clinic details

✅ **Formatting**:
- Professional HTML layout
- Clear sections
- Readable tables
- Color indicators

✅ **Reliability**:
- Delivery confirmed
- Resend on failure
- Timeout protection

### Troubleshooting Emails

**If email doesn't arrive**:

1. **Check Spam Folder**
   - Emails might arrive in spam/promotions
   - Mark as "Not Spam" to whitelist

2. **Check Recipient Email**
   - Verify patient email in system
   - No typos in email address

3. **Check Sender Configuration**
   - Verify RESEND_API_KEY is correct
   - Ensure sender address (RESEND_EMAIL_FROM) is valid

4. **Check Email Configuration**
   - Verify .env.local has the Resend key and any optional settings

### Example Email HTML Template

```html
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <h2 style="color: #1e40af;">Your Prescription from Dr. [Name]</h2>
  
  <p>Dear [Patient Name],</p>
  
  <p>Your doctor has provided a prescription. Here are the details:</p>
  
  <h3 style="color: #1e40af;">Doctor Information</h3>
  <p><strong>Doctor:</strong> [Doctor Name]<br/>
     <strong>Specialization:</strong> [Specialization]<br/>
     <strong>Hospital:</strong> [Hospital]</p>
  
  <h3 style="color: #1e40af;">Medicines</h3>
  <table style="width: 100%; border-collapse: collapse;">
    <tr style="background: #f3f4f6;">
      <th style="border: 1px solid #d1d5db; padding: 10px;">Medicine</th>
      <th style="border: 1px solid #d1d5db; padding: 10px;">Dosage</th>
      <th style="border: 1px solid #d1d5db; padding: 10px;">Instructions</th>
    </tr>
    <tr>
      <td style="border: 1px solid #d1d5db; padding: 10px;">Amoxicillin</td>
      <td style="border: 1px solid #d1d5db; padding: 10px;">500mg</td>
      <td style="border: 1px solid #d1d5db; padding: 10px;">3x daily with food</td>
    </tr>
  </table>
  
  <h3 style="color: #1e40af;">Follow-up Appointment</h3>
  <p><strong>Date:</strong> [Follow-up Date]</p>
  
  <h3 style="color: #1e40af;">Doctor's Notes</h3>
  <p>[Clinical Notes]</p>
  
  <p style="color: #666; font-size: 12px; margin-top: 20px;">
    Best regards,<br/>
    Clinivox Medical Team
  </p>
</div>
```

### Technical Implementation
- **Service**: `lib/services/email-service.ts`
- **Provider**: Resend email service
- **Trigger**: `POST /api/prescriptions` endpoint
- **Timing**: Immediate (within 30 seconds)
- **Retry**: Auto-retry on first failure

---

## 📊 Data Relationships

```
                Users (Firebase Auth)
                        │
                ┌───────┴────────┐
                │                │
            Patients          Doctors
                │                │
                │                └─────────┐
                │                          │
        Appointments ◄────────────────────┘
            │
        ├─ Symptom Analysis (via AI)
        └─ Prescriptions (via Doctor)
                    │
                Follow-up Date
```

---

## ✅ Summary of 10 Features

| # | Feature | Location | User | Status |
|---|---------|----------|------|--------|
| 1 | Patient Dashboard | `/dashboard` | Patient | ✅ Complete |
| 2 | Doctors Page | `/doctors` | Patient | ✅ Complete |
| 3 | Book Appointment | `/book-appointment` | Patient | ✅ Complete |
| 4 | Voice Input | (integrated) | Patient | ✅ Complete |
| 5 | AI Symptom Analysis | (backend) | System | ✅ Complete |
| 6 | Appointment System | (database) | System | ✅ Complete |
| 7 | Risk Prioritization | `/doctor-dashboard` | Doctor | ✅ Complete |
| 8 | Doctor Dashboard | `/doctor-dashboard` | Doctor | ✅ Complete |
| 9 | Prescription System | (backend) | Doctor | ✅ Complete |
| 10 | Email Delivery | (backend) | System | ✅ Complete |

---

**Clinivox - Your AI-Powered Healthcare Platform**
*Bringing intelligent symptom analysis and seamless appointment management to healthcare*
