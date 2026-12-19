package com.example.pddapp.data.model

data class ChatMessage(
    val id: String = java.util.UUID.randomUUID().toString(),
    val sessionId: String = "",
    val text: String = "",
    val fromUser: Boolean = true,
    val timestamp: Long = System.currentTimeMillis(),
    val isLoading: Boolean = false
)
