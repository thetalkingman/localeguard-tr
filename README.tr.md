# LocaleGuard TR

[English](README.md) · [Çevrimdışı demo](demo/index.html) · [Test örnekleri](src/cases.js)

Bir arama kutusunda `istanbul` yazınca **İstanbul** bulunuyor mu? Peki `kir` yazınca **KIR** yanlışlıkla sonuçlara giriyor mu?

LocaleGuard TR, JavaScript uygulamanızdaki işlevleri 22 örnekle kontrol eder. Harf dönüşümü, arama, sayı, Türk lirası ve tarih biçimlerini sınar. İnternet bağlantısı, API anahtarı veya ek paket gerektirmez.

## Tarayıcıda deneyin

Projeyi indirin ve **demo/index.html** dosyasını açın. Kendi metninizi yazın veya örneklerden birini seçin. İstanbul örneğinde turuncu renkle vurgulanan U+0307, standart küçük harf dönüşümünün eklediği birleşen üst noktadır. Bu yüzden birbirine benzeyen iki metin bilgisayar için farklı olabilir.

Arama kutusu anlık çalışır. Alttaki tablo ve JSON indirmesi seçilen gruptaki sabit örneklere aittir. Yazdığınız metin dosyaya eklenmez.

## Komut satırında deneyin

Tam ICU desteği olan Node.js 22 veya üzeriyle proje klasöründe çalıştırın.

```sh
npm run check
npm run compare
npm test
```

İlk komutta Türkçe ayarlı örnek 22 kontrolü geçer. İkincisinde Türkçe ayarını dikkate almayan örnek 20 kontrolde hata verir ve 1 koduyla çıkar. Bu iki sonuç sadece örnek uygulamalara aittir. Son komut test aracının kendisini sınar.

## Kendi uygulamanızı bağlayın

Aşağıdaki örnekte `search.mjs` dosyanızın `contains` adlı arama işlevini dışa aktardığını varsayıyoruz. Dosya yolunu ve işlevi kendi uygulamanıza göre değiştirip bu kodu `search-adapter.mjs` adıyla kaydedin.

```js
import { contains } from './search.mjs'

export default {
  match: (text, query, locale) => contains(text, query, locale)
}
```

```sh
node src/cli.js --adapter ./search-adapter.mjs --only match
node src/cli.js --adapter ./search-adapter.mjs --only match --json > rapor.json
```

Node.js bağladığınız dosyayı bilgisayarınızdaki yetkilerinizle çalıştırır. Yalnızca güvendiğiniz dosyaları kullanın. Çıkış kodu 0 ise tüm kontroller geçmiştir. 1 bir veya daha fazla kontrolün başarısız olduğunu, 2 ise ayar veya dosya yükleme sorunu olduğunu belirtir.

## Beklenen davranış

| İşlev | Örnek sayısı | Beklenti |
| --- | ---: | --- |
| `match` | 10 | Büyük ve küçük harf ayrımı yapmadan metnin içinde arar. I ile ı, İ ile i eşleşir. Ş ile s farklı kalır. |
| `lower`, `upper` | 4 | Türkçe küçük ve büyük harf dönüşümü yapar. |
| `number` | 3 | Binlik ayracı nokta, ondalık ayracı virgüldür. İki ondalık basamak gösterir. |
| `currency` | 2 | Tutarı ₺12.345,67 biçiminde gösterir. |
| `date` | 3 | UTC tarihini gün.ay.yıl biçiminde gösterir. |

Birden fazla işlem için `--only lower,upper` kullanabilirsiniz. Seçim yapmazsanız altı işlev de gerekir. [Tam örnekte](examples/intl.js) her işlevin hangi parametreleri aldığını görebilirsiniz. Son parametre her zaman `tr-TR` olur.

Uygulamanız yerel saatle tarih gösteriyor veya Türkçe karakterleri bilerek sadeleştiriyorsa sonuçlar farklı çıkabilir. Ürününüzün kurallarına uyan grupları seçin.

OpenAI Codex desteğiyle geliştirildi. [Katkıda bulunma rehberi](CONTRIBUTING.md) · [MIT lisansı](LICENSE)
