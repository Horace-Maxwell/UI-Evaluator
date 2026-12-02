#!/usr/bin/env bash
# Run (or replace) the UI-Studio MCP container on the host behind the Cloudflare tunnel.
#   bash mcp-server/deploy/run_container.sh <public host name> [image tag] [port]
#   e.g. bash mcp-server/deploy/run_container.sh mcp.example.org ui-studio-mcp:4.1.0 8766
# The container listens on 127.0.0.1:<port> only; the tunnel routes https://<host> to it. It runs read-only, as a
# non-root user, with no capabilities. The domain-verification token, if any, is read from
# ~/.config/ui-studio-mcp/challenge (one line) on every request, so placing it needs no restart.
set -euo pipefail
HOST="${1:?give the public host name, e.g. mcp.example.org}"
IMAGE="${2:-ui-studio-mcp:latest}"
PORT="${3:-8766}"
NAME=ui-studio-mcp
CONF="$HOME/.config/ui-studio-mcp"
mkdir -p "$CONF"
touch "$CONF/challenge"
chmod 600 "$CONF/challenge"

# Another program on the port would answer the health checks instead of this container.
if lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
  holder=$(docker ps --filter "name=^${NAME}$" --format '{{.Names}}' || true)
  if [ "$holder" != "$NAME" ]; then
    echo "port $PORT is in use by another program:" >&2
    lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >&2
    exit 1
  fi
fi

docker rm -f "$NAME" >/dev/null 2>&1 || true
docker run -d --name "$NAME" \
  --restart unless-stopped \
  --read-only --tmpfs /tmp:rw,size=16m \
  --cap-drop ALL --security-opt no-new-privileges \
  --memory 512m --pids-limit 256 \
  -p "127.0.0.1:${PORT}:8766" \
  -e UI_STUDIO_MCP_ALLOWED_HOSTS="$HOST,localhost,127.0.0.1" \
  -e UI_STUDIO_MCP_CHALLENGE_FILE=/run/ui-studio/challenge \
  -v "$CONF/challenge:/run/ui-studio/challenge:ro" \
  "$IMAGE" >/dev/null

for _ in $(seq 1 30); do
  if curl -fsS "http://127.0.0.1:${PORT}/healthz" >/dev/null 2>&1; then
    bash "$(dirname "$0")/check.sh" "$HOST" "$PORT"
    exit 0
  fi
  sleep 1
done
echo "the container did not become healthy; docker logs $NAME:" >&2
docker logs --tail 50 "$NAME" >&2
exit 1
