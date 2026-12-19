package com.example.pddapp.data.repository

import com.example.pddapp.data.model.EmergencyContact
import com.example.pddapp.data.model.MedicalId
import com.example.pddapp.data.remote.FirestoreService
import com.example.pddapp.util.EmergencyContactValidator
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow

class MedicalIdRepository(
    private val firestoreService: FirestoreService = FirestoreService()
) {
    private val _medicalId = MutableStateFlow<MedicalId?>(null)
    val medicalId: StateFlow<MedicalId?> = _medicalId

    suspend fun load(uid: String, fallbackName: String = ""): MedicalId {
        if (uid.isBlank()) {
            _medicalId.value = null
            return MedicalId()
        }
        val fetched = firestoreService.getMedicalId(uid)
        val result = fetched ?: MedicalId(
            userId = uid,
            fullName = fallbackName,
            hipaaId = "RX-${uid.take(8).uppercase()}"
        )
        _medicalId.value = result
        return result
    }

    suspend fun save(uid: String, medicalId: MedicalId): Result<MedicalId> = runCatching {
        if (uid.isBlank()) throw IllegalStateException("User is not authenticated")
        val normalized = medicalId.copy(
            userId = uid,
            lastUpdated = System.currentTimeMillis()
        )
        firestoreService.saveMedicalId(uid, normalized).getOrThrow()
        _medicalId.value = normalized
        normalized
    }

    suspend fun addEmergencyContact(
        uid: String,
        name: String,
        relation: String,
        phone: String
    ): Result<MedicalId> = runCatching {
        val current = _medicalId.value ?: load(uid)
        val validated = EmergencyContactValidator.validateAndNormalize(
            name = name,
            relation = relation,
            rawPhone = phone,
            existingContacts = current.emergencyContacts
        ).getOrThrow()
        val updated = current.copy(
            emergencyContacts = current.emergencyContacts + validated,
            lastUpdated = System.currentTimeMillis()
        )
        save(uid, updated).getOrThrow()
    }

    suspend fun editEmergencyContact(
        uid: String,
        index: Int,
        name: String,
        relation: String,
        phone: String
    ): Result<MedicalId> = runCatching {
        val current = _medicalId.value ?: load(uid)
        if (index !in current.emergencyContacts.indices) {
            throw IndexOutOfBoundsException("Contact not found")
        }
        val validated = EmergencyContactValidator.validateAndNormalize(
            name = name,
            relation = relation,
            rawPhone = phone,
            existingContacts = current.emergencyContacts,
            excludeIndex = index
        ).getOrThrow()
        val updatedList = current.emergencyContacts.toMutableList().apply { set(index, validated) }
        val updated = current.copy(
            emergencyContacts = updatedList,
            lastUpdated = System.currentTimeMillis()
        )
        save(uid, updated).getOrThrow()
    }

    suspend fun deleteEmergencyContact(uid: String, index: Int): Result<MedicalId> = runCatching {
        val current = _medicalId.value ?: load(uid)
        if (index !in current.emergencyContacts.indices) {
            throw IndexOutOfBoundsException("Contact not found")
        }
        val updatedList = current.emergencyContacts.toMutableList().apply { removeAt(index) }
        val updated = current.copy(
            emergencyContacts = updatedList,
            lastUpdated = System.currentTimeMillis()
        )
        save(uid, updated).getOrThrow()
    }

    fun clear() {
        _medicalId.value = null
    }
}
