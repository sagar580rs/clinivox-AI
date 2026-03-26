-- SQL script to create doctors table and populate demo data

CREATE TABLE IF NOT EXISTS doctors (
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

-- insert demo records
INSERT INTO doctors (name, specialization, hospital, experience_years, email, phone)
VALUES
('Dr. Amit Sharma','Cardiologist','Apollo Hospital',12,NULL,'+91 9876543210'),
('Dr. Neha Singh','Dermatologist','Fortis Hospital',9,NULL,'+91 9123456789'),
('Dr. Rahul Patil','Orthopedic','DY Patil Hospital',10,NULL,'+91 9988776655'),
('Dr. Priya Mehta','Pediatrician','Kokilaben Hospital',8,NULL,'+91 9871122334'),
('Dr. Arjun Deshmukh','Neurologist','Jupiter Hospital',14,NULL,'+91 9898989898'),
('Dr. Riya Kapoor','Gynecologist','Max Hospital',11,NULL,'+91 9812345678'),
('Dr. Kunal Verma','ENT Specialist','AIIMS',15,NULL,'+91 9823456789'),
('Dr. Sneha Joshi','Dermatologist','Ruby Hall Clinic',7,NULL,'+91 9765432109'),
('Dr. Aditya Kulkarni','Cardiologist','Sahyadri Hospital',13,NULL,'+91 9345678901'),
('Dr. Rohit Nair','General Physician','Manipal Hospital',10,NULL,'+91 9123987654')
ON CONFLICT DO NOTHING;
