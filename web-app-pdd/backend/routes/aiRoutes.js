import express from 'express';
import { generateHealthcareAI } from '../services/aiEngine.js';

const router = express.Router();

/**
 * POST /api/ai/chat
 * RxAssist Clinical AI Chatbot endpoint
 */
router.post('/chat', async (req, res) => {
  try {
    const { message, history = [], userAllergies = [] } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Valid "message" string is required.' });
    }

    let customSystemPrompt = `You are RxAssist AI, an expert clinical healthcare assistant and clinical pharmacist.
Provide clear, helpful, concise dosage explanations, food interactions, and safety warnings.`;

    if (userAllergies && userAllergies.length > 0) {
      customSystemPrompt += `\nPatient known severe allergies: ${userAllergies.join(', ')}. Warn if query touches these medications.`;
    }

    const aiResult = await generateHealthcareAI({
      prompt: message,
      systemPrompt: customSystemPrompt,
      temperature: 0.25
    });

    res.json({
      success: true,
      message: aiResult.response,
      source: aiResult.source,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('AI chat route error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process AI chat query.',
      details: error.message
    });
  }
});

/**
 * POST /api/ai/translate
 * Real-time Clinical Prescription & Direction Translation endpoint
 */
router.post('/translate', async (req, res) => {
  try {
    const { 
      prescriptionText, 
      targetLanguage = 'Spanish (Español)', 
      clinicalMode = 'Patient Simplified',
      sourceLanguage = 'English' 
    } = req.body;

    if (!prescriptionText) {
      return res.status(400).json({ error: 'Field "prescriptionText" is required.' });
    }

    const prompt = `Translate and explain the following prescription instruction from ${sourceLanguage} to ${targetLanguage}.
Clinical Mode: ${clinicalMode}.
Prescription Content:
"""
${prescriptionText}
"""

Format your answer with:
1. Exact Translated Instructions (in ${targetLanguage})
2. Plain-language patient explanation (what it is, how & when to take, with or without food)
3. Key precautions & warnings in ${targetLanguage}`;

    const aiResult = await generateHealthcareAI({
      prompt,
      systemPrompt: `You are an accredited Medical Translator AI. Produce clinically precise and patient-accessible translations.`,
      temperature: 0.2
    });

    res.json({
      success: true,
      translatedText: aiResult.response,
      targetLanguage,
      clinicalMode,
      source: aiResult.source,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('AI translation route error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to translate prescription.',
      details: error.message
    });
  }
});

/**
 * POST /api/ai/symptom-check
 * Clinical Symptom Checker & Triage Guidance
 */
router.post('/symptom-check', async (req, res) => {
  try {
    const { symptoms, duration, age, allergies = [] } = req.body;

    if (!symptoms) {
      return res.status(400).json({ error: 'Field "symptoms" is required.' });
    }

    const prompt = `Patient Symptom Check Request:
- Reported Symptoms: ${symptoms}
- Duration: ${duration || 'Not specified'}
- Patient Age: ${age || 'Adult'}
- Known Allergies: ${allergies.length > 0 ? allergies.join(', ') : 'None reported'}

Provide:
1. Potential Clinical Considerations (non-definitive)
2. Red Flag Warnings (when to seek emergency 911 / ER care immediately)
3. Safe Home-Care / Hydration / OTC suggestions (mentioning contraindications)
4. Recommended medical specialist or next steps.`;

    const aiResult = await generateHealthcareAI({
      prompt,
      systemPrompt: `You are RxAssist Symptom Triage AI. Deliver structured, cautious, evidence-based clinical triage guidance.`,
      temperature: 0.2
    });

    res.json({
      success: true,
      triageReport: aiResult.response,
      source: aiResult.source,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Symptom check route error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process symptom triage.',
      details: error.message
    });
  }
});

export default router;
