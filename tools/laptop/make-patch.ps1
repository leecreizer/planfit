# 노트북 패치 만들기 — 이 PC 에서 실행한다. 바뀐 파일을 OneDrive 「플랜핏_노트북\패치\번호_이름.zip」으로 넣고,
#   노트북용 스크립트(start-laptop · report-laptop)를 OneDrive 「플랜핏_노트북」에 최신으로 복사한다. 노트북은 start-laptop 이 새 패치를 덮어쓴다.
#   pwsh -File tools\laptop\make-patch.ps1 -Name 저사양효과끄기 -Files planfit/src/main.ts,planfit/src/perf.ts
#   -Files 를 빼면 스크립트만 복사한다. 경로는 D:\AI_Projects 기준(planfit · floorplan · storage-planner 아래)
# 사용자 2026-12-03 「파일을 노트북에 옮길 필요가 있어?」 → OneDrive 로 주고받기
param([string]$Name = '', [string[]]$Files = @())
$ErrorActionPreference = 'Stop'
$here = $PSScriptRoot
$base = (Resolve-Path (Join-Path $here '..\..\..')).Path          # D:\AI_Projects
$od = @($env:OneDriveCommercial, $env:OneDrive, $env:OneDriveConsumer) | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
if (-not $od) { throw 'OneDrive 폴더가 없습니다' }
$box = Join-Path $od '플랜핏_노트북'
foreach ($d in $box, "$box\패치", "$box\결과") { New-Item -ItemType Directory -Force $d | Out-Null }
# 노트북에서 바로 실행하는 스크립트 — 윈도우 PowerShell 5 도 한글을 읽게 BOM 붙여 복사
foreach ($f in 'start-laptop.ps1', 'report-laptop.ps1') {
  $t = [IO.File]::ReadAllText((Join-Path $here $f), [Text.Encoding]::UTF8)
  [IO.File]::WriteAllText((Join-Path $box $f), $t, [Text.UTF8Encoding]::new($true))
}
Write-Host "스크립트 복사: $box"
if (-not $Files.Count) { return }

$Files = $Files | ForEach-Object { $_ -split ',' } | Where-Object { $_ } | ForEach-Object { $_.Trim().Replace('\', '/') }
foreach ($f in $Files) {
  if ($f -notmatch '^(planfit|floorplan|storage-planner)/') { throw "planfit · floorplan · storage-planner 아래 파일만: $f" }
  if ($f -match '(^|/)\.env|node_modules/') { throw "넣지 않는 파일: $f" }
  if (-not (Test-Path (Join-Path $base $f))) { throw "없는 파일: $f" }
}
$n = 1 + ((Get-ChildItem "$box\패치" -Filter *.zip | ForEach-Object { if ($_.Name -match '^(\d+)_') { [int]$Matches[1] } } | Measure-Object -Maximum).Maximum ?? 0)
$zip = Join-Path "$box\패치" ('{0:000}_{1}.zip' -f $n, ($Name -replace '[\\/:*?"<>| ]', '-'))
Push-Location $base
& "$env:SystemRoot\System32\tar.exe" -a -cf $zip @Files
Pop-Location
if ($LASTEXITCODE -ne 0) { throw 'zip 만들기 실패' }
Write-Host "패치: $zip ($($Files.Count)개 파일)" -ForegroundColor Green
& "$env:SystemRoot\System32\tar.exe" -tf $zip
