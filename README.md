# Dolapta Ne Var?

Dolabındaki ürünleri takip et, elindeki malzemelerle yemek keşfet ve haftalık menünü oluştur.

[Android demo APK indir](https://github.com/osmanmemisdev/dolapta-ne-var/releases/latest) · [Sürüm notları](CHANGELOG.md)

<img src="docs/screenshots/calendar.png" width="280" alt="Türkçe tarih seçici" /> <img src="docs/screenshots/recipes.png" width="280" alt="Dünya mutfağı tarifleri" />

## Özellikler

- 135 hazır yiyecek, 15 kategori; miktar, saklama yeri ve tüketim tarihi.
- 195 ülkeden toplam 213 tarif; dünya seçkisinde 170 gerçek fotoğraf. Doğrulanamayan 27 görsel yerine sade simge kullanılır.
- Yeni başlayanlar için açıklamalı adımlar; deneyimliler için kısa anlatım.
- Porsiyon ayarı, adım sayaçları, favoriler ve eksikleri alışveriş listesine ekleme.
- Haftalık yemek planı ve temaya uygun Türkçe takvim.
- Hesapsız, cihazda kayıt ve çevrimdışı kullanım.
- Parolayla şifreli dosyaya yedekleme, önizlemeli geri yükleme ve kaldığın pişirmeye devam etme.

## Android'de deneme

Releases bölümünden APK'yı telefonuna indirip aç. Mevcut aynı imzalı demoyu kaldırmadan üzerine güncelle. Uygulamayı kaldırmak veya verilerini temizlemek yerel kayıtları siler. Önce Uygulama hakkında bölümünden dosyaya yedek alabilirsin.

Android 8 ve üzeri desteklenir. Demo geliştirme anahtarıyla imzalanmıştır; mağaza sürümü değildir. Fiziksel telefon uyumluluğu cihaz bazında kontrol edilmelidir.

## Geliştirme

React, TypeScript, Vite ve Capacitor kullanılır. Güncel Node.js ve npm gerekir.

```sh
npm ci
npm run dev
```

```sh
npm run build
npm run preview
```

Android Studio ve Android SDK kurulu ortamda:

```sh
npm run android:sync
cd android
./gradlew assembleDemo
```

Windows'ta `gradlew.bat assembleDemo` kullanılır. APK `android/app/build/outputs/apk/demo/app-demo.apk` altında oluşur. Yerel SDK yolu `android/local.properties` dosyasında tutulur ve repoya eklenmez. Kendi derlemen farklı anahtarla imzalanırsa dağıtılan demonun üzerine kurulamabilir.

## Doğrulama ve veri

0.7.1 parolalı yedek sürümüdür. [Şifreli yedek kullanımı ve testleri](docs/ENCRYPTED_BACKUPS.md). Parola unutulursa yedek kurtarılamaz; eski açık JSON kopyalarını yeniden şifreli dışa aktarın. Android sistem dosya seçicisi, force-stop sonrası sayaç/kayıt kalıcılığı, dört mobil ekran genişliği, 10 Android kontrolü ve 12 web güvenlik senaryosu geçti. npm audit bilinen açık bildirmedi. [Sürüm ve test ayrıntıları](docs/RELEASE_0.7.0.md). Fiziksel telefon testi henüz yapılmadı. Uygulama kapalıyken sesli alarm verilmez. Güncel APK kanıtı Releases içindeki `verification.json` dosyasındadır.

Hesap, veritabanı, uzak API ve Android internet izni yoktur. Ürünler, listeler ve tercihler cihazda tutulur. Tarifler ev mutfağı yorumlarıdır; yaklaşık süreler ve ön hazırlıklar tariflerde belirtilir.

## Lisanslar

Kaynak kodunun hakları [LICENSE](LICENSE) dosyasındadır. Üçüncü taraf fotoğrafçıları ve medya lisansları [ATTRIBUTIONS.md](ATTRIBUTIONS.md) ve [görsel kaynakçasında](public/images/credits.md) korunur. Görsellerin kendi lisansları geçerlidir.
