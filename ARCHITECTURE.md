# Clinivox - Architecture & AI Features Guide

## 🎯 System Architecture

```
┌─────────────────┐
│  Patient/Doctor │
│    Browser      │
└────────┬────────┘
         │
         ├──────────────────────────────────────┐
         │                                      │
    ┌────▼────┐                          ┌──────▼─────┐
    │ Firebase │◄──────────────────────► │  Next.js   │
    │   Auth   │      (Login/Signup)     │  Frontend  │
    └──────────┘                          │    Pages   │
         │                                └──────┬─────┘
         │                                       │
         │                          ┌────────────▼──────┐
         │                          │  API Routes       │
         │                          │  (/api/*)         │
         │                          └────────────┬──────┘
         │                                       │
         ├──────────────────┬───────────────────┼────────────┐
         │                  │                   │            │
    ┌────▼──────┐  ┌─────────▼────┐  ┌────────▼──┐  ┌──────┴────┐
    │ Supabase  │  │  Groq API    │  │ Resend     │  │   Local   │
    │PostgreSQL │  │  (Mixtral)   │  │  (Email)  │  │  Storage  │
    └───────────┘  └──────────────┘  └───────────┘  └───────────┘
```

---

## 🧬 Data Flow Diagrams

### Appointment Booking Flow

```
Patient Opens Book Appointment Page
         │
         ├─→ Load Doctors List (GET /api/doctors)
         │   └─→ Supabase query: SELECT * FROM doctors
         │
         ├─→ Select Symptoms Input Method:
         │   └─→ Voice Input 🎤 (Web Speech API)
         │       OR Text Input (textarea)
         │
         ├─→ Click "Book Appointment"
         │   └─→ POST /api/book-appointment
         │       {
         │         patient_id,
         │         doctor_id,
         │         symptom_text,
         │         date,
         │         time
         │       }
         │
         ├─→ Backend Processing:
         │   ├─→ Call Groq API: analyzeSymptoms()
         │   │   └─→ Groq returns: {symptoms[], risk_level, recommendation}
         │   │
         │   ├─→ Save to Supabase appointments table
         │   │
         │   └─→ Send Confirmation Email (Resend)
         │       └─→ Email includes appointment, symptoms, AI analysis
         │
         └─→ Redirect to Dashboard
             └─→ Show appointment in "My Appointments"
```

### Doctor Dashboard Flow

```
Doctor Login → Dashboard
       │
       ├─→ GET /api/appointments?doctor_id={id}
       │   └─→ Supabase query: 
       │       SELECT * FROM appointments
       │       WHERE doctor_id = {id}
       │       ORDER BY risk_level DESC
       │
       ├─→ Segment Appointments by Risk:
       │   ├─→ HIGH (risk_level = "high")
       │   ├─→ MEDIUM (risk_level = "medium")
       │   └─→ LOW (risk_level = "low")
       │
       ├─→ Display Stats:
       │   ├─→ Total: COUNT(*)
       │   ├─→ High: COUNT(risk_level="high")
       │   ├─→ Medium: COUNT(risk_level="medium")
       │   └─→ Low: COUNT(risk_level="low")
       │
       └─→ Doctor Clicks "Write Prescription"
           │
           ├─→ Dialog Form Opens
           │   ├─→ Add Medicine (name, dosage, instructions)
           │   ├─→ Set Follow-up Date
           │   └─→ Add Clinical Notes
           │
           ├─→ Click "Submit Prescription"
           │   └─→ POST /api/prescriptions
           │       {
           │         appointment_id,
           │         doctor_id,
           │         patient_id,
           │         medicines: [{name, dosage, instructions}],
           │         follow_up_date,
           │         additional_notes
           │       }
           │
           ├─→ Backend Processing:
           │   ├─→ Save to Supabase prescriptions table
           │   │
           │   └─→ Send Prescription Email (Resend)
           │       └─→ Email includes all medicines, dosages, follow-up date
           │
           └─→ Show Confirmation

```

### AI Symptom Analysis Flow

