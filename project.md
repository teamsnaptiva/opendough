# OpenDough

Mobil öncelikli, Türkçe ve İngilizce, açık kaynak hamur reçetesi ve deneme günlüğü. Hedef depo adı opendough. Bu dosya hem ürün tanımı hem de kodlama asistanı için başlangıç talimatıdır.

## Kodlama asistanına

Önce mevcut depoyu ve yerel talimatları incele. Mevcut çalışmaları koru. Boşsa doğrudan depo kökünde projeyi başlat. Bu belgenin tamamını uygula. Çalışmayı aşamalara bölebilirsin. İlk üç tarifte veya MVP aşamasında durma. Sadece plan yazıp durma. Her aşamada testleri çalıştır. Gerçekleşen işlemleri, eksikleri ve yayın durumunu bildir. Başka uygulamaların kodunu, metinlerini veya görsellerini kopyalama. Örnek veriler dışında kişisel kayıtları depoya ekleme.

## Zorunlu kullanıcı akışları

1. Kullanıcı ana ekrandan bir stil seçer. Aşağıdaki 22 tarifin tamamını kategori, arama ve filtrelerle sun. Türkçe varsayılan dil. Klavye erişimi, okunaklı kontrast, geniş dokunma alanları, sıcak krem zemin ve turuncu vurgular kullan.
2. Adet, beze gramajı, su, tuz, maya, şeker ve yağ oranları düzenlenebilir. 2, 4, 6 adet kısayolları ekle. Un miktarıyla veya hedef toplam hamurla çalış. Hesaplanan gramajları anında göster.
3. Kullanıcı “Hazırlamaya başla” ile büyük yazılı adım ekranına geçer. Dakika cinsinden süre, sıradaki adım ve başlat, duraklat, sürdür, adımı bitir kontrolleri olsun. Gecikince sonraki adım kullanıcının gerçek başlangıcından hesaplansın. Sayfa yenilenince kalan süreyi kayıtlı bitiş zamanından hesapla. Arka planda alarm garantisi verme.
4. Reçeteyi isimle kaydet. Düzenlemeyi yeni sürüm olarak sakla. Önceki sürümü değiştirme. İki sürümün gramaj ve yüzde farklarını yan yana göster. Adet değişikliğini oran değişikliğinden ayır.
5. Deneme kaydı reçetenin o andaki kopyasını, fiilen kullanılan miktarları, tarihi, fırın ve süreyi, notları, isteğe bağlı fotoğrafı, 1–10 arası puanı ve bir sonraki değişikliği içersin. Aynı hamurdan çıkan pizzalara ayrı malzeme ve tat notu girilebilsin. Boş puanı sıfır sayma.
6. Fotoğraflar dahil sürüm numaralı JSON yedeği ve geri yükleme, ayrıca okunaklı Markdown reçete dışa aktarımı ekle. İçe aktarılan veriyi doğrula, hatalı dosyada mevcut veriyi koru. Kayıt silmeden veya üzerine yazmadan önce onay al.

## Hesaplama ve üç referans testi

Fırıncı yüzdelerinde un her zaman %100. Her malzeme için gram = un × yüzde / 100. Hedef beze modunda un = adet × beze gramı / (1 + diğer yüzdelerin toplamı / 100). Ara hesaplarda yuvarlama yapma. Sıfır ve negatif adet, kesirli adet, sıfır un ve geçersiz sayıları engelle. Türkçe ondalık virgülü destekle.

| Ev tipi başlangıç örneği | Un | Su | Tuz | İnstant maya | Yağ | Şeker |
|---|---:|---:|---:|---:|---:|---:|
| P11 ev pizzası, elle | 300 g | 201 g | 6 g | 2 g | 0 g | 0 g |
| New York tarzı | 300 g | 189 g | 6 g | 2 g | 6 g | 3 g |
| Kapalı pide | 300 g | 186 g | 6 g | 2 g | 0 g | 0 g |

Bunlar ikişer adetlik, düzenlenebilir hızlı ev reçeteleri. Geleneksel standart veya doğrulanmış profesyonel formül olarak sunma. İç harçlar hamur ağırlığına girmez. Sabit maya yüzdesini uzun soğuk fermantasyona otomatik uygulama.

### P11 ev pizzası akışı

