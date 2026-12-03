# 플랜핏 노트북 성능 측정 — 노트북에서 실행한다
#   pwsh -ExecutionPolicy Bypass -File "$env:OneDrive\플랜핏_노트북\start-laptop.ps1"
# 하는 일: ⓪ OneDrive 「플랜핏_노트북\패치」의 새 패치를 덮어쓴다 ① Node.js 확인 ② 세 폴더(planfit · floorplan · storage-planner)를 같은 node_modules 에 연결
#   ③ ARM 노트북이면 그 칩용 빌드 도구를 받는다 ④ PC 성능 기록 창 ⑤ 개발 서버 창 ⑥ 브라우저로 http://127.0.0.1:5250/?gputime
# 사용자 2026-12-03 「파일을 노트북에 옮길 필요가 있어?」 — 이 스크립트 · 패치 · 결과가 OneDrive 로 오간다. 손으로 옮기는 건 처음 압축(planfit-laptop.zip) 한 번뿐.
#   원본은 이 PC 의 planfit/tools/laptop/ — make-patch.ps1 이 OneDrive 로 복사한다.
param([string]$Root)
$ErrorActionPreference = 'Stop'

# 압축을 푼 폴더 — 지정 > 이 스크립트 옆 > C:\planfit-laptop
if (-not $Root) {
  $Root = @($PSScriptRoot, 'C:\planfit-laptop') | Where-Object { Test-Path (Join-Path $_ 'planfit\package.json') } | Select-Object -First 1
}
if (-not $Root -or -not (Test-Path (Join-Path $Root 'planfit\package.json'))) {
  Write-Host 'planfit-laptop.zip 을 푼 폴더를 못 찾았습니다. C:\planfit-laptop 에 풀거나, -Root 로 그 폴더를 알려 주세요.' -ForegroundColor Red
  Write-Host '  예: pwsh -ExecutionPolicy Bypass -File .\start-laptop.ps1 -Root D:\planfit-laptop'
  exit 1
}
Write-Host "플랜핏 폴더: $Root"
$shell = if (Get-Command pwsh -ErrorAction SilentlyContinue) { 'pwsh' } else { 'powershell' }

# ⓪ 새 패치 — 이 PC 가 OneDrive 에 넣은 zip 을 이름 순으로 한 번씩 덮어쓴다(적용한 것은 .applied-patches.txt 에 적어 둔다)
$od = @($env:OneDriveCommercial, $env:OneDrive, $env:OneDriveConsumer) | Where-Object { $_ -and (Test-Path (Join-Path $_ '플랜핏_노트북')) } | Select-Object -First 1
if ($od) {
  $box = Join-Path $od '플랜핏_노트북\패치'
  $done = Join-Path $Root '.applied-patches.txt'
  $seen = @(if (Test-Path $done) { Get-Content $done -Encoding utf8 })
  $new = 0
  foreach ($z in @(Get-ChildItem $box -Filter *.zip -ErrorAction SilentlyContinue | Sort-Object Name)) {
    $id = "$($z.Name)|$($z.Length)"
    if ($seen -contains $id) { continue }
    Write-Host "패치 적용: $($z.Name)" -ForegroundColor Cyan
    & "$env:SystemRoot\System32\tar.exe" -xf $z.FullName -C $Root
    if ($LASTEXITCODE -ne 0) { Write-Host "패치를 못 풀었습니다: $($z.Name) — OneDrive 가 아직 내려받는 중일 수 있습니다. 잠시 뒤 다시 실행하세요" -ForegroundColor Red; exit 1 }
    Add-Content $done $id -Encoding utf8
    $new++
  }
  Write-Host $(if ($new) { "새 패치 $new 개 적용" } else { '새 패치 없음' })
} else {
  Write-Host 'OneDrive 에 「플랜핏_노트북」 폴더가 없습니다 — 새 패치 확인을 건너뜁니다(이 PC 와 같은 계정 OneDrive 가 동기화되는지 확인)' -ForegroundColor Yellow
}