```
Patient Symptom Text: "I have high fever, cough, and body aches"
                    │
                    ▼
           Groq API Request
           ┌────────────────┐
           │ Mixtral-8x7b   │
           │ Model          │
           └────────┬───────┘
                    │
                    ▼
         System Prompt Injection:
         "Analyze these symptoms and return JSON with:
          - symptoms: array of individual symptoms
          - possible_condition: probable diagnosis
          - risk_level: low/medium/high
          - recommendation: clinical guidance"
                    │
                    ▼
         AI Response (Structured JSON):
         {
           "symptoms": ["fever", "cough", "body aches"],
           "possible_condition": "viral respiratory infection",
           "risk_level": "medium",
           "recommendation": "Schedule doctor consultation within 24 hours. 
                               Stay hydrated and rest."
         }
                    │
                    ▼
         Save to Supabase: symptom_analysis table
         {
           patient_id,
           appointment_id,
           symptoms,
           possible_condition,
           risk_level,
           recommendation,
           created_at
         }
                    │
                    ▼
         Return to Frontend
         └─→ Display in Appointment Card
             └─→ Show risk badge 🔴🟡🟢
```

---

## 🤖 AI Engine Details

### Groq API Integration

**Service File**: `lib/services/groq-service.ts`

**Key Features**:
1. **Model**: `mixtral-8x7b-32768`
   - Fast inference (< 2 seconds)
   - Good accuracy for medical context
   - Cost-effective

2. **Temperature**: 0.7
   - Balanced between creative and deterministic
   - Suitable for clinical recommendations

3. **Max Tokens**: 1000
   - Enough for detailed analysis
   - Prevents excessive outputs

**Function: `analyzeSymptoms(symptomText)`**

```typescript
export async function analyzeSymptoms(
  symptomText: string
): Promise<SymptomAnalysis> {
  const message = await groq.messages.create({
    model: "mixtral-8x7b-32768",
    max_tokens: 1000,
    temperature: 0.7,
    messages: [
      {
        role: "user",
        content: `Analyze the following symptoms and provide a structured JSON response with:
1. symptoms: array of individual symptoms mentioned
2. possible_condition: the most likely medical condition (be conservative)
3. risk_level: one of 'low', 'medium', or 'high' based on severity
4. recommendation: clinical recommendation for the patient

Symptoms: ${symptomText}

Return ONLY valid JSON, no other text.`
      }
    ]
  });

  // Parse JSON response
  const analysis = JSON.parse(message.content[0].text);
  return analysis;
}
```

**Example Input & Output**:

```
Input: "I have a persistent cough for 3 weeks, 
         some chest pain when breathing, 
         and I've been feeling fatigued"

Output:
{
  "symptoms": ["persistent cough", "chest pain", "fatigue"],
  "possible_condition": "bronchitis or pneumonia",
  "risk_level": "medium",
  "recommendation": "Schedule chest X-ray and doctor consultation. 
                    Avoid strenuous activity."
}
```

---

## 🗄️ Database Schema

### Patients Table
```sql
CREATE TABLE patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL UNIQUE,           -- Firebase UID
  name TEXT NOT NULL,                      -- Patient full name
  email TEXT NOT NULL,                     -- Contact email
  phone TEXT,                              -- Contact phone
  date_of_birth DATE,                      -- DOB
  medical_history TEXT[],                  -- Array of conditions
  created_at TIMESTAMP DEFAULT NOW()       -- Account creation
);
```

### Doctors Table
```sql
CREATE TABLE doctors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,                      -- Full name
  specialization TEXT NOT NULL,            -- e.g., "Cardiologist"
  hospital TEXT NOT NULL,                  -- Clinic/Hospital name
  experience_years INTEGER,                -- Years of practice
  email TEXT,                              -- Contact email
  phone TEXT,                              -- Contact phone
  available_slots TEXT[],                  -- Array of time slots
  created_at TIMESTAMP DEFAULT NOW()       -- Registration date
);
```

### Appointments Table
```sql
CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id TEXT NOT NULL,                -- Reference to patient
  doctor_id TEXT,                          -- Reference to doctor
  symptom_text TEXT NOT NULL,              -- Original symptoms
  ai_summary TEXT,                         -- Groq analysis summary
  risk_level TEXT CHECK (...),             -- low/medium/high
  date TEXT NOT NULL,                      -- YYYY-MM-DD format
  time TEXT NOT NULL,                      -- HH:MM format
  status TEXT CHECK (...),                 -- scheduled/completed/cancelled
  created_at TIMESTAMP DEFAULT NOW()       -- Booking time
);
```

