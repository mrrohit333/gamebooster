package com.gameboosterpro.modules

import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.BitmapDrawable
import android.graphics.drawable.Drawable
import android.util.Base64
import com.facebook.react.bridge.*
import java.io.ByteArrayOutputStream

class GameDetectorModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "GameDetectorModule"

    private val knownGamePackages = mapOf(
        "com.tencent.ig" to "PUBG Mobile",
        "com.pubg.krmobile" to "PUBG Mobile KR",
        "com.pubg.imobile" to "BGMI",
        "com.pubg.newstate" to "PUBG: New State",
        "com.dts.freefireth" to "Free Fire",
        "com.dts.freefiremax" to "Free Fire MAX",
        "com.activision.callofduty.shooter" to "Call of Duty: Mobile",
        "com.miHoYo.GenshinImpact" to "Genshin Impact",
        "com.supercell.clashofclans" to "Clash of Clans",
        "com.supercell.clashroyale" to "Clash Royale",
        "com.mobile.legends" to "Mobile Legends",
        "com.garena.game.codm" to "COD Mobile Garena",
        "com.epicgames.fortnite" to "Fortnite",
        "com.riotgames.league.wildrift" to "Wild Rift",
        "com.netease.apmoba" to "Arena of Valor",
        "com.ngame.allstar.eu" to "Mobile Legends EU",
        "jp.konami.pesam" to "eFootball PES",
        "com.ea.gp.fifamobile" to "FIFA Mobile",
        "com.innersloth.spacemafia" to "Among Us",
        "com.kiloo.subwaysurf" to "Subway Surfers",
        "com.imangi.templerun2" to "Temple Run 2",
        "com.mojang.minecraftpe" to "Minecraft",
        "com.blizzard.diablo.immortal" to "Diablo Immortal",
        "com.riotgames.league.teamfighttactics" to "Teamfight Tactics",
        "com.supercell.brawlstars" to "Brawl Stars",
        "com.nianticlabs.pokemongo" to "Pokémon GO",
        "com.outfit7.mytalkingtom2" to "My Talking Tom 2",
        "com.king.candycrushsaga" to "Candy Crush Saga",
        "com.roblox.client" to "Roblox",
        "com.axlebolt.standoff2" to "Standoff 2"
    )

    @ReactMethod
    fun getInstalledGames(promise: Promise) {
        try {
            val pm = reactContext.packageManager
            val installedApps = pm.getInstalledApplications(PackageManager.GET_META_DATA)
            val games = WritableNativeArray()

            for (app in installedApps) {
                val packageName = app.packageName
                if (knownGamePackages.containsKey(packageName)) {
                    val game = WritableNativeMap()
                    game.putString("packageName", packageName)
                    game.putString("appName", knownGamePackages[packageName])
                    try {
                        val icon = pm.getApplicationIcon(packageName)
                        game.putString("icon", drawableToBase64(icon))
                    } catch (e: Exception) {
                        game.putString("icon", "")
                    }
                    games.pushMap(game)
                }
            }
            promise.resolve(games)
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to detect games: ${e.message}")
        }
    }

    @ReactMethod
    fun launchGame(packageName: String, promise: Promise) {
        try {
            val pm = reactContext.packageManager
            val launchIntent: Intent? = pm.getLaunchIntentForPackage(packageName)
            if (launchIntent != null) {
                launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                reactContext.startActivity(launchIntent)
                promise.resolve("Game launched successfully")
            } else {
                promise.reject("ERROR", "Cannot launch game: package not found")
            }
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to launch game: ${e.message}")
        }
    }

    @ReactMethod
    fun getAllInstalledApps(promise: Promise) {
        try {
            val pm = reactContext.packageManager
            val installedApps = pm.getInstalledApplications(PackageManager.GET_META_DATA)
            val apps = WritableNativeArray()

            for (app in installedApps) {
                val intent = pm.getLaunchIntentForPackage(app.packageName)
                if (intent != null) {
                    val appInfo = WritableNativeMap()
                    appInfo.putString("packageName", app.packageName)
                    appInfo.putString("appName", pm.getApplicationLabel(app).toString())
                    val category = app.category
                    if (category == android.content.pm.ApplicationInfo.CATEGORY_GAME) {
                        appInfo.putBoolean("isGame", true)
                    } else {
                        appInfo.putBoolean("isGame", false)
                    }
                    apps.pushMap(appInfo)
                }
            }
            promise.resolve(apps)
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to get apps: ${e.message}")
        }
    }

    private fun drawableToBase64(drawable: Drawable): String {
        val bitmap: Bitmap = if (drawable is BitmapDrawable) {
            drawable.bitmap
        } else {
            val bmp = Bitmap.createBitmap(
                drawable.intrinsicWidth.coerceAtLeast(1),
                drawable.intrinsicHeight.coerceAtLeast(1),
                Bitmap.Config.ARGB_8888
            )
            val canvas = Canvas(bmp)
            drawable.setBounds(0, 0, canvas.width, canvas.height)
            drawable.draw(canvas)
            bmp
        }

        val scaledBitmap = Bitmap.createScaledBitmap(bitmap, 96, 96, true)
        val stream = ByteArrayOutputStream()
        scaledBitmap.compress(Bitmap.CompressFormat.PNG, 80, stream)
        val byteArray = stream.toByteArray()
        return Base64.encodeToString(byteArray, Base64.NO_WRAP)
    }
}
