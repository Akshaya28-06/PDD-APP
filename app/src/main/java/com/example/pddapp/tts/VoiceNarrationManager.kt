package com.example.pddapp.tts

import android.content.Context
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import com.example.pddapp.localization.AppLanguage
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import java.util.Locale
import java.util.UUID

enum class TtsPlaybackState {
    IDLE,
    PLAYING,
    PAUSED,
    ERROR
}

enum class VoiceAvailability {
    UNKNOWN,
    AVAILABLE,
    MISSING_DATA,
    NOT_SUPPORTED
}

/**
 * Manages Android TextToSpeech lifecycle, play/pause/resume/stop,
 * language matching, speech speed control, voice availability checks,
 * and duplicate narration prevention.
 */
class VoiceNarrationManager(context: Context) {

    private val appContext = context.applicationContext
    private var tts: TextToSpeech? = null
    private var isInitialized = false

    private val _playbackState = MutableStateFlow(TtsPlaybackState.IDLE)
    val playbackState: StateFlow<TtsPlaybackState> = _playbackState

    private val _voiceAvailability = MutableStateFlow(VoiceAvailability.UNKNOWN)
    val voiceAvailability: StateFlow<VoiceAvailability> = _voiceAvailability

    private val _errorMessage = MutableStateFlow<String?>(null)
    val errorMessage: StateFlow<String?> = _errorMessage

    private val _speechRate = MutableStateFlow(1.0f)
    val speechRate: StateFlow<Float> = _speechRate

    private var fullText: String = ""
    private var currentLanguage: AppLanguage = AppLanguage.ENGLISH
    private var segmentStartOffset: Int = 0
    private var currentOffset: Int = 0
    private var activeUtteranceId: String? = null

    init {
        tts = TextToSpeech(appContext) { status ->
            if (status == TextToSpeech.SUCCESS) {
                isInitialized = true
                _errorMessage.value = null
                setupProgressListener()
                checkVoiceAvailability(currentLanguage)
            } else {
                isInitialized = false
                _playbackState.value = TtsPlaybackState.ERROR
                _errorMessage.value = "Text-to-Speech engine failed to initialize"
            }
        }
    }

