# ROLY Spin mobile app

Packs the game in [`../index.html`](../index.html) as an app with [Capacitor](https://capacitorjs.com/). The game file goes in unchanged and runs offline.

## Get a build

GitHub builds the app on every change to the game or this folder. Open **Actions > Android app**, pick a run, and download:

- `roly-test-apk`: install this on an Android phone to try it. Uninstall the previous test build first, which erases its progress.
- `roly-store-bundle`: the file for Google Play. It is unsigned until the upload key is set.

## Set the upload key once

Create the key on your own computer and back it up. Never commit it.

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

The app ID is `io.github.ayn2024.roly`. Google Play fixes it forever at the first upload. To change it, edit `capacitor.config.json`, `android/app/build.gradle`, `strings.xml`, the smoke test, and the `MainActivity.java` package and folder.

`versionCode` is the workflow run number. Raise `versionName` in `android/app/build.gradle` for each release.

## Build locally

Needs Node 24, JDK 21 and Android Studio.

```
npm ci
npm run sync
cd android
gradlew assembleDebug
```
