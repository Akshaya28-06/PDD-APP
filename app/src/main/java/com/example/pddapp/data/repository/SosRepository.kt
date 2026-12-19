package com.example.pddapp.data.repository

import com.example.pddapp.data.model.EmergencyContact
import com.example.pddapp.data.remote.FirestoreService
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock

sealed class SosDeliveryStatus {
    object Idle : SosDeliveryStatus()
    object Sending : SosDeliveryStatus()
    data class Delivered(val alertId: String, val timestamp: Long) : SosDeliveryStatus()
    data class Failed(val reason: String) : SosDeliveryStatus()
}

class SosRepository(
    private val firestoreService: FirestoreService = FirestoreService(),
    private val clock: () -> Long = { System.currentTimeMillis() }
) {
    private val mutex = Mutex()
    private var lastDispatchTimestamp: Long = 0L

    /**
     * Dispatches an Emergency SOS alert to the backend (Firestore).
     * Prevents accidental duplicate requests within [cooldownMs] (default 10s).
     * Never claims delivery unless the server write succeeds.
     */
    suspend fun triggerSosAlert(
        uid: String,
        patientName: String,
        bloodType: String,
        allergies: List<String>,
        contacts: List<EmergencyContact>,
        cooldownMs: Long = 10_000L
    ): Result<String> = mutex.withLock {
        if (uid.isBlank()) {
            return@withLock Result.failure(IllegalStateException("Cannot send SOS: user not signed in"))
        }
        val now = clock()
        if (lastDispatchTimestamp > 0L && (now - lastDispatchTimestamp) < cooldownMs) {
            val remainingSec = ((cooldownMs - (now - lastDispatchTimestamp)) / 1000L).coerceAtLeast(1L)
            return@withLock Result.failure(
                IllegalStateException("SOS alert already sent. Please wait ${remainingSec}s before resending.")
            )
        }

        val payload = mapOf(
            "userId" to uid,
            "patientName" to patientName.ifBlank { "Patient" },
            "bloodType" to bloodType.ifBlank { "Unknown" },
            "allergies" to allergies,
            "contactsNotified" to contacts.map { mapOf("name" to it.name, "phone" to it.phone, "relation" to it.relation) },
            "timestamp" to now,
            "status" to "DISPATCHED"
        )

        val result = firestoreService.dispatchSosAlert(uid, payload)
        if (result.isSuccess) {
            lastDispatchTimestamp = now
        }
        result
    }

    fun resetCooldown() {
        lastDispatchTimestamp = 0L
    }
}
