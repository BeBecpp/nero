<#
  VERIFY_AND_PUSH.ps1 — verify the site, then push the CURRENT feature branch.

  What it will never do:
    - push to main/master, force-push, rewrite history or rename branches
    - delete package-lock.json (installs are reproducible with `npm ci`)
    - `git add -A` or commit for you (you choose what goes into a commit)
    - change the remote URL or `git init`

  Pushing a feature branch makes Vercel build a protected *preview*.
  Production only changes when a reviewed pull request is merged into main.

  Usage:
    powershell -ExecutionPolicy Bypass -File .\VERIFY_AND_PUSH.ps1            # verify + push
    powershell -ExecutionPolicy Bypass -File .\VERIFY_AND_PUSH.ps1 -NoPush    # verify only
    powershell -ExecutionPolicy Bypass -File .\VERIFY_AND_PUSH.ps1 -SkipInstall
#>
param(
  [switch]$NoPush,
  [switch]$SkipInstall
)

$ErrorActionPreference = "Stop"
function Step($n, $text) { Write-Host "[$n] $text" -ForegroundColor Cyan }
function Fail($text) { Write-Host "STOP: $text" -ForegroundColor Red; exit 1 }
function Run($exe, [string[]]$argv) {
  & $exe @argv
  if ($LASTEXITCODE -ne 0) { Fail "$exe $($argv -join ' ') exited with $LASTEXITCODE" }
}

Step 1 "Checking the repository..."
git rev-parse --is-inside-work-tree *> $null
if ($LASTEXITCODE -ne 0) { Fail "not inside a git repository." }
$branch = (git rev-parse --abbrev-ref HEAD).Trim()
if ($branch -eq "HEAD") { Fail "detached HEAD. Check out a feature branch first." }
if ($branch -in @("main", "master")) {
  Fail "you are on '$branch'. Create or switch to a feature branch: git switch -c my-change"
}
$dirty = git status --porcelain
if ($dirty) {
  Write-Host $dirty
  Fail "uncommitted changes. Review them, commit what you mean to ship, then run this again."
}
Write-Host "Branch: $branch"

if (-not $SkipInstall) {
  Step 2 "Installing locked dependencies (npm ci)..."
  Run "npm" @("ci")
} else {
  Step 2 "Skipping install."
}

Step 3 "Verifying: proof records, TypeScript, production build..."
Run "npm" @("run", "verify")

if ($NoPush) {
  Write-Host "Verified. Not pushing (-NoPush)." -ForegroundColor Green
  exit 0
}

Step 4 "Pushing '$branch' (no force)..."
git push -u origin $branch
if ($LASTEXITCODE -ne 0) {
  Fail "push rejected. If the remote has commits you lack: git pull --no-rebase origin $branch, re-run this script. Never force-push."
}

Write-Host "Done. Vercel will build a preview for '$branch'. Production changes only after a reviewed merge into main." -ForegroundColor Green
