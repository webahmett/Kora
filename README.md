# Kora

**Aynı ekranda iki farklı dünya.**

Kora, arkadaşlık, sohbet ve sosyal paylaşım odaklı bir uygulamadır. Oyun projeleri Kora'dan ayrıdır; Kora'da oyun alanı veya avatar sistemi bulunmaz.

## Uygulama

- Supabase Auth ile e-posta ve şifre üzerinden kayıt/giriş
- Oturumun yenileme sonrasında geri yüklenmesi
- Profil bilgileri ve isteğe bağlı profil fotoğrafı
- Kullanıcı adıyla arkadaş bulma ve arkadaşlık istekleri
- Arkadaşlar arasında birebir sohbet ve grup konuşması altyapısı
- Mesajların Supabase Realtime üzerinden güncellenmesi
- Fotoğraf/video gönderileri ve 24 saatlik hikâyeler için medya depolama
- Hikâye görüntüleme ve tepki kayıtları
- Açık/koyu tema ve profil gizlilik ayarları
- Yetkili yönetici için hesap arama ve mavi tik verme/kaldırma
- Mobil, tablet ve masaüstüne uyumlu arayüz
- PWA manifesti ve çevrimdışı kabuk önbelleği

## Altyapı

- Ön yüz: HTML, CSS ve JavaScript
- Kimlik doğrulama, veritabanı, depolama ve gerçek zamanlı mesajlar: Supabase
- Yayın: GitHub Pages, `main` dalına gönderilen değişikliklerle GitHub Actions

## Güvenlik notları

- Tarayıcıda yalnızca Supabase publishable key kullanılır; service-role/secret key kullanılmaz.
- Şifreler uygulama tarafından okunmaz veya yönetim ekranında gösterilmez.
- Yönetici işlemleri veritabanındaki yönetici kaydı ve sunucu tarafı yetki kontrolü ile korunur.
- Medya yüklemeleri kullanıcıya ait depolama klasörüyle sınırlandırılır.

## Yayın öncesi test

Gerçek mesajlaşma ve arkadaşlık akışının uçtan uca doğrulanması için en az iki ayrı kullanıcı hesabıyla test yapılmalıdır. Sesli/görüntülü arama, farklı cihazlar ve tarayıcı izinleriyle ayrıca doğrulanmalıdır. GitHub Actions dağıtımının başarılı olması, bu uçtan uca testlerin yerine geçmez.


## Android APK

The repository builds an Android debug APK with GitHub Actions on every push to `main`.
Open **Actions → Kora Android APK → latest successful run → Kora-Android-APK** to download it.
The APK uses the same Supabase backend as the web app; an internet connection is required for account, messaging, and media features.
