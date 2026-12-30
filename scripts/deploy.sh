#!/usr/bin/env bash
# MAFutbol: derle → paketle → sabit kimlikle imzala → aç
set -euo pipefail
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"; APP="/Applications/MAFutbol.app"
SIGN_ID="$(security find-identity -v -p codesigning | sed -n 's/.*"\(Apple Development: [^"]*\)".*/\1/p' | head -1)"
[ -n "$SIGN_ID" ] || { echo "HATA: imza kimliği bulunamadı"; exit 1; }
cd "$REPO"
# Sürüm yazısı: yalnız kaydedilmemiş değişiklik varken yenilenir, boşuna fark çıkmaz.
if [ -n "$(git status --porcelain -- docs Sources)" ]; then
  S="$(LC_ALL=tr_TR.UTF-8 date '+%-d %B %H.%M')"; sed -i '' "s/^const SURUM = .*/const SURUM = '$S';/" docs/app.js
  grep -q "^const SURUM = '$S';" docs/app.js || { echo "HATA: sürüm yazılamadı"; exit 1; }
fi
swift build -c release
osascript -e 'if application "MAFutbol" is running then quit app "MAFutbol"' >/dev/null 2>&1 || true; sleep 1
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources/web"
cp .build/release/MAFutbol "$APP/Contents/MacOS/"; cp Info.plist "$APP/Contents/"; cp AppIcon.icns "$APP/Contents/Resources/"
cp docs/index.html docs/stil.css docs/veri.js docs/tenis-veri.js docs/tenis-foto.js docs/tenis.js docs/app.js docs/manifest.webmanifest docs/simge-180.png "$APP/Contents/Resources/web/"
cp docs/foto/*.jpg "$APP/Contents/Resources/web/"   # uygulama yalnız düz dosya adı sunar
codesign --force --deep --sign "$SIGN_ID" "$APP"
/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -f "$APP"
open "$APP"
# Günlük takvim denetimi: her gün 09:00'da ve oturum açılınca (Mac uykudaysa uyanınca).
AD="app.mafutbol.takvim"; P="$HOME/Library/LaunchAgents/$AD.plist"; mkdir -p "$HOME/Library/LaunchAgents" "$HOME/Library/Logs"
cat > "$P" <<PL
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>$AD</string>
<key>ProgramArguments</key><array><string>$APP/Contents/MacOS/MAFutbol</string><string>--arkaplan</string></array>
<key>AssociatedBundleIdentifiers</key><string>app.mafutbol</string>
<key>RunAtLoad</key><true/>
<key>StartCalendarInterval</key><dict><key>Hour</key><integer>9</integer><key>Minute</key><integer>0</integer></dict>
<key>StandardOutPath</key><string>$HOME/Library/Logs/MAFutbol.log</string>
</dict></plist>
PL
plutil -lint -s "$P"; launchctl bootout "gui/$(id -u)/$AD" 2>/dev/null || true; sleep 1; launchctl bootstrap "gui/$(id -u)" "$P"
echo "MAFutbol kuruldu."
