export const INITIAL_USER = {
  name: 'Olivia',
  fullName: 'Olivia Chen',
  email: 'olivia.chen@healthmail.com',
  pin: '1234',
  language: 'Spanish (Español)',
  allergies: ['Penicillin', 'Sulfa', 'Aspirin'],
  conditions: ['Diabetes Type 2', 'High Blood Pressure', 'Asthma'],
  securityQuestion: 'Mother\'s Maiden Name',
  securityAnswer: 'Smith',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  emergencyContacts: [
    { name: 'Dr. Sarah Jenkins', role: 'Primary Physician', phone: '+1 (555) 234-5678' },
    { name: 'Michael Chen', role: 'Spouse / Emergency', phone: '+1 (555) 876-5432' }
  ]
};

export const LANGUAGES = [
  { code: 'es', name: 'Spanish (Español)', flag: '🇪🇸' },
  { code: 'en', name: 'English (US)', flag: '🇺🇸' },
  { code: 'fr', name: 'French (Français)', flag: '🇫🇷' },
  { code: 'zh', name: 'Chinese (Mandarin / 中文)', flag: '🇨🇳' },
  { code: 'hi', name: 'Hindi (हिन्दी)', flag: '🇮🇳' },
  { code: 'ar', name: 'Arabic (العربية)', flag: '🇸🇦' },
  { code: 'pt', name: 'Portuguese (Português)', flag: '🇵🇹' },
  { code: 'de', name: 'German (Deutsch)', flag: '🇩🇪' },
  { code: 'ru', name: 'Russian (Русский)', flag: '🇷🇺' },
  { code: 'ja', name: 'Japanese (日本語)', flag: '🇯🇵' },
  { code: 'tl', name: 'Tagalog (Filipino)', flag: '🇵🇭' },
  { code: 'vi', name: 'Vietnamese (Tiếng Việt)', flag: '🇻🇳' }
];

