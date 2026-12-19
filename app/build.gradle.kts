import java.util.Properties

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.google.gms)
}

android {
    namespace = "com.example.pddapp"
    compileSdk {
        version = release(36) {
            minorApiLevel = 1
        }
    }

    defaultConfig {
        applicationId = "com.example.pddapp"
        minSdk = 24
        targetSdk = 36
        versionCode = 1
        versionName = "1.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"

        // Never package third-party LLM API keys into the client APK.
        // Route AI requests through an authenticated backend proxy (AI_PROXY_BASE_URL).
        val proxyProps = Properties().apply {
            val envFile = rootProject.file(".env")
            if (envFile.exists()) envFile.inputStream().use { load(it) }
            val localFile = rootProject.file("local.properties")
            if (localFile.exists()) localFile.inputStream().use { load(it) }
        }
        val rawProxyUrl = (proxyProps.getProperty("AI_PROXY_BASE_URL") ?: System.getenv("AI_PROXY_BASE_URL") ?: "").trim('"').trim()
        val isLocalDebugUrl = rawProxyUrl.startsWith("http://127.0.0.1") ||
            rawProxyUrl.startsWith("http://localhost") ||
            rawProxyUrl.startsWith("http://10.0.2.2")
        val safeProxyUrl = if ((rawProxyUrl.startsWith("https://") || isLocalDebugUrl) && !rawProxyUrl.contains("example")) rawProxyUrl else ""
        buildConfigField("String", "AI_PROXY_BASE_URL", "\"$safeProxyUrl\"")
        buildConfigField("String", "GROQ_MODEL", "\"llama-3.3-70b-versatile\"")
        buildConfigField("String", "OPENROUTER_MODEL", "\"anthropic/claude-3.5-sonnet\"")
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }
    buildFeatures {
        compose = true
        buildConfig = true
    }
}

dependencies {
    // ── Compose BOM ────────────────────────────────────────────────────────────
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.activity.compose)
    implementation(libs.androidx.compose.material3)
    implementation(libs.androidx.compose.ui)
    implementation(libs.androidx.compose.ui.graphics)
    implementation(libs.androidx.compose.ui.tooling.preview)
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)

    // ── Firebase ───────────────────────────────────────────────────────────────
    implementation(platform("com.google.firebase:firebase-bom:33.5.1"))
    implementation("com.google.firebase:firebase-auth-ktx")
    implementation("com.google.firebase:firebase-firestore-ktx")
    implementation("com.google.firebase:firebase-storage-ktx")

    // ── ML Kit – on-device OCR & Translation ──────────────────────────────────
    implementation("com.google.mlkit:text-recognition:16.0.1")
    implementation("com.google.mlkit:translate:17.0.3")

    // ── Retrofit + OkHttp (Groq / OpenRouter REST calls) ─────────────────────
    implementation("com.squareup.retrofit2:retrofit:2.11.0")
    implementation("com.squareup.retrofit2:converter-gson:2.11.0")
    implementation("com.squareup.okhttp3:okhttp:4.12.0")
    implementation("com.squareup.okhttp3:logging-interceptor:4.12.0")
    implementation("com.google.code.gson:gson:2.11.0")

    // ── ViewModel + Coroutines ─────────────────────────────────────────────────
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
    implementation("androidx.lifecycle:lifecycle-viewmodel-ktx:2.8.7")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-play-services:1.9.0")

    // ── Coil – async image loading for prescription photos ────────────────────
    implementation("io.coil-kt:coil-compose:2.7.0")

    // ── Test ───────────────────────────────────────────────────────────────────
    testImplementation(libs.junit)
    testImplementation("org.jetbrains.kotlinx:kotlinx-coroutines-test:1.9.0")
    androidTestImplementation(platform(libs.androidx.compose.bom))
    androidTestImplementation(libs.androidx.compose.ui.test.junit4)
    androidTestImplementation(libs.androidx.espresso.core)
    androidTestImplementation(libs.androidx.junit)
    debugImplementation(libs.androidx.compose.ui.test.manifest)
    debugImplementation(libs.androidx.compose.ui.tooling)
}