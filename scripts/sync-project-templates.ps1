$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
$templateRoot = Join-Path $PSScriptRoot 'templates'
$appTemplate = Join-Path $templateRoot 'MultiProjectApp.tsx'
$cssTemplate = Join-Path $templateRoot 'multi-page.css'
$recordsTemplate = Join-Path $templateRoot 'records.ts'
$modelTemplate = Join-Path $templateRoot 'RecordModel.ts'
$projects = Get-ChildItem -LiteralPath $repoRoot -Directory |
  Where-Object { $_.Name -match '^0[1-5]-' } |
  ForEach-Object { Get-ChildItem -LiteralPath $_.FullName -Directory }
$updated = 0

foreach ($project in $projects) {
  if ($project.Name -eq 'KenoraDine') { continue }
  $clientSource = Join-Path $project.FullName 'client\src'
  Copy-Item -LiteralPath $appTemplate -Destination (Join-Path $clientSource 'App.tsx') -Force
  Copy-Item -LiteralPath $cssTemplate -Destination (Join-Path $clientSource 'multi-page.css') -Force
  $heroName = switch ($project.Name) {
    'KenoraIndustrial' { 'hero-industrial.png'; break }
    { $_ -in @('KenoraLaunch', 'KenoraLearn', 'KenoraProductLaunch', 'KenoraEvents', 'KenoraGrowth') } { 'hero-growth.png'; break }
    { $_ -in @('KenoraFashion', 'KenoraElectro', 'KenoraTradeCatalog', 'KenoraMart', 'KenoraHome') } { 'hero-commerce.png'; break }
    { $_ -in @('KenoraCRM', 'KenoraStock', 'KenoraCare', 'KenoraProjects', 'KenoraCampus') } { 'hero-operations.png'; break }
    { $_ -in @('KenoraPulse', 'KenoraSpeed', 'KenoraSecure', 'KenoraBackup', 'KenoraSupport') } { 'hero-technology.png'; break }
    default { 'hero-business.png' }
  }
  $heroImagePath = Join-Path $templateRoot $heroName
  if (-not (Test-Path -LiteralPath $heroImagePath)) { throw "Missing project hero image: $heroImagePath" }
  $publicDir = Join-Path $project.FullName 'client\public'
  New-Item -ItemType Directory -Path $publicDir -Force | Out-Null
  Copy-Item -LiteralPath $heroImagePath -Destination (Join-Path $publicDir 'portfolio-hero.png') -Force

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
      $catalogImage = Join-Path $templateRoot ("catalog-images\catalog-{0}-{1}.jpg" -f $catalogGroup, $imageIndex)
      if (-not (Test-Path -LiteralPath $catalogImage)) { throw "Missing catalog photo: $catalogImage" }
      Copy-Item -LiteralPath $catalogImage -Destination (Join-Path $publicDir ("portfolio-catalog-{0}-{1}.jpg" -f $catalogGroup, $imageIndex)) -Force
    }
  }

  $serverSource = Join-Path $project.FullName 'server\src'
  Copy-Item -LiteralPath $recordsTemplate -Destination (Join-Path $serverSource 'routes\records.ts') -Force
  $modelPath = Join-Path $serverSource 'models\Record.ts'
  $oldModel = Get-Content -LiteralPath $modelPath -Raw
  $modelName = [regex]::Match($oldModel, 'mongoose\.model\(''([^'']+)''').Groups[1].Value
  if (-not $modelName) { throw "Could not find the existing Mongoose model name in $modelPath" }
  $modelSource = (Get-Content -LiteralPath $modelTemplate -Raw).Replace('__MODEL_NAME__', $modelName)
  Set-Content -LiteralPath $modelPath -Value ($modelSource.TrimEnd()) -Encoding utf8
  $updated++
}

Write-Output "Updated $updated client and MongoDB API projects. KenoraDine has a dedicated template."
