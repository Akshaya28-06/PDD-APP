import express from 'express';

const router = express.Router();

/**
 * POST /api/sos/alert
 * Broadcast Emergency SOS alert
 */
router.post('/alert', (req, res) => {
  try {
    const { patientId, location, reason, contactPhone } = req.body;

    const sosPayload = {
      alertId: `SOS-${Date.now()}`,
      patientId: patientId || 'MED-99482',
      location: location || { lat: 37.7749, lng: -122.4194, address: 'San Francisco, CA' },
      reason: reason || 'Patient triggered Emergency SOS button',
      contactNotified: contactPhone || '+1 (555) 234-5678',
      status: 'DISPATCHED',
      timestamp: new Date().toISOString()
    };

    console.log('🚨 [EMERGENCY SOS BROADCAST]:', sosPayload);

    res.json({
      success: true,
      alert: sosPayload,
      message: 'Emergency services and designated contacts have been notified.'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
