#!/usr/bin/env bash
# Installs the test build on a running 1080x2400 emulator and checks launch, Settings and Back.
set -euo pipefail
app=io.github.ayn2024.roly
mkdir -p screenshots

shot(){ adb exec-out screencap -p > "screenshots/$1.png"; }
open_app(){ adb shell am start -W -n "$app/.MainActivity"; sleep 8; }
in_front(){ adb shell dumpsys activity activities | grep -E 'ResumedActivity' | grep -q "$app"; }
fail(){ echo "FAILED: $1"; shot failure; adb logcat -d | tail -300 > screenshots/logcat.txt; exit 1; }
# The gear, found from the canvas: 1080x1920, centred on the screen.
tap_gear(){ adb shell input tap 677 354; sleep 2; }

adb shell settings put secure immersive_mode_confirmations confirmed
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb logcat -c

open_app; in_front || fail 'app did not open'
shot 1-launch

tap_gear; shot 2-settings
adb shell input keyevent BACK; sleep 2
in_front || fail 'Back left the app instead of closing Settings'
shot 3-settings-closed

adb shell input keyevent BACK; sleep 2
if in_front; then fail 'Back did not leave the app'; fi

open_app; in_front || fail 'app did not come back'
shot 4-returned

if adb logcat -d | grep -E "FATAL EXCEPTION|Uncaught"; then fail 'errors in the log'; fi
echo 'Launch, Settings and Back all work.'
