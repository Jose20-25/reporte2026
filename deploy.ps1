# Publica la página y las reglas de seguridad en Firebase.
Write-Host "=== Publicando Reportes Misioneros ===" -ForegroundColor Cyan
if (-not (Get-Command firebase -ErrorAction SilentlyContinue)) {
    Write-Host "Falta Firebase CLI. Instálalo con: npm install -g firebase-tools" -ForegroundColor Red
    exit 1
}
Set-Location -Path $PSScriptRoot
firebase deploy --project reporte2027 --only "hosting,firestore:rules"
if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "Listo. Si es la primera vez, abre https://reporte2027.web.app/configurar.html" -ForegroundColor Green
}