# ① Node.js — 20 이상
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
  Write-Host 'Node.js 가 없습니다. 아래로 설치한 뒤 PowerShell 창을 새로 열어 다시 실행하세요.' -ForegroundColor Red
  Write-Host '  winget install OpenJS.NodeJS.LTS'
  exit 1
}
$ver = [version]((& node -v).TrimStart('v'))
if ($ver.Major -lt 20) { Write-Host "Node.js $ver 는 너무 낮습니다(20 이상). winget upgrade OpenJS.NodeJS.LTS" -ForegroundColor Red; exit 1 }
Write-Host "Node.js $ver 확인"

# ② node_modules 연결 — 세 폴더가 압축 안의 node_modules 하나를 같이 쓴다(관리자 권한 필요 없음)
foreach ($d in 'planfit', 'floorplan', 'storage-planner') {
  $l = Join-Path $Root "$d\node_modules"
  if (-not (Test-Path $l)) { New-Item -ItemType Junction -Path $l -Target (Join-Path $Root 'node_modules') | Out-Null; Write-Host "$d → node_modules 연결" }
}

# ③ ARM 노트북(스냅드래곤 등) — 압축 안 빌드 도구는 x64 용이라 ARM 용을 같은 판으로 받는다
if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') {
  $nm = Join-Path $Root 'node_modules'
  $ev = (Get-Content (Join-Path $nm 'esbuild\package.json') | ConvertFrom-Json).version
  $rv = (Get-Content (Join-Path $nm 'rollup\package.json') | ConvertFrom-Json).version
  if (-not (Test-Path (Join-Path $nm '@esbuild\win32-arm64'))) {
    Write-Host "ARM 노트북 — esbuild $ev · rollup $rv 의 ARM 판을 받습니다"
    Push-Location $Root
    & npm install --no-save --no-package-lock "@esbuild/win32-arm64@$ev" "@rollup/rollup-win32-arm64-msvc@$rv"
    Pop-Location
  }
}

# ④ PC 성능 기록(2초마다 · 60분) — 따로 창
Start-Process $shell -ArgumentList '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', (Join-Path $Root 'planfit\tools\perf-system.ps1'), '-Minutes', '60' -WorkingDirectory (Join-Path $Root 'planfit')

# ⑤ 개발 서버 — 따로 창(닫으면 서버가 꺼진다)
$vite = Join-Path $Root 'node_modules\vite\bin\vite.js'
Start-Process $shell -ArgumentList '-NoExit', '-NoProfile', '-Command', "node '$vite' --port 5250 --host 127.0.0.1 --strictPort" -WorkingDirectory (Join-Path $Root 'planfit')

# ⑥ 서버가 뜨면 브라우저로 — 주소 끝 ?gputime 은 그래픽카드 시간 측정
Write-Host '개발 서버를 기다리는 중…(처음엔 1분쯤 걸립니다)'
$ok = $false
for ($i = 0; $i -lt 180; $i++) {
  try { if ((Invoke-WebRequest 'http://127.0.0.1:5250/' -UseBasicParsing -TimeoutSec 2).StatusCode -eq 200) { $ok = $true; break } } catch { }
  Start-Sleep 1
}
if (-not $ok) { Write-Host '개발 서버가 3분 안에 뜨지 않았습니다 — 개발 서버 창의 오류 글을 알려 주세요' -ForegroundColor Red; exit 1 }
$chrome = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if ($chrome) { Start-Process $chrome 'http://127.0.0.1:5250/?gputime' } else { Start-Process 'http://127.0.0.1:5250/?gputime' }
Write-Host ''
Write-Host '열렸습니다. 3~5분 평소처럼 써 보세요(도면 불러오기 · 3D 돌리기 · 방 고르기 · 메뉴).' -ForegroundColor Green
Write-Host '끝나면 같은 OneDrive 폴더의 report-laptop.ps1 을 실행하면 결과가 OneDrive 로 이 PC 에 올라갑니다.'
