# Dibuja el ícono (mira dorada sobre azul noche) en varios tamaños
param([string]$Salida = "$PSScriptRoot\guia.ico")
Add-Type -AssemblyName System.Drawing
$png = foreach ($t in 256, 128, 64, 48, 32, 24, 16) {
  $b = New-Object Drawing.Bitmap $t, $t; $g = [Drawing.Graphics]::FromImage($b); $g.SmoothingMode = 'AntiAlias'; $g.ScaleTransform($t / 256, $t / 256)
  $f = New-Object Drawing.Drawing2D.GraphicsPath; foreach ($a in @(4, 4, 180), @(192, 4, 270), @(192, 192, 0), @(4, 192, 90)) { $f.AddArc($a[0], $a[1], 60, 60, $a[2], 90) }; $f.CloseFigure()
  $r = New-Object Drawing.Drawing2D.LinearGradientBrush (New-Object Drawing.Point 0, 0), (New-Object Drawing.Point 0, 256), ([Drawing.Color]::FromArgb(27, 47, 72)), ([Drawing.Color]::FromArgb(7, 13, 22)); $g.FillPath($r, $f)
  $w = if ($t -le 32) { 24 } else { 16 }
  $o = New-Object Drawing.Pen ([Drawing.Color]::FromArgb(224, 190, 122)), $w; $o.StartCap = 'Round'; $o.EndCap = 'Round'
  $g.DrawEllipse($o, 64, 64, 128, 128)
  foreach ($l in @(128, 30, 128, 88), @(128, 168, 128, 226), @(30, 128, 88, 128), @(168, 128, 226, 128)) { $g.DrawLine($o, $l[0], $l[1], $l[2], $l[3]) }
  $c = [Drawing.Point[]]@((New-Object Drawing.Point 128, 108), (New-Object Drawing.Point 148, 128), (New-Object Drawing.Point 128, 148), (New-Object Drawing.Point 108, 128))
  $g.FillPolygon((New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(63, 208, 189))), $c)
  $m = New-Object IO.MemoryStream; $b.Save($m, [Drawing.Imaging.ImageFormat]::Png); if ($t -eq 256) { [IO.File]::WriteAllBytes([IO.Path]::ChangeExtension($Salida, 'png'), $m.ToArray()) }
  [pscustomobject]@{ t = $t; d = $m.ToArray() }
}
$s = New-Object IO.MemoryStream; $e = New-Object IO.BinaryWriter $s
$e.Write([uint16]0); $e.Write([uint16]1); $e.Write([uint16]$png.Count); $pos = 6 + 16 * $png.Count
foreach ($p in $png) { $e.Write([byte]($p.t % 256)); $e.Write([byte]($p.t % 256)); $e.Write([uint16]0); $e.Write([uint16]1); $e.Write([uint16]32); $e.Write([uint32]$p.d.Length); $e.Write([uint32]$pos); $pos += $p.d.Length }
foreach ($p in $png) { $e.Write($p.d) }
[IO.File]::WriteAllBytes($Salida, $s.ToArray())
