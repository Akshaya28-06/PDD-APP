package com.example.pddapp.data.remote

import com.example.pddapp.BuildConfig
import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import retrofit2.http.Body
import retrofit2.http.Header
import retrofit2.http.POST
import java.util.concurrent.TimeUnit

interface AiProxyApiService {
    @POST("v1/ai/chat")
    suspend fun chatCompletion(
        @Header("Authorization") bearerToken: String,
        @Body request: ChatRequest
    ): ChatResponse
}

object ApiClient {
    private val loggingInterceptor = HttpLoggingInterceptor().apply {
        redactHeader("Authorization")
        redactHeader("Cookie")
        // Never log medical request/response bodies
        level = HttpLoggingInterceptor.Level.NONE
    }

    private val proxyOkHttpClient = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(30, TimeUnit.SECONDS)
        .writeTimeout(15, TimeUnit.SECONDS)
        .addInterceptor(loggingInterceptor)
        .build()

    private fun isAllowedProxyUrl(url: String): Boolean {
        if (url.startsWith("https://")) return true
        if (BuildConfig.DEBUG) {
            return url.startsWith("http://127.0.0.1") ||
                url.startsWith("http://localhost") ||
                url.startsWith("http://10.0.2.2")
        }
        return false
    }

    val isAiProxyConfigured: Boolean
        get() = isAllowedProxyUrl(BuildConfig.AI_PROXY_BASE_URL.trim())

    val aiProxyService: AiProxyApiService? by lazy {
        val baseUrl = BuildConfig.AI_PROXY_BASE_URL.trim()
        if (!isAllowedProxyUrl(baseUrl)) {
            null
        } else {
            val normalized = if (baseUrl.endsWith("/")) baseUrl else "$baseUrl/"
            Retrofit.Builder()
                .baseUrl(normalized)
                .client(proxyOkHttpClient)
                .addConverterFactory(GsonConverterFactory.create())
                .build()
                .create(AiProxyApiService::class.java)
        }
    }
}
