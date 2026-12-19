package com.example.pddapp.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.pddapp.data.model.ClinicalResult
import com.example.pddapp.data.repository.AiRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

sealed class ClinicalState {
    object Idle : ClinicalState()
    object Analyzing : ClinicalState()
    data class Result(val result: ClinicalResult) : ClinicalState()
    data class Error(val message: String) : ClinicalState()
}

class ClinicalViewModel(
    private val repo: AiRepository = AiRepository()
) : ViewModel() {

    private val _state = MutableStateFlow<ClinicalState>(ClinicalState.Idle)
    val state: StateFlow<ClinicalState> = _state

    private val _symptoms = MutableStateFlow<List<String>>(emptyList())
    val symptoms: StateFlow<List<String>> = _symptoms

    fun addSymptom(symptom: String) {
        if (symptom.isNotBlank() && !_symptoms.value.contains(symptom)) {
            _symptoms.value = _symptoms.value + symptom.trim()
        }
    }

    fun removeSymptom(symptom: String) {
        _symptoms.value = _symptoms.value.filter { it != symptom }
    }

    fun analyze(uid: String, age: Int = 35, gender: String = "Female", knownConditions: List<String> = emptyList()) {
        if (_symptoms.value.isEmpty()) {
            _state.value = ClinicalState.Error("Please add at least one symptom")
            return
        }
        _state.value = ClinicalState.Analyzing
        viewModelScope.launch {
            repo.analyzeClinicalSymptoms(uid, _symptoms.value, age, gender, knownConditions).fold(
                onSuccess = { _state.value = ClinicalState.Result(it) },
                onFailure = { _state.value = ClinicalState.Error(it.message ?: "Analysis failed") }
            )
        }
    }

    fun reset() {
        _state.value = ClinicalState.Idle
        _symptoms.value = emptyList()
    }
}
