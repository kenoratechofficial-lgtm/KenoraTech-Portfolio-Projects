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
