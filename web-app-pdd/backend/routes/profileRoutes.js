import express from 'express';

const router = express.Router();

let patientProfiles = {
  default_patient: {
    id: 'default_patient',
    fullName: 'Eleanor Vance',
    patientId: 'MED-99482',
    dob: '1984-06-14',
    bloodType: 'O Positive (O+)',
    weight: '64 kg',
    height: '168 cm',
    allergies: ['Penicillin', 'Sulfa Drugs', 'Codeine'],
    chronicConditions: ['Mild Hypertension', 'Seasonal Asthma'],
    emergencyContact: {
      name: 'Michael Vance',
      relationship: 'Spouse',
      phone: '+1 (555) 234-5678'
    },
    preferredLanguage: 'Spanish (Español)',
    insuranceProvider: 'Blue Cross Shield Global',
    policyNumber: 'BCS-8829104-X'
  }
};

function getProfileHandler(req, res) {
  const profileId = req.params.id || 'default_patient';
  const profile = patientProfiles[profileId] || patientProfiles['default_patient'];
  res.json({ success: true, profile });
}

function updateProfileHandler(req, res) {
  const profileId = req.params.id || 'default_patient';
  const existing = patientProfiles[profileId] || patientProfiles['default_patient'];
  const updated = { ...existing, ...req.body, id: profileId, updatedAt: new Date().toISOString() };
  patientProfiles[profileId] = updated;
  res.json({ success: true, profile: updated, message: 'Profile updated successfully.' });
}

// Routes supporting both /api/profile and /api/profile/:id in Express 5
router.get('/', getProfileHandler);
router.get('/:id', getProfileHandler);
router.put('/', updateProfileHandler);
router.put('/:id', updateProfileHandler);

export default router;
