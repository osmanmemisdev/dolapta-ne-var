# Demo 0.7.0 — yedekleme ve pişirme oturumu

Uygulama hakkında → Yedekleme ve geri yükleme altında ürünler, kurtarılan ürün sayısı, favoriler, alışveriş listesi, haftalık plan ve anlatım tercihi JSON dosyasına kaydedilebilir. Android'de sistemin dosya seçicisi kullanılır; geniş depolama veya internet izni eklenmedi. Tarayıcıda dosya indirme/yükleme kullanılır.

Dosya en fazla 1 MB olabilir. Uygulama kimliği, şema sürümü, kayıt türleri ve sınırları kontrol edilir. Geri yükleme öncesi kayıt sayıları gösterilir; mevcut kayıtlar yalnızca açık değiştirme düğmesiyle değiştirilir. Yazma hatasında önceki anahtar değerleri geri yüklenmeye çalışılır. Dosya kişisel kayıtları açık JSON olarak içerir; kullanıcı kendi güvenli saklama yerini seçmelidir.

Aktif tarif, anlatım modu, porsiyon, adım ve sayaç durumu cihazda tutulur. Çalışan sayaç bitiş zamanı üzerinden yeniden hesaplanır; duraklatılan sayaç kalan süresini korur. Özet ekranından devam edilebilir. Oturumu bitir düğmesi kaydı kaldırır; başka bir tarif/anlatım başlatılması önceki oturumun yerini alır. Aktif oturum dışa aktarılan yedeğe dahil edilmez. Uygulama kapalıyken sesli alarm veya sistem bildirimi yoktur.

## Doğrulama

- Üretim web derlemesi ve Android demo derlemesi geçti.
- Dört ekran genişliğinde takvim, form, haftalık plan ve telif menüsü akışları geçti.
- Tarayıcıda altı veri grubunun dışa aktarılması; önizleme/iptal; geri yükleme ve yenilemede kalıcılık; bozuk JSON, bilinmeyen şema, geçersiz fotoğraf ve büyük dosya reddi; yazma hatasında geri dönüş geçti.
- Tarayıcıda adım/porsiyon/anlatım ve çalışan/duraklatılan/dolmuş sayaç geri yükleme, sıfırlama, oturum sonlandırma ve bozuk oturum reddi geçti.
- API 37 Android emülatöründe sistem dosya seçicisiyle gerçek dosyaya kaydetme/okuma; önizleme, değiştirme, iptal ve kalıcılık geçti.
- Android'de force-stop/yeniden açılışta çalışan sayacın geçen süreyi hesaba katması, duraklatılmış sayacın korunması ve oturum sonlandırma geçti.
- 10 Android güvenlik/gezinme kontrolü, 12 web güvenlik senaryosu ve statik APK incelemesi geçti. npm audit: 0 bilinen açık.

Testler: `node scripts/backup-timer-probe.mjs`; ardından derlenmiş APK test emülatörüne yüklüyken `python scripts/android-backup-timer-probe.py`. Android testi, ilk testin oluşturduğu `demo/backup-timer-review/roundtrip.json` örneğini kullanır ve yalnızca ayrı test emülatöründeki örnek verileri değiştirir.

Makine tarafından okunabilir sonuç: [verification-0.7.0.json](verification-0.7.0.json). Fiziksel telefon ve minimum desteklenen Android 8/API 26 testi henüz yapılmadı. Demo geliştirme anahtarıyla imzalıdır; önceki aynı imzalı demoyu kaldırmadan üzerine kurun. Testler eksiksiz güvenlik/cihaz uyumluluğu garantisi değildir.