### Prescriptions Table
```sql
CREATE TABLE prescriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id TEXT NOT NULL,            -- Link to appointment
  doctor_id TEXT NOT NULL,                 -- Prescribing doctor
  patient_id TEXT NOT NULL,                -- Patient receiving
  medicines JSONB NOT NULL,                -- Array of medicines
  follow_up_date TEXT,                     -- Next visit date
  additional_notes TEXT,                   -- Clinical notes
  created_at TIMESTAMP DEFAULT NOW()       -- Prescription date
);

-- medicines JSONB structure:
[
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
]
```

### Symptom Analysis Table
```sql
CREATE TABLE symptom_analysis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id TEXT NOT NULL,                -- Patient ID
  appointment_id TEXT,                    -- Link to appointment
  symptoms TEXT[],                         -- Array of symptoms
  possible_condition TEXT,                 -- Diagnosis guess
  risk_level TEXT CHECK (...),             -- Severity assessment
  recommendation TEXT,                    -- Clinical advice
  created_at TIMESTAMP DEFAULT NOW()       -- Analysis timestamp
);
```

---

## 🎤 Voice Input Configuration

### Web Speech API Integration

**Hook File**: `hooks/use-speech-recognition.ts`

**Browser Support**:
- ✅ Chrome/Chromium 25+
- ✅ Edge
- ✅ Firefox 25+
- ⚠️ Safari (Limited)
- ❌ IE

**Implementation**:

```typescript
export function useSpeechRecognition() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [isFinal, setIsFinal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const SpeechRecognition = 
    window.SpeechRecognition || window.webkitSpeechRecognition;

  const recognition = useRef(new SpeechRecognition());

  const startListening = () => {
    recognition.current.continuous = true;
    recognition.current.interimResults = true;
    recognition.current.language = "en-US";
    
    recognition.current.onstart = () => {
      setIsListening(true);
      setError(null);
    };

    recognition.current.onresult = (event) => {
      let interimTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          setTranscript(prev => prev + event.results[i][0].transcript);
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      if (!isFinal) {
        setTranscript(prev => prev + interimTranscript);
      }
    };

    recognition.current.start();
  };

  const stopListening = () => {
    recognition.current.stop();
    setIsListening(false);
    setIsFinal(true);
  };

  const resetTranscript = () => {
    setTranscript("");
    setIsFinal(false);
  };

  return {
    isListening,
    transcript,
    isFinal,
    error,
    startListening,
    stopListening,
    resetTranscript
  };
}
```

**Usage in Component**:

```typescript
const { isListening, transcript, startListening, stopListening } = 
  useSpeechRecognition();

return (
  <>
    <button onClick={isListening ? stopListening : startListening}>
      {isListening ? "Stop Recording" : "Start Recording"}
    </button>
    <textarea value={transcript} readOnly />
  </>
);
```

**Limitations**:
- Requires HTTPS in production
- Requires microphone permission
- Single language per session (en-US only)
- No real-time streaming

---

## 📧 Email Service

### Resend Configuration

**Service File**: `lib/services/email-service.ts`

Emails are now sent using Resend's API client instead of a traditional SMTP transporter.  The service initializes the client lazily to keep cold-starts small:

```typescript
import { Resend } from "resend";
let resendClient: Resend | null = null;
function getResend() {
  if (!resendClient) {
    resendClient = new Resend(process.env.RESEND_API_KEY!);
  }
  return resendClient;
}
```

There is no need for SMTP host/port or Gmail app passwords; simply set `RESEND_API_KEY` (and optionally `RESEND_EMAIL_FROM`).

**Email Templates**:

