package com.example.pddapp.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.pddapp.data.model.FamilyMember
import com.example.pddapp.data.repository.FamilyRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

class FamilyViewModel(
    private val repo: FamilyRepository = FamilyRepository()
) : ViewModel() {

    val members: StateFlow<List<FamilyMember>> = repo.members

    private val _isLoading = MutableStateFlow(false)
    val isLoading: StateFlow<Boolean> = _isLoading

    private val _error = MutableStateFlow<String?>(null)
    val error: StateFlow<String?> = _error

    fun load(uid: String) {
        if (uid.isBlank()) {
            repo.clear()
            return
        }
        _isLoading.value = true
        _error.value = null
        viewModelScope.launch {
            try {
                repo.load(uid)
            } catch (e: Exception) {
                _error.value = e.message ?: "Failed to load family members"
            } finally {
                _isLoading.value = false
            }
        }
    }

    fun addMember(uid: String, member: FamilyMember, onComplete: ((Boolean, String?) -> Unit)? = null) {
        viewModelScope.launch {
            repo.add(uid, member).fold(
                onSuccess = { onComplete?.invoke(true, null) },
                onFailure = {
                    val msg = it.message ?: "Failed to add family member"
                    _error.value = msg
                    onComplete?.invoke(false, msg)
                }
            )
        }
    }

    fun removeMember(uid: String, memberId: String) {
        viewModelScope.launch { repo.remove(uid, memberId) }
    }

    fun clear() {
        repo.clear()
    }
}
