$ErrorActionPreference = "Stop"

Write-Host "[1/6] Cleaning old local build files..." -ForegroundColor Cyan
Remove-Item -Recurse -Force node_modules, .next -ErrorAction SilentlyContinue
Remove-Item -Force package-lock.json -ErrorAction SilentlyContinue

Write-Host "[2/6] Installing exact project dependencies..." -ForegroundColor Cyan
npm install

Write-Host "[3/6] Running TypeScript check..." -ForegroundColor Cyan
npm run typecheck

Write-Host "[4/6] Running production build..." -ForegroundColor Cyan
npm run build

Write-Host "[5/6] Preparing Git repository..." -ForegroundColor Cyan
if (-not (Test-Path ".git")) {
  git init
}

git branch -M main
$remoteExists = git remote 2>$null | Select-String -SimpleMatch "origin"
if ($remoteExists) {
  git remote set-url origin "https://github.com/BeBecpp/nero.git"
} else {
  git remote add origin "https://github.com/BeBecpp/nero.git"
}

git add -A
$changes = git status --porcelain
if ($changes) {
  git commit -m "fix: deploy verified Nero portfolio"
} else {
  Write-Host "No new file changes to commit." -ForegroundColor Yellow
}

Write-Host "[6/6] Force-pushing verified main branch..." -ForegroundColor Cyan
git push -u origin main --force

Write-Host "Done. Vercel should start a fresh deployment automatically." -ForegroundColor Green
