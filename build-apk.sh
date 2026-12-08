#!/usr/bin/env bash
set -euo pipefail

echo "==> Installing Node dependencies..."
npm install --legacy-peer-deps

echo "==> Building PGI Stay production web bundle..."
npm run build

echo "==> Adding Capacitor Android project..."
npm install --legacy-peer-deps @capacitor/core @capacitor/cli @capacitor/android
if [ ! -d "android" ]; then
  npx cap add android
fi
npx cap sync android

echo "==> Copying & Registering Native Android Home Screen Widget & Safe-Area Activity..."
mkdir -p android/app/src/main/java/com/pgi/pgistay
mkdir -p android/app/src/main/res/layout
mkdir -p android/app/src/main/res/xml
cp android-widget/MainActivity.java android/app/src/main/java/com/pgi/pgistay/
cp android-widget/PGIStayWidgetProvider.java android/app/src/main/java/com/pgi/pgistay/
cp android-widget/widget_pgi_stay.xml android/app/src/main/res/layout/
cp android-widget/pgi_stay_widget_info.xml android/app/src/main/res/xml/
python3 -c '
p = "android/app/src/main/AndroidManifest.xml"
txt = open(p).read()
receiver = """
        <receiver android:name=".PGIStayWidgetProvider" android:exported="true">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data android:name="android.appwidget.provider" android:resource="@xml/pgi_stay_widget_info" />
        </receiver>
"""
if "PGIStayWidgetProvider" not in txt:
    txt = txt.replace("</application>", receiver + "\n    </application>")
    open(p, "w").write(txt)
'

echo "==> Building Veera_Kavya_G_PG_APK.apk via Gradle..."
cd android
chmod +x gradlew
./gradlew assembleDebug
cp app/build/outputs/apk/debug/app-debug.apk ../Veera_Kavya_G_PG_APK.apk

echo ""
echo "SUCCESS! APK generated at: $(pwd)/../Veera_Kavya_G_PG_APK.apk"
