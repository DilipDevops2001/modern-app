<#
  start.ps1 - one-shot bootstrap for the NexaCommerce microservices stack.

  What it does:
    1. Verifies Docker is running
    2. Installs root npm deps (needed by the DB seed script)
    3. Starts Postgres and waits until it is healthy
    4. Runs migrations + seed data against Postgres
    5. Builds and starts auth-service, product-service and frontend via docker-compose

  Usage:
    powershell -ExecutionPolicy Bypass -File .\start.ps1
    (or just  ./start.ps1  if your execution policy already allows scripts)
#>

$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot

function Write-Step($msg) {
    Write-Host ""
    Write-Host "==> $msg" -ForegroundColor Cyan
}

function Fail($msg) {
    Write-Host "ERROR: $msg" -ForegroundColor Red
    exit 1
}

# 1. Docker must be running
Write-Step "Checking Docker"
docker info *> $null
if ($LASTEXITCODE -ne 0) {
    Fail "Docker does not appear to be running. Start Docker Desktop and try again."
}

$signozNetwork = docker network ls --filter "name=^signoz-network$" --format "{{.Name}}"
if (-not $signozNetwork) {
    Write-Host "Note: 'signoz-network' not found. Traces won't be exported until SigNoz is running." -ForegroundColor Yellow
    Write-Host "      Start it first with: infrastructure/signoz/start-signoz.ps1" -ForegroundColor Yellow
}

# 2. Install root deps (used by infrastructure/database/seed.js)
Write-Step "Installing root dependencies (for DB seed script)"
if (-not (Test-Path ".\node_modules")) {
    npm install
    if ($LASTEXITCODE -ne 0) { Fail "npm install failed." }
} else {
    Write-Host "node_modules already present, skipping install."
}

# 3. Start Postgres and wait for it to be healthy
Write-Step "Starting Postgres"
docker compose up -d postgres
if ($LASTEXITCODE -ne 0) { Fail "Failed to start postgres container." }

Write-Host "Waiting for Postgres to become healthy..."
$maxAttempts = 30
$attempt = 0
$healthy = $false
while ($attempt -lt $maxAttempts) {
    $status = docker inspect --format='{{.State.Health.Status}}' ms_postgres 2>$null
    if ($status -eq "healthy") {
        $healthy = $true
        break
    }
    Start-Sleep -Seconds 2
    $attempt++
}
if (-not $healthy) {
    Fail "Postgres did not become healthy in time. Check 'docker logs ms_postgres'."
}
Write-Host "Postgres is healthy." -ForegroundColor Green

# 4. Run migrations + seed data
Write-Step "Running database migrations and seed data"
node .\infrastructure\database\seed.js
if ($LASTEXITCODE -ne 0) { Fail "Database seed script failed." }

# 5. Build and start the remaining services
Write-Step "Building and starting all services (auth-service, product-service, frontend)"
docker compose up -d --build
if ($LASTEXITCODE -ne 0) { Fail "docker compose up failed." }

Write-Step "All services are starting"
docker compose ps

Write-Host ""
Write-Host "Frontend:          http://localhost:5173" -ForegroundColor Green
Write-Host "Auth service:      http://localhost:3006" -ForegroundColor Green
Write-Host "Product service:   http://localhost:3003" -ForegroundColor Green
Write-Host "SigNoz UI:         http://localhost:8085 (start separately: see infrastructure/signoz)" -ForegroundColor Green
Write-Host ""
Write-Host "Tail logs with:    docker compose logs -f"
Write-Host "Stop everything:   docker compose down"
