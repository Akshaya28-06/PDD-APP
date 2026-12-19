package com.example.pddapp.util

import com.example.pddapp.data.model.EmergencyContact

/**
 * Validates and normalizes Indian mobile numbers (+91) and emergency contacts.
 */
object EmergencyContactValidator {

    private val INDIAN_MOBILE_REGEX = Regex("^[6-9]\\d{9}$")

    /**
     * Extracts the 10-digit Indian mobile subscriber number if valid, or returns null.
     * Supports: +91XXXXXXXXXX, 91XXXXXXXXXX, 0XXXXXXXXXX, XXXXXXXXXX (with spaces/hyphens).
     */
    fun extractTenDigitIndianNumber(rawPhone: String): String? {
        val cleaned = rawPhone.replace(Regex("[\\s\\-()]"), "")
        val digits = when {
            cleaned.startsWith("+91") -> cleaned.removePrefix("+91")
            cleaned.startsWith("91") && cleaned.length == 12 -> cleaned.removePrefix("91")
            cleaned.startsWith("0") && cleaned.length == 11 -> cleaned.removePrefix("0")
            else -> cleaned
        }
        return if (INDIAN_MOBILE_REGEX.matches(digits)) digits else null
    }

    fun isValidIndianMobile(rawPhone: String): Boolean =
        extractTenDigitIndianNumber(rawPhone) != null

    /**
     * Formats a valid Indian mobile number canonically as +91 XXXXX XXXXX.
     * Returns null if invalid.
     */
    fun formatIndianMobile(rawPhone: String): String? {
        val ten = extractTenDigitIndianNumber(rawPhone) ?: return null
        return "+91 ${ten.substring(0, 5)} ${ten.substring(5)}"
    }

    /**
     * Returns true if [candidatePhone] matches any existing contact's normalized 10-digit number,
     * optionally excluding [excludeIndex] when editing an existing contact.
     */
    fun isDuplicateContact(
        candidatePhone: String,
        existingContacts: List<EmergencyContact>,
        excludeIndex: Int = -1
    ): Boolean {
        val candidateTen = extractTenDigitIndianNumber(candidatePhone) ?: return false
        return existingContacts.withIndex().any { (idx, contact) ->
            idx != excludeIndex && extractTenDigitIndianNumber(contact.phone) == candidateTen
        }
    }

    /**
     * Validates contact fields and returns a normalized [EmergencyContact] or an error message.
     */
    fun validateAndNormalize(
        name: String,
        relation: String,
        rawPhone: String,
        existingContacts: List<EmergencyContact>,
        excludeIndex: Int = -1
    ): Result<EmergencyContact> {
        val trimmedName = name.trim()
        val trimmedRelation = relation.trim()
        if (trimmedName.length < 2) {
            return Result.failure(IllegalArgumentException("Contact name must be at least 2 characters"))
        }
        if (trimmedRelation.isEmpty()) {
            return Result.failure(IllegalArgumentException("Relationship is required"))
        }
        val formatted = formatIndianMobile(rawPhone)
            ?: return Result.failure(
                IllegalArgumentException("Enter a valid 10-digit Indian mobile number (e.g. +91 98765 43210)")
            )
        if (isDuplicateContact(formatted, existingContacts, excludeIndex)) {
            return Result.failure(IllegalArgumentException("This phone number is already in your emergency contacts"))
        }
        return Result.success(
            EmergencyContact(
                name = trimmedName,
                relation = trimmedRelation,
                phone = formatted
            )
        )
    }
}

/**
 * Validates authentication inputs (email, password).
 */
object AuthInputValidator {
    private val EMAIL_REGEX = Regex("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$")

    fun validateEmail(email: String): String? {
        val trimmed = email.trim()
        if (trimmed.isEmpty()) return "Email address is required"
        if (!EMAIL_REGEX.matches(trimmed)) return "Enter a valid email address"
        return null
    }

    fun validatePassword(password: String): String? {
        if (password.length < 6) return "Password must be at least 6 characters"
        return null
    }
}
