param(
  [Parameter(Mandatory=$true)]
  [ValidateSet('KenoraDine','KenoraIndustrial','KenoraEstates','KenoraAcademy','KenoraStay','KenoraLaunch','KenoraLearn','KenoraProductLaunch','KenoraEvents','KenoraGrowth','KenoraFashion','KenoraElectro','KenoraTradeCatalog','KenoraMart','KenoraHome','KenoraCRM','KenoraStock','KenoraCare','KenoraProjects','KenoraCampus','KenoraPulse','KenoraSpeed','KenoraSecure','KenoraBackup','KenoraSupport')]
  [string]$ProjectName
)
$root=(Resolve-Path $PSScriptRoot).Path
$stateFile=Join-Path $root ('.demo-'+$ProjectName+'.json')
if(-not (Test-Path -LiteralPath $stateFile)){Write-Host "$ProjectName has no running demo state.";exit 0}
$state=Get-Content -Raw -LiteralPath $stateFile | ConvertFrom-Json
foreach($id in @($state.apiPid,$state.clientPid)){if(Get-Process -Id $id -ErrorAction SilentlyContinue){Stop-Process -Id $id -Force}}
Remove-Item -LiteralPath $stateFile -Force
Write-Host "$ProjectName demo stopped."
