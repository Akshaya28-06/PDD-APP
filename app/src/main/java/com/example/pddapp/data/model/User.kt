package com.example.pddapp.data.model

data class User(
    val uid: String = "",
    val name: String = "",
    val email: String = "",
    val bloodType: String = "O+",
    val dateOfBirth: String = "",
    val gender: String = "",
    val phone: String = "",
    val address: String = "",
    val allergies: List<String> = emptyList(),
    val conditions: List<String> = emptyList(),
    val hipaaId: String = "",
    val createdAt: Long = System.currentTimeMillis()
)
