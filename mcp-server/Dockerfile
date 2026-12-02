# The UI-Studio MCP server as a small container. Build from the repository root:
#   docker build -f mcp-server/Dockerfile -t ui-studio-mcp:<version> .
# It needs no dependencies: Node.js and the files the tools read (the skills' scripts and data).
FROM node:22-alpine
WORKDIR /app
COPY LICENSE NOTICE.md ./
COPY skills ./skills
COPY mcp-server ./mcp-server
USER node
ENV NODE_ENV=production
EXPOSE 8766
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:8766/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "mcp-server/server.mjs", "--bind", "0.0.0.0", "--port", "8766"]
