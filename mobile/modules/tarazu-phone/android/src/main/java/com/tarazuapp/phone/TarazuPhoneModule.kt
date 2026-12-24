package com.tarazuapp.phone

import android.view.View
import android.view.ViewGroup
import android.webkit.CookieManager
import android.webkit.WebView
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** Says what went wrong with one of our own error codes. */
class PhoneException(code: String, cause: Throwable? = null) : CodedException(code, code, cause)

/** What the app needs from Android and no package does well: receipt printers, the print box, and the web pages' login. */
class TarazuPhoneModule : Module() {
  private val activity get() = appContext.currentActivity ?: throw Exceptions.MissingActivity()

  override fun definition() = ModuleDefinition {
    Name("TarazuPhone")

    /** The Bluetooth devices that were paired in the phone's settings. */
    AsyncFunction("pairedDevices") { ->
      pairedDevices(activity)
    }

    /** Prints a page on a receipt printer, as a picture, because small printers have no Urdu letters. */
    AsyncFunction("printReceipt") Coroutine { html: String, dots: Int, printer: Printer ->
      val picture = drawPage(activity, html, dots)
      sendToPrinter(activity, printer, printerBytes(picture))
    }

    /** Opens Android's print box for a page that is not on the screen. Ends when the box is closed. */
    AsyncFunction("printPage") Coroutine { html: String, name: String ->
      printPage(activity, html, name)
    }

    /** The same for the web page on the screen. */
    AsyncFunction("printWebView") Coroutine { tag: Int, name: String ->
      val view = appContext.findView<View>(tag)?.let(::findWebView) ?: throw PhoneException("unexpected")
      printWebView(activity, view, name)
    }

    Function("setCookies") { address: String, cookies: List<String> ->
      val jar = CookieManager.getInstance()
      cookies.forEach { jar.setCookie(address, it) }
      jar.flush()
    }

    Function("readCookies") { address: String ->
      CookieManager.getInstance().getCookie(address)
    }

    Function("clearCookies") {
      val jar = CookieManager.getInstance()
      jar.removeAllCookies(null)
      jar.flush()
    }
  }

  private fun findWebView(view: View): WebView? = when (view) {
    is WebView -> view
    is ViewGroup -> (0 until view.childCount).firstNotNullOfOrNull { findWebView(view.getChildAt(it)) }
    else -> null
  }
}
