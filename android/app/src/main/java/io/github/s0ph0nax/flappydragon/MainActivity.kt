package io.github.s0ph0nax.flappydragon

import android.annotation.SuppressLint
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.graphics.Color
import android.media.AudioManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.SystemClock
import android.util.Base64
import android.view.View
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.SystemBarStyle
import androidx.activity.enableEdgeToEdge
import androidx.core.content.FileProvider
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewAssetLoader
import java.io.File

/**
 * The whole app: one full-screen WebView playing the web game packed into the assets under www/ (see app/build.gradle.kts).
 * The game's side of the conversation is src/js/app-shell.js, which sees this class as window.AndroidApp.
 */
class MainActivity : ComponentActivity() {
    private lateinit var web: WebView
    private var lastBack = -BACK_WINDOW_MS
    private val isTestBuild get() = applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE != 0

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge(SystemBarStyle.dark(Color.TRANSPARENT), SystemBarStyle.dark(Color.TRANSPARENT))
        super.onCreate(savedInstanceState)
        volumeControlStream = AudioManager.STREAM_MUSIC
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            window.attributes = window.attributes.apply {
                layoutInDisplayCutoutMode =
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                    else WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
            }
        }

        web = makeWebView()
        val frame = FrameLayout(this).apply {
            setBackgroundColor(getColor(R.color.logo_dark))
            addView(web)
        }
        setContentView(frame)

        // Keep the game clear of a camera cutout, and lift it above the keyboard (LOAD GAME).
        ViewCompat.setOnApplyWindowInsetsListener(frame) { v, insets ->
            val i = insets.getInsets(WindowInsetsCompat.Type.displayCutout() or WindowInsetsCompat.Type.ime())
            v.setPadding(i.left, i.top, i.right, i.bottom)
            WindowInsetsCompat.CONSUMED
        }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() = askGameAboutBack()
        })

        web.loadUrl(START_URL)
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun makeWebView() = WebView(this).apply {
        setBackgroundColor(getColor(R.color.logo_dark))
        overScrollMode = View.OVER_SCROLL_NEVER
        isVerticalScrollBarEnabled = false
        isHorizontalScrollBarEnabled = false
        settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true                    // medals and the last save code (localStorage)
            mediaPlaybackRequiresUserGesture = false    // the logo and the music start by themselves
            allowFileAccess = false
            allowContentAccess = false
            textZoom = 100                              // the HUD is laid out for the normal letter size
        }
        WebView.setWebContentsDebuggingEnabled(isTestBuild)
        addJavascriptInterface(Bridge(), "AndroidApp")  // safe: no page but the game's own is ever loaded here
        webViewClient = GameClient()
    }

    private inner class GameClient : WebViewClient() {
        private val loader = WebViewAssetLoader.Builder()
            .setDomain(HOST)
            .addPathHandler("/", WebViewAssetLoader.AssetsPathHandler(this@MainActivity))
            .build()

        override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
            loader.shouldInterceptRequest(request.url)

        /** Test builds only: LEVEL SELECT on the pause menu (app/src/debug/assets/www/level-select.js; the release app does not have the file). */
        override fun onPageFinished(view: WebView, url: String) {
            if (isTestBuild) view.evaluateJavascript("if (!window.levelSelect) document.body.appendChild(Object.assign(document.createElement('script'), { src: 'level-select.js' }))", null)
        }

        /** The links in the credits open in the player's browser, never in the game. */
        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
            if (request.url.host == HOST) return false
            if (request.url.scheme == "https") openOutside(request.url)
            return true
        }

        /** Android took the page's process away (low memory): start the page again instead of crashing. */
        override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
            (view.parent as? FrameLayout)?.removeView(view)
            view.destroy()
            recreate()
            return true
        }
    }

    private fun openOutside(uri: Uri) {
        try {
            startActivity(Intent(Intent.ACTION_VIEW, uri))
        } catch (_: android.content.ActivityNotFoundException) {
            // no browser on this device
        }
    }

    /** The game closes what is open or pauses; it answers "ask" or "leave" when there is nothing of its own to do. */
    private fun askGameAboutBack() {
        web.evaluateJavascript("window.appBack ? appBack() : 'leave'") { answer ->
            when (answer) {
                "\"stay\"" -> lastBack = -BACK_WINDOW_MS
                "\"leave\"" -> moveTaskToBack(true)
                else -> {
                    val now = SystemClock.elapsedRealtime()
                    if (now - lastBack < BACK_WINDOW_MS) {
                        moveTaskToBack(true)
                    } else {
                        lastBack = now
                        Toast.makeText(this, R.string.back_again, Toast.LENGTH_SHORT).show()
                    }
                }
            }
        }
    }

    // Pausing the WebView hides the page, and the game goes quiet and pauses by itself (visibilitychange, audio.js).
    override fun onPause() {
        web.onPause()
        super.onPause()
    }

    override fun onResume() {
        super.onResume()
        web.onResume()
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) hideSystemBars()
    }

    private fun hideSystemBars() {
        WindowCompat.getInsetsController(window, window.decorView).apply {
            systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            hide(WindowInsetsCompat.Type.systemBars())
        }
    }

    override fun onDestroy() {
        (web.parent as? FrameLayout)?.removeView(web)
        web.destroy()
        super.onDestroy()
    }

    /** What the game can ask of the phone. These run on a thread of their own, not on the UI thread. */
    private inner class Bridge {
        @JavascriptInterface
        fun keepAwake(on: Boolean) = runOnUiThread {
            if (on) window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            else window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        }

        @JavascriptInterface
        fun copyText(text: String) = runOnUiThread {
            getSystemService(ClipboardManager::class.java).setPrimaryClip(ClipData.newPlainText(getString(R.string.app_name), text))
        }

        /** Opens Android's share sheet with the picture, a PNG as base64. */
        @JavascriptInterface
        fun sharePicture(png: String, text: String) {
            val file = File(File(cacheDir, "shared").apply { mkdirs() }, "conqueror.png")
            file.writeBytes(Base64.decode(png, Base64.DEFAULT))
            val uri = FileProvider.getUriForFile(this@MainActivity, "$packageName.files", file)
            val send = Intent(Intent.ACTION_SEND).apply {
                type = "image/png"
                putExtra(Intent.EXTRA_STREAM, uri)
                putExtra(Intent.EXTRA_TEXT, text)
                clipData = ClipData.newRawUri(null, uri)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            runOnUiThread { startActivity(Intent.createChooser(send, getString(R.string.share_title))) }
        }
    }

    private companion object {
        const val HOST = WebViewAssetLoader.DEFAULT_DOMAIN     // appassets.androidplatform.net; changing it would lose saved medals
        const val START_URL = "https://$HOST/www/index.html"
        const val BACK_WINDOW_MS = 2500L
    }
}
