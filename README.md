# FITBMEDIA kurs saytı

React (JS) + Three.js + Tailwind 3.4, Vite ilə.

```bash
npm install
npm run dev      # yerli baxış
npm run build    # hazır fayllar: dist/
```

## Nəyi harada dəyişmək

| Nə | Harada |
| --- | --- |
| Bütün mətnlər, kurslar, qiymətlər | `src/content.js` |
| 3D səhnədəki yazılar (bankalar, torba, blok) | `src/content.js` → `LABELS` |
| WhatsApp / Instagram linki | `src/content.js` → `CONTACT` |
| Rənglər, şrift ölçüləri | `tailwind.config.js` və `src/three/materials.js` (`C`) |
| Kamera planı (hər kadr bir sətir) | `src/three/shots.js` |
| Çöp adamın pozaları | `src/three/figure.js` → `POSES` |
| Səhnələr | `src/three/sets/` |
| Bölmənin uzunluğu (scroll sürəti) | `src/sections/*.jsx` → `<Scene h={...}>` |

Mətnlərdə `*ulduz*` arasındakı söz sarı olur.
# fitbmedia
