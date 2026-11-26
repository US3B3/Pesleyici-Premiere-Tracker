#!/bin/bash
# Dağıtım zip'i: dist/Pesleyici.zip (test ve geliştirme dosyaları hariç)
cd "$(dirname "$0")" && mkdir -p dist && rm -f dist/Pesleyici.zip
zip -qr dist/Pesleyici.zip CSXS index.html host.jsx tracker.js install KURULUM.txt && echo "dist/Pesleyici.zip hazır"
