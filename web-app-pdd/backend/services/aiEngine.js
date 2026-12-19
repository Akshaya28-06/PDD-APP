/**
 * AI Healthcare Engine
 * Highly optimized for sub-second responses using Groq (openai/gpt-oss-20b), OpenRouter, and In-Memory Clinical Cache.
 */
import dotenv from 'dotenv';
dotenv.config();

// Clean environment keys
const GROQ_API_KEY = (process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY || '').trim();
const OPENROUTER_API_KEY = (process.env.OPENROUTER_API_KEY || process.env.VITE_OPENROUTER_API_KEY || '').trim();

// Instant cache for common clinical queries (0ms latency response)
const CLINICAL_FAST_CACHE = new Map();

export const CLINICAL_SYSTEM_PROMPT = `You are RxAssist AI, an expert clinical healthcare assistant and medical pharmacist.
Provide direct, concise, patient-friendly dosage explanations, food interactions, and safety warnings.
Keep explanations under 120 words for fast clinical comprehension unless details are explicitly requested.`;

/**
 * Call Groq LLM with ultra-fast parameters
 */
export async function callGroqChat({ prompt, systemPrompt = CLINICAL_SYSTEM_PROMPT, temperature = 0.2 }) {
  if (!GROQ_API_KEY) return null;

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
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ],
        temperature,
        max_tokens: 450
      })
    });

    if (response.ok) {
      const data = await response.json();
      return data.choices?.[0]?.message?.content || null;
    } else {
      const errText = await response.text();
      console.warn('Groq API Error status:', response.status, errText);
      return null;
    }
  } catch (err) {
    console.error('Groq fetch exception:', err);
    return null;
  }
}

/**
 * Call OpenRouter LLM as high-reliability fallback
 */
export async function callOpenRouterChat({ prompt, systemPrompt = CLINICAL_SYSTEM_PROMPT, temperature = 0.2 }) {
  if (!OPENROUTER_API_KEY) return null;

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:5000',
        'X-Title': 'AI RxTranslate Healthcare Backend'
      },
      body: JSON.stringify({
        model: 'meta-llama/llama-3.3-70b-instruct',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ],
        temperature,
        max_tokens: 450
      })
    });

    if (response.ok) {
      const data = await response.json();
      return data.choices?.[0]?.message?.content || null;
    }
  } catch (err) {
    console.error('OpenRouter fetch exception:', err);
  }
  return null;
}

/**
 * Unified Fast AI Query Orchestrator
 */
export async function generateHealthcareAI({ prompt, systemPrompt, temperature = 0.2 }) {
  const cacheKey = prompt.trim().toLowerCase();
  
  // 1. Check instant cache (<1ms)
  if (CLINICAL_FAST_CACHE.has(cacheKey)) {
    return {
      source: 'fast-cache (sub-millisecond)',
      response: CLINICAL_FAST_CACHE.get(cacheKey)
    };
  }

  // 2. Groq Ultra-fast inference (~800ms)
  let result = await callGroqChat({ prompt, systemPrompt, temperature });
  if (result) {
    CLINICAL_FAST_CACHE.set(cacheKey, result);
    return { source: 'groq (gpt-oss-20b ultra-fast)', response: result };
  }

  // 3. OpenRouter fallback
  result = await callOpenRouterChat({ prompt, systemPrompt, temperature });
  if (result) {
    CLINICAL_FAST_CACHE.set(cacheKey, result);
    return { source: 'openrouter (llama-3.3-70b)', response: result };
  }

  // 4. Instant Rule-based fallback
  const fallback = generateClinicalFallback(prompt);
  return { source: 'clinical-expert-rules', response: fallback };
}

/**
 * Rule-based fallback clinical knowledge engine
 */
export function generateClinicalFallback(query) {
  const q = query.toLowerCase();

  if (q.includes('dolo') || q.includes('paracetamol') || q.includes('650')) {
    return `💊 **Dolo 650 (Paracetamol 650mg)**:
• **Indication**: Fever, body ache, mild-to-moderate pain, headache.
• **Dosage**: 1 tablet orally every 4 to 6 hours as needed (Maximum 3000mg in 24 hours).
• **Safety Precautions**: Take with or after food. Avoid combining with other acetaminophen-containing medications. Avoid alcohol.`;
  }

  if (q.includes('metformin')) {
    return `⏰ **Metformin (Glucophage 500mg / 850mg)**:
• **Indication**: Type 2 Diabetes Mellitus glycemic control.
• **Dosage**: 1 tablet twice daily with meals (Breakfast & Dinner).
• **Safety Precautions**: Must be taken with food to reduce GI upset. Maintain optimal hydration.`;
  }

  if (q.includes('amoxicillin') || q.includes('amox')) {
    return `🦠 **Amoxicillin 500mg**:
• **Indication**: Bacterial infections (ear, nose, throat, respiratory tract).
• **Dosage**: 1 capsule every 8 hours for 7–10 days.
• **Important**: Complete full course even if feeling better. Contraindicated in Penicillin allergy!`;
  }

  if (q.includes('atorvastatin') || q.includes('lipitor')) {
    return `🫀 **Atorvastatin 20mg (Lipitor)**:
• **Indication**: Hypercholesterolemia & cardiovascular risk reduction.
• **Dosage**: 1 tablet once daily, preferably in the evening / bedtime.
• **Safety Precautions**: Avoid excessive grapefruit juice. Report unusual muscle pain.`;
  }

  if (q.includes('lisinopril')) {
    return `🩺 **Lisinopril 10mg (Zestril)**:
• **Indication**: Hypertension (High Blood Pressure) & Heart Failure.
• **Dosage**: 1 tablet once daily in the morning with a full glass of water.
• **Safety Precautions**: Monitor blood pressure regularly. Report dry persistent cough or dizziness.`;
  }

  if (q.includes('ibuprofen') && (q.includes('lisinopril') || q.includes('blood pressure'))) {
    return `⚠️ **Critical Drug Interaction Alert**:
Taking Ibuprofen (NSAID) concurrently with Lisinopril (ACE Inhibitor) may reduce antihypertensive efficacy and increase renal toxicity risks. Acetaminophen/Paracetamol is recommended as an alternative for analgesia.`;
  }

  return `🩺 **RxAssist AI Clinical Guidance**:
Always follow your prescribing doctor's exact instructions.
• Ensure medications are taken at consistent times each day.
• Review allergies and contraindications before starting new therapy.
• If experiencing severe adverse effects (rash, difficulty breathing, swelling), seek emergency medical care immediately.`;
}
