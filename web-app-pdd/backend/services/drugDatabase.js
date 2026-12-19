/**
 * Drug Knowledge Base & Directory Data
 */

export const DRUGS_DATABASE = [
  {
    id: 'drg_01',
    name: 'Amoxicillin',
    genericName: 'Amoxicillin Trihydrate',
    brandNames: ['Amoxil', 'Trimox', 'Moxatag'],
    category: 'Antibiotic (Penicillin class)',
    commonDosages: ['250mg', '500mg', '875mg'],
    standardSchedule: 'Take 1 capsule every 8 hours with water. Complete full course.',
    indications: ['Bacterial infections', 'Strep throat', 'Pneumonia', 'Ear infection', 'Dental abscess'],
    contraindications: ['Known allergy to Penicillin or Beta-lactam antibiotics'],
    foodInteractions: 'Can be taken with or without food. Taking with meal reduces stomach discomfort.',
    sideEffects: ['Nausea', 'Diarrhea', 'Mild rash', 'Headache'],
    pregnancyCategory: 'Category B (Generally considered safe under physician supervision)',
    precautions: 'Do not discontinue early even if symptoms resolve. Report severe watery diarrhea immediately.'
  },
  {
    id: 'drg_02',
    name: 'Dolo 650',
    genericName: 'Paracetamol / Acetaminophen 650mg',
    brandNames: ['Dolo', 'Calpol', 'Tylenol Extra Strength', 'Panadol'],
    category: 'Analgesic & Antipyretic',
    commonDosages: ['500mg', '650mg', '1000mg'],
    standardSchedule: 'Take 1 tablet every 4 to 6 hours as needed. Max 3000mg/day.',
    indications: ['Fever', 'Headache', 'Post-vaccination pyrexia', 'Body ache', 'Dental pain'],
    contraindications: ['Severe hepatic impairment', 'Active liver disease'],
    foodInteractions: 'Avoid excessive alcohol consumption while taking paracetamol.',
    sideEffects: ['Rare at therapeutic doses', 'Allergic skin reaction (rare)'],
    pregnancyCategory: 'Category B (First-line antipyretic in pregnancy)',
    precautions: 'Do not combine with other OTC medications containing paracetamol or acetaminophen.'
  },
  {
    id: 'drg_03',
    name: 'Metformin',
    genericName: 'Metformin Hydrochloride',
    brandNames: ['Glucophage', 'Fortamet', 'Glumetza'],
    category: 'Antidiabetic (Biguanide)',
    commonDosages: ['500mg', '850mg', '1000mg ER'],
    standardSchedule: 'Take 1 tablet twice daily with breakfast and dinner.',
    indications: ['Type 2 Diabetes Mellitus', 'PCOS insulin sensitization'],
    contraindications: ['Severe renal impairment (eGFR < 30 mL/min)', 'Metabolic acidosis'],
    foodInteractions: 'Always take with food to minimize nausea, bloating, and diarrhea.',
    sideEffects: ['Abdominal discomfort', 'Metallic taste', 'Diarrhea', 'Vitamin B12 deficiency (long-term)'],
    pregnancyCategory: 'Category B',
    precautions: 'Temporarily discontinue before iodinated radiocontrast imaging procedures.'
  },
  {
    id: 'drg_04',
    name: 'Atorvastatin',
    genericName: 'Atorvastatin Calcium',
    brandNames: ['Lipitor', 'Atorva', 'Storvas'],
    category: 'Lipid-Lowering Agent (HMG-CoA Reductase Inhibitor)',
    commonDosages: ['10mg', '20mg', '40mg', '80mg'],
    standardSchedule: 'Take 1 tablet once daily in the evening at bedtime.',
    indications: ['Hypercholesterolemia', 'Cardiovascular risk reduction', 'Post-MI prophylaxis'],
    contraindications: ['Active liver disease', 'Unexplained persistent transaminase elevations', 'Pregnancy'],
    foodInteractions: 'Avoid large quantities of grapefruit juice (>1.2 L daily), which increases drug levels.',
    sideEffects: ['Myalgia (muscle ache)', 'Mild headache', 'Elevated liver enzymes', 'GI upset'],
    pregnancyCategory: 'Category X (Contraindicated in pregnancy and nursing)',
    precautions: 'Report unexplained muscle soreness, tenderness, or weakness immediately.'
  },
  {
    id: 'drg_05',
    name: 'Lisinopril',
    genericName: 'Lisinopril Dihydrate',
    brandNames: ['Zestril', 'Prinivil', 'Qbrelis'],
    category: 'Antihypertensive (ACE Inhibitor)',
    commonDosages: ['5mg', '10mg', '20mg', '40mg'],
    standardSchedule: 'Take 1 tablet once daily in the morning with a glass of water.',
    indications: ['Hypertension', 'Congestive Heart Failure', 'Post-Myocardial Infarction'],
    contraindications: ['History of ACE-inhibitor induced angioedema', 'Concurrent use with Aliskiren in diabetes'],
    foodInteractions: 'Avoid potassium supplements or high-potassium salt substitutes without doctor approval.',
    sideEffects: ['Dry non-productive cough', 'Dizziness / Orthostatic hypotension', 'Hyperkalemia'],
    pregnancyCategory: 'Category D (Discontinue immediately upon pregnancy confirmation)',
    precautions: 'Stay hydrated; rise slowly from sitting or lying position to prevent dizziness.'
  },
  {
    id: 'drg_06',
    name: 'Azithromycin',
    genericName: 'Azithromycin Monohydrate',
    brandNames: ['Zithromax', 'Z-Pak', 'Azee'],
    category: 'Macrolide Antibiotic',
    commonDosages: ['250mg', '500mg'],
    standardSchedule: '500mg on Day 1, followed by 250mg once daily on Days 2–5.',
    indications: ['Community-acquired pneumonia', 'Bronchitis', 'Sinusitis', 'Chlamydia'],
    contraindications: ['Cholestatic jaundice or hepatic dysfunction with prior azithromycin use'],
    foodInteractions: 'Can be taken with or without meals. Food decreases incidence of stomach upset.',
    sideEffects: ['Diarrhea', 'Nausea', 'Abdominal cramping', 'QT prolongation (rare)'],
    pregnancyCategory: 'Category B',
    precautions: 'Do not take aluminum- or magnesium-containing antacids simultaneously.'
  },
  {
    id: 'drg_07',
    name: 'Omeprazole',
    genericName: 'Omeprazole Magnesium',
    brandNames: ['Prilosec', 'Omez', 'Losec'],
    category: 'Proton Pump Inhibitor (PPI)',
    commonDosages: ['20mg', '40mg'],
    standardSchedule: 'Take 1 capsule once daily 30 to 60 minutes before breakfast.',
    indications: ['GERD (Acid Reflux)', 'Peptic Ulcer Disease', 'Zollinger-Ellison syndrome'],
    contraindications: ['Known hypersensitivity to substituted benzimidazoles'],
    foodInteractions: 'Take on an empty stomach at least 30 minutes before the first meal of the day.',
    sideEffects: ['Headache', 'Flatulence', 'Abdominal pain', 'Constipation'],
    pregnancyCategory: 'Category C',
    precautions: 'Swallow whole with water; do not crush or chew delayed-release capsules.'
  }
];

export function searchDrugs(queryText) {
  if (!queryText || queryText.trim() === '') return DRUGS_DATABASE;
  const q = queryText.toLowerCase().trim();
  return DRUGS_DATABASE.filter(d => 
    d.name.toLowerCase().includes(q) ||
    d.genericName.toLowerCase().includes(q) ||
    d.category.toLowerCase().includes(q) ||
    d.indications.some(i => i.toLowerCase().includes(q)) ||
    d.brandNames.some(b => b.toLowerCase().includes(q))
  );
}

export function getDrugById(idOrName) {
  if (!idOrName) return null;
  const target = idOrName.toLowerCase().trim();
  return DRUGS_DATABASE.find(d => 
    d.id.toLowerCase() === target ||
    d.name.toLowerCase() === target ||
    d.name.toLowerCase().includes(target)
  ) || null;
}

