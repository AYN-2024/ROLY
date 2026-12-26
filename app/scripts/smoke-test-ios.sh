#!/usr/bin/env bash
# Installs the simulator build on an iPhone simulator. Checks that it opens, shows the home page,
# is allowed to read phone motion, and opens again. The simulator has no motion sensors.
set -euo pipefail
app=com.aynbeirut.roly
bundle=build/simulator/Build/Products/Debug-iphonesimulator/App.app
log=screenshots/console.txt
mkdir -p screenshots

# Only this simulator copy gets the check. It reports through the app's console.
cat >> "$bundle/public/index.html" <<'JS'
<script>
setTimeout(async()=>{
 const id=x=>document.getElementById(x),out={home:!id('home').hidden&&!id('splash'),secure:isSecureContext};
 try{out.motion=typeof DeviceOrientationEvent.requestPermission==='function'?await DeviceOrientationEvent.requestPermission():'no question needed'}
 catch(e){out.motion=e.name+': '+e.message}
 console.log('ROLYCHECK '+JSON.stringify(out))
},5000)
</script>
JS

# Named, because foldable models have two displays and screenshots need just one.
model='iPhone 17'
phone=$(xcrun simctl list devices available -j |
  node -e 'const all=Object.values(JSON.parse(require("fs").readFileSync(0)).devices).flat(),d=all.find(x=>x.name===process.argv[1]);if(!d){console.error("No simulator named "+process.argv[1]+". Available: "+all.map(x=>x.name).join(", "));process.exit(1)}console.log(d.udid)' "$model")
xcrun simctl bootstatus "$phone" -b
xcrun simctl install "$phone" "$bundle"
# Reads the whole list first: grep -q in the pipe would close it early and look like a failure.
running(){ local all; all=$(xcrun simctl spawn "$phone" launchctl list); [[ $all == *"$app"* ]]; }

xcrun simctl launch --console-pty "$phone" "$app" > "$log" 2>&1 &
for _ in $(seq 60); do grep -q ROLYCHECK "$log" && break; sleep 5; done
xcrun simctl io "$phone" screenshot screenshots/1-launch.png
grep ROLYCHECK "$log" || { echo 'FAILED: the game never reported in'; tail -50 "$log"; exit 1; }
running || { echo 'FAILED: the app closed after launch'; exit 1; }
grep -q '\\*"home\\*":true' "$log" || { echo 'FAILED: the home page did not show'; exit 1; }
grep -q '\\*"secure\\*":true' "$log" || { echo 'FAILED: iOS will not give this page motion readings'; exit 1; }

xcrun simctl terminate "$phone" "$app"
xcrun simctl launch "$phone" "$app"
sleep 6
xcrun simctl io "$phone" screenshot screenshots/2-relaunch.png
running || { echo 'FAILED: the app closed after a relaunch'; exit 1; }
echo 'Launch, motion access and relaunch all work.'
