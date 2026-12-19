package com.example.pddapp.data.model

data class Prescription(
    val id: String = "",
    val userId: String = "",
    val imageUrl: String = "",
    val ocrText: String = "",
    val translatedText: String = "",
    val targetLanguage: String = "English",
    val medicationName: String = "",
    val dosage: String = "",
    val instructions: String = "",
    val doctorName: String = "",
    val pharmacyName: String = "",
    val verified: Boolean = false,
    val timestamp: Long = System.currentTimeMillis()
)