#### 1. Appointment Confirmation Email
```html
<h2>Appointment Confirmed! ✅</h2>
<p>Dear [Patient Name],</p>
<p>Your appointment has been scheduled:</p>
<hr />
<p><strong>Doctor:</strong> [Doctor Name]</p>
<p><strong>Specialization:</strong> [Specialization]</p>
<p><strong>Hospital:</strong> [Hospital]</p>
<p><strong>Date & Time:</strong> [Date] at [Time]</p>
<p><strong>Symptoms Reported:</strong> [Symptoms Text]</p>
<hr />
<p><strong>AI Analysis Summary:</strong></p>
<p>[AI Analysis]</p>
<p><strong>Risk Level:</strong> [Risk with icon]</p>
<hr />
<p>If you need to reschedule, please contact us at least 24 hours before.</p>
<p>Regards,<br/>Clinivox Team</p>
```

#### 2. Prescription Email
```html
<h2>Your Prescription from Dr. [Name]</h2>
<p>Dear [Patient Name],</p>
<p>Here is your prescription from your consultation:</p>
<hr />
<p><strong>Doctor:</strong> Dr. [Name]</p>
<p><strong>Specialization:</strong> [Specialization]</p>
<hr />
<h3>📋 Medicines</h3>
<table border="1" cellpadding="10">
  <tr>
    <th>Medicine</th>
    <th>Dosage</th>
    <th>Instructions</th>
  </tr>
  <tr>
    <td>[Medicine Name]</td>
    <td>[Dosage]</td>
    <td>[Instructions]</td>
  </tr>
  <!-- Repeat for each medicine -->
</table>
<hr />
<p><strong>Follow-up Appointment:</strong> [Date]</p>
<p><strong>Additional Notes:</strong> [Notes]</p>
<hr />
<p>If you have any questions, please contact the doctor's office.</p>
<p>Regards,<br/>Clinivox Team</p>
```

---

## 🔒 Security Considerations

### Authentication Layer
- Firebase handles user authentication
- User ID is required for all database operations
- JWT tokens validated on each API request

### API Security
```typescript
// Check authentication before processing
const userId = req.headers['x-user-id'] || req.body.user_id;
if (!userId) {
  return res.status(401).json({ error: "Unauthorized" });
}
```

### Database Security
- Use Supabase Row-Level Security (RLS)
- Policies ensure users can only access their own data:
  ```sql
  -- Only patients can see their own appointments
  CREATE POLICY "Patients can view own appointments"
    ON appointments FOR SELECT
    USING (patient_id = auth.uid());
  ```

### Environment Variables
- Never commit `.env.local` to git
- Use `.env.example` for reference
- Rotate API keys regularly
- Use app-specific passwords for email

### Data Privacy
- Don't log sensitive information
- Encrypt passwords (Firebase handles this)
- Use HTTPS only in production
- GDPR compliant data retention

---

## 🚀 Performance Optimization

### Frontend
- **Code Splitting**: Pages loaded on demand
- **Image Optimization**: Next.js Image component
- **Lazy Loading**: Components load when needed

### Backend
- **Database Indexing**: Create on frequently queried columns
  ```sql
  CREATE INDEX idx_appointments_doctor_id ON appointments(doctor_id);
  CREATE INDEX idx_appointments_risk_level ON appointments(risk_level);
  ```
- **Query Optimization**: Use SELECT specific columns
- **Caching**: Store doctor list in browser

### AI
- **Rate Limiting**: Groq API quota management
- **Response Caching**: Cache analysis results
- **Timeout**: 30-second max for AI response

---

## 📊 Monitoring & Analytics

### Metrics to Track
- API response times
- Groq API quota usage
- Email delivery rate
- Error frequency
- User conversion funnel

### Error Tracking
```typescript
// Log errors with context
console.error({
  timestamp: new Date(),
  endpoint: "/api/book-appointment",
  error: error.message,
  patientId: patient_id,
  doctorId: doctor_id
});
```

---

## 🎓 Learning Resources

**Medical AI**:
- Groq API Documentation: https://console.groq.com/docs
- LLM Prompt Engineering: https://platform.openai.com/docs/guides/prompt-engineering

**Web Speech API**:
- MDN Documentation: https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API
- Browser Compatibility: https://caniuse.com/speech-recognition

**Supabase**:
- Docs: https://supabase.com/docs
- PostgreSQL Guide: https://www.postgresql.org/docs

**Next.js**:
- Docs: https://nextjs.org/docs
- API Routes: https://nextjs.org/docs/api-routes/introduction

---

**Built with ❤️ using Clinivox - AI Healthcare Platform**
