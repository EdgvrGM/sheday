# Cuidados de joyería (chapa de oro)

Piezas con los colores, las fuentes (Bodoni Moda y Plus Jakarta Sans, de Google Fonts) y el logo de la tienda. Todo sale de HTML con Chrome sin ventana, y **se necesita internet al exportar** para cargar las fuentes.

| Archivo | Qué es |
|---|---|
| `cuidados-joyeria.png` | Publicación cuadrada, 1080 × 1080 (Instagram, Facebook) |
| `cuidados-joyeria-vertical.png` | Historias y estados de WhatsApp, 1080 × 1920; deja libres los ~200 px de arriba y de abajo que tapa la interfaz |
| `cuidados-joyeria.html` | Fuente de las dos anteriores (la vertical se abre con `?formato=vertical`) |
| `tarjeta-cuidados.pdf` | **Para la imprenta:** tarjeta de 9 × 5 cm con 3 mm de rebase por lado (96 × 56 mm), página 1 = frente y página 2 = vuelta, texto en vector |
| `tarjeta-cuidados-previa.png` | Cómo se ve la tarjeta ya cortada, para revisarla o mandarla por WhatsApp |
| `tarjeta-cuidados.html` | Fuente de la tarjeta (`?vista=previa` muestra la vista previa) |
| `logo-oscuro-impresion.svg` | Copia de `public/brand/sheday-horizontal-oscuro.svg` sin `paint-order`, porque los PDF no lo respetan |

## Notas para la imprenta
- Tamaño final 9 × 5 cm. El archivo trae 3 mm de rebase por lado (el fondo ciruela del frente llega hasta la orilla) y el texto está al menos 3 mm adentro del corte.
- Impresión a dos caras, de preferencia en papel mate o couché mate de 300 g o más. El rosa es `#C4006A` y la ciruela `#2B1226`: pide una prueba, porque en CMYK pueden variar un poco.

## Regenerar (PowerShell, desde esta carpeta)
```powershell
$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$base = "file:///$($PWD -replace '\\','/')"
$opts = "--headless=new","--disable-gpu","--hide-scrollbars","--virtual-time-budget=8000","--allow-file-access-from-files"
& $chrome @opts --force-device-scale-factor=1 --window-size=1080,1080 --screenshot="$PWD\cuidados-joyeria.png" "$base/cuidados-joyeria.html"
& $chrome @opts --force-device-scale-factor=1 --window-size=1080,1920 --screenshot="$PWD\cuidados-joyeria-vertical.png" "$base/cuidados-joyeria.html?formato=vertical"
& $chrome @opts --force-device-scale-factor=3 --window-size=386,446 --screenshot="$PWD\tarjeta-cuidados-previa.png" "$base/tarjeta-cuidados.html?vista=previa"
& $chrome @opts --no-pdf-header-footer --print-to-pdf="$PWD\tarjeta-cuidados.pdf" "$base/tarjeta-cuidados.html"
```
Si cambias un texto o un ícono de la publicación, cámbialo también en la tarjeta (los íconos están copiados en los dos HTML).
