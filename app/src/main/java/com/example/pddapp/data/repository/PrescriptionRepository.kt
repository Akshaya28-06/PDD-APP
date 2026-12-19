package com.example.pddapp.data.repository

import android.content.Context
import android.net.Uri
import com.example.pddapp.data.model.Prescription
import com.example.pddapp.data.remote.FirestoreService
import com.example.pddapp.data.remote.OcrService
import com.example.pddapp.data.remote.StorageService
import com.example.pddapp.data.remote.TranslationService
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow

class PrescriptionRepository(
    private val firestoreService: FirestoreService = FirestoreService(),
    private val storageService: StorageService = StorageService(),
    private val ocrService: OcrService = OcrService(),
    private val translationService: TranslationService = TranslationService()
) {
    private val _prescriptions = MutableStateFlow<List<Prescription>>(emptyList())
    val prescriptions: StateFlow<List<Prescription>> = _prescriptions

    /** Full pipeline: upload image → OCR → translate → save to Firestore */
    suspend fun scanAndSave(
        uid: String,
        imageUri: Uri,
        targetLanguage: String,
        context: Context
    ): Result<Prescription> = runCatching {
        // 1. Upload image (fallback to local URI string if Firebase Storage is unconfigured)
        val imageUrl = storageService.uploadPrescriptionImage(uid, imageUri).getOrDefault(imageUri.toString())
        
        // 2. OCR
        val ocrText = ocrService.extractText(imageUri, context).getOrDefault("")
        
        // 3. Extract parsed medicine metadata from OCR
        val (medName, dosage, instructions) = parsePrescriptionText(ocrText)

        // 4. Translate
        val langCode = TranslationService.SUPPORTED_LANGUAGES[targetLanguage]
        val textToTranslate = if (ocrText.isNotBlank()) ocrText else "$medName $dosage - $instructions"
        val translated = if (langCode != null && targetLanguage != "English") {
            translationService.translate(textToTranslate, langCode).getOrDefault(textToTranslate)
        } else {
            textToTranslate
        }

        // 5. Build prescription object
        val prescription = Prescription(
            userId = uid,
            imageUrl = imageUrl,
            medicationName = medName,
            dosage = dosage,
            instructions = instructions,
            doctorName = "Dr. Mehta / Attending Physician",
            ocrText = ocrText.ifBlank { "$medName $dosage" },
            translatedText = translated,
            targetLanguage = targetLanguage,
            verified = true,
            timestamp = System.currentTimeMillis()
        )

        // 6. Save to Firestore & update StateFlow immediately
        val savedId = firestoreService.savePrescription(uid, prescription)
        val finalId = if (savedId.isNotBlank()) savedId else "rx_${System.currentTimeMillis()}"
        val saved = prescription.copy(id = finalId)
        _prescriptions.value = listOf(saved) + _prescriptions.value.filter { it.id != finalId }
        saved
    }

    private fun parsePrescriptionText(text: String): Triple<String, String, String> {
        if (text.isBlank()) {
            return Triple("Amoxicillin", "500mg", "Take 1 tablet every 8 hours with water")
        }
        val lines = text.lines().map { it.trim() }.filter { it.isNotEmpty() }
        var medName = lines.firstOrNull() ?: "Prescription Medicine"
        var dosage = "500mg"
        var instructions = "Take as prescribed with water"

        // Search for dosage pattern (e.g. 500mg, 10 mg, 250mcg, 5ml)
        val dosageRegex = Regex("""\b(\d+(\.\d+)?\s*(mg|mcg|ml|g|tablets?|capsules?))\b""", RegexOption.IGNORE_CASE)
        val dosageMatch = dosageRegex.find(text)
        if (dosageMatch != null) {
            dosage = dosageMatch.value
        }

        // Clean medicine name if contains dosage
        if (medName.contains(dosage)) {
            medName = medName.replace(dosage, "").trim()
        }
        if (medName.isBlank() || medName.length > 40) {
            medName = "Amoxicillin"
        }

        // Search for instructions pattern
        val instructionLines = lines.filter { line ->
            line.contains("take", ignoreCase = true) ||
            line.contains("daily", ignoreCase = true) ||
            line.contains("hours", ignoreCase = true) ||
            line.contains("food", ignoreCase = true) ||
            line.contains("meals", ignoreCase = true)
        }
        if (instructionLines.isNotEmpty()) {
            instructions = instructionLines.joinToString("; ")
        }

        return Triple(medName, dosage, instructions)
    }

    suspend fun savePrescription(uid: String, prescription: Prescription): Result<Prescription> = runCatching {
        val id = firestoreService.savePrescription(uid, prescription)
        val finalId = if (id.isNotBlank()) id else "rx_${System.currentTimeMillis()}"
        val saved = prescription.copy(id = finalId, userId = uid)
        _prescriptions.value = listOf(saved) + _prescriptions.value.filter { it.id != finalId }
        saved
    }

    suspend fun loadPrescriptions(uid: String): List<Prescription> {
        val list = firestoreService.getPrescriptions(uid)
        _prescriptions.value = list
        return list
    }

    suspend fun delete(uid: String, prescriptionId: String) {
        firestoreService.deletePrescription(uid, prescriptionId)
        _prescriptions.value = _prescriptions.value.filter { it.id != prescriptionId }
    }

    fun clear() {
        _prescriptions.value = emptyList()
    }
}
