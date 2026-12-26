# Kora

**Aynı ekranda iki farklı dünya.**

Kora; mesajlaşma ve sosyal paylaşımları, ortak avatar kimliğiyle kullanılan 3D sosyal oyun ve yaşam simülasyonu dünyasıyla birleştirmeyi hedefler.

## İlk web prototipi
- Animasyonlu Kora logosu, premium giriş/kayıt ekranı; e-posta, kullanıcı adı, şifre göster/gizle ve şifre sıfırlama bilgilendirmesi (yerel demo; gerçek kimlik doğrulama değildir)
- Hibrit ana ekran: hikâyeler, topluluk akışı, hızlı sohbetler ve Kora dünyalarına kısayollar
- Masaüstünde sol kenar menüsü, telefonda sabit alt menü; Ana Sayfa, Dünyalar, Sohbet, Arkadaşlar, Bildirimler, Oyunlar, Yaşam ve Profil erişimi
- Kora City keşif ekranı
- Tek avatarın profil, şehir ve yaşam ekranlarında kullanılması
- Kora Life yaşam simülasyonu arayüzü: meslek seçimi, görev ödülü, oyun içi bakiye, ev ve araç satın alma akışı
- Kora Rush Go Kart yarış başlatma demosu
- Kora Memory hafıza oyunu
- Kora Moments hikâye görüntüleyicisi: tam ekran görünüm, hikâyeler arası ileri/geri geçiş, klavye kontrolleri ve mobil uyum
- Dairesel olmayan, dikey kare hikâye kartları; profil ayarından hikâyelerde avatar veya profil fotoğrafı kullanma tercihi
- Durum paylaşımı (yalnızca açık oturumda; paylaşılan yazılı durum kendi hikâye kartına da eklenir)
- Sohbet arayüzü prototipi: sohbet listesi, arama/filtre, birebir ve grup görünümü, yerel demo mesaj gönderimi
- Sesli/görüntülü arama ekranı prototipi ve arama kontrolleri
- Arkadaş listesi, arkadaşlık isteği gönderme/kabul etme/yoksayma arayüzü (yerel demo)
- Bildirim merkezi, okunmamış sayacı ve okundu işaretleme etkileşimleri (yerel demo)
- Profil görünürlüğü, çevrim içi durum ve arkadaşlık isteği gizlilik kontrolleri (yerel demo)
- Açık/koyu tema geçişi için temel arayüz uyarlamaları
- Telefon, tablet ve masaüstü uyumlu arayüz
- Giriş ekranında küçük ekranlara uyarlanan tek kolon düzeni, masaüstünde tanıtım + giriş kartı yerleşimi ve hareket azaltma erişilebilirlik tercihi

## Ürün yönü
- Serbest keşfedilebilir şehir / açık dünya yaşam alanı.
- Meslekler ve görevler yoluyla oyun içi ilerleme.
- Ev edinme ve kişisel yaşam alanı oluşturma.
- Araç edinme, garaj ve sürüş deneyimi.
- Aynı Kora avatarı sosyal alanlarda, yaşam simülasyonunda ve mini oyunlarda kullanılır.
- Go Kart, Memory ve ileride eklenecek diğer mini oyunlar aynı Kora hesabı ve avatarıyla çalışır.
- 3D dünya hedefi: yarı gerçekçi görsel stil ve üçüncü şahıs kamera.
- Önce tek oyunculu oynanabilir dikey dilim; altyapı olgunlaştıkça çevrim içi ve çok oyunculu özellikler.

## Çalıştırma
`index.html` dosyasını tarayıcıda açın. Harici kütüphane veya derleme adımı gerekmez.

## Yerel tercih kaydı

- Açık/koyu tema, seçilen avatar, hikâye kimliği tercihi ve profil gizlilik anahtarları aynı tarayıcıda yenileme sonrası korunur.
- Bu kayıt yalnızca cihazın tarayıcı depolamasındadır; başka cihazlara senkronize edilmez. Parola veya profil fotoğrafı saklanmaz. Gerçek hesap/veritabanı altyapısının yerine geçmez.

