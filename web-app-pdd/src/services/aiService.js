/**
 * AI Service for Groq & OpenRouter LLM Inferences
 * Supports real-time prescription translation, clinical triage, and RxAssist chat.
 * Connects via backend API (/api/ai/...) with multi-tier client-side fallbacks.
 */
import { apiClient } from './apiClient';
import appConfig from '../config/appConfig';

const GROQ_API_KEY = (appConfig.ai.groqApiKey || '').trim();
const OPENROUTER_API_KEY = (appConfig.ai.openRouterApiKey || '').trim();

/**
 * Call Healthcare AI via Backend API or Direct Client Fallback
 */
export async function callHealthcareAI({ prompt, systemPrompt, temperature = 0.2 }) {
  const defaultSystem = `You are RxAssist AI, an expert clinical healthcare assistant and medical translator. 
Provide clear, accurate, HIPAA-compliant advice. Always emphasize safety, verify allergy contraindications (Penicillin, Aspirin, Sulfa), and keep language patient-friendly.`;

  const sys = systemPrompt || defaultSystem;

  // 1. Primary Attempt: Dedicated Backend Server API
  try {
    const res = await apiClient.post('/ai/chat', {
      message: prompt,
      systemPrompt: sys
    });
    if (res.success && (res.data?.message || res.data?.response)) {
      return res.data.message || res.data.response;
    }
  } catch (err) {
    console.debug('Backend AI route unavailable, using direct client inference.');
  }

  // 2. Direct Groq API Client Fallback (High Speed sub-second inference)
  if (GROQ_API_KEY) {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'openai/gpt-oss-20b',
          messages: [
            { role: 'system', content: sys },
            { role: 'user', content: prompt }
          ],
          temperature,
          max_tokens: 800
        })
      });

      if (response.ok) {
        const data = await response.json();
        return data.choices?.[0]?.message?.content || null;
      }
    } catch (e) {
      console.warn('Direct Groq fallback fetch error:', e.message);
    }
  }

  // 3. Direct OpenRouter API Client Fallback
  if (OPENROUTER_API_KEY) {
    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173',
          'X-Title': 'AI RxTranslate'
        },
        body: JSON.stringify({
          model: 'meta-llama/llama-3.2-3b-instruct:free',
          messages: [
            { role: 'system', content: sys },
            { role: 'user', content: prompt }
          ],
          temperature,
          max_tokens: 800
        })
      });

      if (response.ok) {
        const data = await response.json();
        return data.choices?.[0]?.message?.content || null;
      }
    } catch (e) {
      console.warn('Direct OpenRouter fetch error:', e.message);
    }
  }

  return null;
}

/**
 * Ask RxAssist AI with Clinical Knowledge Base Fallback
 */
export async function askRxAssistAI(userMessage) {
  try {
    const aiResponse = await callHealthcareAI({
      prompt: userMessage,
      systemPrompt: `You are RxAssist AI, a clinical pharmacist assistant. Provide concise, patient-safe dosage explanations, drug interaction checks, and medication guidance.`
    });

    if (aiResponse) return aiResponse;
  } catch (err) {
    console.warn('AI call exception (activating rule engine):', err.message);
  }

  // Rule-based clinical monographs (Sub-millisecond instant clinical answers)
  const lower = userMessage.toLowerCase();
  if (lower.includes('dolo') || lower.includes('650') || lower.includes('paracetamol')) {
    return `💊 Dolo 650 (Paracetamol 650mg):\n• Indication: Fever, headache, body ache, mild-to-moderate pain.\n• Standard Dose: 1 tablet every 4–6 hours with water (Max 3000mg/24 hrs).\n• Precautions: Safe with food. Avoid combining with other acetaminophen products.`;
  } else if (lower.includes('metformin')) {
    return `⏰ Metformin Extended Release (500mg):\n• Standard Dose: 500mg or 850mg twice daily with meals.\n• Timing: Take with breakfast and dinner to avoid stomach upset.\n• Hydration: Maintain adequate hydration throughout the day.`;
  } else if (lower.includes('amoxicillin')) {
    return `🦠 Amoxicillin 500mg (Antibiotic):\n• Indication: Bacterial infections.\n• Standard Dose: 1 capsule every 8 hours with meals for full prescribed course.\n• Caution: Contraindicated in patients with Penicillin allergy!`;
  } else if (lower.includes('lisinopril')) {
    return `🩺 Lisinopril 10mg (ACE Inhibitor):\n• Indication: Hypertension & cardiovascular protection.\n• Standard Dose: Take once daily in the morning.\n• Caution: Avoid high-potassium supplements; consult your physician if persistent dry cough occurs.`;
  } else if (lower.includes('ibuprofen') && lower.includes('lisinopril')) {
    return `⚠️ Drug-Drug Interaction Warning:\nTaking Ibuprofen (NSAID) with Lisinopril may reduce blood pressure control and increase renal strain. Acetaminophen (Paracetamol) is recommended as a safer alternative.`;
  } else {
    return `RxAssist AI: Always follow your prescribing doctor's exact instructions. Feel free to ask about specific dosages, contraindications, or translation into other languages.`;
  }
}
