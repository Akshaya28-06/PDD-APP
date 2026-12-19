package com.example.pddapp.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.pddapp.data.model.ChatMessage
import com.example.pddapp.data.repository.AiErrorKind
import com.example.pddapp.data.repository.AiRepository
import com.example.pddapp.data.repository.AiServiceException
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import java.util.UUID

data class AssistantErrorUi(
    val kind: AiErrorKind,
    val message: String,
    val canRetry: Boolean = true
)

class AssistantViewModel(
    private val repo: AiRepository = AiRepository()
) : ViewModel() {

    private val _messages = MutableStateFlow<List<ChatMessage>>(listOf(initialGreeting()))
    val messages: StateFlow<List<ChatMessage>> = _messages

    private val _isTyping = MutableStateFlow(false)
    val isTyping: StateFlow<Boolean> = _isTyping

    private val _error = MutableStateFlow<AssistantErrorUi?>(null)
    val error: StateFlow<AssistantErrorUi?> = _error

    val sessionId = UUID.randomUUID().toString()
    private var lastFailedUid: String? = null
    private var lastFailedText: String? = null

    private fun initialGreeting() = ChatMessage(
        text = "Hi, I'm RxAssist. Ask about your medications, general side effects, or prescription instructions. Always verify medication changes with your doctor.",
        fromUser = false
    )

    fun sendMessage(uid: String, text: String) {
        val trimmed = text.trim()
        if (trimmed.isEmpty() || _isTyping.value) return

        val historyBeforeSend = _messages.value
        val userMsg = ChatMessage(text = trimmed, fromUser = true)
        _messages.value = historyBeforeSend + userMsg
        executeSend(uid, trimmed, historyBeforeSend)
    }

    fun retryLastMessage() {
        val uid = lastFailedUid ?: return
        val text = lastFailedText ?: return
        if (_isTyping.value) return
        val historyBeforeSend = _messages.value.dropLastWhile { !it.fromUser }
        executeSend(uid, text, historyBeforeSend)
    }

    private fun executeSend(uid: String, text: String, historyBeforeSend: List<ChatMessage>) {
        _isTyping.value = true
        _error.value = null
        lastFailedUid = uid
        lastFailedText = text

        viewModelScope.launch {
            repo.sendAssistantMessage(uid, sessionId, historyBeforeSend, text).fold(
                onSuccess = { reply ->
                    _isTyping.value = false
                    lastFailedUid = null
                    lastFailedText = null
                    _messages.value = _messages.value + ChatMessage(text = reply, fromUser = false)
                },
                onFailure = { err ->
                    _isTyping.value = false
                    val mapped = err as? AiServiceException ?: AiRepository.mapException(err)
                    _error.value = AssistantErrorUi(
                        kind = mapped.kind,
                        message = mapped.message,
                        canRetry = mapped.kind != AiErrorKind.VALIDATION
                    )
                }
            )
        }
    }

    fun clearError() { _error.value = null }

    fun clearHistory() {
        _isTyping.value = false
        _error.value = null
        lastFailedUid = null
        lastFailedText = null
        _messages.value = listOf(initialGreeting())
    }
}
