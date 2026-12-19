package com.example.pddapp.data.remote

import android.util.Log
import com.example.pddapp.PddApplication
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseAuthInvalidCredentialsException
import com.google.firebase.auth.FirebaseAuthInvalidUserException
import com.google.firebase.auth.FirebaseAuthUserCollisionException
import com.google.firebase.auth.FirebaseUser
import com.google.firebase.auth.UserProfileChangeRequest
import kotlinx.coroutines.tasks.await

class FirebaseAuthService {

    private val auth: FirebaseAuth? by lazy {
        if (PddApplication.firebaseReady) FirebaseAuth.getInstance() else null
    }

    val currentUser: FirebaseUser? get() = auth?.currentUser
    val isLoggedIn: Boolean get() = auth?.currentUser != null

    /** Register a new user with email + password and set display name for cross-device sync */
    suspend fun register(name: String, email: String, password: String): Result<FirebaseUser> = runCatching {
        val a = auth ?: throw IllegalStateException("Firebase Auth is not initialized")
        val result = a.createUserWithEmailAndPassword(email.trim(), password).await()
        val u = result.user ?: throw IllegalStateException("Registration succeeded but user is null")
        if (name.isNotBlank()) {
            runCatching {
                val profileUpdates = UserProfileChangeRequest.Builder()
                    .setDisplayName(name.trim())
                    .build()
                u.updateProfile(profileUpdates).await()
            }
        }
        Log.i("FirebaseAuthService", "Registered user: ${u.uid}")
        u
    }.recoverCatching { e ->
        throw mapAuthException(e)
    }

    /** Sign in with email + password validated against Firebase Auth */
    suspend fun login(email: String, password: String): Result<FirebaseUser> = runCatching {
        val a = auth ?: throw IllegalStateException("Firebase Auth is not initialized")
        val u = a.signInWithEmailAndPassword(email.trim(), password).await().user
            ?: throw IllegalStateException("Sign in returned null user")
        Log.i("FirebaseAuthService", "Signed in user: ${u.uid}")
        u
    }.recoverCatching { e ->
        throw mapAuthException(e)
    }

    /**
     * Force-refreshes the Firebase ID token to verify the session is still valid
     * and not revoked/expired on the server (important for mobile/web sync).
     */
    suspend fun verifyAndRefreshSession(): Result<FirebaseUser> = runCatching {
        val user = auth?.currentUser ?: throw IllegalStateException("No active session")
        user.getIdToken(true).await()
        user.reload().await()
        auth?.currentUser ?: throw IllegalStateException("Session expired")
    }.recoverCatching { e ->
        if (e is FirebaseAuthInvalidUserException) {
            logout()
        }
        throw mapAuthException(e)
    }

    /** Send password reset email via Firebase Auth */
    suspend fun sendPasswordResetEmail(email: String): Result<Unit> = runCatching {
        val a = auth ?: throw IllegalStateException("Firebase Auth is not initialized")
        a.sendPasswordResetEmail(email.trim()).await()
        Unit
    }.recoverCatching { e ->
        throw mapAuthException(e)
    }

    fun logout() {
        auth?.signOut()
        Log.i("FirebaseAuthService", "Signed out of Firebase Auth")
    }

    fun currentUserId(): String = auth?.currentUser?.uid ?: ""

    private fun mapAuthException(e: Throwable): Exception {
        val msg = when (e) {
            is FirebaseAuthInvalidCredentialsException -> "Invalid email or password. Please check your credentials."
            is FirebaseAuthInvalidUserException -> "No active account found for this email, or session expired."
            is FirebaseAuthUserCollisionException -> "An account with this email already exists. Please sign in."
            else -> e.message ?: "Authentication failed"
        }
        return Exception(msg, e)
    }
}
