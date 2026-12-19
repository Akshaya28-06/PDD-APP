export const INITIAL_PATIENT_PROFILE = {
  name: 'Olivia',
  fullName: 'Olivia Robinson',
  avatarLetter: 'O',
  role: 'PATIENT',
  bloodGroup: 'O+',
  gender: 'Female',
  dob: 'Mar 12, 1985',
  age: '41 yrs',
  patientId: 'HR-992',
  email: 'olivia.robinson@gmail.com',
  phone: '+1 (555) 234-7891',
  address: '123 Oak Street, Chicago, IL 60601',
  hipaaId: 'HR-992-X18',
  allergies: ['Penicillin', 'Sulfa', 'Aspirin'],
  conditions: ['Type 2 Diabetes', 'High Blood Pressure', 'Asthma']
};

export const SCAN_HISTORY_DATA = [
  {
    id: 'hist-1',
    medication: 'Take 1 tablet of Ibuprofen 400mg...',
    translated: 'Tome 1 tableta de Ibuprofeno 400 mg cada 6 horas con alimentos.',
    targetLang: 'To Spanish',
    timestamp: 'Just Scanned',
    badgeColor: '#eff6ff',
    badgeTextColor: '#2563eb',
    safe: true
  },
  {
    id: 'hist-2',
    medication: 'Amoxicillin 500mg - Take 3 times daily.',
    translated: 'Amoxicilline 500mg - Prendre 3 fois par jour.',
    targetLang: 'To French',
    timestamp: '2 hours ago',
    badgeColor: '#eff6ff',
    badgeTextColor: '#2563eb',
    safe: false,
    allergyWarning: 'Penicillin Allergy Conflict'
  },
  {
    id: 'hist-3',
    medication: 'Lisinopril 10mg - Once daily in the morning.',
    translated: 'Lisinopril 10mg - Una vez al día por la mañana.',
    targetLang: 'To Spanish',
    timestamp: 'Yesterday',
    badgeColor: '#eff6ff',
    badgeTextColor: '#2563eb',
    safe: true
  },
  {
    id: 'hist-4',
    medication: 'Metformin 500mg ER - Twice daily with meals.',
    translated: 'Metformina 500mg ER - Dos veces al día con las comidas.',
    targetLang: 'To Spanish',
    timestamp: '3 days ago',
    badgeColor: '#eff6ff',
    badgeTextColor: '#2563eb',
    safe: true
  }
];

export const SYMPTOMS_LIST = [
  'Fever (High Temp)',
  'Dry Cough',
  'Severe Fatigue',
  'Sore Throat',
  'Shortness of Breath',
  'Dizziness / Vertigo',
  'Chest Tightness',
  'Nausea / Upset Stomach'
];

export const CHAT_PROMPTS = [
  '💊 Dolo 650 dosage & uses',
  '⏰ Metformin schedule',
  '⚠️ Check Ibuprofen & Lisinopril interaction',
  '🌿 Natural remedies for dry cough'
];
