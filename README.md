# AniLite

**Canlı site:** https://anilite-seven.vercel.app/
**GitHub:** https://github.com/alkan-burak/AniLite

## Sitenin amacı

AniLite, sade bir anime keşif ve takip sitesidir. Bu sezonun animelerine ve tüm zamanların en iyilerine göz atabilir, arama yapabilir, beğendiğin animeleri kendi listene ekleyip izlediğin bölümleri ve verdiğin puanları takip edebilirsin. Site yalnızca HTML, CSS ve JavaScript ile yazılmıştır; herhangi bir framework veya kütüphane kullanılmamıştır.

## Sayfalar

| Sayfa        | Dosya           | Açıklama                                                                                       |
| ------------ | --------------- | ---------------------------------------------------------------------------------------------- |
| Keşfet       | `index.html`    | Bu Sezon ve En İyiler sekmeleri, anime arama ve tür filtresi.                                  |
| Anime detayı | `anime.html`    | Seçilen animenin özeti, türleri, stüdyosu, puanı ve "Listeme ekle" düğmesi (`anime.html?id=`). |
| Listem       | `liste.html`    | Eklenen animeler; durum sekmeleri, bölüm sayacı, puanlama, sıralama ve liste içi arama.        |
| Takvim       | `takvim.html`   | Önümüzdeki 7 gün içinde yayınlanacak bölümler, gün gün ve canlı geri sayımla.                  |
| İletişim     | `iletisim.html` | JavaScript ile doğrulanan iletişim formu ve otomatik taslak kaydı.                             |

## Nasıl çalıştırılır

Canlı adresi açmak yeterlidir. Yerelde `index.html` dosyası doğrudan çift tıklanarak tarayıcıda açılabilir ( Verilerin gelmesi için internet bağlantısı gerekir.)

## Kullanılan API

