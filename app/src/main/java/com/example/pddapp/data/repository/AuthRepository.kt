package com.example.pddapp.data.repository

import com.example.pddapp.data.model.MedicalId
import com.example.pddapp.data.model.User
import com.example.pddapp.data.remote.FirebaseAuthService
import com.example.pddapp.data.remote.FirestoreService
import com.example.pddapp.util.AuthInputValidator
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import java.util.UUID

class AuthRepository(
    private val authService: FirebaseAuthService = FirebaseAuthService(),
    private val firestoreService: FirestoreService = FirestoreService()
) {
    private val _currentUser = MutableStateFlow<User?>(null)
    val currentUser: StateFlow<User?> = _currentUser

    val isLoggedIn: Boolean get() = authService.isLoggedIn

    /**
     * Full registration: validates inputs, creates Firebase Auth user,
     * and persists User + MedicalId documents to Firestore.
     * Never silently swallows auth errors.
     */
    suspend fun register(
        name: String,
        email: String,
        password: String,
        allergies: List<String> = emptyList(),
        conditions: List<String> = emptyList(),
        bloodType: String = "O+",
        phone: String = ""
    ): Result<User> = runCatching {
        val trimmedName = name.trim()
        if (trimmedName.length < 2) throw IllegalArgumentException("Full name must be at least 2 characters")
        AuthInputValidator.validateEmail(email)?.let { throw IllegalArgumentException(it) }
        AuthInputValidator.validatePassword(password)?.let { throw IllegalArgumentException(it) }

        val firebaseUser = authService.register(trimmedName, email, password).getOrThrow()
        val uid = firebaseUser.uid
        val user = User(
            uid = uid,
            name = trimmedName,
            email = email.trim(),
            bloodType = bloodType.ifBlank { "O+" },
            phone = phone.trim(),
            allergies = allergies,
            conditions = conditions,
            hipaaId = "RX-${uid.take(8).uppercase()}"
        )
        firestoreService.saveUser(user).getOrThrow()

        firestoreService.saveMedicalId(
            uid,
            MedicalId(
                userId = uid,
                fullName = user.name,
                bloodType = user.bloodType,
                allergies = allergies,
                conditions = conditions,
                hipaaId = user.hipaaId
            )
        ).getOrThrow()

        _currentUser.value = user
        user
    }

    /**
     * Email + Password login validated directly against Firebase Auth,
     * then synchronized with the Firestore user profile (mobile & web sync).
     */
    suspend fun login(email: String, password: String): Result<User> = runCatching {
        AuthInputValidator.validateEmail(email)?.let { throw IllegalArgumentException(it) }
        if (password.isBlank()) throw IllegalArgumentException("Password is required")

        val firebaseUser = authService.login(email, password).getOrThrow()
        syncUserProfile(firebaseUser.uid, firebaseUser.displayName, firebaseUser.email ?: email.trim())
    }

    /**
     * Verifies the active Firebase session (refreshes ID token) and syncs the latest
     * profile from Firestore. Fails if session is expired or revoked.
     */
    suspend fun verifyAndSyncSession(): Result<User> = runCatching {
        val firebaseUser = authService.verifyAndRefreshSession().getOrThrow()
        syncUserProfile(firebaseUser.uid, firebaseUser.displayName, firebaseUser.email ?: "")
    }

    private suspend fun syncUserProfile(uid: String, displayName: String?, email: String): User {
        val existing = firestoreService.getUser(uid)
        val user = if (existing != null) {
            // Ensure uid and email stay in sync with Firebase Auth
            existing.copy(
                uid = uid,
                email = existing.email.ifBlank { email }
            )
        } else {
            // Account created on web or another device without a Firestore profile yet
            val derivedName = displayName?.takeIf { it.isNotBlank() }
                ?: email.substringBefore("@").replaceFirstChar { it.uppercase() }
            val newUser = User(
                uid = uid,
                name = derivedName,
                email = email,
                hipaaId = "RX-${uid.take(8).uppercase()}"
            )
            firestoreService.saveUser(newUser)
            newUser
        }
        _currentUser.value = user
        return user
    }

    /** Update user profile in Firestore and memory; only authorized for the active uid */
    suspend fun updateUser(user: User): Result<User> = runCatching {
        val activeUid = authService.currentUserId()
        if (activeUid.isBlank()) throw IllegalStateException("Not authenticated")
        if (user.uid.isNotBlank() && user.uid != activeUid) {
            throw SecurityException("Unauthorized profile update")
        }
        val updated = user.copy(uid = activeUid)
        firestoreService.saveUser(updated).getOrThrow()
        _currentUser.value = updated
        updated
    }

    suspend fun sendPasswordResetEmail(email: String): Result<Unit> {
        AuthInputValidator.validateEmail(email)?.let { return Result.failure(IllegalArgumentException(it)) }
        return authService.sendPasswordResetEmail(email)
    }

    fun logout() {
        authService.logout()
        _currentUser.value = null
    }

    fun currentUserId(): String = authService.currentUserId()
}
