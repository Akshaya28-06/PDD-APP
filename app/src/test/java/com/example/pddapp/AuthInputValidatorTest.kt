package com.example.pddapp

import com.example.pddapp.util.AuthInputValidator
import org.junit.Assert.*
import org.junit.Test

class AuthInputValidatorTest {

    @Test
    fun validateEmail_checksFormat() {
        assertNull(AuthInputValidator.validateEmail("patient@example.com"))
        assertNotNull(AuthInputValidator.validateEmail(""))
        assertNotNull(AuthInputValidator.validateEmail("invalid-email"))
        assertNotNull(AuthInputValidator.validateEmail("user@domain"))
    }

    @Test
    fun validatePassword_requiresMinimumSixCharacters() {
        assertNull(AuthInputValidator.validatePassword("secret1"))
        assertNotNull(AuthInputValidator.validatePassword("12345"))
        assertNotNull(AuthInputValidator.validatePassword(""))
    }
}
