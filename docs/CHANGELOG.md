# Changelog

## 0.1.0-stage2a — Android प्रोजेक्ट की नींव
जोड़ा गया:
- Gradle (Kotlin DSL) प्रोजेक्ट, पिन किए गए संस्करणों के साथ
- `MainActivity` + WebView + `WebViewAssetLoader`
- लोकल HTML/CSS/JS ढाँचा (`index.html`, `app.js`, `map-core.js`, `data-loader.js`)
- Leaflet 1.9.4 का hash-जाँचा हुआ fetch-script
- डेटा फ़ोल्डर संरचना, `manifest.json`, डेटा-स्कीमा दस्तावेज़
- Launcher icon (अस्थायी, सरल डिज़ाइन)

अभी नहीं है / जाँचा नहीं गया:
- कोई भौगोलिक डेटा (नक्शा जानबूझकर खाली)
- किसी असली फ़ोन पर परीक्षण बाकी है (Milestone 0 APK user के फ़ोन पर जाँची जा रही है)

## 0.1.0-milestone0 — पहला सफल CI Build
जोड़ा / सुधारा गया:
- `stage2a.zip` की फ़ाइलें repository के मुख्य फ़ोल्डर में extract की गईं (`README.md` सुरक्षित)
- `.gitignore` जोड़ा गया (build outputs, keystores, और build-time Leaflet assets को बाहर रखने के लिए)
- `.github/workflows/build-apk.yml` को repo root से build करने और `android-actions/setup-android@v3` के लिए अपडेट किया गया (हटाया गया `tools` पैकेज हटाकर `platform-tools`, `platforms;android-34`, `build-tools;34.0.0` सेट किए गए)
- GitHub Actions पर debug APK सफलतापूर्वक बनी (`Run 46221734038`) और `latest-apk` Release में publish हुई