    private fun setupProgressListener() {
        tts?.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
            override fun onStart(utteranceId: String?) {
                if (utteranceId == activeUtteranceId) {
                    _playbackState.value = TtsPlaybackState.PLAYING
                    _errorMessage.value = null
                }
            }

            override fun onRangeStart(utteranceId: String?, start: Int, end: Int, frame: Int) {
                if (utteranceId == activeUtteranceId) {
                    currentOffset = (segmentStartOffset + start).coerceAtMost(fullText.length)
                }
            }

            override fun onDone(utteranceId: String?) {
                if (utteranceId == activeUtteranceId) {
                    activeUtteranceId = null
                    segmentStartOffset = 0
                    currentOffset = 0
                    _playbackState.value = TtsPlaybackState.IDLE
                }
            }

            @Deprecated("Deprecated in Java")
            override fun onError(utteranceId: String?) {
                if (utteranceId == activeUtteranceId) {
                    activeUtteranceId = null
                    _playbackState.value = TtsPlaybackState.ERROR
                    _errorMessage.value = "Voice narration error occurred"
                }
            }

            override fun onError(utteranceId: String?, errorCode: Int) {
                if (utteranceId == activeUtteranceId) {
                    activeUtteranceId = null
                    _playbackState.value = TtsPlaybackState.ERROR
                    _errorMessage.value = "Voice narration error (code $errorCode)"
                }
            }
        })
    }

    fun checkVoiceAvailability(language: AppLanguage): VoiceAvailability {
        currentLanguage = language
        val engine = tts
        if (!isInitialized || engine == null) {
            _voiceAvailability.value = VoiceAvailability.UNKNOWN
            return VoiceAvailability.UNKNOWN
        }
        val locale = language.locale
        val availability = when (engine.isLanguageAvailable(locale)) {
            TextToSpeech.LANG_AVAILABLE,
            TextToSpeech.LANG_COUNTRY_AVAILABLE,
            TextToSpeech.LANG_COUNTRY_VAR_AVAILABLE -> VoiceAvailability.AVAILABLE
            TextToSpeech.LANG_MISSING_DATA -> VoiceAvailability.MISSING_DATA
            else -> {
                // Check base language without country code
                val baseLocale = Locale(locale.language)
                when (engine.isLanguageAvailable(baseLocale)) {
                    TextToSpeech.LANG_AVAILABLE,
                    TextToSpeech.LANG_COUNTRY_AVAILABLE -> VoiceAvailability.AVAILABLE
                    TextToSpeech.LANG_MISSING_DATA -> VoiceAvailability.MISSING_DATA
                    else -> VoiceAvailability.NOT_SUPPORTED
                }
            }
        }
        _voiceAvailability.value = availability
        return availability
    }

    fun setSpeechRate(rate: Float) {
        val clamped = rate.coerceIn(0.5f, 2.0f)
        _speechRate.value = clamped
        tts?.setSpeechRate(clamped)
    }

    fun play(text: String, language: AppLanguage, rate: Float = _speechRate.value) {
        val trimmed = text.trim()
        if (trimmed.isEmpty()) {
            _errorMessage.value = "No text available to narrate"
            return
        }
        // Prevent duplicate narration of the exact same text if already playing
        if (_playbackState.value == TtsPlaybackState.PLAYING &&
            fullText == trimmed &&
            currentLanguage == language
        ) {
            return
        }

        val engine = tts
        if (!isInitialized || engine == null) {
            _playbackState.value = TtsPlaybackState.ERROR
            _errorMessage.value = "Voice engine is not ready yet"
            return
        }

        val avail = checkVoiceAvailability(language)
        if (avail == VoiceAvailability.NOT_SUPPORTED) {
            _playbackState.value = TtsPlaybackState.ERROR
            _errorMessage.value = "${language.displayName} voice is not supported on this device"
            return
        }
        if (avail == VoiceAvailability.MISSING_DATA) {
            _playbackState.value = TtsPlaybackState.ERROR
            _errorMessage.value = "${language.displayName} voice pack is not downloaded in Android TTS settings"
            return
        }

        fullText = trimmed
        currentLanguage = language
        currentOffset = 0
        setSpeechRate(rate)
        engine.language = language.locale

        speakFromOffset(0)
    }

    fun pause() {
        if (_playbackState.value != TtsPlaybackState.PLAYING) return
        activeUtteranceId = null
        tts?.stop()
        _playbackState.value = TtsPlaybackState.PAUSED
    }

    fun resume() {
        if (_playbackState.value != TtsPlaybackState.PAUSED || fullText.isEmpty()) return
        val remainingOffset = currentOffset.coerceIn(0, fullText.length)
        speakFromOffset(remainingOffset)
    }

    fun stop() {
        activeUtteranceId = null
        currentOffset = 0
        tts?.stop()
        _playbackState.value = TtsPlaybackState.IDLE
        _errorMessage.value = null
    }

    private fun speakFromOffset(offset: Int) {
        val engine = tts ?: return
        val safeOffset = offset.coerceIn(0, fullText.length)
        segmentStartOffset = safeOffset
        val segment = if (safeOffset < fullText.length) fullText.substring(safeOffset) else fullText
        val utteranceId = UUID.randomUUID().toString()
        activeUtteranceId = utteranceId
        _errorMessage.value = null
        val result = engine.speak(segment, TextToSpeech.QUEUE_FLUSH, null, utteranceId)
        if (result == TextToSpeech.ERROR) {
            activeUtteranceId = null
            _playbackState.value = TtsPlaybackState.ERROR
            _errorMessage.value = "Failed to start voice narration"
        } else {
            _playbackState.value = TtsPlaybackState.PLAYING
        }
    }

    fun shutdown() {
        activeUtteranceId = null
        tts?.stop()
        tts?.shutdown()
        tts = null
        isInitialized = false
        _playbackState.value = TtsPlaybackState.IDLE
    }
}
