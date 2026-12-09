param(
  [Parameter(Mandatory=$true)]
  [ValidateSet('KenoraDine','KenoraIndustrial','KenoraEstates','KenoraAcademy','KenoraStay','KenoraLaunch','KenoraLearn','KenoraProductLaunch','KenoraEvents','KenoraGrowth','KenoraFashion','KenoraElectro','KenoraTradeCatalog','KenoraMart','KenoraHome','KenoraCRM','KenoraStock','KenoraCare','KenoraProjects','KenoraCampus','KenoraPulse','KenoraSpeed','KenoraSecure','KenoraBackup','KenoraSupport')]
  [string]$ProjectName
)

$root=(Resolve-Path $PSScriptRoot).Path
$project=Get-ChildItem -Directory -Recurse $root | Where-Object { $_.Name -eq $ProjectName -and (Test-Path (Join-Path $_.FullName 'client\package.json')) } | Select-Object -First 1
if(-not $project){throw "Project folder not found: $ProjectName"}
$client=Join-Path $project.FullName 'client'
$server=Join-Path $project.FullName 'server'
$viteEntry=Join-Path $client 'node_modules\vite\bin\vite.js'
$expressPackage=Join-Path $server 'node_modules\express\package.json'
$stateFile=Join-Path $root ('.demo-'+$ProjectName+'.json')
if(Test-Path $stateFile){throw "$ProjectName appears to be running already. Stop it with stop-demo.ps1 -ProjectName $ProjectName"}

if(-not (Test-Path $expressPackage)){
  & npm.cmd install --prefix $server
  if($LASTEXITCODE -ne 0){throw "Server dependency installation failed for $ProjectName"}
}
if(-not (Test-Path $viteEntry)){
  & npm.cmd install --prefix $client
  if($LASTEXITCODE -ne 0){throw "Client dependency installation failed for $ProjectName"}
}

foreach($package in @($client,$server)){
  $envFile=Join-Path $package '.env'
  if(-not (Test-Path $envFile)){Copy-Item -LiteralPath (Join-Path $package '.env.example') -Destination $envFile}
}
if(-not (Test-Path (Join-Path $server 'dist\server.js'))){
  & npm.cmd run build --prefix $server
  if($LASTEXITCODE -ne 0){throw "Server build failed for $ProjectName"}
}

$node=(Get-Command node).Source
$serverConfig=Get-Content -Raw (Join-Path $server '.env') | ConvertFrom-StringData
$clientConfig=Get-Content -Raw (Join-Path $client '.env') | ConvertFrom-StringData
$apiPort=[int]$serverConfig.PORT
$oldPort=$env:PORT;$oldNodeEnv=$env:NODE_ENV;$oldMongo=$env:MONGODB_URI;$oldClientUrl=$env:CLIENT_URL;$oldApiUrl=$env:VITE_API_URL
$env:PORT=[string]$apiPort;$env:NODE_ENV='development';$env:MONGODB_URI=$serverConfig.MONGODB_URI;$env:CLIENT_URL=$serverConfig.CLIENT_URL;$env:VITE_API_URL=$clientConfig.VITE_API_URL
$api=Start-Process -FilePath $node -ArgumentList 'dist/server.js' -WorkingDirectory $server -PassThru -WindowStyle Hidden
$env:PORT=$oldPort;$env:NODE_ENV=$oldNodeEnv;$env:MONGODB_URI=$oldMongo;$env:CLIENT_URL=$oldClientUrl;$env:VITE_API_URL=$oldApiUrl
$apiReady=$false
for($i=0;$i -lt 40;$i++){
  Start-Sleep -Milliseconds 250
  try{$health=Invoke-RestMethod -UseBasicParsing -Uri "http://localhost:$apiPort/api/v1/health" -TimeoutSec 2;$apiReady=$true;break}catch{if($api.HasExited){break}}
}
if(-not $apiReady){if(-not $api.HasExited){Stop-Process -Id $api.Id -Force};throw "API did not start for $ProjectName. Check its server/.env settings."}

$vite=$viteEntry
$env:VITE_API_URL=$clientConfig.VITE_API_URL
$web=Start-Process -FilePath $node -ArgumentList @('"'+$vite+'"','--host','127.0.0.1') -WorkingDirectory $client -PassThru -WindowStyle Hidden
$env:VITE_API_URL=$oldApiUrl
$clientPort=[int](Select-String -Path (Join-Path $client 'vite.config.ts') -Pattern 'server:\{port:(\d+)' ).Matches[0].Groups[1].Value
$clientReady=$false
for($i=0;$i -lt 40;$i++){
  Start-Sleep -Milliseconds 250
  try{$response=Invoke-WebRequest -UseBasicParsing -Uri "http://127.0.0.1:$clientPort/" -TimeoutSec 2;if($response.StatusCode -eq 200){$clientReady=$true;break}}catch{if($web.HasExited){break}}
}
if(-not $clientReady){Stop-Process -Id $api.Id -Force;if(-not $web.HasExited){Stop-Process -Id $web.Id -Force};throw "Client did not start for $ProjectName."}

@{project=$ProjectName;apiPid=$api.Id;clientPid=$web.Id;clientPort=$clientPort} | ConvertTo-Json | Set-Content -LiteralPath $stateFile -Encoding utf8
Write-Host "$ProjectName demo is ready: http://localhost:$clientPort/"
Write-Host "API health: $($health.status) ($($health.storage))"
Write-Host "Stop it with: .\stop-demo.ps1 -ProjectName $ProjectName"