- İlk 185 g su, maya ve unla 5 dk karıştır. 15 dk dinlendir.
- Tuzu serp, kalan 16 g suyu iki seferde yedir. 10 dk yoğur.
- 20 dk dinlendir, 1 dk dört kenardan katla. Bir kez daha tekrarla.
- 20 dk dinlendir. 3 dk içinde iki bezeye ayır.
- Kapalı kapta yaklaşık 60–90 dk mayalandır. Süre sıcaklığa göre değişir. Bezeler rahat açılmalı.
- Hafif unla, fazla unu silkele. Kenarlarda 2 cm bırakarak elle aç. Tek pizzalık kapaklı fırında sıra gelene kadar diğer bezeleri kapalı tut. Cihazın kılavuzuna göre ön ısıt ve pişmeyi gözle kontrol et.

Su bölüşümünü toplam suya göre 185/201 ve 16/201 oranlarında ölçekle. Kalan suyu farktan hesapla. New York örneğinde şekeri ilk suya, yağı yoğurmanın sonuna ekle, tabanı eşit incelt. Pidede 5 dk karıştır, 15 dk bekle, 10 dk yoğur, 30 dk bekle, 1 dk katla, 30 dk bekle, 3 dk bezele, 45–60 dk mayalandır. İnce oval aç, tamamen pişirilip soğutulmuş kıymalı harçla kapat. Her stilin kendi şekillendirme adımlarını göster.

## Teknik uygulama ve yayın

- Yeni projede React, TypeScript, Vite, IndexedDB ve Vitest kullan. Paket kilidini kaydet. Hesaplama işlevleri arayüzden bağımsız olsun. Kullanıcı verisini cihazda tut. Sunucu, ücretli API veya üyelik gerektirme.
- Statik GitHub Pages proje sitesi hedefle. Vite base değerini depo adına göre ayarla. Alt dizindeki varlık yollarını ve yenilemeyi test et. Gerekirse hash routing kullan.
- GitHub Actions ile PR'larda test ve build, main dalında tüm yayın koşulları sağlandığında dist dizinini resmi Pages Actions ile dağıt. Gerekli Pages izinlerini sadece yayın işine ver. README içinde yerel kurulum, test, veri yedekleme ve Pages ayarını anlat.
- Önerilen lisans MIT. Lisans sahibini uydurma. Herkese açık yayından önce depo sahibini ve lisansı doğrula. Bu belge tek başına harici yayına yetki vermez.

## Kabul testleri

- 2 adet P11 ev pizzasında %67 su, %2 tuz, toplam 509 g ve beze başına 254,5 g. 4 adette 600 g un, 402 g su, 12 g tuz ve 4 g maya. 6 adette toplam 1527 g.
- Aynı reçetenin 4 g ve 6 g tuzlu sürümlerinde fark +2 g ve yaklaşık +0,67 yüzde puan. Eski deneme değişmemeli.
- Hazırlık süresi 155–185 dk. Adet artınca dinlenme süreleri katlanmamalı.
- 390 px genişlikte yatay taşma olmamalı. Yenileme sonrası kayıtlar ve sayaç korunmalı. JSON dışa ve içe aktarmada fotoğraf dahil kayıtlar aynı kalmalı.
- npm ci, npm test ve npm run build çalışmalı. Üretim çıktısını /opendough/ altında kontrol et. Çalıştıramadığın testleri açıkça belirt.

## OpenDough 1.0 • Tam teslim sözleşmesi

**No stubs. No TODOs. No placeholders.** Bu belgedeki tüm bölümler ilk genel yayın için zorunlu. Üç referans hesabı katalog sınırı değildir. İskelet, demo veya MVP teslimi kabul edilmez. Kapsamı sessizce daraltma. Uygulamayı sıfırdan geliştir, başka bir projenin arayüzünü kopyalama.

## Zorunlu katalog • 22 ayrı reçete

Her satır bağımsız, hesaplanabilir ve baştan sona uygulanabilir bir reçete olmalı. Ortak bileşenler kullan. Aynı formülü veya adımları farklı adlarla çoğaltma. Aşağıdaki sütun, her tarifte ayrıca doğrulanması gereken özelliği gösterir.

