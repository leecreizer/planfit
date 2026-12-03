# 플랜핏 노트북 성능 결과 묶기 — 측정이 끝난 뒤 노트북에서 실행한다
#   pwsh -ExecutionPolicy Bypass -File "$env:OneDrive\플랜핏_노트북\report-laptop.ps1"
# OneDrive 「플랜핏_노트북\결과」에 「플랜핏_노트북측정결과_날짜.zip」을 만든다(OneDrive 가 없으면 바탕화면) — 이 PC 로 저절로 올라온다.
#   담는 것: 요약(perf-report) · 브라우저 기록(client.log) · PC 기록(system.log) · 노트북 사양 · 적용한 패치 목록
param([string]$Root)
$ErrorActionPreference = 'Stop'
if (-not $Root) {
  $Root = @($PSScriptRoot, 'C:\planfit-laptop') | Where-Object { Test-Path (Join-Path $_ 'planfit\package.json') } | Select-Object -First 1
}
if (-not $Root -or -not (Test-Path (Join-Path $Root 'planfit\package.json'))) {
  Write-Host 'planfit-laptop.zip 을 푼 폴더를 못 찾았습니다. -Root 로 그 폴더를 알려 주세요(예: -Root D:\planfit-laptop)' -ForegroundColor Red
  exit 1
}
$pf = Join-Path $Root 'planfit'
$od = @($env:OneDriveCommercial, $env:OneDrive, $env:OneDriveConsumer) | Where-Object { $_ -and (Test-Path (Join-Path $_ '플랜핏_노트북')) } | Select-Object -First 1
$dest = if ($od) { Join-Path $od '플랜핏_노트북\결과' } else { [Environment]::GetFolderPath('Desktop') }
New-Item -ItemType Directory -Force $dest | Out-Null
$stamp = Get-Date -Format 'yyyyMMdd_HHmm'
$out = Join-Path $env:TEMP "플랜핏_노트북측정결과_$stamp"
New-Item -ItemType Directory -Force $out | Out-Null

# 요약 — 최근 120분. node 출력은 UTF-8 — 콘솔 인코딩(한국어 윈도우는 949)으로 읽으면 한글이 깨진다(2026-12-03 첫 결과)
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
Push-Location $pf
& node tools/perf-report.mjs --since 120 | Out-File (Join-Path $out '요약.txt') -Encoding utf8
Pop-Location
Copy-Item (Join-Path $pf '.devlog\client.log') $out -ErrorAction SilentlyContinue
Copy-Item (Join-Path $pf '.devlog\system.log') $out -ErrorAction SilentlyContinue
$applied = Join-Path $Root '.applied-patches.txt'
if (Test-Path $applied) { Copy-Item $applied (Join-Path $out '적용한패치.txt') }

# 노트북 사양 — 원인 판단용(이름 · 주소 같은 개인 정보는 담지 않는다)
$spec = [ordered]@{
  cpu = (Get-CimInstance Win32_Processor).Name
  cores = [Environment]::ProcessorCount
  memGB = [math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory / 1GB, 1)
  gpu = (Get-CimInstance Win32_VideoController | ForEach-Object { "$($_.Name) ($($_.DriverVersion)) $($_.CurrentHorizontalResolution)x$($_.CurrentVerticalResolution) $($_.CurrentRefreshRate)Hz" })
  power = (Get-CimInstance Win32_Battery | ForEach-Object { "배터리 $($_.EstimatedChargeRemaining)% · 상태 $($_.BatteryStatus)(2 = 전원 연결)" })
  plan = (powercfg /getactivescheme) -join ' '
  arch = $env:PROCESSOR_ARCHITECTURE
}
$spec | ConvertTo-Json | Out-File (Join-Path $out '노트북사양.json') -Encoding utf8

$zip = Join-Path $dest "플랜핏_노트북측정결과_$stamp.zip"
Compress-Archive -Path "$out\*" -DestinationPath $zip -Force
Remove-Item -Recurse -Force $out
Write-Host "결과 파일: $zip" -ForegroundColor Green
Write-Host $(if ($od) { 'OneDrive 로 이 PC 에 올라갑니다 — 동기화가 끝나면 알려 주세요.' } else { 'OneDrive 폴더가 없어 바탕화면에 만들었습니다 — 이 파일을 보내 주세요.' })
