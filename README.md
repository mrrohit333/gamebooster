# 🚀 GameBooster Pro — GFX Tool & Game Booster

A React Native Android application that boosts gaming performance with RAM cleaning, background process killing, graphics settings management, and a floating FPS overlay.

## ✨ Features

### 🎮 Game Detection
- Auto-detects installed games (PUBG Mobile, Free Fire, COD Mobile, Genshin Impact, Minecraft, Roblox, and 20+ more)
- Displays games with icons in a scrollable list
- Demo games shown when no installed games are found (for emulator testing)

### 🚀 Performance Booster
- **Quick Boost** — One-tap RAM cleaner + background app killer
- **Launch + Boost** — Optimize and launch games in one step
- **Gaming Mode** — Max brightness, screen-on lock, background process cleanup
- **High Performance Mode** — System-level optimizations

### ⚙️ Graphics Settings Panel
- Resolution: 720p / 1080p / 1440p
- Graphics Quality: Smooth / Balanced / HD / HDR
- FPS Mode: 30 / 60 / 90 / 120 FPS
- Shadows: On / Off
- Anti-Aliasing: On / Off

### 💾 Game Profiles
- Save per-game optimization settings
- Auto-load profiles when opening a game
- Delete / manage profiles from Settings

### 📊 Device Performance Scanner
- Performance score (S/A/B/C/D grades)
- Live CPU, RAM, battery monitoring
- Device info (model, CPU cores, architecture, RAM)
- Optimization recommendations

### 📡 Network Ping Monitor
- Real-time network latency measurement
- Status indicator (Excellent/Good/Fair/Poor/Offline)

### 🖥️ Floating FPS Overlay
- Shows FPS, CPU %, RAM % in a draggable overlay
- Uses Android `SYSTEM_ALERT_WINDOW` permission
- Runs as a foreground service

### 💰 Monetization
- AdMob banner ads on Home screen
- Interstitial ads on game launch (placeholder ready)

---

## 📁 Project Structure

```
GameBoosterPro/
├── android/
│   └── app/src/main/java/com/gameboosterpro/
│       ├── MainActivity.kt
│       ├── MainApplication.kt
│       └── modules/
│           ├── GameBoosterPackage.kt
│           ├── GameDetectorModule.kt
│           ├── PerformanceBoosterModule.kt
│           ├── SystemInfoModule.kt
│           ├── OverlayModule.kt
│           └── OverlayService.kt
├── src/
│   ├── components/
│   │   ├── BannerAdComponent.js
│   │   ├── DropdownSelector.js
│   │   ├── GameCard.js
│   │   ├── Header.js
│   │   ├── PerformanceCard.js
│   │   └── ToggleSwitch.js
│   ├── hooks/
│   │   ├── useGameProfiles.js
│   │   ├── useNetworkPing.js
│   │   └── useSystemInfo.js
│   ├── navigation/
│   │   └── AppNavigator.js
│   ├── screens/
│   │   ├── DeviceScanScreen.js
│   │   ├── GameDetailScreen.js
│   │   ├── HomeScreen.js
│   │   └── SettingsScreen.js
│   ├── services/
│   │   ├── BoosterService.js
│   │   ├── GameService.js
│   │   └── ProfileService.js
│   └── theme/
│       ├── colors.js
│       └── styles.js
├── App.tsx
├── index.js
└── package.json
```

---

## 🛠️ Setup Instructions

### Prerequisites

1. **Node.js** (v18+) — [https://nodejs.org](https://nodejs.org)
2. **Java JDK 17** — [https://adoptium.net](https://adoptium.net)
3. **Android Studio** with Android SDK 34+
4. **Android Emulator** or a real Android device

### Environment Setup

Set these environment variables:
```bash
ANDROID_HOME=C:\Users\<user>\AppData\Local\Android\Sdk
JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17...
```

Add to PATH:
```
%ANDROID_HOME%\platform-tools
%ANDROID_HOME%\tools
```

### Install & Run

```bash
# Navigate to project
cd F:\gfx\GameBoosterPro

# Install dependencies (already done)
npm install

# Start Metro bundler
npx react-native start

# In another terminal, run on Android
npx react-native run-android
```

### Build Release APK

```bash
cd F:\gfx\GameBoosterPro\android

# Debug APK
.\gradlew assembleDebug

# Release APK (requires signing config)
.\gradlew assembleRelease
```

The debug APK will be at:
```
android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 🔑 Android Permissions

| Permission | Purpose |
|---|---|
| `INTERNET` | Network access, ads |
| `SYSTEM_ALERT_WINDOW` | Floating FPS overlay |
| `KILL_BACKGROUND_PROCESSES` | RAM cleaner |
| `QUERY_ALL_PACKAGES` | Game detection |
| `WAKE_LOCK` | Keep screen on in gaming mode |
| `ACCESS_NETWORK_STATE` | Network ping monitor |
| `FOREGROUND_SERVICE` | Overlay service |

---

## 🔧 AdMob Configuration

Using **test IDs** by default. To use your real AdMob IDs:

1. Update `AndroidManifest.xml`:
   ```xml
   <meta-data
     android:name="com.google.android.gms.ads.APPLICATION_ID"
     android:value="YOUR_ADMOB_APP_ID" />
   ```

2. Update banner/interstitial unit IDs in the component code.

---

## 📌 Native Modules

| Module | Methods | Purpose |
|---|---|---|
| `GameDetectorModule` | `getInstalledGames()`, `launchGame()`, `getAllInstalledApps()` | Detect and launch games |
| `PerformanceBoosterModule` | `killBackgroundApps()`, `clearRamCache()`, `enableHighPerformanceMode()`, `getMemoryInfo()` | Performance optimization |
| `SystemInfoModule` | `getCpuUsage()`, `getRamUsage()`, `getBatteryLevel()`, `getDeviceInfo()`, `getPerformanceScore()` | System monitoring |
| `OverlayModule` | `showOverlay()`, `hideOverlay()`, `checkOverlayPermission()`, `requestOverlayPermission()` | Floating FPS overlay |

---

## 📱 Minimum Requirements

- Android 8.0 (API 26) or higher
- 2 GB RAM minimum
- ARM64 or ARM32 architecture
