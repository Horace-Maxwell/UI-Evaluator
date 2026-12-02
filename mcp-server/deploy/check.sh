#!/usr/bin/env bash
# Check the UI-Studio MCP server locally (and, with --public, through its public URL).
#   bash mcp-server/deploy/check.sh <public host name> [port] [--public]
set -euo pipefail
HOST="${1:?give the public host name}"
PORT="${2:-8766}"
LOCAL="http://127.0.0.1:${PORT}"
ok() { printf '  ok   %s\n' "$1"; }
bad() { printf '  FAIL %s\n' "$1"; FAILED=1; }
FAILED=0
check() { # $1 label, $2 base URL, $3 Host header or ''
  local base="$2" hdr=()
  [ -n "$3" ] && hdr=(-H "Host: $3")
  local health tools call
  health=$(curl -fsS "$base/healthz" 2>/dev/null || true)
  [[ "$health" == *'"ok":true'* ]] && ok "$1 healthz $health" || bad "$1 healthz"
  tools=$(curl -fsS "${hdr[@]}" -H 'content-type: application/json' -H 'accept: application/json, text/event-stream' \
    -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' "$base/mcp" 2>/dev/null | grep -o '"readOnlyHint":true' | wc -l | tr -d ' ')
  [ "$tools" -ge 10 ] && ok "$1 tools/list: $tools read-only tools" || bad "$1 tools/list ($tools)"
  call=$(curl -fsS "${hdr[@]}" -H 'content-type: application/json' -H 'accept: application/json, text/event-stream' \
    -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"check_color_contrast","arguments":{"foreground":"#767676","background":"#ffffff"}}}' "$base/mcp" 2>/dev/null || true)
  [[ "$call" == *'"ratio":4.54'* ]] && ok "$1 check_color_contrast 4.54:1" || bad "$1 tools/call"
}
check local "$LOCAL" "$HOST"
if [[ " $* " == *" --public "* ]]; then
  check public "https://$HOST" ''
  code=$(curl -s -o /dev/null -w '%{http_code}' "https://$HOST/.well-known/openai-apps-challenge")
  echo "  info domain-verification file: HTTP $code (404 until the token is placed)"
fi
exit $FAILED
