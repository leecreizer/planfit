#!/usr/bin/env bash
# 저장소 공개·비공개 전환 — 성능 검토(노트북에서 Pages 로 열어 보기)할 때만 공개로 연다.
#   bash tools/pages-toggle.sh open    공개 + Pages 켜기(gh-pages 가지에 올라가 있는 빌드 그대로)
#   bash tools/pages-toggle.sh close   비공개(무료 계정이라 Pages 도 같이 내려간다)
#   bash tools/pages-toggle.sh status  지금 상태
# 새 빌드를 올리는 일은 하지 않는다 — 코드가 바뀌었으면 배포(vite build → dist 를 gh-pages 로)를 먼저 한다.
# 필요: gh CLI 로그인(gh auth status)
set -e
REPO=leecreizer/kitchen-planner
URL=https://leecreizer.github.io/kitchen-planner/

status() {
  local vis pages
  vis=$(gh repo view "$REPO" --json visibility --jq .visibility)
  pages=$(gh api "repos/$REPO/pages" --jq .status 2>/dev/null) || pages='꺼짐'
  echo "저장소: $vis · Pages: $pages"
}

case "${1:-status}" in
  open)
    gh repo edit "$REPO" --visibility public --accept-visibility-change-consequences
    # 비공개로 바꾸면 Pages 설정이 지워진다 — 다시 만든다(이미 있으면 409, 무시)
    gh api -X POST "repos/$REPO/pages" -f 'source[branch]=gh-pages' -f 'source[path]=/' >/dev/null 2>&1 || true
    echo "공개로 바꿨어요. Pages 가 뜨기까지 1~2분: ${URL}"
    for _ in $(seq 1 30); do
      [ "$(curl -s -o /dev/null -w '%{http_code}' "${URL}?t=$RANDOM")" = 200 ] && { echo "Pages 열림"; break; }
      sleep 10
    done
    status ;;
  close)
    gh repo edit "$REPO" --visibility private --accept-visibility-change-consequences
    echo "비공개로 바꿨어요(Pages 도 내려가요)."
    status ;;
  status) status ;;
  *) echo "사용: bash tools/pages-toggle.sh open|close|status"; exit 1 ;;
esac
