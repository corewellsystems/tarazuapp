package com.tarazuapp.phone

import android.annotation.SuppressLint
import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothClass
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothManager
import android.content.Context
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import java.io.IOException
import java.io.OutputStream
import java.net.InetSocketAddress
import java.net.Socket
import java.util.UUID

/** Where a receipt goes: a paired Bluetooth printer, or one on the shop's Wi-Fi. */
class Printer : Record {
  @Field val kind: String = "bluetooth"
  @Field val address: String = ""
}

/** The address of "serial port" on every Bluetooth receipt printer. */
private val SERIAL_PORT = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB")

/** Network receipt printers listen here. */
private const val NETWORK_PORT = 9100
private const val CONNECT_TIME = 6_000

/** Two receipts at once would mix on the paper. */
private val oneAtATime = Mutex()

private fun bluetooth(context: Context): BluetoothAdapter {
  val adapter = (context.getSystemService(Context.BLUETOOTH_SERVICE) as BluetoothManager).adapter
  if (adapter == null || !adapter.isEnabled) throw PhoneException("bluetooth_off")
  return adapter
}

/** Printers come first, because a phone may also be paired with a car and a headset. */
@SuppressLint("MissingPermission")
internal fun pairedDevices(context: Context): List<Map<String, String>> = allowed {
  bluetooth(context).bondedDevices
    .sortedBy { it.bluetoothClass?.majorDeviceClass != BluetoothClass.Device.Major.IMAGING }
    .map { mapOf("name" to (it.name ?: it.address), "address" to it.address) }
}

internal suspend fun sendToPrinter(context: Context, printer: Printer, bytes: ByteArray) = withContext(Dispatchers.IO) {
  oneAtATime.withLock {
    try {
      if (printer.kind == "network") sendOverNetwork(printer.address, bytes) else sendOverBluetooth(context, printer.address, bytes)
    } catch (error: IOException) {
      throw PhoneException("printer_off", error)
    }
  }
}

private fun sendOverNetwork(address: String, bytes: ByteArray) {
  Socket().use { socket ->
    socket.connect(InetSocketAddress(address, NETWORK_PORT), CONNECT_TIME)
    socket.getOutputStream().sendSlowly(bytes)
  }
}

@SuppressLint("MissingPermission")
private fun sendOverBluetooth(context: Context, address: String, bytes: ByteArray) = allowed {
  val device = bluetooth(context).getRemoteDevice(address)
  connect(device).use { socket ->
    socket.outputStream.sendSlowly(bytes)
    // Closing at once cuts off what is still on its way through the air.
    Thread.sleep(600L + bytes.size / 40)
  }
}

/** Some cheap printers refuse the safe kind of connection, so the plain one is tried next. */
@SuppressLint("MissingPermission")
private fun connect(device: BluetoothDevice) = try {
  device.createRfcommSocketToServiceRecord(SERIAL_PORT).also { it.connect() }
} catch (_: IOException) {
  device.createInsecureRfcommSocketToServiceRecord(SERIAL_PORT).also { it.connect() }
}

private fun OutputStream.sendSlowly(bytes: ByteArray) {
  for (start in bytes.indices step 1024) {
    write(bytes, start, minOf(1024, bytes.size - start))
    flush()
  }
}

private fun <T> allowed(work: () -> T): T = try {
  work()
} catch (error: SecurityException) {
  throw PhoneException("bluetooth_permission", error)
}
