#!/usr/bin/env bash
# Installs the simulator build on an iPhone simulator and checks that it launches and stays open.
set -euo pipefail
app=com.aynbeirut.roly
bundle=build/simulator/Build/Products/Debug-iphonesimulator/App.app
mkdir -p screenshots

# Named, because foldable models have two displays and screenshots need just one.
model='iPhone 17'
phone=$(xcrun simctl list devices available -j |
  node -e 'const all=Object.values(JSON.parse(require("fs").readFileSync(0)).devices).flat(),d=all.find(x=>x.name===process.argv[1]);if(!d){console.error("No simulator named "+process.argv[1]+". Available: "+all.map(x=>x.name).join(", "));process.exit(1)}console.log(d.udid)' "$model")
xcrun simctl bootstatus "$phone" -b
xcrun simctl install "$phone" "$bundle"

running(){ xcrun simctl spawn "$phone" launchctl list | grep -q "$app"; }
xcrun simctl launch "$phone" "$app"
sleep 12
xcrun simctl io "$phone" screenshot screenshots/1-launch.png
running || { echo 'FAILED: the app closed after launch'; exit 1; }

xcrun simctl terminate "$phone" "$app"
xcrun simctl launch "$phone" "$app"
sleep 6
xcrun simctl io "$phone" screenshot screenshots/2-relaunch.png
running || { echo 'FAILED: the app closed after a relaunch'; exit 1; }
echo 'Launch and relaunch both work.'
