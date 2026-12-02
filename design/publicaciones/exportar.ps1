# Exporta las publicaciones a PNG (1080 × 1350) con Chrome sin ventana.
# Uso, desde esta carpeta:
#   .\exportar.ps1                  todas
#   .\exportar.ps1 llego            solo las que tengan "llego" en el nombre
# Para una plantilla con tu foto (la foto dentro de esta carpeta, por ejemplo en fotos\):
#   .\exportar.ps1 -Html 06-llego.html -Query "foto=fotos/vestido.jpg&nombre=Vestido halter&precio=`$389&tallas=CH,M,G" -Salida llego-vestido.png
param(
  [string]$Filtro = "",
  [string]$Html = "",
  [string]$Query = "",
  [string]$Salida = ""
)

$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
if (-not (Test-Path $chrome)) { $chrome = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" }
$aqui = $PSScriptRoot
$base = "file:///" + ($aqui -replace '\\', '/')
$salidas = Join-Path $aqui "png"
New-Item -ItemType Directory -Force $salidas | Out-Null

function Export-Post([string]$html, [string]$query, [string]$png) {
  $url = "$base/$html"
  if ($query) { $url += "?" + [uri]::EscapeUriString($query) }
  $destino = Join-Path $salidas $png
  & $chrome --headless=new --disable-gpu --hide-scrollbars --virtual-time-budget=8000 `
    --allow-file-access-from-files --force-device-scale-factor=1 --window-size=1080,1350 `
    "--screenshot=$destino" $url 2>$null | Out-Null
  if (Test-Path $destino) { Write-Output "  $png" } else { Write-Output "  FALLÓ: $png" }
}

if ($Html) {
  if (-not $Salida) { $Salida = [IO.Path]::ChangeExtension($Html, ".png") }
  Export-Post $Html $Query $Salida
  return
}

# Nombre del HTML, parámetros de la URL y PNG de salida
$lista = @(
  @("01-muy-pronto.html", "", "01-muy-pronto.png"),
  @("02-presentacion.html", "", "02-presentacion.png"),
  @("03-ya-abrimos.html", "", "03-ya-abrimos.png"),
  @("04-como-comprar.html", "slide=0", "04-como-comprar-1.png"),
  @("04-como-comprar.html", "slide=1", "04-como-comprar-2.png"),
  @("04-como-comprar.html", "slide=2", "04-como-comprar-3.png"),
  @("04-como-comprar.html", "slide=3", "04-como-comprar-4.png"),
  @("05-sorteo.html", "", "05-sorteo.png"),
  @("06-llego.html", "", "06-llego-plantilla.png"),
  @("07-a-o-b.html", "", "07-a-o-b-plantilla.png"),
  @("08-ultima-pieza.html", "", "08-ultima-pieza-plantilla.png"),
  @("09-tu-talla.html", "", "09-tu-talla.png"),
  @("10-encuesta.html", "", "10-encuesta.png")
)

foreach ($p in $lista) {
  if ($Filtro -and ($p[2] -notlike "*$Filtro*")) { continue }
  Export-Post $p[0] $p[1] $p[2]
}
