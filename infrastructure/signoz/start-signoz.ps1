<#
  start-signoz.ps1 - bring up the local SigNoz observability stack (traces + logs + metrics).
  Run this once before ./start.ps1 so the app's OTEL exporters have somewhere to send data.

  Usage:
    cd infrastructure/signoz
    ./start-signoz.ps1
#>

$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot

.\foundry_windows_amd64\bin\foundryctl.exe cast -f casting.yaml
if ($LASTEXITCODE -ne 0) { Write-Host "Failed to deploy SigNoz." -ForegroundColor Red; exit 1 }

Write-Host ""
Write-Host "SigNoz UI: http://localhost:8085" -ForegroundColor Green
Write-Host "OTLP HTTP endpoint (host):    http://localhost:4318"
Write-Host "OTLP HTTP endpoint (docker):  http://signoz-ingester:4318  (join the 'signoz-network' docker network)"
Write-Host ""
Write-Host "First run only: open http://localhost:8085/signup to create your admin account." -ForegroundColor Yellow
Write-Host "Stop SigNoz:  cd pours/deployment; docker compose down"
