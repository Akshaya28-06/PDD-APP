package com.example.pddapp.data.repository

import com.example.pddapp.BuildConfig
import com.example.pddapp.PddApplication
import com.example.pddapp.data.model.ChatMessage
import com.example.pddapp.data.model.ClinicalResult
import com.example.pddapp.data.model.DiagnosisItem
import com.example.pddapp.data.remote.AiProxyApiService
import com.example.pddapp.data.remote.ApiClient
import com.example.pddapp.data.remote.ApiMessage
import com.example.pddapp.data.remote.ChatRequest
import com.example.pddapp.data.remote.FirestoreService
import com.google.firebase.auth.FirebaseAuth
import com.google.gson.Gson
import kotlinx.coroutines.tasks.await
import retrofit2.HttpException
import java.io.IOException
import java.net.SocketTimeoutException

enum class AiErrorKind {
    NETWORK_UNAVAILABLE,
    AUTH_EXPIRED,
    BACKEND_UNAVAILABLE,
    RATE_LIMITED,
    PROVIDER_FAILURE,
    INVALID_RESPONSE,
    VALIDATION
}

class AiServiceException(
    val kind: AiErrorKind,
    override val message: String,
    cause: Throwable? = null
) : Exception(message, cause)

class AiRepository(
    private val firestoreService: FirestoreService = FirestoreService(),
    private val proxyProvider: () -> AiProxyApiService? = { ApiClient.aiProxyService },
    private val tokenProvider: suspend () -> String = { fetchFirebaseBearerToken() }
) {
    companion object {
        private const val MAX_USER_MESSAGE_CHARS = 1500
        private const val MAX_SYMPTOMS = 15

        private suspend fun fetchFirebaseBearerToken(): String {
            if (!PddApplication.firebaseReady) {
                throw AiServiceException(
                    AiErrorKind.AUTH_EXPIRED,
                    "Please sign in again to continue using RxAssist."
                )
            }
            val user = FirebaseAuth.getInstance().currentUser
                ?: throw AiServiceException(
                    AiErrorKind.AUTH_EXPIRED,
                    "Your session has expired. Please sign in again."
                )
            val token = user.getIdToken(false).await().token
            if (token.isNullOrBlank()) {
                throw AiServiceException(
                    AiErrorKind.AUTH_EXPIRED,
                    "Unable to verify your session. Please sign in again."
                )
            }
            return "Bearer $token"
        }

        fun mapException(e: Throwable): AiServiceException {
            if (e is AiServiceException) return e
            return when (e) {
                is HttpException -> when (e.code()) {
                    401, 403 -> AiServiceException(
                        AiErrorKind.AUTH_EXPIRED,
                        "Your session has expired. Please sign in again.",
                        e
                    )
                    429 -> AiServiceException(
                        AiErrorKind.RATE_LIMITED,
                        "Too many requests. Please wait a moment and try again.",
                        e
                    )
                    in 500..599 -> AiServiceException(
                        AiErrorKind.PROVIDER_FAILURE,
                        "RxAssist is temporarily unable to connect. Check your connection and try again.",
                        e
                    )
                    else -> AiServiceException(
                        AiErrorKind.BACKEND_UNAVAILABLE,
                        "RxAssist is temporarily unable to connect. Check your connection and try again.",
                        e
                    )
                }
                is SocketTimeoutException, is IOException -> AiServiceException(
                    AiErrorKind.NETWORK_UNAVAILABLE,
                    "Network unavailable. Check your internet connection and try again.",
                    e
                )
                else -> AiServiceException(
                    AiErrorKind.PROVIDER_FAILURE,
                    "RxAssist is temporarily unable to connect. Check your connection and try again.",
                    e
                )
            }
        }
    }

    /**
     * Sends an assistant message through the authenticated backend AI proxy.
     * Never fabricates a fake AI response if the backend is unconfigured or unavailable.
     */
    suspend fun sendAssistantMessage(
        uid: String,
        sessionId: String,
        history: List<ChatMessage>,
        userMessage: String
    ): Result<String> = runCatching {
        val trimmed = userMessage.trim()
        if (trimmed.isEmpty()) {
            throw AiServiceException(AiErrorKind.VALIDATION, "Please enter a question before sending.")
        }
        if (trimmed.length > MAX_USER_MESSAGE_CHARS) {
            throw AiServiceException(
                AiErrorKind.VALIDATION,
                "Message is too long. Please keep it under $MAX_USER_MESSAGE_CHARS characters."
            )
        }

        val proxy = proxyProvider()
            ?: throw AiServiceException(
                AiErrorKind.BACKEND_UNAVAILABLE,
                "RxAssist is temporarily unable to connect. Check your connection and try again."
            )

        val bearer = tokenProvider()
        val messages = mutableListOf(
            ApiMessage(
                "system",
                "You are RxAssist, a healthcare information assistant. Provide general medication education only. " +
                    "Do not invent medication dosages, fabricate prescription details, or diagnose medical conditions. " +
                    "Always encourage patients to verify medication changes with a licensed doctor or pharmacist."
            )
        )
        history.takeLast(8).forEach { msg ->
            messages.add(ApiMessage(if (msg.fromUser) "user" else "assistant", msg.text.take(MAX_USER_MESSAGE_CHARS)))
        }
        messages.add(ApiMessage("user", trimmed))

        val request = ChatRequest(
            model = BuildConfig.GROQ_MODEL.ifBlank { "llama-3.3-70b-versatile" },
            messages = messages,
            temperature = 0.4,
            max_tokens = 1000
        )

        val response = proxy.chatCompletion(bearer, request)
        val reply = response.choices.firstOrNull()?.message?.content?.trim()
            ?.takeIf { it.isNotBlank() }
            ?: throw AiServiceException(
                AiErrorKind.INVALID_RESPONSE,
                "RxAssist received an empty response. Please try again."
            )

        if (uid.isNotBlank()) {
            runCatching {
                firestoreService.saveChatMessage(uid, sessionId, ChatMessage(text = trimmed, fromUser = true, sessionId = sessionId))
                firestoreService.saveChatMessage(uid, sessionId, ChatMessage(text = reply, fromUser = false, sessionId = sessionId))
            }
        }
        reply
    }.recoverCatching { e ->
        throw mapException(e)
    }

    /**
     * Analyzes clinical symptoms through the authenticated backend AI proxy.
     * Never fabricates diagnostic output if the backend is unconfigured or fails.
     */
    suspend fun analyzeClinicalSymptoms(
        uid: String,
        symptoms: List<String>,
        age: Int = 35,
        gender: String = "Unspecified",
        knownConditions: List<String> = emptyList()
    ): Result<ClinicalResult> = runCatching {
        val sanitizedSymptoms = symptoms.map { it.trim() }.filter { it.isNotEmpty() }.take(MAX_SYMPTOMS)
        if (sanitizedSymptoms.isEmpty()) {
            throw AiServiceException(AiErrorKind.VALIDATION, "At least one symptom is required.")
        }

        val proxy = proxyProvider()
            ?: throw AiServiceException(
                AiErrorKind.BACKEND_UNAVAILABLE,
                "Clinical AI is temporarily unable to connect. Check your connection and try again."
            )

        val bearer = tokenProvider()
        val systemPrompt = """
            You are a clinical triage assistant. Respond ONLY with valid JSON matching:
            {"possibleConditions":[{"condition":"Name","confidence":80,"description":"Brief note"}],"urgencyLevel":"Low|Medium|High|Emergency","precautions":["..."],"recommendedTests":["..."],"aiSummary":"..."}
        """.trimIndent()
        val userPrompt = "Age: $age, Gender: $gender, Conditions: ${knownConditions.joinToString(", ").ifBlank { "none" }}, Symptoms: ${sanitizedSymptoms.joinToString(", ")}"

        val request = ChatRequest(
            model = BuildConfig.OPENROUTER_MODEL.ifBlank { "anthropic/claude-3.5-sonnet" },
            messages = listOf(ApiMessage("system", systemPrompt), ApiMessage("user", userPrompt)),
            temperature = 0.2,
            max_tokens = 1200
        )

        val response = proxy.chatCompletion(bearer, request)
        val raw = response.choices.firstOrNull()?.message?.content?.trim()
            ?.takeIf { it.isNotBlank() }
            ?: throw AiServiceException(
                AiErrorKind.INVALID_RESPONSE,
                "Clinical AI received an empty response. Please try again."
            )

        parseClinicalResult(uid, sanitizedSymptoms, cleanJsonString(raw))
    }.recoverCatching { e ->
        throw mapException(e)
    }

    private fun cleanJsonString(content: String): String {
        var clean = content.trim()
        if (clean.startsWith("```json")) clean = clean.removePrefix("```json")
        else if (clean.startsWith("```")) clean = clean.removePrefix("```")
        if (clean.endsWith("```")) clean = clean.removeSuffix("```")
        clean = clean.trim()
        val start = clean.indexOf("{")
        val end = clean.lastIndexOf("}")
        return if (start >= 0 && end > start) clean.substring(start, end + 1) else clean
    }

    private fun parseClinicalResult(uid: String, symptoms: List<String>, json: String): ClinicalResult {
        val map = runCatching { Gson().fromJson(json, Map::class.java) }.getOrNull()
            ?: throw AiServiceException(AiErrorKind.INVALID_RESPONSE, "Invalid clinical response format.")
        @Suppress("UNCHECKED_CAST")
        val rawConditions = map["possibleConditions"] as? List<Map<String, Any>>
        val conditions = rawConditions?.map {
            DiagnosisItem(
                condition = it["condition"] as? String ?: "Clinical Finding",
                confidence = ((it["confidence"] as? Number)?.toInt() ?: 50).coerceIn(0, 100),
                description = it["description"] as? String ?: ""
            )
        }?.takeIf { it.isNotEmpty() }
            ?: throw AiServiceException(AiErrorKind.INVALID_RESPONSE, "Clinical response missing findings.")

        val precautions = (map["precautions"] as? List<*>)?.mapNotNull { it?.toString() } ?: emptyList()
        val recommendedTests = (map["recommendedTests"] as? List<*>)?.mapNotNull { it?.toString() } ?: emptyList()
        val urgency = (map["urgencyLevel"] as? String)?.takeIf {
            it in setOf("Low", "Medium", "High", "Emergency")
        } ?: "Medium"
        val summary = (map["aiSummary"] as? String)?.takeIf { it.isNotBlank() }
            ?: "Clinical evaluation completed."

        return ClinicalResult(
            userId = uid,
            symptoms = symptoms,
            possibleConditions = conditions,
            urgencyLevel = urgency,
            precautions = precautions,
            recommendedTests = recommendedTests,
            aiSummary = summary
        )
    }
}
