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
cp docs/index.html docs/stil.css docs/veri.js docs/app.js docs/manifest.webmanifest docs/simge-180.png "$APP/Contents/Resources/web/"
codesign --force --deep --sign "$SIGN_ID" "$APP"
/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -f "$APP"
open "$APP"; echo "MAFutbol kuruldu."
