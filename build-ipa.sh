#!/usr/bin/env bash
set -euo pipefail

echo "=== Building Veera_Kavya_G_PG_IPA.ipa (PGI Stay iOS) ==="

if [[ "$(uname -s)" != "Darwin" ]]; then
  echo "Error: Local IPA compilation requires macOS with Xcode installed."
  echo "Tip: Push this repository to GitHub to build Veera_Kavya_G_PG_IPA.ipa automatically via GitHub Actions (.github/workflows/build-ios-ipa.yml)."
  exit 1
fi

npm install --legacy-peer-deps
npm run build
npm install --legacy-peer-deps @capacitor/core @capacitor/cli @capacitor/ios

if [ ! -d "ios" ]; then
  npx cap add ios
fi
npx cap sync ios

if [ -f "ios/App/Podfile" ] && [ ! -d "ios/App/App.xcworkspace" ]; then
  (cd ios/App && pod install)
fi

PLIST="ios/App/App/Info.plist"
/usr/libexec/PlistBuddy -c "Set :CFBundleDisplayName 'PGI Stay'" "$PLIST" 2>/dev/null || \
  /usr/libexec/PlistBuddy -c "Add :CFBundleDisplayName string 'PGI Stay'" "$PLIST"
/usr/libexec/PlistBuddy -c "Set :NSLocationWhenInUseUsageDescription 'PGI Stay uses your location to discover verified PG hostels near you.'" "$PLIST" 2>/dev/null || \
  /usr/libexec/PlistBuddy -c "Add :NSLocationWhenInUseUsageDescription string 'PGI Stay uses your location to discover verified PG hostels near you.'" "$PLIST"

if [ -f "public/pwa-512x512.png" ] && [ -d "ios/App/App/Assets.xcassets/AppIcon.appiconset" ]; then
  ICON_TARGET=$(find ios/App/App/Assets.xcassets/AppIcon.appiconset -maxdepth 1 -name "*.png" | head -n 1)
  if [ -n "$ICON_TARGET" ]; then
    sips -z 1024 1024 public/pwa-512x512.png --out "$ICON_TARGET"
  fi
fi

cd ios/App
if [ -d "App.xcworkspace" ]; then
  xcodebuild \
    -workspace App.xcworkspace \
    -scheme App \
    -configuration Release \
    -sdk iphoneos \
    -destination "generic/platform=iOS" \
    -derivedDataPath build \
    CODE_SIGN_IDENTITY="" \
    CODE_SIGNING_REQUIRED=NO \
    CODE_SIGNING_ALLOWED=NO \
    build
else
  xcodebuild \
    -project App.xcodeproj \
    -scheme App \
    -configuration Release \
    -sdk iphoneos \
    -destination "generic/platform=iOS" \
    -derivedDataPath build \
    CODE_SIGN_IDENTITY="" \
    CODE_SIGNING_REQUIRED=NO \
    CODE_SIGNING_ALLOWED=NO \
    build
fi

APP_PATH=$(find build/Build/Products/Release-iphoneos -maxdepth 1 -name "*.app" | head -n 1)
rm -rf Payload
mkdir -p Payload
cp -R "$APP_PATH" Payload/
zip -r -y ../../Veera_Kavya_G_PG_IPA.ipa Payload
cd ../..

echo "Done! Output saved to: ./Veera_Kavya_G_PG_IPA.ipa"
