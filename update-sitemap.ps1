[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$ErrorActionPreference = "Stop"

$baseUrl = "https://" + "antiruskontrol" + ".github.io" + "/4i4"
$today = Get-Date -Format "yyyy-MM-dd"
$jsPath = Join-Path $PSScriptRoot "gallery-data.js"
$sitemapPath = Join-Path $PSScriptRoot "sitemap.xml"
$dash = [char]0x2014

$rawJs = Get-Content -Path $jsPath -Raw -Encoding UTF8
$jsonText = $rawJs -replace '(?m)^\s*//.*$', '' -replace '^\s*(export\s+|window\.)?(const|let|var)?\s*EXHIBITIONS_DATA\s*=\s*', '' -replace ';\s*$', ''
$exhibitions = $jsonText | ConvertFrom-Json

function Encode-UrlPath([string]$path) {
    return (($path -split '/') | ForEach-Object { [System.Uri]::EscapeDataString($_) }) -join '/'
}

$nsMain = "http://" + "www.sitemaps.org" + "/schemas/sitemap/0.9"
$nsImg  = "http://" + "www.google.com" + "/schemas/sitemap-image/1.1"

$xml = New-Object System.Text.StringBuilder
[void]$xml.AppendLine('<?xml version="1.0" encoding="UTF-8"?>')
[void]$xml.AppendLine('<urlset xmlns="' + $nsMain + '" xmlns:image="' + $nsImg + '">')

[void]$xml.AppendLine('  <url>')
[void]$xml.AppendLine('    <loc>' + $baseUrl + '/</loc>')
[void]$xml.AppendLine('    <lastmod>' + $today + '</lastmod>')
[void]$xml.AppendLine('    <changefreq>weekly</changefreq>')
[void]$xml.AppendLine('    <priority>1.0</priority>')
if (Test-Path (Join-Path $PSScriptRoot 'poster1.png')) {
    [void]$xml.AppendLine('    <image:image><image:loc>' + $baseUrl + '/poster1.png</image:loc></image:image>')
}
[void]$xml.AppendLine('  </url>')

foreach ($f in @('copilot.html', 'exhibitions.html', 'projects.html')) {
    if (Test-Path (Join-Path $PSScriptRoot $f)) {
        [void]$xml.AppendLine('  <url>')
        [void]$xml.AppendLine('    <loc>' + $baseUrl + '/' + $f + '</loc>')
        [void]$xml.AppendLine('    <lastmod>' + $today + '</lastmod>')
        [void]$xml.AppendLine('    <changefreq>weekly</changefreq>')
        [void]$xml.AppendLine('    <priority>0.95</priority>')
        [void]$xml.AppendLine('  </url>')
    }
}

$galleryLabel = ([string]::new([char[]]@(1094,1080,1092,1088,1086,1074,1072,32,1075,1072,1083,1077,1088,1077,1103)))
$defaultCat   = ([string]::new([char[]]@(1045,1082,1089,1087,1086,1079,1080,1094,1110,1103)))

foreach ($artist in $exhibitions) {
    if (-not $artist.pageUrl -or -not (Test-Path (Join-Path $PSScriptRoot $artist.pageUrl))) { continue }
    [void]$xml.AppendLine('  <url>')
    [void]$xml.AppendLine('    <loc>' + $baseUrl + '/' + $artist.pageUrl + '</loc>')
    [void]$xml.AppendLine('    <lastmod>' + $today + '</lastmod>')
    [void]$xml.AppendLine('    <changefreq>weekly</changefreq>')
    [void]$xml.AppendLine('    <priority>0.9</priority>')
    if ($artist.tileImage -and $artist.folder) {
        $tilePath = Encode-UrlPath "$($artist.folder)/$($artist.tileImage)"
        $catText = if ([string]::IsNullOrWhiteSpace($artist.category)) { $defaultCat } else { $artist.category }
        $tileTitle = [System.Security.SecurityElement]::Escape("$($artist.artist) $dash $galleryLabel ($catText)")
        [void]$xml.AppendLine('    <image:image>')
        [void]$xml.AppendLine('      <image:loc>' + $baseUrl + '/' + $tilePath + '</image:loc>')
        [void]$xml.AppendLine('      <image:title>' + $tileTitle + '</image:title>')
        [void]$xml.AppendLine('    </image:image>')
    }
    [void]$xml.AppendLine('  </url>')
}

$projJsPath = Join-Path $PSScriptRoot 'projects-data.js'
if (Test-Path $projJsPath) {
    $rawProj = Get-Content -Path $projJsPath -Raw -Encoding UTF8
    $jsonProj = $rawProj -replace '(?m)^\s*//.*$', '' -replace '^\s*(export\s+|window\.)?(const|let|var)?\s*PROJECTS_DATA\s*=\s*', '' -replace ';\s*$', ''
    foreach ($pr in ($jsonProj | ConvertFrom-Json)) {
        $caseFile = "projects/$($pr.id).html"
        if (Test-Path (Join-Path $PSScriptRoot $caseFile)) {
            [void]$xml.AppendLine('  <url>')
            [void]$xml.AppendLine('    <loc>' + $baseUrl + '/' + $caseFile + '</loc>')
            [void]$xml.AppendLine('    <lastmod>' + $today + '</lastmod>')
            [void]$xml.AppendLine('    <changefreq>weekly</changefreq>')
            [void]$xml.AppendLine('    <priority>0.85</priority>')
            [void]$xml.AppendLine('  </url>')
        }
    }
}

[void]$xml.AppendLine('</urlset>')
[System.IO.File]::WriteAllText($sitemapPath, $xml.ToString(), (New-Object System.Text.UTF8Encoding $false))
Write-Host ("OK: sitemap.xml updated (" + $today + "). Galleries: " + $exhibitions.Count) -ForegroundColor Green