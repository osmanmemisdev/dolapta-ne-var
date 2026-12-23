# Parolalı yedekler — 0.7.1

Uygulama hakkında → Yedekleme ve geri yükleme ekranında en az 12, en fazla 128 karakter parola ve tekrarı girilir. Yeni dışa aktarmalarda yalnızca şifreli dosya üretilir. Parola dosyaya veya localStorage'a yazılmaz. Unutulan parola kurtarılamaz; parola yöneticisinde saklanmalıdır.

Web Crypto API'nin AES-256-GCM uygulaması kullanılır. Her yedek için yeni 16 bayt salt ve 12 bayt IV crypto.getRandomValues ile oluşturulur. Anahtar PBKDF2-HMAC-SHA-256 / 600.000 iterasyonla türetilir ve dışa aktarılabilir olarak oluşturulmaz. GCM etiketi 128 bittir; dosya sürümü için sabit ek doğrulama verisi kullanılır. Dosyanın algoritma/parametreleri, boyutları ve base64 alanları çözmeden önce sınırlandırılır; dosyadan alınan keyfi iterasyon sayısı çalıştırılmaz.

Kaynaklar: [Web Crypto](https://www.w3.org/TR/WebCryptoAPI/), [OWASP PBKDF2 yapılandırması](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html). Bu uygulama standart API entegrasyonudur; bağımsız kriptografik denetim veya güvenlik garantisi iddiası değildir.

Şifreli dosya sınırı 2 MB, açılan kayıt sınırı 1 MB. Doğru parola ve geçerli kayıtlar olmadan önizleme açılmaz. Geri yükleme yine açık değiştirme düğmesi gerektirir. Yanlış parolada kayıtlar değiştirilmez. Android sistem dosya seçicisi ve tarayıcı dosya akışı desteklenir.

0.7.0'ın eski açık JSON yedekleri içe aktarılabilir; ekranda şifresiz oldukları belirtilir. Eski dosyalar ve başka yerdeki kopyaları kendiliğinden şifrelenmez: geri yükleyip yeni şifreli yedek üretmek gerekir. Cihaz içindeki uygulama kayıtlarının saklanma biçimi ve aktif pişirme oturumunun yedeğe dahil edilmemesi değişmez. Uygulama kapalıyken sesli alarm yoktur.

Doğrulama: tarayıcı/Node Web Crypto uyumluluğu, parola tekrarı, yanlış parola, değiştirilmiş dosyanın reddi, geçersiz parametrelerin reddi, parolanın saklanmaması ve eski JSON uyumluluğu. Android emülatöründe şifreli dosyaya gerçek kaydetme, tarayıcıda üretilen dosyayı parola ile açma, önizleme/onay ve yeniden açılışta kalıcılık. Ayrıca 10 Android ve 12 web güvenlik kontrolü geçti. Fiziksel telefon/API 26 testi yapılmadı. [Kanıt](verification-0.7.1.json).