- **AniList GraphQL API** (`https://graphql.anilist.co`, belgeler: https://docs.anilist.co). Anahtar gerektirmez; tüm istekler `fetch` ve `async/await` ile `POST` olarak gönderilir. Keşfet, arama, detay ve takvim verileri bu API'den gelir.

## Klasör yapısı

```
index.html, anime.html, liste.html, takvim.html, iletisim.html
css/style.css      Tek stil dosyası
js/theme-init.js   Kayıtlı temayı sayfa çizilmeden önce uygular
js/common.js       localStorage yardımcısı, tema, menü, durum kutusu, bildirim, ortak kart parçaları
js/api.js          fetch yardımcısı ve AniList istekleri
js/list.js         Liste verisi ve sıralama kuralları
js/home.js, js/detail.js, js/mylist.js, js/calendar.js, js/contact.js   Sayfa betikleri
img/               favicon.svg, hero.svg ve ekran görüntüleri
```

## Gereksinimlerin karşılandığı yerler

| Gereksinim                                                         | Dosya                                                                 | Satır                   |
| ------------------------------------------------------------------ | --------------------------------------------------------------------- | ----------------------- |
| En az 3 sayfa ve ortak gezinme menüsü                              | `index.html` (diğer 4 sayfada aynı menü)                              | 24                      |
| Anlamsal etiketler (header, nav, main, section, article, footer)   | `index.html`                                                          | 18, 24, 43, 44, 55, 104 |
| `article` (JS ile oluşturulan anime kartı)                         | `js/home.js`                                                          | 50                      |
| Meta viewport                                                      | `index.html`                                                          | 5                       |
| Doğrulama nitelikli form (`required`, `type="email"`, `minlength`) | `iletisim.html`                                                       | 55, 60, 75              |
| Görsellerde anlamlı `alt` metni                                    | `index.html` / `js/common.js`                                         | 21, 50 / 159            |
| Tek harici stil dosyası                                            | `css/style.css`                                                       | 1                       |
| CSS değişkenleri (`:root`)                                         | `css/style.css`                                                       | 1                       |
| Flexbox                                                            | `css/style.css` (`.header-inner`)                                     | 275                     |
| CSS Grid                                                           | `css/style.css` (`.anime-grid`, `.detail`, `.form-grid`, `.calendar`) | 596, 762, 925, 977      |
| Medya sorguları (640 px tablet, 1024 px masaüstü)                  | `css/style.css`                                                       | 1099, 1152              |
| Mobilde açılıp kapanan menü                                        | `css/style.css` / `js/common.js`                                      | 313, 319 / 80           |
| Geçiş ve animasyon                                                 | `css/style.css` (`.anime-card:hover`, `@keyframes spin`)              | 615, 1082               |
| `:hover` ve `:focus` durumları                                     | `css/style.css`                                                       | 111, 117, 561           |
| Harici JS, satır içi olay yok                                      | `js/*.js`                                                             | -                       |
| `click` olayı                                                      | `js/common.js`                                                        | 50                      |
| `submit` olayı                                                     | `js/contact.js`                                                       | 87                      |
| `input` olayı                                                      | `js/home.js`                                                          | 169                     |
| `change` olayı                                                     | `js/home.js`                                                          | 179                     |
| `createElement` ile dinamik içerik                                 | `js/home.js`                                                          | 50                      |
| Arama                                                              | `js/home.js` / `js/mylist.js`                                         | 169 / 126               |
| Filtreleme (tür)                                                   | `js/home.js`                                                          | 72                      |
| `classList` ile görünüm değiştirme (koyu tema, menü, sekmeler)     | `js/common.js` / `js/home.js`                                         | 51, 81 / 137            |
| `fetch` ve `async/await`                                           | `js/api.js`                                                           | 14, 17, 37              |
| Yükleniyor ve hata durumu                                          | `js/common.js`                                                        | 103                     |
| `localStorage` (tema, liste, sıralama, sekme, form taslağı)        | `js/common.js` / `js/list.js` / `js/contact.js`                       | 20, 52 / 7 / 72         |
| `preventDefault` ile form doğrulama                                | `js/contact.js`                                                       | 88                      |
| Hata mesajı ilgili alanın yanında                                  | `iletisim.html` / `js/contact.js`                                     | 56 / 43                 |
| Başarılı gönderimde geri bildirim                                  | `js/contact.js`                                                       | 95                      |
| Kullanıcı girdisi `textContent` ile yazılır, `innerHTML` yok       | `js/common.js`                                                        | 112                     |
| API adresleri yalnızca `https` ise kullanılır                      | `js/common.js`                                                        | 86                      |
| Anahtarsız API                                                     | `js/api.js`                                                           | 4                       |
| Ek: canlı geri sayım (`setInterval`)                               | `js/calendar.js`                                                      | 127                     |

## Ekran görüntüleri

### Keşfet (açık tema)

![Keşfet sayfası açık temada: tanıtım alanı, Nasıl çalışır kartları, sekmeler ve arama](img/ekran-goruntuleri/kesfet-acik-tema.png)

### Keşfet (koyu tema)

![Keşfet sayfası koyu temada](img/ekran-goruntuleri/kesfet-koyu-tema.png)

### Keşfet: anime kartları

![Bu sezonun animelerini gösteren kart ızgarası, puan rozetleri ve Listeme ekle düğmeleri](img/ekran-goruntuleri/kesfet-kartlar.png)

### Takvim

![Haftalık yayın takvimi: yedi gün sütunu, bugün vurgusu ve geri sayımlar](img/ekran-goruntuleri/takvim.png)

### Listem (boş liste)

![Listem sayfası liste boşken: Listen boş mesajı ve Keşfet'e git düğmesi](img/ekran-goruntuleri/listem-bos.png)

### Listem (anime eklenmiş)

![Listem sayfasında bir anime: bölüm sayacı, İzledim olarak işaretle ve Sil düğmeleri](img/ekran-goruntuleri/listem.png)

### İletişim

![İletişim sayfası: doğrulamalı form ve yardım kutusu](img/ekran-goruntuleri/iletisim.png)

## Yapay zekâ kullanımı

Bu projede yapay zekâ aracı olarak **[araç adı]** kullandım. Aşağıda hangi bölümde nasıl kullandığımı ve hangi kısımları kendim yaptığımı yazdım.

**Fikir ve planlama.** Sitenin konusunu ve olmasını istediğim özellikleri ben belirledim: anime listesi, izlenen bölüm takibi, puanlama, puana göre sıralama ve haftalık yayın takvimi. Bu özellikleri yapay zekâ aracına yazıp adım adım bir kodlama planı hazırlattım. Sonra planı ödev belgesiyle karşılaştırttım, eksik kalan maddeleri plana ekledik.

**HTML.** Sayfaların HTML kodlarını ben yazdım. En sonda yapay zekâ ile genel bir düzenleme yaptım: girintiler ve sıralama düzeltildi, hatalar giderildi, `header`, `nav`, `main`, `section`, `article` gibi anlamsal etiketler doğru yerlere yerleştirildi.

**CSS.** Önce derste yaptığımız W3Schools alıştırmalarına benzer senaryolar hazırlatıp stilleri kendim yazmayı denedim. Ancak sitenin iyi görünmesi için gereken stil sayısı çok fazlaydı ve bazı teknikleri henüz bilmiyordum. Bu yüzden `style.css` dosyasının büyük bölümünü yapay zekâ yazdı.

**JavaScript.** API'ye `fetch` ile nasıl istek atılacağını ve gelen verinin sayfaya nasıl yazılacağını yapay zekâya anlattırdım. Kodun bir kısmını ben yazdım: **[kendi yazdığın kısımlar]**. Geri kalanını yapay zekâ yazdı, benim yazdığım kısımlardaki hataları da düzelterek kodu son haline getirdi.

**Görseller.** Site simgesi (`favicon.svg`) ve ana sayfadaki çizim (`hero.svg`) yapay zekâ ile hazırlandı.

## Bilinen sınırlamalar

- Liste yalnızca bu tarayıcının `localStorage` alanında saklanır; başka bir cihazda ya da tarayıcı verisi silinince görünmez.
- İletişim formu bir demo formudur; mesaj herhangi bir sunucuya gönderilmez.
- Veriler AniList API'sinden geldiği için internet bağlantısı gerekir; API'nin dakikalık istek sınırı aşılırsa ekranda uyarı ve "Tekrar dene" düğmesi gösterilir.
