param(
  [string]$OutputPath = (Join-Path $PSScriptRoot '..\build\icon.ico')
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$master = [System.Drawing.Bitmap]::new(
  32,
  32,
  [System.Drawing.Imaging.PixelFormat]::Format32bppArgb
)
$g = [System.Drawing.Graphics]::FromImage($master)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::None
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
$g.Clear([System.Drawing.Color]::Transparent)

function Fill-Block(
  [System.Drawing.Graphics]$Graphics,
  [int]$X,
  [int]$Y,
  [int]$Width,
  [int]$Height,
  [string]$Hex
) {
  $brush = [System.Drawing.SolidBrush]::new(
    [System.Drawing.ColorTranslator]::FromHtml($Hex)
  )
  try {
    $Graphics.FillRectangle($brush, $X, $Y, $Width, $Height)
  } finally {
    $brush.Dispose()
  }
}

# 圆角深色底板
$path = [System.Drawing.Drawing2D.GraphicsPath]::new()
$diameter = 12
$path.AddArc(0, 0, $diameter, $diameter, 180, 90)
$path.AddArc(32 - $diameter, 0, $diameter, $diameter, 270, 90)
$path.AddArc(32 - $diameter, 32 - $diameter, $diameter, $diameter, 0, 90)
$path.AddArc(0, 32 - $diameter, $diameter, $diameter, 90, 90)
$path.CloseFigure()

$background = [System.Drawing.SolidBrush]::new(
  [System.Drawing.ColorTranslator]::FromHtml('#17171d')
)
$border = [System.Drawing.Pen]::new(
  [System.Drawing.ColorTranslator]::FromHtml('#3a3a44'),
  1
)
try {
  $g.FillPath($background, $path)
  $g.DrawPath($border, $path)
} finally {
  $background.Dispose()
  $border.Dispose()
  $path.Dispose()
}

# 像素坦克：履带、车体、炮塔和炮管
Fill-Block $g 4 10 5 18 '#1f6b34'
Fill-Block $g 23 10 5 18 '#1f6b34'
foreach ($y in 12, 16, 20, 24) {
  Fill-Block $g 4 $y 5 2 '#0f2f1c'
  Fill-Block $g 23 $y 5 2 '#0f2f1c'
}
Fill-Block $g 4 10 1 18 '#5ad46a'
Fill-Block $g 27 10 1 18 '#5ad46a'

Fill-Block $g 9 13 14 12 '#2f8f45'
Fill-Block $g 10 14 12 3 '#5ad46a'
Fill-Block $g 10 20 12 4 '#1f6b34'
Fill-Block $g 11 16 10 5 '#3fa955'

Fill-Block $g 12 11 8 7 '#3fa955'
Fill-Block $g 13 12 6 4 '#5ad46a'
Fill-Block $g 14 12 4 3 '#8fee8a'

Fill-Block $g 15 2 2 11 '#5ad46a'
Fill-Block $g 14 2 4 2 '#8fee8a'
Fill-Block $g 15 9 2 4 '#8fee8a'

$sizes = 16, 24, 32, 48, 64, 128, 256
$images = @()
foreach ($size in $sizes) {
  $bitmap = [System.Drawing.Bitmap]::new(
    $size,
    $size,
    [System.Drawing.Imaging.PixelFormat]::Format32bppArgb
  )
  $resizeGraphics = [System.Drawing.Graphics]::FromImage($bitmap)
  try {
    $resizeGraphics.InterpolationMode =
      [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
    $resizeGraphics.PixelOffsetMode =
      [System.Drawing.Drawing2D.PixelOffsetMode]::Half
    $resizeGraphics.DrawImage($master, 0, 0, $size, $size)
  } finally {
    $resizeGraphics.Dispose()
  }

  $stream = [System.IO.MemoryStream]::new()
  try {
    $bitmap.Save($stream, [System.Drawing.Imaging.ImageFormat]::Png)
    $images += [pscustomobject]@{
      Size = $size
      Bytes = $stream.ToArray()
    }
  } finally {
    $stream.Dispose()
    $bitmap.Dispose()
  }
}
$g.Dispose()
$master.Dispose()

$resolvedOutput = [System.IO.Path]::GetFullPath($OutputPath)
$outputDirectory = [System.IO.Path]::GetDirectoryName($resolvedOutput)
[System.IO.Directory]::CreateDirectory($outputDirectory) | Out-Null

$fileStream = [System.IO.File]::Open(
  $resolvedOutput,
  [System.IO.FileMode]::Create,
  [System.IO.FileAccess]::Write
)
$writer = [System.IO.BinaryWriter]::new($fileStream)
try {
  $writer.Write([uint16]0)
  $writer.Write([uint16]1)
  $writer.Write([uint16]$images.Count)

  $offset = 6 + (16 * $images.Count)
  foreach ($image in $images) {
    $dimension = if ($image.Size -eq 256) { 0 } else { $image.Size }
    $writer.Write([byte]$dimension)
    $writer.Write([byte]$dimension)
    $writer.Write([byte]0)
    $writer.Write([byte]0)
    $writer.Write([uint16]1)
    $writer.Write([uint16]32)
    $writer.Write([uint32]$image.Bytes.Length)
    $writer.Write([uint32]$offset)
    $offset += $image.Bytes.Length
  }
  foreach ($image in $images) {
    $writer.Write([byte[]]$image.Bytes)
  }
} finally {
  $writer.Dispose()
  $fileStream.Dispose()
}

Write-Output "Generated $resolvedOutput"
