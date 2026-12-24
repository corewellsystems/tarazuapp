package com.tarazuapp.phone

import android.app.Activity
import android.content.Context
import android.os.Bundle
import android.os.CancellationSignal
import android.os.ParcelFileDescriptor
import android.print.PageRange
import android.print.PrintAttributes
import android.print.PrintDocumentAdapter
import android.print.PrintManager
import android.webkit.WebView
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

internal suspend fun printPage(activity: Activity, html: String, name: String) = withContext(Dispatchers.Main) {
  val view = openHidden(activity, html, activity.resources.displayMetrics.widthPixels)
  try {
    printWebView(activity, view, name)
  } finally {
    view.destroy()
  }
}

/** Shows Android's own print box: any printer it knows, or a PDF. Waits until the box is closed. */
internal suspend fun printWebView(activity: Activity, view: WebView, name: String) = withContext(Dispatchers.Main) {
  val closed = CompletableDeferred<Unit>()
  val manager = activity.getSystemService(Context.PRINT_SERVICE) as PrintManager
  val paper = PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).build()
  manager.print(name, UntilClosed(view.createPrintDocumentAdapter(name), closed), paper)
  closed.await()
}

/** The page's own print work, that also says when the box was closed. */
private class UntilClosed(private val page: PrintDocumentAdapter, private val closed: CompletableDeferred<Unit>) : PrintDocumentAdapter() {
  override fun onStart() = page.onStart()

  override fun onLayout(old: PrintAttributes?, new: PrintAttributes, cancel: CancellationSignal?, answer: LayoutResultCallback, extras: Bundle?) =
    page.onLayout(old, new, cancel, answer, extras)

  override fun onWrite(pages: Array<out PageRange>, file: ParcelFileDescriptor, cancel: CancellationSignal?, answer: WriteResultCallback) =
    page.onWrite(pages, file, cancel, answer)

  override fun onFinish() {
    page.onFinish()
    closed.complete(Unit)
  }
}
