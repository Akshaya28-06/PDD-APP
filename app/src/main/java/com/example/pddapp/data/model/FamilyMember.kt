package com.example.pddapp.data.model

data class FamilyMember(
    val id: String = "",
    val userId: String = "",
    val name: String = "",
    val relation: String = "",
    val age: Int = 0,
    val bloodType: String = "",
    val allergies: List<String> = emptyList(),
    val conditions: List<String> = emptyList(),
    val currentPrescription: String = "",
    val phone: String = "",
    val status: String = "Active",
    val avatarUrl: String = "",
    val addedAt: Long = System.currentTimeMillis()
)
