package com.example.pddapp.data.remote

import com.example.pddapp.BuildConfig
import com.example.pddapp.PddApplication
import com.google.firebase.auth.FirebaseAuth
import com.google.mlkit.nl.translate.TranslateLanguage
import com.google.mlkit.nl.translate.Translation
import com.google.mlkit.nl.translate.TranslatorOptions
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.tasks.await
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException

class TranslationService {

    private val translatorCache = mutableMapOf<String, com.google.mlkit.nl.translate.Translator>()

    private fun getTranslator(targetLang: String): com.google.mlkit.nl.translate.Translator {
        return translatorCache.getOrPut(targetLang) {
            val options = TranslatorOptions.Builder()
                .setSourceLanguage(TranslateLanguage.ENGLISH)
                .setTargetLanguage(targetLang)
                .build()
            Translation.getClient(options)
        }
    }

    /**
     * Translates English medical text into one of the 5 approved languages:
     * English, Telugu, Tamil, Malayalam, Kannada.
     * Uses on-device ML Kit for te/ta/kn, and authenticated backend proxy for Malayalam
     * or when ML Kit model download is unavailable. Never fabricates success.
     */
    suspend fun translateByName(text: String, languageName: String): Result<String> = runCatching {
        val trimmed = text.trim()
        if (trimmed.isEmpty()) return@runCatching ""
        if (languageName.equals("English", ignoreCase = true)) return@runCatching trimmed
        if (languageName !in APPROVED_LANGUAGES) {
            throw IllegalArgumentException("Unsupported language: $languageName")
        }

        val mlKitCode = SUPPORTED_LANGUAGES[languageName]
        if (mlKitCode != null) {
            val mlResult = translate(trimmed, mlKitCode)
            if (mlResult.isSuccess) return@runCatching mlResult.getOrThrow()
        }

        translateViaProxy(trimmed, languageName).getOrThrow()
    }

    /** Translate text to the specified ML Kit language code */
    suspend fun translate(text: String, targetLangCode: String): Result<String> = runCatching {
        val translator = getTranslator(targetLangCode)
        suspendCancellableCoroutine<Unit> { cont ->
            translator.downloadModelIfNeeded()
                .addOnSuccessListener { cont.resume(Unit) }
                .addOnFailureListener { cont.resumeWithException(it) }
        }
        suspendCancellableCoroutine { cont ->
            translator.translate(text)
                .addOnSuccessListener { cont.resume(it) }
                .addOnFailureListener { cont.resumeWithException(it) }
        }
    }

    private suspend fun translateViaProxy(text: String, targetLanguage: String): Result<String> = runCatching {
        val proxy = ApiClient.aiProxyService
            ?: throw IllegalStateException(
                "Cloud translation is unavailable for $targetLanguage: backend proxy (AI_PROXY_BASE_URL) is not configured."
            )
        if (!PddApplication.firebaseReady) {
            throw IllegalStateException("Authentication service is not initialized.")
        }
        val user = FirebaseAuth.getInstance().currentUser
            ?: throw IllegalStateException("Authentication required for cloud translation.")
        val token = user.getIdToken(false).await().token
            ?: throw IllegalStateException("Unable to obtain authentication token.")

        val request = ChatRequest(
            model = BuildConfig.GROQ_MODEL.ifBlank { "llama-3.3-70b-versatile" },
            messages = listOf(
                ApiMessage("system", "You are a precise medical translator. Output only the translated text."),
                ApiMessage("user", "Translate from English to $targetLanguage:\n$text")
            ),
            temperature = 0.2,
            max_tokens = 600
        )
        val res = proxy.chatCompletion("Bearer $token", request)
        res.choices.firstOrNull()?.message?.content?.trim()
            ?.takeIf { it.isNotBlank() }
            ?: throw IllegalStateException("Cloud translation returned an empty response.")
    }

    companion object {
        val APPROVED_LANGUAGES = listOf("English", "Telugu", "Tamil", "Malayalam", "Kannada")

        val SUPPORTED_LANGUAGES = mapOf(
            "English" to TranslateLanguage.ENGLISH,
            "Telugu" to TranslateLanguage.TELUGU,
            "Tamil" to TranslateLanguage.TAMIL,
            "Kannada" to TranslateLanguage.KANNADA
        )
    }
}
