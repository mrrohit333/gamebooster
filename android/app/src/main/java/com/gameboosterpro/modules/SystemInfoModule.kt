package com.gameboosterpro.modules

import android.app.ActivityManager
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.BatteryManager
import android.os.Build
import com.facebook.react.bridge.*
import java.io.BufferedReader
import java.io.FileReader
import java.io.RandomAccessFile

class SystemInfoModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "SystemInfoModule"

    @ReactMethod
    fun getCpuUsage(promise: Promise) {
        try {
            val reader = RandomAccessFile("/proc/stat", "r")
            val firstLine = reader.readLine()
            reader.close()

            val parts = firstLine.split("\\s+".toRegex())
            val user1 = parts[1].toLong()
            val nice1 = parts[2].toLong()
            val system1 = parts[3].toLong()
            val idle1 = parts[4].toLong()
            val iowait1 = parts[5].toLong()
            val irq1 = parts[6].toLong()
            val softirq1 = parts[7].toLong()

            Thread.sleep(360)

            val reader2 = RandomAccessFile("/proc/stat", "r")
            val secondLine = reader2.readLine()
            reader2.close()

            val parts2 = secondLine.split("\\s+".toRegex())
            val user2 = parts2[1].toLong()
            val nice2 = parts2[2].toLong()
            val system2 = parts2[3].toLong()
            val idle2 = parts2[4].toLong()
            val iowait2 = parts2[5].toLong()
            val irq2 = parts2[6].toLong()
            val softirq2 = parts2[7].toLong()

            val totalDiff = (user2 + nice2 + system2 + idle2 + iowait2 + irq2 + softirq2) -
                    (user1 + nice1 + system1 + idle1 + iowait1 + irq1 + softirq1)
            val idleDiff = idle2 - idle1

            val cpuUsage = if (totalDiff > 0) {
                ((totalDiff - idleDiff).toDouble() / totalDiff.toDouble()) * 100
            } else {
                0.0
            }

            promise.resolve(Math.round(cpuUsage * 10) / 10.0)
        } catch (e: Exception) {
            promise.resolve(0.0)
        }
    }

    @ReactMethod
    fun getRamUsage(promise: Promise) {
        try {
            val am = reactContext.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
            val memInfo = ActivityManager.MemoryInfo()
            am.getMemoryInfo(memInfo)

            val result = WritableNativeMap()
            val totalMB = memInfo.totalMem.toDouble() / (1024 * 1024)
            val availMB = memInfo.availMem.toDouble() / (1024 * 1024)
            val usedMB = totalMB - availMB

            result.putDouble("total", totalMB)
            result.putDouble("available", availMB)
            result.putDouble("used", usedMB)
            result.putDouble("percentage", (usedMB / totalMB) * 100)

            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to get RAM usage: ${e.message}")
        }
    }

    @ReactMethod
    fun getBatteryLevel(promise: Promise) {
        try {
            val intentFilter = IntentFilter(Intent.ACTION_BATTERY_CHANGED)
            val batteryStatus = reactContext.registerReceiver(null, intentFilter)

            val result = WritableNativeMap()
            if (batteryStatus != null) {
                val level = batteryStatus.getIntExtra(BatteryManager.EXTRA_LEVEL, -1)
                val scale = batteryStatus.getIntExtra(BatteryManager.EXTRA_SCALE, -1)
                val percentage = level * 100 / scale
                val status = batteryStatus.getIntExtra(BatteryManager.EXTRA_STATUS, -1)
                val isCharging = status == BatteryManager.BATTERY_STATUS_CHARGING ||
                        status == BatteryManager.BATTERY_STATUS_FULL
                val temperature = batteryStatus.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, -1) / 10.0

                result.putInt("level", percentage)
                result.putBoolean("isCharging", isCharging)
                result.putDouble("temperature", temperature)
            } else {
                result.putInt("level", -1)
                result.putBoolean("isCharging", false)
                result.putDouble("temperature", 0.0)
            }

            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to get battery info: ${e.message}")
        }
    }

    @ReactMethod
    fun getDeviceInfo(promise: Promise) {
        try {
            val am = reactContext.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
            val memInfo = ActivityManager.MemoryInfo()
            am.getMemoryInfo(memInfo)

            val result = WritableNativeMap()
            result.putString("brand", Build.BRAND)
            result.putString("model", Build.MODEL)
            result.putString("device", Build.DEVICE)
            result.putInt("sdkVersion", Build.VERSION.SDK_INT)
            result.putString("androidVersion", Build.VERSION.RELEASE)
            result.putDouble("totalRamMB", memInfo.totalMem.toDouble() / (1024 * 1024))
            result.putDouble("totalRamGB", memInfo.totalMem.toDouble() / (1024 * 1024 * 1024))
            result.putInt("cpuCores", Runtime.getRuntime().availableProcessors())
            result.putString("cpuArch", Build.SUPPORTED_ABIS.joinToString(", "))

            // Try to read CPU frequency
            try {
                val cpuFreqReader = BufferedReader(FileReader("/sys/devices/system/cpu/cpu0/cpufreq/cpuinfo_max_freq"))
                val maxFreq = cpuFreqReader.readLine().trim().toLong() / 1000 // Convert to MHz
                cpuFreqReader.close()
                result.putDouble("cpuMaxFreqMHz", maxFreq.toDouble())
            } catch (e: Exception) {
                result.putDouble("cpuMaxFreqMHz", 0.0)
            }

            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to get device info: ${e.message}")
        }
    }

    @ReactMethod
    fun getPerformanceScore(promise: Promise) {
        try {
            val am = reactContext.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
            val memInfo = ActivityManager.MemoryInfo()
            am.getMemoryInfo(memInfo)

            val totalRamGB = memInfo.totalMem.toDouble() / (1024 * 1024 * 1024)
            val cpuCores = Runtime.getRuntime().availableProcessors()

            // Simple performance scoring
            var score = 0
            score += when {
                totalRamGB >= 8 -> 40
                totalRamGB >= 6 -> 30
                totalRamGB >= 4 -> 20
                totalRamGB >= 3 -> 15
                else -> 10
            }

            score += when {
                cpuCores >= 8 -> 35
                cpuCores >= 6 -> 25
                cpuCores >= 4 -> 15
                else -> 10
            }

            // SDK version / modernity
            score += when {
                Build.VERSION.SDK_INT >= 33 -> 25
                Build.VERSION.SDK_INT >= 30 -> 20
                Build.VERSION.SDK_INT >= 28 -> 15
                else -> 10
            }

            val result = WritableNativeMap()
            result.putInt("score", score.coerceAtMost(100))
            result.putString("grade", when {
                score >= 85 -> "S"
                score >= 70 -> "A"
                score >= 55 -> "B"
                score >= 40 -> "C"
                else -> "D"
            })
            result.putString("recommendation", when {
                score >= 85 -> "Your device is excellent for gaming! Enable HDR and 120 FPS."
                score >= 70 -> "Great performance! HD graphics with 60 FPS recommended."
                score >= 55 -> "Good for gaming. Balanced settings recommended."
                score >= 40 -> "Moderate performance. Use Smooth graphics."
                else -> "Basic performance. Use lowest settings for best FPS."
            })

            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to compute score: ${e.message}")
        }
    }
}
