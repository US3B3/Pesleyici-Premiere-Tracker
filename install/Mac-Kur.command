#!/bin/bash
# Peşleyici Premiere Pro eklentisini kurar (çift tıklayın)
set -e
SOURCE="$(cd "$(dirname "$0")/.." && pwd)"
TARGET="$HOME/Library/Application Support/Adobe/CEP/extensions/com.pesleyici.panel"

# İmzasız eklentilere izin ver (Premiere 2020 ve sonrası)
for v in 9 10 11 12 13; do defaults write "com.adobe.CSXS.$v" PlayerDebugMode 1; done

mkdir -p "$(dirname "$TARGET")"
rm -rf "$TARGET"   # sonda "/" yok: eski kurulum bir kısayolsa yalnızca kısayol silinir
mkdir -p "$TARGET"
cp -R "$SOURCE/CSXS" "$SOURCE/index.html" "$SOURCE/host.jsx" "$SOURCE/tracker.js" "$TARGET/"
[ -d "$SOURCE/bin" ] && cp -R "$SOURCE/bin" "$TARGET/"
xattr -dr com.apple.quarantine "$TARGET" 2>/dev/null || true

# ffmpeg (video karelerini okumak için gerekli)
if [ -x /opt/homebrew/bin/ffmpeg ] || [ -x /usr/local/bin/ffmpeg ] || [ -x "$TARGET/bin/ffmpeg" ]; then
  echo "ffmpeg bulundu."
elif command -v brew >/dev/null 2>&1 || [ -x /opt/homebrew/bin/brew ] || [ -x /usr/local/bin/brew ]; then
  echo "ffmpeg kuruluyor (Homebrew)..."
  BREW="$(command -v brew || ls /opt/homebrew/bin/brew /usr/local/bin/brew 2>/dev/null | head -1)"
  "$BREW" install ffmpeg
else
  echo ""
  echo "UYARI: ffmpeg bulunamadı ve Homebrew yok."
  echo "Ya https://brew.sh adresinden Homebrew kurup bu dosyayı tekrar çalıştırın,"
  echo "ya da ffmpeg ve ffprobe dosyalarını şu klasöre koyun: $TARGET/bin"
fi

echo ""
echo "Peşleyici kuruldu. Premiere Pro'yu yeniden başlatın:"
echo "Window > Extensions > Peşleyici"
echo ""
read -n 1 -s -r -p "Kapatmak için bir tuşa basın..."
