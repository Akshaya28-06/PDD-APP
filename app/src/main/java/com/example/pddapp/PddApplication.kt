package com.example.pddapp

import android.app.Application
import android.util.Log

class PddApplication : Application() {

    companion object {
        /** True once Firebase is successfully initialized */
        var firebaseReady = false
            private set
    }

    override fun onCreate() {
        super.onCreate()
        tryInitFirebase()
    }

    private fun tryInitFirebase() {
        try {
            val app = com.google.firebase.FirebaseApp.initializeApp(this)
            firebaseReady = app != null || com.google.firebase.FirebaseApp.getApps(this).isNotEmpty()
            if (firebaseReady) {
                Log.i("PddApp", "Firebase initialized successfully")
            } else {
                Log.w("PddApp", "Firebase initialization returned null")
            }
        } catch (e: Exception) {
            Log.e("PddApp", "Firebase init failed: ${e.message}", e)
            firebaseReady = false
        }
    }
}
