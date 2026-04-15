package com.gameboosterpro.modules

import android.app.Activity
import android.app.ActivityManager
import android.content.Context
import android.os.PowerManager
import android.provider.Settings
import android.view.WindowManager
import com.facebook.react.bridge.*

class PerformanceBoosterModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "PerformanceBoosterModule"

    @ReactMethod
    fun killBackgroundApps(promise: Promise) {
        try {
            val am = reactContext.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
            val runningApps = am.runningAppProcesses
            var killedCount = 0

            val protectedPackages = setOf(
                reactContext.packageName,
                "com.android.systemui",
                "com.android.launcher",
                "com.android.launcher3",
                "com.google.android.gms",
                "android",
                "system"
            )

            if (runningApps != null) {
                for (process in runningApps) {
                    for (pkg in process.pkgList) {
                        if (!protectedPackages.contains(pkg) &&
                            process.importance > ActivityManager.RunningAppProcessInfo.IMPORTANCE_FOREGROUND
                        ) {
                            am.killBackgroundProcesses(pkg)
                            killedCount++
                        }
                    }
                }
            }

            promise.resolve(killedCount)
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to kill background apps: ${e.message}")
        }
    }

    @ReactMethod
    fun clearRamCache(promise: Promise) {
        try {
            val am = reactContext.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
            val runningApps = am.runningAppProcesses
            var freedCount = 0

            val protectedPackages = setOf(
                reactContext.packageName,
                "com.android.systemui",
                "android",
                "system"
            )

            if (runningApps != null) {
                for (process in runningApps) {
                    for (pkg in process.pkgList) {
                        if (!protectedPackages.contains(pkg) &&
                            process.importance > ActivityManager.RunningAppProcessInfo.IMPORTANCE_FOREGROUND
                        ) {
                            am.killBackgroundProcesses(pkg)
                            freedCount++
                        }
                    }
                }
            }

            System.gc()
            Runtime.getRuntime().gc()

            promise.resolve(freedCount)
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to clear RAM: ${e.message}")
        }
    }

    @ReactMethod
    fun getMemoryInfo(promise: Promise) {
        try {
            val am = reactContext.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
            val memInfo = ActivityManager.MemoryInfo()
            am.getMemoryInfo(memInfo)

            val result = WritableNativeMap()
            result.putDouble("totalRam", memInfo.totalMem.toDouble() / (1024 * 1024))
            result.putDouble("availableRam", memInfo.availMem.toDouble() / (1024 * 1024))
            result.putDouble("usedRam", (memInfo.totalMem - memInfo.availMem).toDouble() / (1024 * 1024))
            result.putDouble("usedPercentage", ((memInfo.totalMem - memInfo.availMem).toDouble() / memInfo.totalMem) * 100)
            result.putBoolean("lowMemory", memInfo.lowMemory)
            result.putDouble("threshold", memInfo.threshold.toDouble() / (1024 * 1024))

            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to get memory info: ${e.message}")
        }
    }

    @ReactMethod
    fun enableHighPerformanceMode(promise: Promise) {
        try {
            val activity: Activity? = reactContext.currentActivity
            if (activity != null) {
                activity.runOnUiThread {
                    try {
                        val layoutParams = activity.window.attributes
                        layoutParams.screenBrightness = 1.0f
                        activity.window.attributes = layoutParams
                        activity.window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                    } catch (e: Exception) {
                        // Silently handle
                    }
                }
            }
            promise.resolve("High performance mode enabled")
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to enable high performance mode: ${e.message}")
        }
    }

    @ReactMethod
    fun disableHighPerformanceMode(promise: Promise) {
        try {
            val activity: Activity? = reactContext.currentActivity
            if (activity != null) {
                activity.runOnUiThread {
                    try {
                        val layoutParams = activity.window.attributes
                        layoutParams.screenBrightness = -1.0f
                        activity.window.attributes = layoutParams
                        activity.window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                    } catch (e: Exception) {
                        // Silently handle
                    }
                }
            }
            promise.resolve("High performance mode disabled")
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to disable high performance mode: ${e.message}")
        }
    }

    @ReactMethod
    fun getRunningAppsCount(promise: Promise) {
        try {
            val am = reactContext.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
            val runningApps = am.runningAppProcesses
            promise.resolve(runningApps?.size ?: 0)
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to get running apps: ${e.message}")
        }
    }
}
