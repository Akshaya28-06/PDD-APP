package com.example.pddapp.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.pddapp.data.model.User
import com.example.pddapp.data.repository.AuthRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

sealed class AuthState {
    object Idle : AuthState()
    object Loading : AuthState()
    data class Success(val user: User) : AuthState()
    data class Error(val message: String) : AuthState()
    data class SessionExpired(val message: String) : AuthState()
}

class AuthViewModel(
    private val repo: AuthRepository = AuthRepository()
) : ViewModel() {

    private val _state = MutableStateFlow<AuthState>(AuthState.Idle)
    val state: StateFlow<AuthState> = _state

    val currentUser: StateFlow<User?> = repo.currentUser
    val isLoggedIn: Boolean get() = repo.isLoggedIn

    /**
     * Verifies an existing Firebase session on app startup or resume.
     * Refreshes the ID token and syncs the user profile from Firestore.
     */
    fun verifySession(onResult: (Boolean) -> Unit = {}) {
        if (!repo.isLoggedIn) {
            onResult(false)
            return
        }
        _state.value = AuthState.Loading
        viewModelScope.launch {
            repo.verifyAndSyncSession().fold(
                onSuccess = { user ->
                    _state.value = AuthState.Success(user)
                    onResult(true)
                },
                onFailure = { err ->
                    repo.logout()
                    _state.value = AuthState.SessionExpired(
                        err.message ?: "Your session has expired. Please sign in again."
                    )
                    onResult(false)
                }
            )
        }
    }

    /** Full email + password login validated against Firebase Auth */
    fun login(email: String, password: String) {
        _state.value = AuthState.Loading
        viewModelScope.launch {
            repo.login(email, password).fold(
                onSuccess = { _state.value = AuthState.Success(it) },
                onFailure = { _state.value = AuthState.Error(it.message ?: "Login failed") }
            )
        }
    }

    fun register(
        name: String,
        email: String,
        password: String,
        allergies: List<String> = emptyList(),
        conditions: List<String> = emptyList(),
        bloodType: String = "O+",
        phone: String = ""
    ) {
        _state.value = AuthState.Loading
        viewModelScope.launch {
            repo.register(name, email, password, allergies, conditions, bloodType, phone).fold(
                onSuccess = { _state.value = AuthState.Success(it) },
                onFailure = { _state.value = AuthState.Error(it.message ?: "Registration failed") }
            )
        }
    }

    fun updateUser(user: User, onComplete: ((Boolean, String?) -> Unit)? = null) {
        viewModelScope.launch {
            repo.updateUser(user).fold(
                onSuccess = {
                    _state.value = AuthState.Success(it)
                    onComplete?.invoke(true, null)
                },
                onFailure = {
                    onComplete?.invoke(false, it.message ?: "Failed to update profile")
                }
            )
        }
    }

    fun sendPasswordResetEmail(email: String, onComplete: (Boolean, String?) -> Unit) {
        viewModelScope.launch {
            repo.sendPasswordResetEmail(email).fold(
                onSuccess = { onComplete(true, "Password reset email sent to ${email.trim()}") },
                onFailure = { onComplete(false, it.message ?: "Failed to send reset email") }
            )
        }
    }

    fun logout() {
        repo.logout()
        _state.value = AuthState.Idle
    }

    fun resetState() {
        _state.value = AuthState.Idle
    }

    fun currentUserId(): String = repo.currentUserId()
}
