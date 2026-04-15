package com.gameboosterpro.modules

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.content.UriPermission
import android.net.Uri
import android.os.Build
import android.provider.DocumentsContract
import androidx.documentfile.provider.DocumentFile
import com.facebook.react.bridge.*
import java.io.OutputStreamWriter

class SafManagerModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext), ActivityEventListener {

    private var accessPromise: Promise? = null
    private val REQUEST_CODE_SAF = 1002

    init {
        reactContext.addActivityEventListener(this)
    }

    override fun getName(): String = "SafManagerModule"

    @ReactMethod
    fun hasDirectoryAccess(packageDir: String, promise: Promise) {
        try {
            val contentResolver = reactContext.contentResolver
            val list = contentResolver.persistedUriPermissions
            
            // Expected URI for the specific game folder
            val expectedUriString = "content://com.android.externalstorage.documents/tree/primary%3AAndroid%2Fdata%2F$packageDir"
            
            for (permission in list) {
                if (permission.uri.toString() == expectedUriString && permission.isWritePermission) {
                    promise.resolve(true)
                    return
                }
            }
            promise.resolve(false)
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to check SAF permissions: ${e.message}")
        }
    }

    @ReactMethod
    fun requestDirectoryAccess(packageDir: String, promise: Promise) {
        val currentActivity = reactContext.currentActivity
        if (currentActivity == null) {
            promise.reject("ACTIVITY_NULL", "Current activity is null")
            return
        }

        try {
            accessPromise = promise
            val intent = Intent(Intent.ACTION_OPEN_DOCUMENT_TREE)
            intent.addFlags(
                Intent.FLAG_GRANT_READ_URI_PERMISSION or
                Intent.FLAG_GRANT_WRITE_URI_PERMISSION or
                Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION or
                Intent.FLAG_GRANT_PREFIX_URI_PERMISSION
            )

            // Try to open specifically to the game's data folder
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val uri = Uri.parse("content://com.android.externalstorage.documents/document/primary%3AAndroid%2Fdata%2F$packageDir")
                intent.putExtra(DocumentsContract.EXTRA_INITIAL_URI, uri)
            }

            currentActivity.startActivityForResult(intent, REQUEST_CODE_SAF)
        } catch (e: Exception) {
            accessPromise?.reject("ERROR", "Failed to launch SAF picker: ${e.message}")
            accessPromise = null
        }
    }

    @ReactMethod
    fun applyFpsPatch(packageDir: String, fpsMode: Int, promise: Promise) {
        try {
            val contentResolver = reactContext.contentResolver
            val uriString = "content://com.android.externalstorage.documents/tree/primary%3AAndroid%2Fdata%2F$packageDir"
            val baseUri = Uri.parse(uriString)
            
            val rootDir = DocumentFile.fromTreeUri(reactContext, baseUri)
            if (rootDir == null || !rootDir.canWrite()) {
                promise.reject("DENIED", "Don't have write access to $packageDir")
                return
            }

            // Path: files/UE4Game/ShadowTrackerExtra/ShadowTrackerExtra/Saved/Config/Android/UserCustom.ini
            var currentDir = rootDir
            val pathSegments = listOf(
                "files", "UE4Game", "ShadowTrackerExtra", "ShadowTrackerExtra", "Saved", "Config", "Android"
            )

            for (segment in pathSegments) {
                var nextDir = currentDir?.findFile(segment)
                if (nextDir == null) {
                    // Try to create it if it doesn't exist (though it should for an installed game)
                    nextDir = currentDir?.createDirectory(segment)
                }
                currentDir = nextDir
                if (currentDir == null) {
                    promise.reject("NOT_FOUND", "Could not navigate or create path segment: $segment")
                    return
                }
            }

            val fileName = "UserCustom.ini"
            var configFile = currentDir?.findFile(fileName)
            
            if (configFile == null) {
                configFile = currentDir?.createFile("text/plain", fileName)
            }

            if (configFile == null || !configFile.canWrite()) {
                promise.reject("ERROR", "Could not write to $fileName")
                return
            }

            // Generate Unreal Engine FPS configuration strings
            // Note: Actual payload depends highly on game version. This is the generic approach.
            val fpsPayload = buildFpsPayload(fpsMode)

            val pfd = contentResolver.openFileDescriptor(configFile.uri, "w")
            if (pfd != null) {
                val outputStream = java.io.FileOutputStream(pfd.fileDescriptor)
                val writer = OutputStreamWriter(outputStream)
                writer.write(fpsPayload)
                writer.flush()
                writer.close()
                pfd.close()
                promise.resolve("Successfully injected $fpsMode FPS profile via SAF")
            } else {
                promise.reject("ERROR", "Failed to open file descriptor")
            }
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to apply FPS patch: ${e.message}")
        }
    }

    private fun buildFpsPayload(fps: Int): String {
        // This is a simplified example of what would go into UserCustom.ini
        // Actual structure usually includes [UserCustom DeviceProfile]
        val cvars = StringBuilder()
        cvars.append("[UserCustom DeviceProfile]\n")
        
        // Typical generic overrides to unlock FPS
        cvars.append("+CVars=r.MobileFPSMode=$fps\n")
        
        when (fps) {
            120 -> {
                cvars.append("+CVars=r.PUBGDeviceFPSLow=120\n")
                cvars.append("+CVars=r.PUBGDeviceFPSMid=120\n")
                cvars.append("+CVars=r.PUBGDeviceFPSHigh=120\n")
                cvars.append("+CVars=r.PUBGDeviceFPSHDR=120\n")
            }
            90 -> {
                cvars.append("+CVars=r.PUBGDeviceFPSLow=90\n")
                cvars.append("+CVars=r.PUBGDeviceFPSMid=90\n")
                cvars.append("+CVars=r.PUBGDeviceFPSHigh=90\n")
                cvars.append("+CVars=r.PUBGDeviceFPSHDR=90\n")
            }
            60 -> {
                cvars.append("+CVars=r.PUBGDeviceFPSLow=60\n")
                cvars.append("+CVars=r.PUBGDeviceFPSMid=60\n")
                cvars.append("+CVars=r.PUBGDeviceFPSHigh=60\n")
                cvars.append("+CVars=r.PUBGDeviceFPSHDR=60\n")
            }
        }
        
        return cvars.toString()
    }

    override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
        if (requestCode == REQUEST_CODE_SAF) {
            if (resultCode == Activity.RESULT_OK && data != null) {
                val uri = data.data
                if (uri != null) {
                    try {
                        // Persist the permission across reboots
                        val takeFlags = data.flags and (Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
                        reactContext.contentResolver.takePersistableUriPermission(uri, takeFlags)
                        accessPromise?.resolve(true)
                    } catch (e: Exception) {
                        accessPromise?.reject("ERROR", "Failed to persist SAF permission: ${e.message}")
                    }
                } else {
                    accessPromise?.resolve(false)
                }
            } else {
                accessPromise?.resolve(false)
            }
            accessPromise = null
        }
    }

    override fun onNewIntent(intent: Intent) {
        // Not used
    }
}
