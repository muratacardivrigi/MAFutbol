#!/usr/bin/env bash
# MAFutbol: derle → paketle → sabit kimlikle imzala → aç
set -euo pipefail
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"; APP="/Applications/MAFutbol.app"
SIGN_ID="$(security find-identity -v -p codesigning | sed -n 's/.*"\(Apple Development: [^"]*\)".*/\1/p' | head -1)"
[ -n "$SIGN_ID" ] || { echo "HATA: imza kimliği bulunamadı"; exit 1; }
cd "$REPO"; swift build -c release
osascript -e 'if application "MAFutbol" is running then quit app "MAFutbol"' >/dev/null 2>&1 || true; sleep 1
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources/web"
cp .build/release/MAFutbol "$APP/Contents/MacOS/"; cp Info.plist "$APP/Contents/"; cp AppIcon.icns "$APP/Contents/Resources/"
cp docs/index.html docs/stil.css docs/veri.js docs/app.js docs/manifest.webmanifest docs/simge-180.png "$APP/Contents/Resources/web/"
codesign --force --deep --sign "$SIGN_ID" "$APP"
/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -f "$APP"
open "$APP"; echo "MAFutbol kuruldu."
