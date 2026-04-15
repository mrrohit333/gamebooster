package com.gameboosterpro.modules

import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import com.facebook.react.bridge.*

class OverlayModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "OverlayModule"

    @ReactMethod
    fun checkOverlayPermission(promise: Promise) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                promise.resolve(Settings.canDrawOverlays(reactContext))
            } else {
                promise.resolve(true)
            }
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to check overlay permission: ${e.message}")
        }
    }

    @ReactMethod
    fun requestOverlayPermission(promise: Promise) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                if (!Settings.canDrawOverlays(reactContext)) {
                    val intent = Intent(
                        Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                        Uri.parse("package:${reactContext.packageName}")
                    )
                    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    reactContext.startActivity(intent)
                    promise.resolve("Permission request opened")
                } else {
                    promise.resolve("Permission already granted")
                }
            } else {
                promise.resolve("Permission not required")
            }
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to request permission: ${e.message}")
        }
    }

    @ReactMethod
    fun showOverlay(promise: Promise) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.canDrawOverlays(reactContext)) {
                promise.reject("PERMISSION_DENIED", "Overlay permission not granted")
                return
            }

            val intent = Intent(reactContext, OverlayService::class.java)
            intent.action = "START"
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                reactContext.startForegroundService(intent)
            } else {
                reactContext.startService(intent)
            }
            promise.resolve("Overlay started")
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to show overlay: ${e.message}")
        }
    }

    @ReactMethod
    fun hideOverlay(promise: Promise) {
        try {
            val intent = Intent(reactContext, OverlayService::class.java)
            intent.action = "STOP"
            reactContext.startService(intent)
            promise.resolve("Overlay stopped")
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to hide overlay: ${e.message}")
        }
    }
}