## Önemli prototip sınırı
Bu depo şu anda arayüz/etkileşim prototipidir. Yaşam ekranındaki bakiye, meslek, ev ve araç işlemleri yalnızca tarayıcı oturumu içindeki demodur; kalıcı kayıt veya gerçek çevrim içi ekonomi değildir. Go Kart tur süresi de görsel prototip sonucudur, fizik tabanlı sürüş değildir. Gerçek 3D açık dünya, karakter hareketi, araç fiziği, ev içleri, görev sistemi, gerçek hesaplar, kalıcı ve gerçek zamanlı mesajlaşma, medya yükleme, gerçek ses/video aramaları ve çok oyunculu sunucu altyapısı henüz geliştirilmelidir. Sohbet, arama, arkadaşlık, bildirim ve profil gizlilik ekranları şu aşamada yalnızca ön yüz prototipidir; örnek kişiler, istekler ve mesajlar gerçek kullanıcılara bağlı değildir. Bu kontroller sunucuya kaydedilmez. Gerçek şifre girilmemelidir.


## İlk kayıt karşılama akışı

- İlk kayıt sonrası animasyonlu Kora karşılama ekranı ve 5 adımlı başlangıç akışı.
- Kullanıcı adı belirleme, hazır avatar seçimi ve ilgi alanı kartları.
- Kora ana ekranına geçiş ve başlangıç deneyimi.
- Bu akış prototip oturumunda çalışır; kullanıcı profili ve seçimler henüz sunucuya kaydedilmez. 3D avatar sahnesi görsel bir arayüz konseptidir, gerçek zamanlı 3D karakter değildir.


## İlk giriş özellik turu

Yeni kayıt ve başlangıç akışından sonra 7 bölümlü ürün turu gösterilir: Keşfet, Sohbet, Arkadaşlar, Bildirimler, Oyunlar, Yaşam ve Profil. Her adım ilgili bölümün nerede bulunduğunu ve ne işe yaradığını açıklar. Tur atlanabilir; mevcut hesapla normal girişte tekrar gösterilmez. Turdaki bazı özellikler henüz prototip açıklamasıdır ve gerçek sunucu/3D altyapısı gerektirir.


## Hibrit ana ekran ve gezinme

- Yeni ana sayfa sosyal alanı ve oyun/yaşam dünyalarını tek ekranda birleştirir.
- Hikâyeler alanı, örnek arkadaş durumlarına ve durum eklemek için profile geçişe görsel erişim sağlar.
- Hızlı sohbet kartları sohbet bölümüne yönlendirir; Kora City, Kora Life ve oyun kartları ilgili prototip ekranlarını açar.
- Menü masaüstünde sol kenarda, telefonda ekranın altındadır. Hesap/tema kontrolleri küçük ekranlarda üst köşede kalır.
- Hikâyeler ve akış içeriği örnek arayüz verisidir; gerçek arkadaş gönderileri veya sunucu senkronizasyonu değildir.


## Kora Moments hikâyeleri

- Ana sayfadaki Ece, Mert ve Deniz hikâye kartları dokunulduğunda tam ekran görüntüleyici açılır.
- Görüntüleyicide önceki/sonraki hikâyeye geçiş, kapatma düğmesi ve masaüstünde sol/sağ ok ile Escape klavye kontrolleri bulunur.
- Ana sayfadaki Durum ekle kısayolu durum alanına götürür. Yazılı durum paylaşıldığında akışa ve kişisel hikâye şeridine eklenir.
- Hikâye içerikleri örnek veridir ve yalnızca açık prototip oturumunda çalışır. Fotoğraf/video yükleme, gerçek arkadaş içerikleri ve sunucu senkronizasyonu henüz bağlı değildir.


## Hikâye kartı ve kimlik tercihi

- Hikâye şeridi dairesel profil halkaları yerine dikey, köşeleri yuvarlatılmış kare kartlar kullanır; kullanıcı adı kartın altında görünür.
- Profil > Hikâye görünümü bölümünde kullanıcı, yeni hikâyelerinde Kora avatarını veya profil fotoğrafını göstermeyi seçebilir.
- Profil fotoğrafı seçimi bu prototipte cihazdan görsel seçerek yerel önizleme sağlar. En fazla 5 MB görsel kabul edilir; dosya sunucuya yüklenmez ve sayfa/oturum yenilendiğinde kalıcı olarak saklanmaz.
- Fotoğraf seçilmemişse profil fotoğrafı seçeneğinde güvenli biçimde avatar kullanılır. Tercih ve görsel gerçek hesap altyapısı bağlanana kadar yalnızca geçerli prototip oturumundadır.