| Kod | Reçete | Özel işlem veya kontrol |
|---|---|---|
| P01 | Klasik Napoli | Elle açma, korunmuş kenar, ince merkez ve yüksek ısı profili |
| P02 | Napoli contemporanea / Canotto | Kademeli su, katlama ve yüksek kenar şekillendirme |
| P03 | New York | Yağlı hamur, dilim boyutu ve katlanabilir taban |
| P04 | New Haven | İnce oval açma ve taban kızarması |
| P05 | Detroit | Dikdörtgen tepsi, kenara peynir, sos sırası |
| P06 | Roma tonda | İnce açma, düşük hamur yükü, gevrek taban |
| P07 | Roma in teglia | Tepsi alanı, yüksek hidrasyon, katlama ve tepsi mayası |
| P08 | Chicago deep dish | Yüksek kenar, kalıp derinliği, dolgu sırası |
| P09 | Sicilya usulü | Kalın taban, yağlı tepsi ve son mayalanma |
| P10 | Calzone | Dolgu sınırı, kapatma ve iç pişme kontrolü |
| P11 | Üç saatlik ev pizzası | Yukarıdaki %67 reçete ve tek pizzalık fırın akışı |
| T01 | Trabzon kapalı kıymalı | Yukarıdaki %62 reçete, pişmiş harç ve mühürleme |
| T02 | Sürmene pidesi | Yuvarlak açma, yöresel peynir ve tereyağı |
| T03 | Bafra pidesi | İnce uzun kapalı biçim ve kıymalı iç |
| T04 | Açık Karadeniz pidesi | Kayık kenarı ve iç harç dağılımı |
| T05 | Lahmacun | Çok ince taban, harç gramajı ve güvenli pişirme |
| T06 | Ramazan pidesi | Tırnak deseni, yüzey karışımı ve susam |
| T07 | Bazlama | Tava modu, çevirme ve merkez kontrolü |
| T08 | Simit | Fitil, burgu, pekmez banyosu ve susam |
| B01 | Focaccia | Tepside dinlenme, çukurlama ve yüzey yağı |
| B02 | Ekşi mayalı köy ekmeği | Aktif ön maya, toplu fermantasyon, şekil ve kesik |
| B03 | Ciabatta | Islak hamur, nazik bölme ve buhar aşaması |

Her reçete TR ve EN olarak ad, açıklama, verim, un özelliği, tüm gramajlar, hidrasyon, maya türü, hedef sıcaklıklar, süre aralığı, görsel kıvam işaretleri, şekillendirme, gerekli ekipman, pişirme ve sorun giderme içersin. İç harç, yüzey ve hamur malzemelerini ayrı ölçekle. Sıfır malzemeli harç bölümü gösterme. İkişer adetlik referans hesapları P11, P03 ve T01 içindir. P11 ile P01'i karıştırma.

Her reçeteye gerçekten incelenmiş kaynak bağlantısı ve uyarlama notu ekle. Yöresel adlarda varsa tescil belgesini, gıda güvenliğinde yetkili kaynakları kontrol et. Kaynak gösteremediğin kesinlik iddialarını ve uydurma bağlantıları kullanma. Yazılım testinden geçen tarifi mutfakta denenmiş olarak etiketleme.

## Yöntem ve planlama

- Doğrudan hamur, kısmi biga, %100 biga, poolish ve ekşi maya hesaplarını ayrı uygula. Yoğurmasız çalışma ve soğuk fermantasyon ayrı seçeneklerdir. Her yöntemin en az bir uyumlu reçetede çalışan tam akışı olmalı. Uyumlu kombinasyonları veri ve gerekçeyle tanımla. Uygun olmayan seçimde nedenini açıkla. Seçim yalnızca etiket değiştirmemeli.
- Ön mayadaki toplam un ve suyu nihai miktardan düş. Ön maya yüzdesinin paydası toplam undur. Yaş, instant ve aktif kuru maya için dönüşüm varsayımlarını belirt. Ekşi maya için besleme oranı ve hidrasyon verisini kullan. Ön maya, dinlenme ve son mayalanma adımlarını ayrı göster. Eksi kalan suyu ve çelişkili girdileri reddet.
- Şimdi başla ve servis saatinden geriye planla seçeneklerini destekle. Aktif süre, bekleme ve toplam süreyi ayır. Ön ısıtmayı paralel planla. Tarih değişimi, gecikme, cihaz kapasitesi ve son turu hesaba kat. Mümkün olmayan hedefte uygulanabilir en erken aralığı göster. Sıcaklık ve süre varsayımlarını görünür kıl.
- Fırın profilleri oluşturma, düzenleme, silme ve tekrar kullanım. Ev fırını, tek pizzalık kapaklı cihaz, taş tabanlı fırın ve tava. Kullanıcı çap, alan, azami sıcaklık ve kapasite girer. Karaca adı tek başına sıcaklık belirlemez. Sığmayan ürünlerde boyut veya adet öner. Dikdörtgen ve dairesel alan ile g/cm² üzerinden ölçeklemeyi destekle.

