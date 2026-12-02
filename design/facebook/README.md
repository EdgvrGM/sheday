# Página de Facebook

| Archivo | Qué es |
|---|---|
| `perfil.png` | Foto de perfil, 1080 × 1080: la etiqueta S+D blanca sobre rosa, igual que el ícono de la app. Facebook la recorta en círculo; la etiqueta queda a salvo. Sirve también para Instagram y WhatsApp Business |
| `perfil-ciruela.png` | Alternativa: etiqueta rosa sobre ciruela |
| `portada.png` | Portada, 1640 × 924 (16:9). En celular se ve completa; en escritorio Facebook recorta arriba y abajo y deja la franja central. El texto va arriba del centro para que la foto de perfil no lo tape en ninguno de los dos |
| `previa.png` | Simulación **aproximada** de cómo se ven juntas en escritorio y en celular (solo para revisar; no se sube) |
| `perfil.html`, `portada.html`, `previa.html` | Fuentes. `perfil.html?fondo=ciruela` da la alternativa |

Sube los PNG tal cual (en PNG Facebook comprime menos el texto que en JPG). Usa el logo de `public/brand/` y los íconos de `design/logo/8-etiqueta-sd/`; la portada carga Bodoni Moda y Plus Jakarta Sans de Google Fonts, así que se necesita internet al exportar.

## Regenerar (PowerShell, desde esta carpeta)
```powershell
$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$base = "file:///$($PWD -replace '\\','/')"
$opts = "--headless=new","--disable-gpu","--hide-scrollbars","--virtual-time-budget=8000","--allow-file-access-from-files","--force-device-scale-factor=1"
& $chrome @opts --window-size=1080,1080 --screenshot="$PWD\perfil.png" "$base/perfil.html"
& $chrome @opts --window-size=1080,1080 --screenshot="$PWD\perfil-ciruela.png" "$base/perfil.html?fondo=ciruela"
& $chrome @opts --window-size=1640,924 --screenshot="$PWD\portada.png" "$base/portada.html"
& $chrome @opts --window-size=1400,560 --screenshot="$PWD\previa.png" "$base/previa.html"
```
