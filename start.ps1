$ErrorActionPreference = "SilentlyContinue"
$host.UI.RawUI.ForegroundColor = $null
Set-Location $PSScriptRoot

function Build-Step($name, $dir, $cmd) {
  Push-Location $dir
  Invoke-Expression $cmd *>$null
  Pop-Location
}

Build-Step "shared" "packages\shared" "bun run build"
Build-Step "server" "packages\server" "bun run build"
Build-Step "frontend" "packages\frontend" "bun run build"
Build-Step "desktop" "packages\desktop" "bun run build"

$env:NODE_ENV = "production"
Push-Location "packages\desktop"
$electron = Join-Path (Get-Location) "node_modules\.bin\electron.cmd"
$main = Join-Path (Get-Location) "dist\main.js"
Start-Process -WindowStyle Hidden -FilePath $electron -ArgumentList $main
Pop-Location
