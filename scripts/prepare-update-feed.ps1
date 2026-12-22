param(
  [Parameter(Mandatory=$true)][string]$UpdateUrl,
  [string]$ReleaseDir = "$PSScriptRoot\..\release"
)

$ErrorActionPreference = 'Stop'
if (-not (Test-Path $ReleaseDir)) { throw "Diretório de release não encontrado: $ReleaseDir" }
$files = Get-ChildItem -Path $ReleaseDir -File | Where-Object { $_.Extension -in '.exe', '.yml', '.blockmap' }
if ($files.Count -eq 0) { throw "Nenhum artefato de atualização encontrado em $ReleaseDir" }

Write-Host "Artefatos prontos para publicar em $UpdateUrl" -ForegroundColor Cyan
$files | Select-Object Name, Length, LastWriteTime | Format-Table
Write-Host "Copie todos esses arquivos para o mesmo diretório HTTPS do feed." -ForegroundColor Yellow
