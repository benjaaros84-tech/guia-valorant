# Crea "Guia Valorant.exe" y el ZIP para compartir. Usa el compilador que trae Windows; no hay que instalar nada.
$ErrorActionPreference = 'Stop'
$raiz = Split-Path $PSScriptRoot; $sal = Join-Path $raiz 'salida'
New-Item -ItemType Directory -Force $sal | Out-Null
if (-not (Test-Path "$PSScriptRoot\guia.ico")) { & "$PSScriptRoot\icono.ps1" }
$web = @(Get-Item "$raiz\index.html") + @(Get-ChildItem "$raiz\css", "$raiz\js" -File)
$res = $web | ForEach-Object { '/resource:"{0}",web/{1}' -f $_.FullName, $_.FullName.Substring($raiz.Length + 1).Replace('\', '/') }
$rsp = Join-Path $sal 'opciones.rsp'
@('/nologo', '/target:winexe', '/platform:anycpu', '/optimize+', '/codepage:65001', "/win32icon:`"$PSScriptRoot\guia.ico`"", "/out:`"$sal\Guia Valorant.exe`"", '/r:System.dll', '/r:System.Windows.Forms.dll') + $res + "`"$PSScriptRoot\Guia.cs`"" | Out-File $rsp -Encoding utf8
& "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /noconfig "@$rsp"
if ($LASTEXITCODE) { throw 'No se pudo compilar' }
Remove-Item $rsp
Compress-Archive -LiteralPath "$sal\Guia Valorant.exe" -DestinationPath "$sal\Guia-Valorant.zip" -Force
Get-ChildItem $sal | Select-Object Name, Length