## Kora Moments: medya, tepkiler ve görüntüleyenler

- Hikâye oluşturucu; fotoğraf veya video seçimi, yerel önizleme ve 180 karakterlik açıklama alanı sunar. Dosya boyutu 20 MB ile sınırlandırılmıştır.
- Hikâye görüntüleyicide emoji tepkileri ve avatar temalı sticker tepkileri bulunur. Tepkiler yalnızca prototip oturumunda gösterilir.
- Kendi hikâyelerinde örnek görüntüleyenler ve tepki özetleri için ayrı bir görüntüleyenler ekranı açılır.
- Önemli prototip sınırı: medya dosyaları cihazda geçici nesne URL'leriyle önizlenir; sunucuya yüklenmez ve kalıcı değildir. Görüntüleyen/tepki listesi örnek veridir. Gerçek paylaşım, arkadaşlara dağıtım, kalıcı medya saklama ve gerçek görüntüleyen kayıtları için kimlik doğrulama, depolama ve veritabanı bağlantısı gerekir.


## Avatar sticker stüdyosu

- Profil alanında avatar sticker stüdyosu bulunur. Mutlu, şaşkın, üzgün, alkış, dans, selam, sevgi ve havalı olmak üzere sekiz ifade seçilebilir.
- Seçili avatar ifadesi canlı önizlemede gösterilir ve kullanıcının seçtiği avatar değiştiğinde stüdyo da güncellenir.
- Seçilen sticker açık sohbete demo mesajı olarak gönderilebilir veya hikâye görüntüleyicide tepki olarak kullanılabilir.
- Sticker görselleri bu aşamada emoji tabanlı prototip tasarımlardır; gerçek çizilmiş/animasyonlu avatar varlıkları ve sunucu üzerinden senkronizasyon henüz bağlı değildir.


## Boyutlu ve animasyonlu avatar sticker çizimleri

- Önceki emoji kartları yerine Kora astronot estetiğinde, SVG tabanlı katmanlı avatar çizimleri kullanılır. Kask camı, ışık yansımaları, gövde ve yüz ifadeleri ayrı vektör katmanlarıdır.
- Mutlu, şaşkın, üzgün, alkış, dans, selam, sevgi ve havalı ifadeler için farklı CSS animasyonları bulunur.
- Sticker önizlemesi seçili avatar temasına göre renk değiştirir; sohbet mesajında görsel sticker olarak gösterilir.
- Bu sürüm gerçek zamanlı 3D model değildir; harici 3D motor veya model dosyası gerektirmeyen, 3D görünümlü animasyonlu vektör sticker prototipidir.

## Güncel prototip iyileştirmeleri

- PWA manifesti ve uygulama ikonu eklendi; desteklenen tarayıcılarda ana ekrana kurulabilir.
- Service worker ile uygulama kabuğu ilk başarılı çevrim içi ziyaretin ardından tekrar ziyaretlerde çevrimdışı açılabilir.
- Sohbet demo mesajları ve Kora Life demo ilerlemesi (bakiye, seçilen meslek, ev ve araç) aynı tarayıcıda yerel olarak saklanır.
- Evcil hayvan sahiplenme, aktif dost, köpek adı ve etkileşim sayaçları cihazdaki yerel depolamada tutulur.
- Bu kayıtlar yalnızca aynı tarayıcı/cihaz içindir; hesaplar arasında senkronizasyon veya sunucu yedeği değildir.

## Hâlâ gerçek servis gerektirenler

Kimlik doğrulama, arkadaşlıkların ve mesajların kullanıcılar arasında iletilmesi, hikâye medyasının yüklenmesi, bildirim dağıtımı, ses/video aramaları ve çok oyunculu 3D dünya bu statik GitHub Pages prototipiyle tek başına sağlanamaz. Bunlar için güvenli bir backend, medya depolama ve uygun gerçek zamanlı/oyun sunucusu gerekir. Şu anki bakiye, sohbetler, arkadaşlar ve evcil hayvan etkileşimleri yerel prototip verileridir; gerçek kullanıcılarla paylaşılmaz.