## Kişisel mutfak

- Ana ekranda gerçek kayıt sayısı, favoriler, son pişirimler ve devam eden zamanlayıcı. İlk açılışta kullanıcıyı ilk reçeteye götür. Sahte kayıt, puan, fotoğraf ve istatistik yok.
- Reçete oluşturma, düzenleme, arşivleme, arama, favorileme, eski sürümden dallanma ve geri alma. Sürümün ebeveynini ve değişiklik notunu koru. Geri alma yeni sürüm üretir.
- Deneylerde hedef değişken, beklenen sonuç ve gözlem. İki gerçek pişirimi yan yana fotoğraf, formül, süre, sıcaklık, fırın, un, lezzet, taban, gözenek, esneklik ve açma puanlarıyla karşılaştır. Tarih ve stil filtreli grafikler, örnek sayısı ve erişilebilir tablo sun. Korelasyonu neden olarak gösterme.
- Un arşivi ve malzeme fiyatları. Marka, protein, biliniyorsa W, paket miktarı, birim ve para birimi. W değerini proteinden uydurma. Hamur, iç harç, toplam ve porsiyon maliyetini hesapla. Eksik fiyatı belirt, farklı para birimlerini otomatik toplama.
- Fotoğrafları cihazda sıkıştır, yönünü koru, depolama hatalarını veri kaybetmeden yönet. JSON tam yedek ve Markdown reçete içe/dışa aktarımı. Kendi Markdown çıktısını geri okuyabilsin. Önizleme, çakışma çözümü ve geçersiz dosyada geri dönüş zorunlu.
- PWA çevrimdışı kullanım, koyu/açık/sistem teması, TR/EN dil seçimi, yerel sayı biçimi ve erişilebilirlik. Ağ olmadan ilk başarılı yüklemenin ardından katalog, fotoğraflar, kayıt ve sayaç çalışmalı. Güncelleme eski kayıtları silmemeli. Veri kaybı riskini ve yedeklemeyi açıkla.

## Yayın kapıları

1. Katalog testi sabit 22 kodun her birini, çevirileri, farklı akışları ve geçerli kaynak alanlarını kontrol eder. Her reçete için tarayıcıda seç → ölçekle → adımları tamamla → kaydet → yenile → geri aç testi çalışır. Her desteklenen yöntem için malzeme dengesi ve çizelge testi gerekir.
2. 1000 g toplam un ve %70 suyla %100 biga (%45 su) testinde finalde 0 g un ve 250 g su kalır. %30 poolish (%100 su) testinde 700 g un ve 400 g su kalır. 200 g eşit un ve su içeren ekşi maya için 900 g un ve 600 g su kalır.
3. 320, 390, 768 ve 1440 px ekranlarda, Chromium ve WebKit ile iki dil ve iki temayı kontrol et. Klavye, odak, kontrast, ekran okuyucu etiketleri ve otomatik erişilebilirlik testleri uygula. Başarısız veri aktarımı, kota dolması, sayaç gecikmesi, çevrimdışı yeniden açma ve sürüm geçişi senaryolarını çalıştır.
4. Üretim kodunda göstermelik veri, boş işlev, sabit başarı sonucu, çalışmayan düğme, yarım çeviri, örnek görsel yerine boş kutu, “yakında” ekranı ve ertelenmiş iş işaretleri yasak. Test verisi yalnızca testlerde. CI taraması bağımlılıkları, üretilmiş dosyaları ve bu şartnameyi dışarıda tutmalı. Atlanan, kapatılan veya hatayı gizleyen testlerle geçiş verme.
5. npm ci, npm run lint, npm run typecheck, npm test, npm run build ve npm run test:e2e komutlarını tanımla ve CI içinde çalıştır. Üretim paketini gerçek proje alt yolunda test et. Yetkili yayın sonrası canlı URL, varlıklar, derin bağlantılar ve çevrimdışı yeniden açmayı doğrula.
6. README, kurulum, veri biçimi, katkı rehberi, lisans ve gerçek ekran görüntüleri teslim edilsin. Her gereksinimi uygulama dosyası, test ve gerçek sonuç ile eşleyen kabul raporu oluştur. Çalıştırılmamış testleri geçti olarak işaretleme. Başarısız kontrolleri düzeltip tekrarla. Gerçek dış bağımlılık veya izin engeli varsa açıkça bildir ve tam teslim iddiasında bulunma.
