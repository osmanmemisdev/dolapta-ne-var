# Android demo doğrulaması — 0.6.0

Yayınlanan APK değiştirilmeden test edildi. 10 Android kontrolü ve aşağıdaki cihaz akışları geçti. Fiziksel telefon testi henüz yapılmadı; bu sonuçlar bütün cihazlarda uyumluluk veya eksiksiz güvenlik garantisi değildir.

## Test ortamı ve emülatör düzeltmesi

- Android API 37.0, x86_64 Google Play imajı; Emulator 37.3.10, Windows WHPX.
- Ayrı AVD: `Dolapta_Recovery_API37`; 4 CPU, 4096 MB RAM, 720×1280 / 320 dpi.
- Host OpenGL; Vulkan ve snapshot kullanımı kapalı, Europe/Istanbul saat dilimi.
- Google Play servisleri ve Play Store son testlerde açık. Root yetkisiyle test yapılmadı; çağıran `uid=2000(shell)`.

Eski AVD'de sistem arayüzü yanıt vermiyor ve WebView ilk açılışta Google yazı tipi sağlayıcısını bekliyordu. Ayrı, daha düşük çözünürlüklü AVD oluşturuldu. Başlatıcı artık boşluk içeren SDK ayarlarını metin değişimiyle kaçırmıyor; donanım değerlerini açıkça yazıyor. Test aracı, soğuk WebView açılışındaki geçici boş erişilebilirlik ağacını sınırlı sayıda yeniden deniyor ve küçük ekranda menünün örttüğü düğmelere basmadan kaydırıyor.

Servisler tanı sırasında geçici kapatılıp tekrar açıldı. Son kontrol, Google servisleri açıkken tam emülatör kapatma/açma sonrasında geçti. Kullanıcının mevcut sanal cihazı ve telefon verileri değiştirilmedi.

## Geçen kontroller

- APK açılışı ve ana ekran; Android klavyesi, panel/sayfa/ana ekran geri tuşu akışı.
- `run-as` ile uygulama kimliğine geçiş ve özel dizin okuma reddi.
- Dış FileProvider okuması ve dizin dışına çıkma denemesinin reddi.
- WebView geliştirme soketinin kapalı olması; yabancı URL niyetinin paketli sayfayı değiştirememesi.
- Kontrol edilen uygulama günlüklerinde fatal/uncaught hata görülmemesi.
- Türkçe takvimde Bugün seçimi; ürün kaydı ve kapatıp açınca kalıcılık.
- Klavye açıkken görünür kayıt düğmesi; otomatik sebze kategorisi ve kalıcılık.
- 213 tarif / 195 ülke; iki anlatım modu, 5/18/35 dakikalık sayaçların ilgili adımlarda bulunması ve tercih kalıcılığı.
- Yeni Samoa tarifinin fotoğrafı ve 28 ek görselin APK içindeki dosya baytları.
- Tam AVD yeniden başlatmasında Avokado ve Brokoli'nin korunması; sistem ANR kaydı olmaması.
- Kurulu APK baytlarının yayınlanan dosyanın SHA-256 değeriyle eşleşmesi.

Bu sayaç kontrolleri 35 dakika beklenen uzun süreli bir pişirme testi değildir; ilgili sürelerin doğru adımlara bağlanmasını doğrular.

## Tekrar çalıştırma

Windows'ta Android SDK/API 37.0 Google Play imajı ve Python gerekir. Önce README'deki Android derlemesini yapın. Komutları sırayla çalıştırın; aynı emülatörde eşzamanlı UI testi çalıştırmayın.

```powershell
.\scripts\start-android-test-emulator.ps1
python scripts/android-boot-wait.py
python scripts/android-security-probe.py --install --apk android/app/build/outputs/apk/demo/app-demo.apk
python scripts/android-calendar-probe.py
python scripts/android-food-entry-probe.py
python scripts/android-world-recipes-probe.py
python scripts/android-recipe-photo-probe.py
```

Sonrasında test emülatörünü normal biçimde kapatıp aynı başlatıcıyla açın; açılış bekleyicisinin ardından `python scripts/android-restart-probe.py` çalıştırın. Bu son kontrol, önceki testlerin eklediği iki ürünü doğrular.

Makine tarafından okunabilir sonuçlar: [android-verification.json](android-verification.json). Releases içindeki `verification.json` güncel sonuçtur; `verification-initial.json` ilk yayındaki tamamlanmamış test kaydını korur.
