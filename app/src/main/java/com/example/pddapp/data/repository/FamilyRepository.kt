package com.example.pddapp.data.repository

import com.example.pddapp.data.model.FamilyMember
import com.example.pddapp.data.remote.FirestoreService
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow

class FamilyRepository(
    private val firestoreService: FirestoreService = FirestoreService()
) {
    private val _members = MutableStateFlow<List<FamilyMember>>(emptyList())
    val members: StateFlow<List<FamilyMember>> = _members

    suspend fun load(uid: String): List<FamilyMember> {
        if (uid.isBlank()) {
            _members.value = emptyList()
            return emptyList()
        }
        val list = firestoreService.getFamilyMembers(uid)
        _members.value = list
        return list
    }

    suspend fun add(uid: String, member: FamilyMember): Result<String> = runCatching {
        if (uid.isBlank()) throw IllegalStateException("Not authenticated")
        val id = firestoreService.saveFamilyMember(uid, member)
        if (id.isBlank()) throw IllegalStateException("Failed to save family member")
        _members.value = _members.value + member.copy(id = id, userId = uid)
        id
    }

    suspend fun remove(uid: String, memberId: String) {
        if (uid.isBlank()) return
        firestoreService.deleteFamilyMember(uid, memberId)
        _members.value = _members.value.filter { it.id != memberId }
    }

    fun clear() {
        _members.value = emptyList()
    }
}
