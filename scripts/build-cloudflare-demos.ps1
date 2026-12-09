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

  if (-not (Test-Path -LiteralPath (Join-Path $clientDir 'package.json'))) {
    throw "Missing client package.json for $($project.Name)."
  }
  if (-not $targetFull.StartsWith($uploadRootFull, [System.StringComparison]::OrdinalIgnoreCase)) {
    throw "Refusing to write outside the Cloudflare upload folder: $targetFull"
  }

  if (-not $SkipBuild) {
    Push-Location $clientDir
    try {
      $npmArgs = @('run', 'build', '--', "--base=/$slug/")
      & npm.cmd @npmArgs
      if ($LASTEXITCODE -ne 0) { throw "Build failed for $($project.Name)." }
    }
    finally { Pop-Location }
  }

  if (-not (Test-Path -LiteralPath (Join-Path $distDir 'index.html'))) {
    throw "Build did not produce index.html for $($project.Name)."
  }

  if (Test-Path -LiteralPath $targetDir) {
    Remove-Item -LiteralPath $targetDir -Recurse -Force
  }
  New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
  Copy-Item -Path (Join-Path $distDir '*') -Destination $targetDir -Recurse -Force

  $category = $project.Parent.Name -replace '^0[1-5]-', '' -replace '-', ' '
  [void]$cards.AppendLine("<a class=`"card`" href=`"/$slug/`"><span>$category</span><h2>$($project.Name)</h2><b>Open demo</b></a>")
  Write-Output "Built $($project.Name) -> /$slug/"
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
    :root{color-scheme:dark;font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;background:#090d19;color:#f4f5fb}*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 80% 0%,#22215a 0,transparent 38%),#090d19;min-height:100vh}.wrap{width:min(1180px,calc(100% - 40px));margin:auto;padding:72px 0}.eyebrow{color:#a99bff;font-size:12px;font-weight:800;letter-spacing:.18em;text-transform:uppercase}h1{font-size:clamp(42px,7vw,76px);letter-spacing:-.065em;line-height:.98;margin:18px 0}header p{max-width:590px;color:#aab0c4;font-size:17px;line-height:1.7}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin-top:42px}.card{display:flex;min-height:176px;flex-direction:column;padding:23px;border:1px solid #272d43;border-radius:18px;background:linear-gradient(145deg,rgba(25,31,53,.95),rgba(15,19,34,.88));color:inherit;text-decoration:none;transition:transform .2s,border-color .2s}.card:hover{transform:translateY(-4px);border-color:#7563ff}.card span{color:#a5abc2;font-size:10px;font-weight:800;letter-spacing:.12em;text-transform:uppercase}.card h2{font-size:21px;letter-spacing:-.035em;margin:17px 0 auto}.card b{margin-top:24px;color:#b7aaff;font-size:12px}.card i{font-style:normal;margin-left:5px}footer{margin-top:38px;color:#81889e;font-size:12px}
  </style>
</head>
<body><main class="wrap"><header><div class="eyebrow">KenoraTech | Interactive portfolio</div><h1>Projects, made<br>to explore.</h1><p>Browse the independent project demos. Open any card to explore its pages and try its sample interactions.</p></header><section class="grid" aria-label="Project demos">$($cards.ToString())</section><footer>Demo entries are saved in this browser only. They are not shared with other visitors.</footer></main></body>
</html>
"@
Set-Content -LiteralPath (Join-Path $uploadRoot 'index.html') -Value $index -Encoding utf8

$zipPath = Join-Path $repoRoot 'cloudflare-pages-upload.zip'
if (Test-Path -LiteralPath $zipPath) { Remove-Item -LiteralPath $zipPath -Force }
Compress-Archive -Path (Join-Path $uploadRoot '*') -DestinationPath $zipPath -CompressionLevel Optimal
Write-Output "Cloudflare upload folder: $uploadRoot"
Write-Output "Cloudflare ZIP: $zipPath"
