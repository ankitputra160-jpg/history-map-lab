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

## 0.3.0-milestone2-4 — State Explorer, Map Lab क्विज़, जिले और गंगा River Lab
जोड़ा गया:
- **Milestone 2 (State Explorer + Map Lab क्विज़)**:
  - `culture/state_explorer.json`: सभी 36 राज्य/UT के लिए पड़ोसी राज्य और परीक्षा-उपयोगी तथ्य
  - `quiz/quiz_items.json` + `js/quiz-lab.js`: 80 एक-राज्य वाले सवाल (राजधानियाँ, National Parks, झीलें, दर्रे, बाँध, बंदरगाह), सही/गलत राज्य हाइलाइट, व्याख्या कार्ड और `localStorage` Mistake Book
- **Milestone 3 (जिले — केवल सत्यापित सीमाएँ)**:
  - `districts/by_state/*.geojson` (921.7 KB कुल, 36 राज्य/UT में 641 Census 2011 जिले, DataMeet CC BY 4.0) — राज्य कार्ड से **"जिले देखें"** बटन द्वारा लोड होता है; 2011 के बाद बने नए जिलों पर साफ़ सूचना दिखती है
- **Milestone 4 (River Explorer — गंगा Pilot + 17 नदियाँ)**:
  - `rivers/india_rivers.geojson` (152.8 KB) व `rivers/ganga_pilot.json` (29.2 KB) — Natural Earth 10m (Public Domain CC0)
  - `js/river-lab.js`: गंगा नदी का Play/Pause/Replay/Speed (1x, 2x, 4x) एनीमेशन और 7 संगम/स्थान markers

## 0.2.0-milestone1 — 36 राज्य/UT का असली इंटरैक्टिव नक्शा
जोड़ा गया:
- 36 राज्य/UT की सत्यापित सीमाएँ (`india_states.geojson`, 265.4 KB; DataMeet `States/Admin2`, CC BY 4.0): 28 राज्य + 8 केंद्रशासित प्रदेश (लद्दाख अलग, जम्मू-कश्मीर अलग, तेलंगाना शामिल, दादरा-नगर हवेली और दमन-दीव एकीकृत)
- `map-layers.js`: राज्य व UT की अलग-अलग परतें (ऑन/ऑफ टॉगल), छोटे क्षेत्रों (चंडीगढ़, दिल्ली, गोवा, लक्षद्वीप, पुदुचेरी, DNHDD) के लिए बड़े tap-markers, और चयन हाइलाइट
- हिंदी/अंग्रेज़ी खोज (`searchInput`) और राज्य जानकारी-कार्ड (राजधानी, विवरण, स्रोत व लाइसेंस)
- `SOURCES.md`, `DATA_STATUS.md`, और `manifest.json` में `states` मॉड्यूल `verified` दर्ज

## 0.1.0-milestone0 — पहला सफल CI Build, कोड सुधार और फ्री Static API
जोड़ा / सुधारा गया:
- `stage2a.zip` की फ़ाइलें repository के मुख्य फ़ोल्डर में extract की गईं (`README.md` सुरक्षित)
- `.gitignore` जोड़ा गया (build outputs, keystores, build-time Leaflet assets, और `public-api/` को बाहर रखने के लिए)
- `.github/workflows/build-apk.yml` को repo root से build करने और `android-actions/setup-android@v3` के लिए अपडेट किया गया (हटाया गया `tools` पैकेज हटाकर `platform-tools`, `platforms;android-34`, `build-tools;34.0.0` सेट किए गए)
- `MainActivity.kt`: Android 5–6 (API 21–23) के लिए `shouldOverrideUrlLoading` fallback, `statusBarColor` को topbar (`#0F766E`) से मिलाया गया, और lifecycle `isInitialized` जाँच जोड़ी गई
- Web UI (`map-core.js`, `app.js`, `app.css`, `index.html`): भारत के लिए `maxBounds` और "भारत" Reset View बटन, पैनल को छुपाने/दिखाने (collapsible) की सुविधा, `अ+`/`अ-` फ़ॉन्ट आकार टॉगल, `HML.map` सहेजना, और `manifest.modules` जाँच जोड़ी गई
- फ्री Public Static JSON API ढाँचा (`scripts/build_api.py` + `.github/workflows/deploy-api.yml`): GitHub Pages के ज़रिए बिना API Key के मुफ्त `api/v1/manifest.json` और 13 मॉड्यूल endpoints
