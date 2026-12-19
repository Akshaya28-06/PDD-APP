package com.example.pddapp.data.remote

import retrofit2.http.Body
import retrofit2.http.POST

interface GroqApiService {
    @POST("chat/completions")
    suspend fun chatCompletion(@Body request: ChatRequest): ChatResponse
}

// ── Shared OpenAI-compatible request/response DTOs ─────────────────────────
data class ChatRequest(
    val model: String,
    val messages: List<ApiMessage>,
    val temperature: Double = 0.7,
    val max_tokens: Int = 1500
)

data class ApiMessage(
    val role: String,  // "system", "user", "assistant"
    val content: String
)

data class ChatResponse(
    val id: String,
    val choices: List<ChatChoice>
)

data class ChatChoice(
    val message: ApiMessage,
    val finish_reason: String
)