export const DRUG_DIRECTORY = [
  {
    id: 'amoxicillin',
    name: 'Amoxicillin',
    category: 'Antibiotic · Penicillin-type',
    description: 'Fights bacterial infections of ears, throat and lungs.',
    dosage: '500 mg every 8 hours with meals',
    allergyWarning: 'Penicillin',
    precautions: 'Complete the entire course even if symptoms disappear. Do not take if allergic to beta-lactams.',
    sideEffects: ['Nausea', 'Mild diarrhea', 'Skin rash (rare)'],
    tags: ['Antibiotic', 'Infection', 'Prescription Only'],
    translations: {
      'Spanish (Español)': 'Combate infecciones bacterianas de oídos, garganta y pulmones. Tomar con alimentos.',
      'French (Français)': 'Combat les infections bactériennes des oreilles, de la gorge et des poumons.',
      'Hindi (हिन्दी)': 'कान, गले और फेफड़ों के जीवाणु संक्रमण से लड़ता है।',
      'Chinese (Mandarin / 中文)': '治疗耳、喉和肺部的细菌感染。'
    }
  },
  {
    id: 'lisinopril',
    name: 'Lisinopril',
    category: 'ACE inhibitor · Blood pressure',
    description: 'Lowers high blood pressure to help prevent heart attacks.',
    dosage: '10 mg once daily in the morning',
    allergyWarning: null,
    precautions: 'Avoid potassium supplements without consulting doctor. Monitor blood pressure weekly.',
    sideEffects: ['Dizziness when standing', 'Dry persistent cough', 'Headache'],
    tags: ['Hypertension', 'Cardiovascular', 'Daily'],
    translations: {
      'Spanish (Español)': 'Reduce la presión arterial alta para ayudar a prevenir ataques cardíacos.',
      'French (Français)': 'Abaisse la tension artérielle élevée pour aider à prévenir les crises cardiaques.',
      'Hindi (हिन्दी)': 'दिल के दौरे को रोकने के लिए उच्च रक्तचाप को कम करता है।',
      'Chinese (Mandarin / 中文)': '降低高血压，有助于预防心脏病发作。'
    }
  },
  {
    id: 'metformin',
    name: 'Metformin',
    category: 'Antidiabetic · Type 2',
    description: 'Controls blood sugar levels and helps your body use insulin.',
    dosage: '500 mg twice daily with evening & morning meals',
    allergyWarning: null,
    precautions: 'Take with food to minimize stomach upset. Avoid excessive alcohol consumption.',
    sideEffects: ['Mild stomach upset', 'Metallic taste', 'Loss of appetite'],
    tags: ['Diabetes', 'Metabolic', 'Chronic Care'],
    translations: {
      'Spanish (Español)': 'Controla los niveles de azúcar en la sangre y ayuda al cuerpo a utilizar la insulina.',
      'French (Français)': 'Contrôle le taux de sucre dans le sang et aide le corps à utiliser l\'insuline.',
      'Hindi (हिन्दी)': 'रक्त शर्करा के स्तर को नियंत्रित करता है और इंसुलिन का उपयोग करने में मदद करता है।',
      'Chinese (Mandarin / 中文)': '控制血糖水平并帮助身体有效利用胰岛素。'
    }
  },
  {
    id: 'ibuprofen',
    name: 'Ibuprofen',
    category: 'NSAID painkiller',
    description: 'Reduces inflammation, fever and everyday pain.',
    dosage: '200-400 mg every 4-6 hours as needed (Max 1200mg/day OTC)',
    allergyWarning: 'Aspirin',
    precautions: 'Do not use on empty stomach. Avoid if you have active stomach ulcers or kidney impairment.',
    sideEffects: ['Stomach irritation', 'Heartburn', 'Mild drowsiness'],
    tags: ['Pain Relief', 'Anti-inflammatory', 'OTC'],
    translations: {
      'Spanish (Español)': 'Reduce la inflamación, la fiebre y el dolor cotidiano.',
      'French (Français)': 'Réduit l\'inflammation, la fièvre et les douleurs du quotidien.',
      'Hindi (हिन्दी)': 'सूजन, बुखार और रोजमर्रा के दर्द को कम करता है।',
      'Chinese (Mandarin / 中文)': '减轻炎症、发烧和日常疼痛。'
    }
  },
  {
    id: 'atorvastatin',
    name: 'Atorvastatin',
    category: 'Statin · Cholesterol',
    description: 'Lowers bad cholesterol and triglycerides.',
    dosage: '20 mg once daily at bedtime',
    allergyWarning: null,
    precautions: 'Avoid grapefruit and grapefruit juice. Report unexplained muscle aches promptly.',
    sideEffects: ['Mild muscle discomfort', 'Headache', 'Nausea'],
    tags: ['Cholesterol', 'Lipid-lowering', 'Cardiovascular'],
    translations: {
      'Spanish (Español)': 'Reduce el colesterol malo y los triglicéridos en sangre.',
      'French (Français)': 'Diminue le mauvais cholestérol et les triglycérides.',
      'Hindi (हिन्दी)': 'खराब कोलेस्ट्रॉल और ट्राइग्लिसराइड्स को कम करता है।',
      'Chinese (Mandarin / 中文)': '降低不良胆固醇和甘油三酯。'
    }
  },
  {
    id: 'albuterol',
    name: 'Albuterol Inhaler',
    category: 'Bronchodilator · Respiratory',
    description: 'Relieves acute shortness of breath and opens airways during asthma flare-ups.',
    dosage: '2 puffs every 4-6 hours as needed for wheezing',
    allergyWarning: null,
    precautions: 'Rinse mouth after use. Always keep rescue inhaler accessible.',
    sideEffects: ['Mild tremor', 'Elevated heart rate', 'Nervousness'],
    tags: ['Asthma', 'Emergency', 'Inhaler'],
    translations: {
      'Spanish (Español)': 'Alivia la falta de aire y abre las vías respiratorias durante ataques de asma.',
      'French (Français)': 'Soulage l\'essoufflement aigu et ouvre les voies respiratoires.',
      'Hindi (हिन्दी)': 'अस्थमा के दौरे के दौरान सांस की तकलीफ को तुरंत राहत देता है।',
      'Chinese (Mandarin / 中文)': '缓解急性呼吸急促并在哮喘发作时打开气道。'
    }
  },
  {
    id: 'omeprazole',
    name: 'Omeprazole',
    category: 'Proton Pump Inhibitor (PPI)',
    description: 'Decreases stomach acid production to treat acid reflux and ulcers.',
    dosage: '20 mg once daily, 30-60 minutes before breakfast',
    allergyWarning: null,
    precautions: 'Swallow capsule whole. Do not crush or chew.',
    sideEffects: ['Headache', 'Abdominal discomfort', 'Constipation'],
    tags: ['Gastrointestinal', 'Acid Reflux', 'Daily'],
    translations: {
      'Spanish (Español)': 'Reduce la producción de ácido estomacal para tratar el reflujo y las úlceras.',
      'French (Français)': 'Diminue l\'acidité gastrique pour traiter le reflux et les ulcères.',
      'Hindi (हिन्दी)': 'एसिड रिफ्लक्स और अल्सर के इलाज के लिए पेट के एसिड को कम करता है।',
      'Chinese (Mandarin / 中文)': '减少胃酸分泌，治疗胃食管反流和溃疡。'
    }
  }
];

