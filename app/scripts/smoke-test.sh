#!/usr/bin/env bash
# Installs the test build on a running emulator and checks launch, Back, phone motion and a flick deck.
set -euo pipefail
app=com.aynbeirut.roly.test
mkdir -p screenshots

shot(){ adb exec-out screencap -p > "screenshots/$1.png"; }
in_front(){ local top; top=$(adb shell dumpsys activity activities | grep ResumedActivity || true); [[ $top == *"$app"* ]]; }
fail(){ echo "FAILED: $1"; shot failure; adb logcat -d | tail -300 > screenshots/logcat.txt; exit 1; }
back(){ adb shell input keyevent BACK; sleep 2; }
open_app(){
  adb shell am start -W -n "$app/com.aynbeirut.roly.MainActivity"; sleep 8
  adb forward tcp:9222 "localabstract:webview_devtools_remote_$(adb shell pidof "$app" | tr -d '\r')"
}
page(){ node scripts/in-app.mjs "$1"; }
# check <what should be true> <expression>
check(){ local got; got=$(page "$2"); [ "$got" = true ] || fail "$1 (got $got)"; echo "ok: $1"; }
id(){ echo "document.getElementById('$1')"; }

adb shell settings put secure immersive_mode_confirmations confirmed
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb logcat -c

open_app; in_front || fail 'app did not open'
check 'the home page shows' "!$(id home).hidden && !$(id splash)"
shot 1-home

page "$(id shellGear).click()"; sleep 1
check 'Settings opens' "$(id settings).open"
back; in_front || fail 'Back left the app instead of closing Settings'
check 'Back closes Settings' "!$(id settings).open"

page "$(id shellDecksOpen).click()"; sleep 1; shot 2-decks
back; in_front || fail 'Back left the app instead of the deck list'
check 'Back returns from the deck list' "$(id home).dataset.view === 'home'"

# Deck 4 is the first one that uses a flick. The game goes in only if motion readings arrive.
page "$(id shellDecksOpen).click()"
page "$(id shellDecks).children[3].click()"
page "window.readings = 0; window.tapped = Infinity; addEventListener('deviceorientation', e => { if (e.beta != null) { readings++; if (performance.now() > tapped) window.firstReading ??= performance.now() - tapped } })"
page "window.tapped = performance.now(); $(id homePlay).click()"; sleep 4
echo "motion: $(page "JSON.stringify({readings, firstReadingMs: window.firstReading, home: !$(id home).hidden, warned: $(id lab).dataset.warned, note: $(id homeNote).textContent})")"
# Readings come only when something changes, and slowly on an emulator, so any reading counts here.
# Tipping the phone below checks that they keep coming.
check 'phone motion reaches the page' "readings > 0"
# The game waits about a second for the first reading. If the emulator is slower, it asks for a second tap.
if [ "$(page "$(id home).hidden")" != true ]; then
  echo '::warning::Motion started too slowly, so the game asked for a second tap'
  page "$(id homePlay).click()"; sleep 3
fi
check 'phone motion reaches the game' "$(id home).hidden"
check 'the app may vibrate' "navigator.vibrate(1)"
shot 3-deck-4
# Stand the phone up, let the game take that as its rest position, then tip it toward the player.
adb emu sensor set acceleration 0:9.8:0; sleep 5
shot 4-before-flick
page "window.before = readings"
adb emu sensor set acceleration 0:0:9.8; sleep 2
check 'tipping the phone sends new readings' "readings > before"
shot 5-after-flick

back
if in_front; then fail 'Back did not leave the app'; fi
open_app; in_front || fail 'app did not come back'
check 'the deck is still open on return' "$(id home).hidden"
shot 6-returned

if adb logcat -d | grep -E "FATAL EXCEPTION|Uncaught|requires VIBRATE"; then fail 'errors in the log'; fi
echo 'Launch, Back, motion and return all work.'
