package com.example.pddapp.data.remote

import android.net.Uri
import android.util.Log
import com.example.pddapp.PddApplication
import com.google.firebase.storage.FirebaseStorage
import kotlinx.coroutines.tasks.await

class StorageService {

    private val storage: FirebaseStorage? get() =
        if (PddApplication.firebaseReady) FirebaseStorage.getInstance() else null

    /** Upload a prescription image and return its download URL (with local fallback if storage is unconfigured) */
    suspend fun uploadPrescriptionImage(uid: String, imageUri: Uri): Result<String> = runCatching {
        val s = storage
        if (s == null) {
            imageUri.toString()
        } else {
            try {
                val ref = s.reference.child("prescriptions/$uid/${System.currentTimeMillis()}.jpg")
                ref.putFile(imageUri).await()
                val url = ref.downloadUrl.await().toString()
                Log.i("StorageService", "Successfully uploaded prescription image to Firebase Storage: $url")
                url
            } catch (e: Exception) {
                Log.w("StorageService", "Firebase Storage upload skipped/failed (${e.message}). Falling back to URI string.")
                imageUri.toString()
            }
        }
    }

    /** Delete a previously uploaded prescription image by its download URL */
    suspend fun deleteImage(downloadUrl: String): Result<Unit> = runCatching {
        val ref = storage?.getReferenceFromUrl(downloadUrl)
            ?: throw Exception("Firebase Storage not available")
        ref.delete().await()
    }
}