export const SAMPLE_PRESCRIPTIONS = [
  {
    id: 'rx-1',
    title: 'Metformin 500mg Extended Release',
    doctor: 'Dr. Marcus Vance, MD (Endocrinology)',
    clinic: 'St. Jude Metropolitan Medical Center',
    date: 'Today, 09:30 AM',
    medication: 'Metformin',
    dosage: '500 mg',
    instructions: 'Take 1 tablet by mouth twice daily with meals (breakfast and dinner).',
    refills: '3 refills remaining',
    warnings: 'Avoid excessive alcohol. Keep hydrated.',
    safetyAlert: null,
    status: 'Active',
    nextDue: '8:00 PM Today',
    rawText: 'Rx: METFORMIN HCL 500MG TAB\nSig: 1 TAB PO BID W/ MEALS (Q12H)\nQty: 60 tabs | Refills: 3\nPrescriber: M. Vance MD #48291'
  },
  {
    id: 'rx-2',
    title: 'Lisinopril 10mg Tablets',
    doctor: 'Dr. Elena Rostova, MD (Cardiology)',
    clinic: 'Heart & Vascular Institute',
    date: 'Yesterday',
    medication: 'Lisinopril',
    dosage: '10 mg',
    instructions: 'Take 1 tablet by mouth every morning with water.',
    refills: '5 refills remaining',
    warnings: 'Monitor blood pressure regularly. Do not take with potassium supplements.',
    safetyAlert: null,
    status: 'Active',
    nextDue: 'Tomorrow, 8:00 AM',
    rawText: 'Rx: LISINOPRIL 10MG TAB\nSig: 1 TAB PO QAM\nQty: 30 tabs | Refills: 5\nPrescriber: E. Rostova MD #99104'
  },
  {
    id: 'rx-3',
    title: 'Amoxicillin Trihydrate 500mg',
    doctor: 'Dr. Gregory House, MD (ENT Specialist)',
    clinic: 'City Urgent Care Center',
    date: '3 days ago',
    medication: 'Amoxicillin',
    dosage: '500 mg',
    instructions: 'Take 1 capsule every 8 hours for 10 consecutive days.',
    refills: '0 refills',
    warnings: 'ALLERGY WARNING: Contains Penicillin-class beta-lactams.',
    safetyAlert: 'CRITICAL ALLERGY MATCH: User is allergic to Penicillin!',
    status: 'Warning Flagged',
    nextDue: 'Discontinued due to Allergy',
    rawText: 'Rx: AMOXICILLIN 500MG CAP\nSig: 1 CAP PO Q8H X 10 DAYS\nQty: 30 caps | Refills: 0\nPrescriber: G. House MD #77412'
  }
];

export const AI_KNOWLEDGE_PROMPTS = [
  'What are the side effects of Metformin?',
  'Can I take Ibuprofen with high blood pressure?',
  'Translate my prescription dosage into Spanish',
  'What should I do if I miss a Lisinopril dose?',
  'Check interactions between Metformin and Aspirin'
];
