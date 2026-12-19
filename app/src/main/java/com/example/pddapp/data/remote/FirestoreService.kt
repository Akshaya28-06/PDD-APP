package com.example.pddapp.data.remote

import android.util.Log
import com.example.pddapp.PddApplication
import com.example.pddapp.data.model.*
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.Query
import kotlinx.coroutines.tasks.await

class FirestoreService {

    private val db: FirebaseFirestore get() = FirebaseFirestore.getInstance()

    // ── Collections ────────────────────────────────────────────────────────────
    private fun usersCol() = db.collection("users")
    private fun prescriptionsCol(uid: String) = db.collection("users").document(uid).collection("prescriptions")
    private fun medicalIdDoc(uid: String) = db.collection("users").document(uid).collection("profile").document("medical_id")
    private fun familyCol(uid: String) = db.collection("users").document(uid).collection("family")
    private fun chatsCol(uid: String, sessionId: String) = db.collection("users").document(uid).collection("chats").document(sessionId).collection("messages")

    // ── User ───────────────────────────────────────────────────────────────────
    suspend fun saveUser(user: User): Result<Unit> = runCatching {
        usersCol().document(user.uid).set(user).await()
        Log.i("FirestoreService", "User saved to Firestore: ${user.uid}")
    }

    suspend fun getUser(uid: String): User? {
        return try {
            val doc = usersCol().document(uid).get().await()
            val user = doc.toObject(User::class.java)
            Log.i("FirestoreService", "Fetched user from Firestore: $uid (found=${user != null})")
            user
        } catch (e: Exception) {
            Log.e("FirestoreService", "Error getting user $uid: ${e.message}")
            null
        }
    }

    suspend fun updateUser(uid: String, fields: Map<String, Any>) {
        try {
            usersCol().document(uid).update(fields).await()
            Log.i("FirestoreService", "Updated user fields for $uid: $fields")
        } catch (e: Exception) {
            Log.e("FirestoreService", "Error updating user $uid: ${e.message}")
        }
    }

    // ── Prescriptions ─────────────────────────────────────────────────────────
    suspend fun savePrescription(uid: String, prescription: Prescription): String {
        return try {
            val doc = prescriptionsCol(uid).document()
            val withId = prescription.copy(id = doc.id, userId = uid)
            doc.set(withId).await()
            Log.i("FirestoreService", "Saved prescription to Firestore: ${doc.id} for user $uid")
            doc.id
        } catch (e: Exception) {
            Log.e("FirestoreService", "Failed to save prescription for $uid: ${e.message}", e)
            ""
        }
    }

    suspend fun getPrescriptions(uid: String): List<Prescription> {
        return try {
            val items = prescriptionsCol(uid)
                .orderBy("timestamp", Query.Direction.DESCENDING)
                .limit(50).get().await()
                .toObjects(Prescription::class.java)
            Log.i("FirestoreService", "Loaded ${items.size} prescriptions for user $uid")
            items
        } catch (e: Exception) {
            Log.e("FirestoreService", "Error loading prescriptions for $uid: ${e.message}")
            emptyList()
        }
    }

    suspend fun deletePrescription(uid: String, prescriptionId: String) {
        try {
            prescriptionsCol(uid).document(prescriptionId).delete().await()
            Log.i("FirestoreService", "Deleted prescription $prescriptionId for $uid")
        } catch (e: Exception) {
            Log.e("FirestoreService", "Error deleting prescription $prescriptionId: ${e.message}")
        }
    }

    // ── Medical ID ────────────────────────────────────────────────────────────
    suspend fun saveMedicalId(uid: String, medicalId: MedicalId): Result<Unit> = runCatching {
        medicalIdDoc(uid).set(medicalId).await()
        Log.i("FirestoreService", "Saved Medical ID for user $uid")
    }

    // ── Emergency SOS Alerts ──────────────────────────────────────────────────
    suspend fun dispatchSosAlert(uid: String, payload: Map<String, Any>): Result<String> = runCatching {
        val doc = db.collection("users").document(uid).collection("sos_alerts").document()
        val withId = payload + ("id" to doc.id)
        doc.set(withId).await()
        Log.i("FirestoreService", "SOS alert recorded on server: ${doc.id}")
        doc.id
    }

    suspend fun getMedicalId(uid: String): MedicalId? {
        return try {
            val id = medicalIdDoc(uid).get().await().toObject(MedicalId::class.java)
            Log.i("FirestoreService", "Fetched Medical ID for $uid (found=${id != null})")
            id
        } catch (e: Exception) {
            Log.e("FirestoreService", "Error loading Medical ID for $uid: ${e.message}")
            null
        }
    }

    // ── Family ────────────────────────────────────────────────────────────────
    suspend fun saveFamilyMember(uid: String, member: FamilyMember): String {
        return try {
            val doc = familyCol(uid).document()
            val withId = member.copy(id = doc.id, userId = uid)
            doc.set(withId).await()
            Log.i("FirestoreService", "Saved family member ${doc.id} for user $uid")
            doc.id
        } catch (e: Exception) {
            Log.e("FirestoreService", "Error saving family member for $uid: ${e.message}")
            ""
        }
    }

    suspend fun getFamilyMembers(uid: String): List<FamilyMember> {
        return try {
            val members = familyCol(uid).get().await().toObjects(FamilyMember::class.java)
            Log.i("FirestoreService", "Loaded ${members.size} family members for $uid")
            members
        } catch (e: Exception) {
            Log.e("FirestoreService", "Error getting family members for $uid: ${e.message}")
            emptyList()
        }
    }

    suspend fun deleteFamilyMember(uid: String, memberId: String) {
        try {
            familyCol(uid).document(memberId).delete().await()
            Log.i("FirestoreService", "Deleted family member $memberId for $uid")
        } catch (e: Exception) {
            Log.e("FirestoreService", "Error deleting family member $memberId: ${e.message}")
        }
    }

    // ── Chat History ──────────────────────────────────────────────────────────
    suspend fun saveChatMessage(uid: String, sessionId: String, message: ChatMessage) {
        try {
            chatsCol(uid, sessionId).document(message.id).set(message).await()
            Log.i("FirestoreService", "Saved chat message ${message.id} for user $uid")
        } catch (e: Exception) {
            Log.e("FirestoreService", "Error saving chat message for $uid: ${e.message}")
        }
    }

    suspend fun getChatHistory(uid: String, sessionId: String): List<ChatMessage> {
        return try {
            val history = chatsCol(uid, sessionId).orderBy("timestamp").get().await()
                .toObjects(ChatMessage::class.java)
            Log.i("FirestoreService", "Loaded ${history.size} chat messages for user $uid")
            history
        } catch (e: Exception) {
            Log.e("FirestoreService", "Error getting chat history for $uid: ${e.message}")
            emptyList()
        }
    }
}
