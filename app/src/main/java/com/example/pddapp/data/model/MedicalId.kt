package com.example.pddapp.data.model

data class MedicalId(
    val userId: String = "",
    val fullName: String = "",
    val bloodType: String = "",
    val dateOfBirth: String = "",
    val allergies: List<String> = emptyList(),
    val conditions: List<String> = emptyList(),
    val emergencyContacts: List<EmergencyContact> = emptyList(),
    val hipaaId: String = "",
    val insuranceProvider: String = "",
    val policyNumber: String = "",
    val lastUpdated: Long = System.currentTimeMillis()
)

data class EmergencyContact(
    val name: String = "",
    val relation: String = "",
    val phone: String = ""
)
