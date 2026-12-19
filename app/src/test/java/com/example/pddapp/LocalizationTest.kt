package com.example.pddapp

import com.example.pddapp.localization.AppLanguage
import com.example.pddapp.localization.AppStrings
import com.example.pddapp.localization.stringsFor
import org.junit.Assert.*
import org.junit.Test

class LocalizationTest {

    @Test
    fun approvedLanguages_areExactlyFive() {
        val names = AppLanguage.entries.map { it.displayName }
        assertEquals(listOf("English", "Telugu", "Tamil", "Malayalam", "Kannada"), names)
        assertFalse(names.contains("Spanish"))
        assertFalse(names.contains("Japanese"))
    }

    @Test
    fun allFiveLanguages_haveCompleteNonEmptyAndTranslatedStrings() {
        val en = stringsFor(AppLanguage.ENGLISH)
        val fields = AppStrings::class.java.declaredFields.filter { it.type == String::class.java }
        val brandProperNouns = setOf("appName", "aiAssistantTitle", "indianPhoneHint")

        AppLanguage.entries.forEach { lang ->
            val localized = stringsFor(lang)
            fields.forEach { field ->
                field.isAccessible = true
                val value = field.get(localized) as String
                assertTrue("${lang.displayName}.${field.name} is blank", value.isNotBlank())

                if (lang != AppLanguage.ENGLISH && field.name !in brandProperNouns) {
                    val enValue = field.get(en) as String
                    assertNotEquals(
                        "${lang.displayName}.${field.name} must not fall back to English ($enValue)",
                        enValue,
                        value
                    )
                }
            }
        }
    }
}
