# PC · 원격 접속 쪽 성능 기록 — 2초마다 한 줄(JSON)을 .devlog/system.log 에 더한다. 끝낼 때는 창을 닫거나 Ctrl+C.
# 사용자 2026-12-02 「노트북에서 실행해서 성능확인 가능하도록 로그 찍어서 최적화 방법 찾아봐」 — 노트북은 이 PC 에 원격 접속해 쓴다.
#   화면(브라우저) 쪽은 src/perfLog.ts 가 .devlog/client.log 에 'perf' 로 남긴다. tools/perf-report.mjs 가 두 기록을 시각으로 맞춰 읽는다.
# 담는 것: 전체 CPU · 크롬 CPU(코어 합, 100 = 코어 하나) · 그래픽카드 사용률 · 메모리, 그리고 원격 데스크톱(RDP) 세션이 있으면
#   원격 화면 초당 장 수(만든 장 · 보낸 장) · 건너뛴 장(이 PC 부족 · 네트워크 부족 · 노트북 부족) · 압축 시간 · 왕복 지연 · 대역폭
param([int]$Every = 2, [int]$Minutes = 30)
$ErrorActionPreference = 'SilentlyContinue'
$root = Split-Path -Parent $PSScriptRoot
$dir = Join-Path $root '.devlog'
New-Item -ItemType Directory -Force $dir | Out-Null
$log = Join-Path $dir 'system.log'
$cores = [Environment]::ProcessorCount
$hasSmi = [bool](Get-Command nvidia-smi -ErrorAction SilentlyContinue)
$base = @('\Processor(_Total)\% Processor Time', '\Memory\Available MBytes', '\Process(chrome*)\% Processor Time')
$rdp = @('\RemoteFX Graphics(*)\Input Frames/Second', '\RemoteFX Graphics(*)\Output Frames/Second',
  '\RemoteFX Graphics(*)\Frames Skipped/Second - Insufficient Server Resources',
  '\RemoteFX Graphics(*)\Frames Skipped/Second - Insufficient Network Resources',
  '\RemoteFX Graphics(*)\Frames Skipped/Second - Insufficient Client Resources',
  '\RemoteFX Graphics(*)\Average Encoding Time', '\RemoteFX Graphics(*)\Frame Quality',
  '\RemoteFX Network(*)\Current TCP RTT', '\RemoteFX Network(*)\Current UDP RTT',
  '\RemoteFX Network(*)\Current TCP Bandwidth', '\RemoteFX Network(*)\Current UDP Bandwidth', '\RemoteFX Network(*)\Total Sent Rate')
$end = (Get-Date).AddMinutes($Minutes)
Write-Host "성능 기록 시작 — $log ($Every 초마다, $Minutes 분 동안). 끝내려면 Ctrl+C"
while ((Get-Date) -lt $end) {
  $s = (Get-Counter -Counter ($base + $rdp) -MaxSamples 1 -SampleInterval $Every).CounterSamples
  $v = @{}
  foreach ($x in $s) { $k = ($x.Path -replace '^\\\\[^\\]+\\', '') ; $v[$k] = $x.CookedValue }
  $chrome = ($s | Where-Object { $_.Path -match '\\process\(chrome' } | Measure-Object CookedValue -Sum).Sum
  # 그래픽카드 — 엔비디아 도구가 있으면 그것, 없으면(노트북 내장 그래픽 등) 윈도우 성능 카운터의 3D 엔진 사용률 합 · 프로세스 그래픽 메모리 합
  if ($hasSmi) { $g = (& nvidia-smi --query-gpu=utilization.gpu,memory.used --format=csv,noheader,nounits 2>$null) -split ',\s*' }
  else {
    $u = (Get-Counter '\GPU Engine(*engtype_3D)\Utilization Percentage' -MaxSamples 1).CounterSamples | Measure-Object CookedValue -Sum
    $m = (Get-Counter '\GPU Process Memory(*)\Local Usage' -MaxSamples 1).CounterSamples | Measure-Object CookedValue -Sum
    $g = @([math]::Min(100, [math]::Round($u.Sum)), [math]::Round($m.Sum / 1MB))
  }
  $sess = (query session 2>$null | Where-Object { $_ -match '^>' }) -replace '\s+', ' '
  $rec = [ordered]@{
    t = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ss.fffZ')
    session = $sess.Trim()
    cpu = [math]::Round($v['processor(_total)\% processor time'], 1)
    chrome = [math]::Round($chrome / $cores, 1)
    gpu = [int]$g[0]; gpuMemMB = [int]$g[1]
    freeMB = [int]$v['memory\available mbytes']
  }
  $fx = $s | Where-Object { $_.Path -match 'remotefx' }
  if ($fx) {
    $one = { param($pat) [math]::Round((($fx | Where-Object { $_.Path -match $pat } | Measure-Object CookedValue -Sum).Sum), 1) }
    $rec.rdp = [ordered]@{
      inFps = & $one 'input frames'; outFps = & $one 'output frames'
      skipServer = & $one 'server resources'; skipNet = & $one 'network resources'; skipClient = & $one 'client resources'
      encMs = & $one 'encoding time'; quality = & $one 'frame quality'
      tcpRtt = & $one 'tcp rtt'; udpRtt = & $one 'udp rtt'
      tcpKbps = & $one 'tcp bandwidth'; udpKbps = & $one 'udp bandwidth'; sentKBs = [math]::Round((& $one 'total sent rate') / 1024, 0)
    }
  }
  ($rec | ConvertTo-Json -Compress -Depth 4) | Add-Content -Path $log -Encoding utf8
}
Write-Host '성능 기록 끝'
