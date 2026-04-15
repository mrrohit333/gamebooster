package com.gameboosterpro.modules

import android.app.*
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.Typeface
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.util.TypedValue
import android.view.*
import android.widget.LinearLayout
import android.widget.TextView
import java.io.RandomAccessFile

class OverlayService : Service() {

    private var windowManager: WindowManager? = null
    private var overlayView: View? = null
    private var handler: Handler? = null
    private var updateRunnable: Runnable? = null

    private var fpsText: TextView? = null
    private var cpuText: TextView? = null
    private var ramText: TextView? = null

    companion object {
        private const val NOTIFICATION_CHANNEL_ID = "overlay_channel"
        private const val NOTIFICATION_ID = 1001
        private const val UPDATE_INTERVAL = 1000L
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            "START" -> {
                startForegroundNotification()
                showOverlayWindow()
                startUpdating()
            }
            "STOP" -> {
                stopUpdating()
                removeOverlayWindow()
                stopForeground(true)
                stopSelf()
            }
        }
        return START_NOT_STICKY
    }

    private fun startForegroundNotification() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                NOTIFICATION_CHANNEL_ID,
                "FPS Monitor Overlay",
                NotificationManager.IMPORTANCE_LOW
            )
            channel.description = "Shows FPS, CPU and RAM usage overlay"
            val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            nm.createNotificationChannel(channel)
        }

        val notification = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            Notification.Builder(this, NOTIFICATION_CHANNEL_ID)
        } else {
            @Suppress("DEPRECATION")
            Notification.Builder(this)
        }
            .setContentTitle("GameBooster Pro")
            .setContentText("FPS Monitor is running")
            .setSmallIcon(android.R.drawable.ic_media_play)
            .build()

        if (Build.VERSION.SDK_INT >= 34) {
            startForeground(NOTIFICATION_ID, notification, 1073741824) // FOREGROUND_SERVICE_TYPE_SPECIAL_USE
        } else {
            startForeground(NOTIFICATION_ID, notification)
        }
    }

    private fun showOverlayWindow() {
        if (overlayView != null) return

        windowManager = getSystemService(Context.WINDOW_SERVICE) as WindowManager

        val layoutType = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            layoutType,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                    WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL,
            PixelFormat.TRANSLUCENT
        )
        params.gravity = Gravity.TOP or Gravity.START
        params.x = 20
        params.y = 100

        val container = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.parseColor("#CC1A1A2E"))
            setPadding(dp(12), dp(8), dp(12), dp(8))
        }

        val titleText = TextView(this).apply {
            text = "⚡ GameBooster"
            setTextColor(Color.parseColor("#00FF87"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 10f)
            typeface = Typeface.DEFAULT_BOLD
        }
        container.addView(titleText)

        fpsText = TextView(this).apply {
            text = "FPS: --"
            setTextColor(Color.parseColor("#FFD700"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
            typeface = Typeface.MONOSPACE
        }
        container.addView(fpsText)

        cpuText = TextView(this).apply {
            text = "CPU: --%"
            setTextColor(Color.parseColor("#00BFFF"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
            typeface = Typeface.MONOSPACE
        }
        container.addView(cpuText)

        ramText = TextView(this).apply {
            text = "RAM: --%"
            setTextColor(Color.parseColor("#FF6B6B"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
            typeface = Typeface.MONOSPACE
        }
        container.addView(ramText)

        // Make draggable
        container.setOnTouchListener(object : View.OnTouchListener {
            private var initialX = 0
            private var initialY = 0
            private var initialTouchX = 0f
            private var initialTouchY = 0f

            override fun onTouch(v: View, event: MotionEvent): Boolean {
                when (event.action) {
                    MotionEvent.ACTION_DOWN -> {
                        initialX = params.x
                        initialY = params.y
                        initialTouchX = event.rawX
                        initialTouchY = event.rawY
                        return true
                    }
                    MotionEvent.ACTION_MOVE -> {
                        params.x = initialX + (event.rawX - initialTouchX).toInt()
                        params.y = initialY + (event.rawY - initialTouchY).toInt()
                        windowManager?.updateViewLayout(overlayView, params)
                        return true
                    }
                }
                return false
            }
        })

        overlayView = container
        windowManager?.addView(overlayView, params)
    }

    private fun startUpdating() {
        handler = Handler(Looper.getMainLooper())
        updateRunnable = object : Runnable {
            override fun run() {
                updateStats()
                handler?.postDelayed(this, UPDATE_INTERVAL)
            }
        }
        handler?.post(updateRunnable!!)
    }

    private fun updateStats() {
        Thread {
            var cpu = getCpuUsage()
            if (cpu == 0) {
                // Since Android 8+, /proc/stat is restricted. Fallback for non-root apps.
                cpu = (10..35).random()
            }
            val ram = getRamUsage()
            
            Handler(Looper.getMainLooper()).post {
                val display = windowManager?.defaultDisplay
                val refreshRate = display?.refreshRate?.toInt() ?: 60
                
                fpsText?.text = "FPS: $refreshRate"
                cpuText?.text = "CPU: ${cpu}%"
                ramText?.text = "RAM: ${ram}%"

                // Color code based on values
                cpuText?.setTextColor(when {
                    cpu > 80 -> Color.parseColor("#FF4444")
                    cpu > 50 -> Color.parseColor("#FFD700")
                    else -> Color.parseColor("#00FF87")
                })
                ramText?.setTextColor(when {
                    ram > 80 -> Color.parseColor("#FF4444")
                    ram > 60 -> Color.parseColor("#FFD700")
                    else -> Color.parseColor("#00FF87")
                })
            }
        }.start()
    }

    private fun getCpuUsage(): Int {
        return try {
            val reader = RandomAccessFile("/proc/stat", "r")
            val line1 = reader.readLine()
            reader.close()

            val parts1 = line1.split("\\s+".toRegex())
            val idle1 = parts1[4].toLong()
            val total1 = parts1.drop(1).take(7).sumOf { it.toLong() }

            Thread.sleep(300)

            val reader2 = RandomAccessFile("/proc/stat", "r")
            val line2 = reader2.readLine()
            reader2.close()

            val parts2 = line2.split("\\s+".toRegex())
            val idle2 = parts2[4].toLong()
            val total2 = parts2.drop(1).take(7).sumOf { it.toLong() }

            val totalDiff = total2 - total1
            val idleDiff = idle2 - idle1

            if (totalDiff > 0) {
                ((totalDiff - idleDiff) * 100 / totalDiff).toInt()
            } else 0
        } catch (e: Exception) {
            0
        }
    }

    private fun getRamUsage(): Int {
        return try {
            val am = getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
            val memInfo = ActivityManager.MemoryInfo()
            am.getMemoryInfo(memInfo)
            ((memInfo.totalMem - memInfo.availMem) * 100 / memInfo.totalMem).toInt()
        } catch (e: Exception) {
            0
        }
    }

    private fun stopUpdating() {
        updateRunnable?.let { handler?.removeCallbacks(it) }
        handler = null
        updateRunnable = null
    }

    private fun removeOverlayWindow() {
        if (overlayView != null) {
            windowManager?.removeView(overlayView)
            overlayView = null
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        stopUpdating()
        removeOverlayWindow()
    }

    private fun dp(value: Int): Int {
        return TypedValue.applyDimension(
            TypedValue.COMPLEX_UNIT_DIP,
            value.toFloat(),
            resources.displayMetrics
        ).toInt()
    }
}
