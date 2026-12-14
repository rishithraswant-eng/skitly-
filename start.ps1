$ErrorActionPreference = 'Stop'
if (-not $env:TINYFISH_API_KEY) {
  $tinyfishConfig = Join-Path $env:USERPROFILE '.tinyfish\config.json'
  if (Test-Path -LiteralPath $tinyfishConfig) {
    $env:TINYFISH_API_KEY = (Get-Content -Raw -LiteralPath $tinyfishConfig | ConvertFrom-Json).api_key
  }
}
Set-Location -LiteralPath $PSScriptRoot
node server.mjs
