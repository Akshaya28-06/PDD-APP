package com.example.pddapp.data.model

data class ClinicalResult(
    val id: String = java.util.UUID.randomUUID().toString(),
    val userId: String = "",
    val symptoms: List<String> = emptyList(),
    val possibleConditions: List<DiagnosisItem> = emptyList(),
    val precautions: List<String> = emptyList(),
    val recommendedTests: List<String> = emptyList(),
    val urgencyLevel: String = "Low",  // Low, Medium, High, Emergency
    val aiSummary: String = "",
    val timestamp: Long = System.currentTimeMillis()
)

data class DiagnosisItem(
    val condition: String = "",
    val confidence: Int = 0,  // 0-100
    val description: String = ""
)
