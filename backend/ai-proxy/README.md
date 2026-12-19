# SARA AI Proxy (`backend/ai-proxy`)

Authenticated HTTPS proxy for RxAssist AI (`POST /v1/ai/chat`) and health checks (`GET /health`).
Verifies Firebase ID tokens server-side and keeps `GROQ_API_KEY` / `OPENROUTER_API_KEY` out of the Android APK.

## Required Server Environment Variables
- `GROQ_API_KEY`: Your Groq API key
- `OPENROUTER_API_KEY`: Your OpenRouter API key (optional fallback)
- `FIREBASE_PROJECT_ID`: `pdd-rx` (used with Cloud Run ADC) **or** `FIREBASE_SERVICE_ACCOUNT_JSON` (full service account JSON string for Render/Railway)

## Option 1: Deploy to Google Cloud Run (Recommended)
```bash
gcloud run deploy sara-ai-proxy \
  --source backend/ai-proxy \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars "FIREBASE_PROJECT_ID=pdd-rx,GROQ_API_KEY=<YOUR_KEY>,OPENROUTER_API_KEY=<YOUR_KEY>"
```
*(Unauthenticated Cloud Run ingress is safe because the proxy itself enforces Firebase `Authorization: Bearer <idToken>` on every `/v1/ai/chat` request.)*

## Option 2: Deploy to Render / Railway (Docker)
1. Point a new Web Service at `backend/ai-proxy` (Docker).
2. Add `GROQ_API_KEY`, `OPENROUTER_API_KEY`, and `FIREBASE_SERVICE_ACCOUNT_JSON` in Environment Variables.
3. Deploy and copy the HTTPS URL.

## Connect the Android App
Set the deployed HTTPS URL in `.env` at the project root:
```env
AI_PROXY_BASE_URL=https://your-deployed-service-url
```
Then in Android Studio: **File -> Sync Project with Gradle Files** and **Run**.
