package com.example.pddapp.viewmodel

import android.content.Context
import android.net.Uri
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.pddapp.data.model.Prescription
import com.example.pddapp.data.remote.TranslationService
import com.example.pddapp.data.repository.PrescriptionRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

sealed class ScanState {
    object Idle : ScanState()
    object Scanning : ScanState()
    data class Success(val prescription: Prescription) : ScanState()
    data class Error(val message: String) : ScanState()
}

class PrescriptionViewModel(
    private val repo: PrescriptionRepository = PrescriptionRepository(),
    private val translationService: TranslationService = TranslationService()
) : ViewModel() {

    private val _scanState = MutableStateFlow<ScanState>(ScanState.Idle)
    val scanState: StateFlow<ScanState> = _scanState

    val prescriptions get() = repo.prescriptions

    private val _selectedLanguage = MutableStateFlow("English")
    val selectedLanguage: StateFlow<String> = _selectedLanguage

    private val _isTranslating = MutableStateFlow(false)
    val isTranslating: StateFlow<Boolean> = _isTranslating

    private val _translatedPreview = MutableStateFlow<String?>(null)
    val translatedPreview: StateFlow<String?> = _translatedPreview

    fun setLanguage(lang: String) {
        if (lang in TranslationService.APPROVED_LANGUAGES) {
            _selectedLanguage.value = lang
        }
    }

    fun translateText(sourceText: String, targetLanguage: String) {
        if (sourceText.isBlank()) return
        _selectedLanguage.value = targetLanguage
        if (targetLanguage == "English") {
            _translatedPreview.value = sourceText
            return
        }
        _isTranslating.value = true
        viewModelScope.launch {
            translationService.translateByName(sourceText, targetLanguage).fold(
                onSuccess = { _translatedPreview.value = it },
                onFailure = { _translatedPreview.value = sourceText }
            )
            _isTranslating.value = false
        }
    }

    fun scanPrescription(uid: String, imageUri: Uri, context: Context) {
        _scanState.value = ScanState.Scanning
        viewModelScope.launch {
            repo.scanAndSave(uid, imageUri, _selectedLanguage.value, context).fold(
                onSuccess = {
                    _translatedPreview.value = it.translatedText
                    _scanState.value = ScanState.Success(it)
                },
                onFailure = { _scanState.value = ScanState.Error(it.message ?: "Scan failed") }
            )
        }
    }

    fun savePrescription(uid: String, prescription: Prescription) {
        viewModelScope.launch {
            repo.savePrescription(uid, prescription).fold(
                onSuccess = {
                    _translatedPreview.value = it.translatedText
                    _scanState.value = ScanState.Success(it)
                },
                onFailure = { _scanState.value = ScanState.Error(it.message ?: "Save failed") }
            )
        }
    }

    fun loadHistory(uid: String) {
        if (uid.isBlank()) {
            repo.clear()
            return
        }
        viewModelScope.launch { repo.loadPrescriptions(uid) }
    }

    fun deletePrescription(uid: String, id: String) {
        viewModelScope.launch { repo.delete(uid, id) }
    }

    fun resetScan() {
        _scanState.value = ScanState.Idle
        _translatedPreview.value = null
    }

    fun clear() {
        repo.clear()
        resetScan()
    }
}
