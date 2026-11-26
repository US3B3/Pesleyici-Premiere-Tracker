# Peşleyici — Premiere Pro Object Tracker / Nesne Takip Eklentisi

**[Türkçe](#türkçe) · [English](#english)**

<p align="center">
  <img src="docs/1-kutu-ciz.png" width="32%" alt="Kutu çiz / Draw a box">
  <img src="docs/2-takip.png" width="32%" alt="Takip / Tracking">
  <img src="docs/3-gozden-gecir.png" width="32%" alt="Gözden geçir / Review">
</p>

---

## Türkçe

After Effects'teki tracker gibi: monitörde bir nesne seçersiniz, Peşleyici onu kare kare takip eder ve nesneyi **sürekli kadrajın ortasında tutacak** şekilde klibe Position ve Scale keyframe'leri yazar. Dikey (9:16) kurgu için yatay çekimleri otomatik reframe etmekte idealdir.

### Özellikler
- **Kutu ile seçim:** Nesneye bir kutu, isteğe bağlı olarak etrafına ikinci bir kutu (arama alanı) çizilir.
- **Konum + ölçek takibi:** Nesne yaklaşıp uzaklaşırsa Scale de ona göre ayarlanır.
- **Canlı takip durumu:** Her kare önizlenir; kare numarası, eşleşme skoru ve ölçek gösterilir. Eşleşme zayıfladığında kutu kırmızıya döner.
- **Sapınca düzelt:** Kaydırıcıyla sapmadan önceki kareye gelinir → "Bu kareden itibaren sil" → yeni kutu çizilir → takip oradan devam eder. Zoom'da sıçrama olmaz.
- **Transform efekti:** Keyframe'ler klibe eklenen **yeni bir Transform efektine** yazılır; Motion'a dokunulmaz. Klibin mevcut Motion ayarı (ölçek/konum) hesaba katılır.
- **Seçenekler:** Position ve/veya Scale, yumuşatma (kare sayısı), Scale için Ease in/out.
- **Mac ve Windows.**

### Kurulum
1. [Releases](../../releases) sayfasından `Pesleyici.zip` dosyasını indirip açın.
2. Kurulum betiğini çalıştırın:
   - **Mac:** `install/Mac-Kur.command` dosyasına çift tıklayın. ("Açılamıyor" uyarısı çıkarsa: sağ tık → Aç → Aç)
   - **Windows:** `install/Windows-Kur.bat` dosyasına çift tıklayın.
3. Premiere Pro'yu yeniden başlatın: **Window → Extensions → Peşleyici**

Betik eklentiyi kopyalar, imzasız eklentilere izin verir ve **ffmpeg** yoksa kurar (Mac: Homebrew, Windows: winget). ffmpeg otomatik kurulamazsa `ffmpeg` ve `ffprobe` dosyalarını eklenti klasöründeki `bin/` klasörüne koymanız yeterlidir.

### Kullanım
1. Timeline'da klibi seçin, oynatma kafasını takibin başlayacağı kareye getirin ve **1 · Kareyi al**'a basın.
2. Panelde gösterilen karede nesnenin etrafına sürükleyerek **yeşil kutu** çizin. İsterseniz ikinci sürüklemeyle **sarı arama alanını** çizin: nesnenin bir kareden diğerine en fazla ne kadar kayabileceğini belirler. Hızlı hareketlerde büyütün.
3. **3 · Takip et.** Takip edilen kare canlı gösterilir; gerekirse **Durdur**'a basın.
4. Sapma olduysa kaydırıcıyla sapmadan hemen önceki kareye gelin → **Bu kareden itibaren sil** → nesneye yeni kutu çizin → **Takip et**.
5. **Position / Scale / Ease** seçimlerini ve **Yumuşatma** değerini (varsayılan ±8 kare) ayarlayıp **4 · Uygula**'ya basın.

> İpucu: Nesneyi ortalamak klibi kaydırdığı için kenarlarda siyah boşluk açılabilir. Bunu önlemek için takipten önce Motion → Scale'i biraz büyütün; hesap bunu dikkate alır.

### Bilinen sınırlamalar
- Takip, oynatma kafasından klibin sonuna doğru yapılır.
- Hız değiştirilmiş klipler ve "Scale to Frame Size" açık klipler desteklenmez; bunun yerine "Set to Frame Size" kullanın.
- Motion'da keyframe varsa ortalama oynatma kafasındaki Motion değerine göre yapılır; en temiz sonuç için Motion keyframe'lerini kaldırın.
- Premiere betik arayüzü Position'a ease verilmesine izin vermiyor; Ease yalnızca Scale'e uygulanır. Her karede keyframe olduğundan asıl yumuşaklığı **Yumuşatma** ayarı sağlar.
- Transform efekti "Transform" adıyla bulunur; Premiere arayüzü İngilizce dışında bir dildeyse bulunamayabilir.

---

## English

Like the tracker in After Effects: you select an object on the monitor, Peşleyici tracks it frame by frame and writes Position and Scale keyframes that **keep the object centered in the frame**. Great for automatically reframing horizontal footage for vertical (9:16) edits.

### Features
- **Box selection:** draw a box around the object, optionally a second box around it (search area).
- **Position + scale tracking:** Scale follows the object as it moves closer or further away.
- **Live tracking status:** every frame is previewed with frame number, match score and scale. The box turns red when the match gets weak.
- **Fix drift:** scrub to the frame before the drift → "Delete from this frame" → draw a new box → tracking continues from there with no zoom jump.
- **Transform effect:** keyframes go onto a **new Transform effect** added to the clip; Motion is left untouched. The clip's existing Motion settings (scale/position) are taken into account.
- **Options:** Position and/or Scale, smoothing (in frames), Ease in/out for Scale.
- **Mac and Windows.**

### Installation
1. Download `Pesleyici.zip` from the [Releases](../../releases) page and unzip it.
2. Run the installer:
   - **Mac:** double-click `install/Mac-Kur.command`. (If macOS says it can't be opened: right-click → Open → Open)
   - **Windows:** double-click `install/Windows-Kur.bat`.
3. Restart Premiere Pro: **Window → Extensions → Peşleyici**

The installer copies the extension, allows unsigned extensions and installs **ffmpeg** if it's missing (Mac: Homebrew, Windows: winget). If ffmpeg can't be installed automatically, put `ffmpeg` and `ffprobe` into a `bin/` folder inside the extension folder.

### Usage
The panel UI is in Turkish; here is what each control does:

| Panel | Meaning |
|---|---|
| **1 · Kareyi al** | Grab the frame under the playhead (select the clip on the timeline first) |
| Drag on the image | 1st drag = **object box** (green), 2nd drag = **search area** (yellow, optional) |
| **Kutuları sıfırla** | Clear the boxes |
| **3 · Takip et** / **Durdur** | Start / stop tracking |
| Slider + **Bu kareden itibaren sil, buradan yeniden takip et** | Scrub tracked frames; delete from this frame on and re-track from here |
| **Position / Scale / Ease in/out (Scale)** | Which properties to write; ease applies to Scale only |
| **Yumuşatma (kare)** | Smoothing radius in frames (default 8) |
| **4 · Uygula** | Apply: add a Transform effect with the keyframes |

1. Select the clip, put the playhead on the start frame, press **1 · Kareyi al**.
2. Draw the green box around the object. Optionally draw the yellow search area: how far the object may move between two frames. Make it bigger for fast motion.
3. Press **3 · Takip et**. The current frame is shown live; press **Durdur** to stop.
4. If it drifted: scrub to just before the drift → **Bu kareden itibaren sil** → draw a new box → **Takip et**.
5. Choose Position / Scale / Ease and smoothing, then press **4 · Uygula**.

> Tip: centering moves the clip, which can reveal black edges. Increase Motion → Scale a bit before tracking; it's taken into account.

### Known limitations
- Tracking runs from the playhead to the end of the clip.
- Speed-changed clips and "Scale to Frame Size" are not supported; use "Set to Frame Size" instead.
- If Motion has keyframes, centering uses the Motion value at the playhead; remove Motion keyframes for the cleanest result.
- Premiere's scripting API doesn't allow easing Position, so Ease is applied to Scale only. Since there is a keyframe on every frame, the **smoothing** setting is what really makes motion smooth.
- The Transform effect is looked up by its English name "Transform"; it may not be found if Premiere's UI language is not English.

---

## Geliştirici / Developer

| Dosya / File | |
|---|---|
| `tracker.js` | Takip çekirdeği / tracking core (multi-scale NCC, coarse-to-fine search), smoothing, keyframe math |
| `index.html` | Panel (CEP, Node.js: ffmpeg ile kare okuma / frame decoding via ffmpeg) |
| `host.jsx` | Premiere ExtendScript: klip bilgisi, Transform ekleme, keyframe yazma / clip info, adding Transform, writing keyframes |
| `test.js` | `node test.js` — takip ve keyframe matematiği testi / tracking & keyframe math self-test |
| `paketle.sh` | `dist/Pesleyici.zip` dağıtım paketini oluşturur / builds the release zip |

Geliştirme için klasörü CEP extensions klasörüne `com.pesleyici.panel` adıyla bağlayın; `.debug` ile panel `http://localhost:8098` üzerinden hata ayıklanabilir.
For development, symlink this folder into the CEP extensions folder as `com.pesleyici.panel`; with `.debug` the panel can be debugged at `http://localhost:8098`.
