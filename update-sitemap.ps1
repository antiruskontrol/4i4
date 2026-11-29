[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$ErrorActionPreference = "Stop"

$baseUrl = "https://github.io"
$today = Get-Date -Format "yyyy-MM-dd"
$jsPath = Join-Path $PSScriptRoot "gallery-data.js"
$sitemapPath = Join-Path $PSScriptRoot "sitemap.xml"

# Безпечні символи Unicode
$dash = [char]0x2014
$numSign = [char]0x2116

# 1. Читаємо gallery-data.js
$rawJs = Get-Content -Path $jsPath -Raw -Encoding UTF8
$jsonText = $rawJs -replace '(?m)^\s*//.*$', '' `
                   -replace '^\s*(export\s+|window\.)?(const|let|var)?\s*EXHIBITIONS_DATA\s*=\s*', '' `
                   -replace ';\s*$', ''
$exhibitions = $jsonText | ConvertFrom-Json

# 2. Перевіряємо, яких галерей ще немає в існуючому sitemap.xml
$existingUrls = @{}
if (Test-Path $sitemapPath) {
    $oldXml = Get-Content -Path $sitemapPath -Raw -Encoding UTF8
    $matchesLoc = [regex]::Matches($oldXml, '<loc>(.*?)</loc>')
    foreach ($m in $matchesLoc) {
        $existingUrls[$m.Groups[1].Value.Trim()] = $true
    }
}

$newGalleries = @()
foreach ($artist in $exhibitions) {
    if ($artist.pageUrl) {
        $fullUrl = "$baseUrl/$($artist.pageUrl)"
        if (-not $existingUrls.ContainsKey($fullUrl)) {
            $newGalleries += "$($artist.artist) ($($artist.pageUrl))"
        }
    }
}

if ($newGalleries.Count -gt 0) {
    Write-Host "Знайдено нові галереї для додавання: $($newGalleries -join ', ')" -ForegroundColor Cyan
} else {
    Write-Host "Усі галереї вже є в sitemap.xml. Оновлюємо метадані..." -ForegroundColor Yellow
}

function Encode-UrlPath([string]$path) {
    $segments = $path -split '/'
    $encodedSegments = $segments | ForEach-Object { [System.Uri]::EscapeDataString($_) }
    return ($encodedSegments -join '/')
}

$nsMain = "http://sitemaps.org" + "/schemas/sitemap/0.9"
$nsImg  = "http://google.com" + "/schemas/sitemap-image/1.1"

$xml = New-Object System.Text.StringBuilder
[void]$xml.AppendLine('<?xml version="1.0" encoding="UTF-8"?>')
[void]$xml.AppendLine("<urlset xmlns=`"$nsMain`"")
[void]$xml.AppendLine("        xmlns:image=`"$nsImg`">")

# 3. Головна сторінка студії
[void]$xml.AppendLine('  <url>')
[void]$xml.AppendLine("    <loc>$baseUrl/</loc>")
[void]$xml.AppendLine("    <lastmod>$today</lastmod>")
[void]$xml.AppendLine('    <changefreq>weekly</changefreq>')
[void]$xml.AppendLine('    <priority>1.0</priority>')
if (Test-Path (Join-Path $PSScriptRoot "poster1.png")) {
    [void]$xml.AppendLine('    <image:image>')
    [void]$xml.AppendLine("      <image:loc>$baseUrl/poster1.png</image:loc>")
    [void]$xml.AppendLine('    </image:image>')
}
[void]$xml.AppendLine('  </url>')

# 4. Додаткові сторінки студії
$extraPages = @(
    @{ file = "copilot.html"; priority = "0.95" },
    @{ file = "exhibitions.html"; priority = "0.95" },
    @{ file = "projects.html"; priority = "0.95" }
)

foreach ($p in $extraPages) {
    if (Test-Path (Join-Path $PSScriptRoot $p.file)) {
        [void]$xml.AppendLine('  <url>')
        [void]$xml.AppendLine("    <loc>$baseUrl/$($p.file)</loc>")
        [void]$xml.AppendLine("    <lastmod>$today</lastmod>")
        [void]$xml.AppendLine('    <changefreq>weekly</changefreq>')
        [void]$xml.AppendLine("    <priority>$($p.priority)</priority>")
        [void]$xml.AppendLine('  </url>')
    }
}

# 5. Сторінки художників та всі їхні картини (включно з новими з адмінки)
$galleryLabel = ([string]::new([char[]]@(1094,1080,1092,1088,1086,1074,1072,32,1075,1072,1083,1077,1088,1077,1103)))

foreach ($artist in $exhibitions) {
    if (-not $artist.pageUrl) { continue }

    $localHtmlPath = Join-Path $PSScriptRoot $artist.pageUrl
    if (-not (Test-Path $localHtmlPath)) {
        Write-Warning "Пропущено $($artist.artist): файл $($artist.pageUrl) не знайдено в папці проєкту."
        continue
    }

    $pageLoc = "$baseUrl/$($artist.pageUrl)"
    [void]$xml.AppendLine('  <url>')
    [void]$xml.AppendLine("    <loc>$pageLoc</loc>")
    [void]$xml.AppendLine("    <lastmod>$today</lastmod>")
    [void]$xml.AppendLine('    <changefreq>weekly</changefreq>')
    [void]$xml.AppendLine('    <priority>0.9</priority>')

    if ($artist.tileImage -and $artist.folder) {
        $tilePath = Encode-UrlPath "$($artist.folder)/$($artist.tileImage)"
        $catText = if ([string]::IsNullOrWhiteSpace($artist.category)) { "Експозиція" } else { $artist.category }
        $rawTile = "$($artist.artist) $dash $galleryLabel ($catText)"
        $tileTitle = [System.Security.SecurityElement]::Escape($rawTile)
        [void]$xml.AppendLine('    <image:image>')
        [void]$xml.AppendLine("      <image:loc>$baseUrl/$tilePath</image:loc>")
        [void]$xml.AppendLine("      <image:title>$tileTitle</image:title>")
        [void]$xml.AppendLine('    </image:image>')
    }

    foreach ($section in $artist.sections) {
        if ($section.artworksCount -gt 0 -and $section.folder) {
            for ($i = 1; $i -le $section.artworksCount; $i++) {
                $imgPath = Encode-UrlPath "$($section.folder)/$i.webp"
                $rawTitle = "$($artist.artist): $($section.title) $dash $numSign$i"
                $safeTitle = [System.Security.SecurityElement]::Escape($rawTitle)

                [void]$xml.AppendLine('    <image:image>')
                [void]$xml.AppendLine("      <image:loc>$baseUrl/$imgPath</image:loc>")
                [void]$xml.AppendLine("      <image:title>$safeTitle</image:title>")

                if (-not [string]::IsNullOrWhiteSpace($section.desc)) {
                    $safeCaption = [System.Security.SecurityElement]::Escape($section.desc.Trim())
                    [void]$xml.AppendLine("      <image:caption>$safeCaption</image:caption>")
                }

                [void]$xml.AppendLine('    </image:image>')
            }
        }
    }
    [void]$xml.AppendLine('  </url>')
}

# 6. Окремі SEO-сторінки кейсів (projects/*.html)
$projJsPath = Join-Path $PSScriptRoot "projects-data.js"
if (Test-Path $projJsPath) {
    $rawProj = Get-Content -Path $projJsPath -Raw -Encoding UTF8
    $jsonProj = $rawProj -replace '(?m)^\s*//.*$', '' `
                         -replace '^\s*(export\s+|window\.)?(const|let|var)?\s*PROJECTS_DATA\s*=\s*', '' `
                         -replace ';\s*$', ''
    $projectsList = $jsonProj | ConvertFrom-Json
    foreach ($pr in $projectsList) {
        $caseFile = "projects/$($pr.id).html"
        if (Test-Path (Join-Path $PSScriptRoot $caseFile)) {
            [void]$xml.AppendLine("  <url>")
            [void]$xml.AppendLine("    <loc>$baseUrl/$caseFile</loc>")
            [void]$xml.AppendLine("    <lastmod>$today</lastmod>")
            [void]$xml.AppendLine("    <changefreq>weekly</changefreq>")
            [void]$xml.AppendLine("    <priority>0.85</priority>")
            if ($pr.logo) {
                $logoLoc = Encode-UrlPath $pr.logo
                $safeProjTitle = [System.Security.SecurityElement]::Escape($pr.title)
                [void]$xml.AppendLine("    <image:image>")
                [void]$xml.AppendLine("      <image:loc>$baseUrl/$logoLoc</image:loc>")
                [void]$xml.AppendLine("      <image:title>$safeProjTitle</image:title>")
                [void]$xml.AppendLine("    </image:image>")
            }
            [void]$xml.AppendLine("  </url>")
        }
    }
}

[void]$xml.AppendLine("</urlset>")
$utf8NoBom = New-Object System.Text.UTF8Encoding $false
[System.IO.File]::WriteAllText($sitemapPath, $xml.ToString(), $utf8NoBom)
Write-Host "OK: sitemap.xml успішно оновлено ($today). Всього галерей у базі: $($exhibitions.Count)" -ForegroundColor Green
