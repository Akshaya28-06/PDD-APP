package com.example.pddapp

import com.example.pddapp.data.remote.AiProxyApiService
import com.example.pddapp.data.remote.ApiMessage
import com.example.pddapp.data.remote.ChatChoice
import com.example.pddapp.data.remote.ChatRequest
import com.example.pddapp.data.remote.ChatResponse
import com.example.pddapp.data.repository.AiErrorKind
import com.example.pddapp.data.repository.AiRepository
import com.example.pddapp.viewmodel.AssistantViewModel
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.StandardTestDispatcher
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.test.setMain
import org.junit.After
import org.junit.Assert.*
import org.junit.Before
import org.junit.Test

@OptIn(ExperimentalCoroutinesApi::class)
class AssistantViewModelTest {

    private val testDispatcher = StandardTestDispatcher()

    @Before
    fun setUp() {
        Dispatchers.setMain(testDispatcher)
    }

    @After
    fun tearDown() {
        Dispatchers.resetMain()
    }

    @Test
    fun initialGreeting_isConciseAndDoesNotClaimLiveAiWhenOffline() {
        val vm = AssistantViewModel(AiRepository(proxyProvider = { null }))
        assertEquals(1, vm.messages.value.size)
        assertFalse(vm.messages.value.first().fromUser)
        assertTrue(vm.messages.value.first().text.contains("RxAssist"))
    }

    @Test
    fun backendUnavailable_showsFriendlyErrorWithoutInternalConfigDetails() = runTest(testDispatcher) {
        val repo = AiRepository(
            proxyProvider = { null },
            tokenProvider = { "Bearer test-token" }
        )
        val vm = AssistantViewModel(repo)
        vm.sendMessage("uid1", "What are common side effects of Metformin?")
        advanceUntilIdle()

        val err = vm.error.value
        assertNotNull(err)
        assertEquals(AiErrorKind.BACKEND_UNAVAILABLE, err?.kind)
        assertFalse(err!!.message.contains("AI_PROXY_BASE_URL"))
        assertTrue(err.canRetry)
        // User message stays in conversation, no fake AI reply added
        assertEquals(2, vm.messages.value.size)
        assertTrue(vm.messages.value.last().fromUser)
    }

    @Test
    fun retryAfterFailure_succeedsWhenBackendRecovers() = runTest(testDispatcher) {
        var shouldFail = true
        val fakeProxy = object : AiProxyApiService {
            override suspend fun chatCompletion(bearerToken: String, request: ChatRequest): ChatResponse {
                if (shouldFail) throw java.io.IOException("Network down")
                return ChatResponse(
                    id = "c1",
                    choices = listOf(ChatChoice(ApiMessage("assistant", "Take Metformin with meals as prescribed."), "stop"))
                )
            }
        }
        val repo = AiRepository(proxyProvider = { fakeProxy }, tokenProvider = { "Bearer valid" })
        val vm = AssistantViewModel(repo)

        vm.sendMessage("", "How should I take Metformin?")
        advanceUntilIdle()
        assertEquals(AiErrorKind.NETWORK_UNAVAILABLE, vm.error.value?.kind)

        shouldFail = false
        vm.retryLastMessage()
        advanceUntilIdle()

        assertNull(vm.error.value)
        assertEquals(3, vm.messages.value.size)
        assertFalse(vm.messages.value.last().fromUser)
        assertTrue(vm.messages.value.last().text.contains("Metformin"))
    }

    @Test
    fun duplicateSendWhileTyping_isIgnored() = runTest(testDispatcher) {
        val gate = CompletableDeferred<ChatResponse>()
        var callCount = 0
        val fakeProxy = object : AiProxyApiService {
            override suspend fun chatCompletion(bearerToken: String, request: ChatRequest): ChatResponse {
                callCount += 1
                return gate.await()
            }
        }
        val vm = AssistantViewModel(AiRepository(proxyProvider = { fakeProxy }, tokenProvider = { "Bearer valid" }))

        vm.sendMessage("", "First question")
        vm.sendMessage("", "Duplicate question")
        testDispatcher.scheduler.runCurrent()

        assertTrue(vm.isTyping.value)
        assertEquals(1, callCount)
        assertEquals(2, vm.messages.value.size)

        gate.complete(ChatResponse("id", listOf(ChatChoice(ApiMessage("assistant", "Answer"), "stop"))))
        advanceUntilIdle()

        assertFalse(vm.isTyping.value)
        assertEquals(3, vm.messages.value.size)
    }

    @Test
    fun clearHistory_resetsMessagesAndErrors() = runTest(testDispatcher) {
        val vm = AssistantViewModel(AiRepository(proxyProvider = { null }))
        vm.sendMessage("", "Test")
        advanceUntilIdle()
        assertNotNull(vm.error.value)

        vm.clearHistory()
        assertNull(vm.error.value)
        assertEquals(1, vm.messages.value.size)
        assertFalse(vm.messages.value.first().fromUser)
    }
}
