package com.example.pddapp.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.pddapp.data.model.EmergencyContact
import com.example.pddapp.data.model.Prescription
import com.example.pddapp.data.repository.PrescriptionRepository
import com.example.pddapp.data.repository.SosDeliveryStatus
import com.example.pddapp.data.repository.SosRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

class HomeViewModel(
    private val prescriptionRepo: PrescriptionRepository = PrescriptionRepository(),
    private val sosRepo: SosRepository = SosRepository()
) : ViewModel() {

    private val _recentPrescriptions = MutableStateFlow<List<Prescription>>(emptyList())
    val recentPrescriptions: StateFlow<List<Prescription>> = _recentPrescriptions

    private val _isLoading = MutableStateFlow(false)
    val isLoading: StateFlow<Boolean> = _isLoading

    private val _sosStatus = MutableStateFlow<SosDeliveryStatus>(SosDeliveryStatus.Idle)
    val sosStatus: StateFlow<SosDeliveryStatus> = _sosStatus

    fun loadDashboard(uid: String) {
        if (uid.isBlank()) {
            _recentPrescriptions.value = emptyList()
            return
        }
        _isLoading.value = true
        viewModelScope.launch {
            try {
                _recentPrescriptions.value = prescriptionRepo.loadPrescriptions(uid).take(3)
            } finally {
                _isLoading.value = false
            }
        }
    }

    fun triggerSos(
        uid: String,
        patientName: String,
        bloodType: String,
        allergies: List<String>,
        contacts: List<EmergencyContact>
    ) {
        if (_sosStatus.value is SosDeliveryStatus.Sending) return
        _sosStatus.value = SosDeliveryStatus.Sending
        viewModelScope.launch {
            sosRepo.triggerSosAlert(uid, patientName, bloodType, allergies, contacts).fold(
                onSuccess = { alertId ->
                    _sosStatus.value = SosDeliveryStatus.Delivered(alertId, System.currentTimeMillis())
                },
                onFailure = { err ->
                    _sosStatus.value = SosDeliveryStatus.Failed(
                        err.message ?: "Network error: SOS alert could not be delivered to server."
                    )
                }
            )
        }
    }

    fun resetSosStatus() {
        _sosStatus.value = SosDeliveryStatus.Idle
    }

    fun clear() {
        _recentPrescriptions.value = emptyList()
        _sosStatus.value = SosDeliveryStatus.Idle
    }
}
