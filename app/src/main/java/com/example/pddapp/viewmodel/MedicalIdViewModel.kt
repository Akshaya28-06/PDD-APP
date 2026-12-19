package com.example.pddapp.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.pddapp.data.model.MedicalId
import com.example.pddapp.data.repository.MedicalIdRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

class MedicalIdViewModel(
    private val repo: MedicalIdRepository = MedicalIdRepository()
) : ViewModel() {

    val medicalId: StateFlow<MedicalId?> = repo.medicalId

    private val _isLoading = MutableStateFlow(false)
    val isLoading: StateFlow<Boolean> = _isLoading

    private val _error = MutableStateFlow<String?>(null)
    val error: StateFlow<String?> = _error

    private val _isSaved = MutableStateFlow(false)
    val isSaved: StateFlow<Boolean> = _isSaved

    fun load(uid: String, fallbackName: String = "") {
        if (uid.isBlank()) {
            repo.clear()
            return
        }
        _isLoading.value = true
        _error.value = null
        viewModelScope.launch {
            try {
                repo.load(uid, fallbackName)
            } catch (e: Exception) {
                _error.value = e.message ?: "Failed to load medical ID"
            } finally {
                _isLoading.value = false
            }
        }
    }

    fun save(uid: String, updated: MedicalId, onComplete: ((Boolean, String?) -> Unit)? = null) {
        _error.value = null
        viewModelScope.launch {
            repo.save(uid, updated).fold(
                onSuccess = {
                    _isSaved.value = true
                    onComplete?.invoke(true, null)
                },
                onFailure = { e ->
                    val msg = e.message ?: "Failed to save Medical ID"
                    _error.value = msg
                    onComplete?.invoke(false, msg)
                }
            )
        }
    }

    fun addEmergencyContact(
        uid: String,
        name: String,
        relation: String,
        phone: String,
        onComplete: (Boolean, String?) -> Unit
    ) {
        viewModelScope.launch {
            repo.addEmergencyContact(uid, name, relation, phone).fold(
                onSuccess = { onComplete(true, null) },
                onFailure = { onComplete(false, it.message ?: "Failed to add contact") }
            )
        }
    }

    fun editEmergencyContact(
        uid: String,
        index: Int,
        name: String,
        relation: String,
        phone: String,
        onComplete: (Boolean, String?) -> Unit
    ) {
        viewModelScope.launch {
            repo.editEmergencyContact(uid, index, name, relation, phone).fold(
                onSuccess = { onComplete(true, null) },
                onFailure = { onComplete(false, it.message ?: "Failed to update contact") }
            )
        }
    }

    fun deleteEmergencyContact(
        uid: String,
        index: Int,
        onComplete: (Boolean, String?) -> Unit = { _, _ -> }
    ) {
        viewModelScope.launch {
            repo.deleteEmergencyContact(uid, index).fold(
                onSuccess = { onComplete(true, null) },
                onFailure = { onComplete(false, it.message ?: "Failed to delete contact") }
            )
        }
    }

    fun clearSaved() { _isSaved.value = false }
    fun clearError() { _error.value = null }
    fun clear() { repo.clear() }
}
