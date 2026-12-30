# Holy Roly mobile app

Packs the game in [`../index.html`](../index.html) as an app with [Capacitor](https://capacitorjs.com/). The game file goes in unchanged and runs offline.

## Get a build

GitHub builds both apps on every change to the game or this folder. Open **Actions > Android app**, pick a run, and download:

- [`ROLY-Test.apk`](https://github.com/AYN-2024/ROLY/releases/download/android-test/ROLY-Test.apk): always the newest tested build, public. Install this on an Android phone to try it. It is a separate app named Holy Roly Test, and new test builds install over old ones.
- `roly-store-bundle`: the file for Google Play. It is unsigned until the upload key is set.

**iPhone app** builds the iPhone version on a GitHub Mac and opens it on a simulated iPhone. Those builds are unsigned, so they do not install on a real iPhone. That needs an Apple Developer account and TestFlight.

## Set the Android upload key once

Create the key on your own computer and back it up. Never commit it. (`test.keystore` in the repository signs only the test app.)

```
keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

Add these under **Settings > Secrets and variables > Actions**, then run the workflow on `main`:

| Secret | Value |
| --- | --- |
| `UPLOAD_KEYSTORE_BASE64` | `upload.jks` as base64. PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("upload.jks"))` |
| `UPLOAD_KEYSTORE_PASSWORD` | the keystore password |
| `UPLOAD_KEY_ALIAS` | `upload` |
| `UPLOAD_KEY_PASSWORD` | the key password |

## Before the first store upload

The app ID is `com.aynbeirut.roly`. Google Play fixes it forever at the first upload. To change it, edit `capacitor.config.json`, `android/app/build.gradle`, `strings.xml`, both smoke tests, the Xcode project, and the `MainActivity.java` package and folder.

`versionCode` is the workflow run number. Raise `versionName` in `android/app/build.gradle` and `MARKETING_VERSION` in the Xcode project for each release.

## Build locally

Android needs Node 24, JDK 21 and Android Studio. The iPhone version needs a Mac with Xcode 27.

```
npm ci
npm run sync
cd android
gradlew assembleDebug
```
