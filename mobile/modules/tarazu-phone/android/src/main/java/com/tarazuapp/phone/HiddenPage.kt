package com.tarazuapp.phone

import android.app.Activity
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.view.View
import android.webkit.WebView
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull

/** The fonts inside the app have this address for a page. */
private const val APP_FILES = "file:///android_asset/"

/** A page that nobody sees. It is ready when its fonts are. The page itself says so in its title. */
internal suspend fun openHidden(activity: Activity, html: String, width: Int): WebView {
  val view = WebView(activity)
  view.settings.javaScriptEnabled = true
  view.settings.allowFileAccess = true
  // Without this, Android draws only the part that would fit on the screen.
  view.setLayerType(View.LAYER_TYPE_SOFTWARE, null)
  view.layout(0, 0, width, 1)
  view.loadDataWithBaseURL(APP_FILES, html, "text/html", "utf-8", null)
  withTimeoutOrNull(8_000) {
    while (view.ask("document.title") != "\"ready\"") delay(40)
  }
  return view
}

internal suspend fun WebView.ask(script: String): String {
  val answer = CompletableDeferred<String>()
  evaluateJavascript(script) { answer.complete(it) }
  return answer.await()
}

/** Draws a page as a picture, `width` dots wide and as tall as it needs to be. */
internal suspend fun drawPage(activity: Activity, html: String, width: Int): Bitmap = withContext(Dispatchers.Main) {
  WebView.enableSlowWholeDocumentDraw()
  val view = openHidden(activity, html, width)
  try {
    val density = activity.resources.displayMetrics.density
    val height = Math.ceil(view.ask("document.documentElement.scrollHeight").toDouble() * density).toInt().coerceAtLeast(1)
    view.layout(0, 0, width, height)
    // The page needs a moment to draw itself again at its new height.
    delay(150)
    Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888).also {
      it.eraseColor(Color.WHITE)
      view.draw(Canvas(it))
    }
  } finally {
    view.destroy()
  }
}
