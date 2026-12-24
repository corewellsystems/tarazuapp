package com.tarazuapp.phone

import android.graphics.Bitmap
import android.graphics.Color
import java.io.ByteArrayOutputStream

private const val ESC = 0x1B
private const val GS = 0x1D

/** Cheap printers have little memory, so the picture goes in pieces of this many rows. */
private const val ROWS_AT_ONCE = 128

/** Anything darker than this is printed black. A receipt printer has no grey. */
private const val DARK = 150

/** A picture in ESC/POS, the language of nearly every receipt printer: start, picture, feed, cut. */
internal fun printerBytes(picture: Bitmap): ByteArray {
  val rowBytes = (picture.width + 7) / 8
  val out = ByteArrayOutputStream(rowBytes * picture.height + 64)
  fun write(vararg values: Int) = values.forEach(out::write)

  write(ESC, '@'.code)
  val pixels = IntArray(picture.width)
  for (top in 0 until picture.height step ROWS_AT_ONCE) {
    val rows = minOf(ROWS_AT_ONCE, picture.height - top)
    write(GS, 'v'.code, '0'.code, 0, rowBytes and 0xFF, rowBytes shr 8, rows and 0xFF, rows shr 8)
    for (row in top until top + rows) {
      picture.getPixels(pixels, 0, picture.width, 0, row, picture.width, 1)
      out.write(rowOf(pixels, rowBytes))
    }
  }
  write(ESC, 'd'.code, 4)
  // Printers without a cutter skip this.
  write(GS, 'V'.code, 66, 0)
  return out.toByteArray()
}

/** One row of dots, eight to a byte, the first dot in the highest bit. */
private fun rowOf(pixels: IntArray, rowBytes: Int): ByteArray {
  val row = ByteArray(rowBytes)
  pixels.forEachIndexed { x, colour ->
    val light = (Color.red(colour) * 299 + Color.green(colour) * 587 + Color.blue(colour) * 114) / 1000
    if (light < DARK) row[x shr 3] = (row[x shr 3].toInt() or (0x80 shr (x and 7))).toByte()
  }
  return row
}
