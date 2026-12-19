package com.example.pddapp

import com.example.pddapp.data.model.EmergencyContact
import com.example.pddapp.util.EmergencyContactValidator
import org.junit.Assert.*
import org.junit.Test

class EmergencyContactValidatorTest {

    @Test
    fun validIndianNumbers_areAcceptedAndFormatted() {
        assertEquals("+91 98765 43210", EmergencyContactValidator.formatIndianMobile("9876543210"))
        assertEquals("+91 98765 43210", EmergencyContactValidator.formatIndianMobile("+91 98765 43210"))
        assertEquals("+91 81234 56789", EmergencyContactValidator.formatIndianMobile("918123456789"))
        assertEquals("+91 70123 45678", EmergencyContactValidator.formatIndianMobile("07012345678"))
        assertEquals("+91 69876 54321", EmergencyContactValidator.formatIndianMobile("+91-69876-54321"))
    }

    @Test
    fun invalidIndianNumbers_areRejected() {
        assertFalse(EmergencyContactValidator.isValidIndianMobile("5876543210")) // starts with 5
        assertFalse(EmergencyContactValidator.isValidIndianMobile("1234567890")) // starts with 1
        assertFalse(EmergencyContactValidator.isValidIndianMobile("987654321"))  // 9 digits
        assertFalse(EmergencyContactValidator.isValidIndianMobile("98765432101")) // 11 digits without 0/91
        assertFalse(EmergencyContactValidator.isValidIndianMobile("abcdefghij"))
        assertNull(EmergencyContactValidator.formatIndianMobile("5550192834"))
    }

    @Test
    fun duplicateContacts_areDetectedAcrossFormats() {
        val existing = listOf(
            EmergencyContact("Aarav", "Spouse", "+91 98765 43210")
        )
        assertTrue(EmergencyContactValidator.isDuplicateContact("9876543210", existing))
        assertTrue(EmergencyContactValidator.isDuplicateContact("09876543210", existing))
        assertFalse(EmergencyContactValidator.isDuplicateContact("9876543211", existing))
        // Editing the same index should not flag itself as duplicate
        assertFalse(EmergencyContactValidator.isDuplicateContact("9876543210", existing, excludeIndex = 0))
    }

    @Test
    fun validateAndNormalize_rejectsMissingFieldsAndDuplicates() {
        val existing = listOf(EmergencyContact("Priya", "Mother", "+91 98765 43210"))
        val dupResult = EmergencyContactValidator.validateAndNormalize("Priya", "Mother", "9876543210", existing)
        assertTrue(dupResult.isFailure)

        val shortName = EmergencyContactValidator.validateAndNormalize("A", "Mother", "9123456789", existing)
        assertTrue(shortName.isFailure)

        val valid = EmergencyContactValidator.validateAndNormalize("Kiran", "Brother", "9123456789", existing)
        assertTrue(valid.isSuccess)
        assertEquals("+91 91234 56789", valid.getOrNull()?.phone)
    }
}
