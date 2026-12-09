param([switch]$SkipBuild)

$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
$uploadRoot = Join-Path $repoRoot 'cloudflare pages upload'
$projects = Get-ChildItem -LiteralPath $repoRoot -Directory |
  Where-Object { $_.Name -match '^0[1-5]-' } |
  ForEach-Object { Get-ChildItem -LiteralPath $_.FullName -Directory } |
  Sort-Object Name

if ($projects.Count -ne 25) {
  throw "Expected 25 project folders, found $($projects.Count). Refusing to create a partial upload."
}

New-Item -ItemType Directory -Path $uploadRoot -Force | Out-Null
$uploadRootFull = [System.IO.Path]::GetFullPath($uploadRoot).TrimEnd('\') + '\'
$cards = [System.Text.StringBuilder]::new()

foreach ($project in $projects) {
  $slug = [regex]::Replace($project.Name, '([a-z0-9])([A-Z])', '$1-$2').ToLowerInvariant()
  $clientDir = Join-Path $project.FullName 'client'
  $distDir = Join-Path $clientDir 'dist'
  $targetDir = Join-Path $uploadRoot $slug
  $targetFull = [System.IO.Path]::GetFullPath($targetDir)
  $heroFile = switch ($project.Name) {
    'KenoraIndustrial' { 'hero-industrial.png'; break }
    { $_ -in @('KenoraLaunch', 'KenoraLearn', 'KenoraProductLaunch', 'KenoraEvents', 'KenoraGrowth') } { 'hero-growth.png'; break }
    { $_ -in @('KenoraFashion', 'KenoraElectro', 'KenoraTradeCatalog', 'KenoraMart', 'KenoraHome') } { 'hero-commerce.png'; break }
    { $_ -in @('KenoraCRM', 'KenoraStock', 'KenoraCare', 'KenoraProjects', 'KenoraCampus') } { 'hero-operations.png'; break }
    { $_ -in @('KenoraPulse', 'KenoraSpeed', 'KenoraSecure', 'KenoraBackup', 'KenoraSupport') } { 'hero-technology.png'; break }
    default { 'hero-business.png' }
  }
  $heroSource = Join-Path $PSScriptRoot "templates\$heroFile"
  $publicDir = Join-Path $clientDir 'public'
  New-Item -ItemType Directory -Path $publicDir -Force | Out-Null
  Copy-Item -LiteralPath $heroSource -Destination (Join-Path $publicDir 'portfolio-hero.png') -Force
  $catalogGroup = switch ($project.Name) {
    'KenoraFashion' { 'fashion'; break }
    'KenoraElectro' { 'electro'; break }
    'KenoraMart' { 'grocery'; break }
    'KenoraTradeCatalog' { 'trade'; break }
    'KenoraEstates' { 'estates'; break }
    'KenoraStay' { 'stay'; break }
  }
  if ($catalogGroup) {
    for ($imageIndex = 1; $imageIndex -le 4; $imageIndex++) {
      $catalogImage = Join-Path $PSScriptRoot ("templates\catalog-images\catalog-{0}-{1}.jpg" -f $catalogGroup, $imageIndex)
      if (-not (Test-Path -LiteralPath $catalogImage)) { throw "Missing catalog photo: $catalogImage" }
      Copy-Item -LiteralPath $catalogImage -Destination (Join-Path $publicDir ("portfolio-catalog-{0}-{1}.jpg" -f $catalogGroup, $imageIndex)) -Force
    }
  }

  if (-not (Test-Path -LiteralPath (Join-Path $clientDir 'package.json'))) {
    throw "Missing client package.json for $($project.Name)."
  }
  if (-not $targetFull.StartsWith($uploadRootFull, [System.StringComparison]::OrdinalIgnoreCase)) {
    throw "Refusing to write outside the Cloudflare upload folder: $targetFull"
  }

  if (-not $SkipBuild) {
    Push-Location $clientDir
    $previousHeroDir = $env:VITE_SHARED_HERO_DIR
    $previousCatalogDir = $env:VITE_SHARED_CATALOG_DIR
    try {
      $env:VITE_SHARED_HERO_DIR = '/shared'
      $env:VITE_SHARED_CATALOG_DIR = '/shared'
      $npmArgs = @('run', 'build', '--', "--base=/$slug/")
      & npm.cmd @npmArgs
      if ($LASTEXITCODE -ne 0) { throw "Build failed for $($project.Name)." }
    }
    finally {
      if ($null -eq $previousHeroDir) { Remove-Item Env:VITE_SHARED_HERO_DIR -ErrorAction SilentlyContinue }
      else { $env:VITE_SHARED_HERO_DIR = $previousHeroDir }
      if ($null -eq $previousCatalogDir) { Remove-Item Env:VITE_SHARED_CATALOG_DIR -ErrorAction SilentlyContinue }
      else { $env:VITE_SHARED_CATALOG_DIR = $previousCatalogDir }
      Pop-Location
    }
  }

  if (-not (Test-Path -LiteralPath (Join-Path $distDir 'index.html'))) {
    throw "Build did not produce index.html for $($project.Name)."
  }

  if (Test-Path -LiteralPath $targetDir) {
    Remove-Item -LiteralPath $targetDir -Recurse -Force
  }
  New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
  Copy-Item -Path (Join-Path $distDir '*') -Destination $targetDir -Recurse -Force
  $perProjectHero = Join-Path $targetDir 'portfolio-hero.png'
  if (Test-Path -LiteralPath $perProjectHero) { Remove-Item -LiteralPath $perProjectHero -Force }
  Get-ChildItem -LiteralPath $targetDir -Filter 'portfolio-catalog-*.jpg' -File | Remove-Item -Force

  $category = $project.Parent.Name -replace '^0[1-5]-', '' -replace '-', ' '
  [void]$cards.AppendLine("<a class=`"card`" href=`"/$slug/`"><span>$category</span><h2>$($project.Name)</h2><b>Open demo</b></a>")
  Write-Output "Built $($project.Name) -> /$slug/"
}

$sharedDir = Join-Path $uploadRoot 'shared'
New-Item -ItemType Directory -Path $sharedDir -Force | Out-Null
Get-ChildItem -LiteralPath (Join-Path $PSScriptRoot 'templates') -Filter 'hero-*.png' | ForEach-Object {
  Copy-Item -LiteralPath $_.FullName -Destination (Join-Path $sharedDir $_.Name) -Force
}
Get-ChildItem -LiteralPath (Join-Path $PSScriptRoot 'templates\catalog-images') -Filter 'catalog-*.jpg' -File | ForEach-Object {
  Copy-Item -LiteralPath $_.FullName -Destination (Join-Path $sharedDir $_.Name) -Force
}

$index = @"
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0b1020">
  <title>KenoraTech | Project Demos</title>
  <style>
    :root{color-scheme:dark;font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;background:#090d19;color:#f4f5fb}*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 80% 0%,#22215a 0,transparent 38%),#090d19;min-height:100vh}.wrap{width:min(1180px,calc(100% - 40px));margin:auto;padding:54px 0 72px}.eyebrow{color:#b8aaff;font-size:12px;font-weight:800;letter-spacing:.18em;text-transform:uppercase}.cover{position:relative;display:flex;min-height:360px;align-items:center;overflow:hidden;margin-bottom:42px;padding:clamp(26px,6vw,70px);border:1px solid #272d43;border-radius:25px;background:#11182a}.cover-copy{position:relative;z-index:1;max-width:600px}.cover h1{font-size:clamp(42px,7vw,76px);letter-spacing:-.065em;line-height:.98;margin:18px 0}.cover p{max-width:540px;color:#c1c6d4;font-size:17px;line-height:1.7}.cover-image{position:absolute;inset:0 0 0 auto;width:75%;height:100%;object-fit:cover;object-position:78% center;opacity:.74;mask-image:linear-gradient(90deg,transparent,#000 42%)}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}.card{display:flex;min-height:176px;flex-direction:column;padding:23px;border:1px solid #272d43;border-radius:18px;background:linear-gradient(145deg,rgba(25,31,53,.95),rgba(15,19,34,.88));color:inherit;text-decoration:none;transition:transform .2s,border-color .2s}.card:hover{transform:translateY(-4px);border-color:#7563ff}.card span{color:#a5abc2;font-size:10px;font-weight:800;letter-spacing:.12em;text-transform:uppercase}.card h2{font-size:21px;letter-spacing:-.035em;margin:17px 0 auto}.card b{margin-top:24px;color:#b7aaff;font-size:12px}.card i{font-style:normal;margin-left:5px}footer{margin-top:38px;color:#81889e;font-size:12px}
  </style>
</head>
<body><main class="wrap"><header class="cover"><div class="cover-copy"><div class="eyebrow">KenoraTech | Interactive portfolio</div><h1>Projects, made<br>to explore.</h1><p>Browse the independent project demos. Open any card to explore its pages and try its sample interactions.</p></div><img class="cover-image" src="/shared/hero-business.png" alt="" aria-hidden="true"></header><section class="grid" aria-label="Project demos">$($cards.ToString())</section><footer>Demo entries are saved in this browser only. They are not shared with other visitors.</footer></main></body>
</html>
"@
Set-Content -LiteralPath (Join-Path $uploadRoot 'index.html') -Value $index -Encoding utf8

$zipPath = Join-Path $repoRoot 'cloudflare-pages-upload.zip'
if (Test-Path -LiteralPath $zipPath) { Remove-Item -LiteralPath $zipPath -Force }
Compress-Archive -Path (Join-Path $uploadRoot '*') -DestinationPath $zipPath -CompressionLevel Optimal
Write-Output "Cloudflare upload folder: $uploadRoot"
Write-Output "Cloudflare ZIP: $zipPath"
