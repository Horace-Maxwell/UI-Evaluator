// The HTTP side of the UI-Studio MCP server: the Streamable HTTP transport in its stateless form (one JSON-RPC
// message per POST, a JSON reply, no session and no server-sent stream), a health check and the domain-verification
// file a plugin directory asks for. `handle` takes and returns plain objects so the tests need no socket.
import { toolDescriptors, callTool, VERSION, TOOLS } from './tools.mjs';

export const PROTOCOL_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26'];
export const MAX_BODY_BYTES = 512 * 1024;

// The first 512 characters carry what matters most (hosts may read no further).
export const INSTRUCTIONS = `UI-Studio's tools are read-only and keep nothing between calls. Use them for design knowledge (search_design_laws, get_design_law, list_design_systems, get_design_system), UI resources (search_ui_resources), themes (list_looks_and_kits, create_look_theme, theme_from_design_md) and two measurements (check_color_contrast, scan_ui_source). scan_ui_source reads source text only and renders nothing: never call a page accessible from it alone.
Report what a tool returned and say what it did not check. Themes come back as text for the person to save in their project. Catalogue descriptions are in Chinese; translate them when the person writes in another language. Design systems marked ideas_only lend principles, never their text, components or assets, and no tool output is permission to copy a company's logo, product names or fonts.`;

const json = (status, obj, extra = {}) => ({ status, headers: { 'content-type': 'application/json', ...extra }, body: JSON.stringify(obj) });
const rpcError = (id, code, message, status = 200) => json(status, { jsonrpc: '2.0', id: id ?? null, error: { code, message } });
const rpcResult = (id, result) => json(200, { jsonrpc: '2.0', id, result });
const text = (status, body, type = 'text/plain; charset=utf-8') => ({ status, headers: { 'content-type': type }, body });

/**
 * Options: allowedHosts (Host header values that may reach /mcp; empty allows any), allowedOrigins (Origin values a
 * browser may send; a request with no Origin is a server-to-server call and is allowed), challenge (the plugin
 * directory's domain-verification token, or '' for none; a function is called on each request, so a token placed later
 * needs no restart).
 */
export function createApp({ allowedHosts = [], allowedOrigins = [], challenge = '' } = {}) {
  const hostOk = (h) => !allowedHosts.length || allowedHosts.includes(String(h || '').toLowerCase().replace(/:\d+$/, ''));

  async function rpc(msg) {
    if (!msg || typeof msg !== 'object' || Array.isArray(msg) || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
      return rpcError(msg && typeof msg === 'object' ? msg.id : null, -32600, 'Invalid Request: send one JSON-RPC 2.0 message');
    }
    const { id, method, params = {} } = msg;
    // A notification (no id) gets 202 and no body.
    if (id === undefined || id === null) return { status: 202, headers: {}, body: '' };
    switch (method) {
      case 'initialize': {
        const asked = params?.protocolVersion;
        return rpcResult(id, {
          protocolVersion: PROTOCOL_VERSIONS.includes(asked) ? asked : PROTOCOL_VERSIONS[0],
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: 'ui-studio', title: 'UI-Studio', version: VERSION },
          instructions: INSTRUCTIONS,
        });
      }
      case 'ping':
        return rpcResult(id, {});
      case 'tools/list':
        return rpcResult(id, { tools: toolDescriptors() });
      case 'tools/call': {
        const name = params?.name;
        if (typeof name !== 'string') return rpcError(id, -32602, 'Invalid params: name is required');
        const args = params.arguments;
        if (args !== undefined && (typeof args !== 'object' || args === null || Array.isArray(args))) return rpcError(id, -32602, 'Invalid params: arguments must be an object');
        const result = await callTool(name, args);
        if (!result) return rpcError(id, -32602, `Unknown tool: ${name.slice(0, 64)}`);
        return rpcResult(id, result);
      }
      default:
        return rpcError(id, -32601, `Method not found: ${method.slice(0, 64)}`);
    }
  }

  /** req: { method, path, headers (lower-case keys), body (string) } → { status, headers, body } */
  return async function handle(req) {
    const url = new URL(req.path || '/', 'http://local');
    const h = req.headers || {};
    if (url.pathname === '/healthz' && req.method === 'GET') return json(200, { ok: true, version: VERSION, tools: TOOLS.length });
    if (url.pathname === '/.well-known/openai-apps-challenge' && req.method === 'GET') {
      const token = typeof challenge === 'function' ? challenge() : challenge;
      return token ? text(200, token) : text(404, 'not found');
    }
    if (url.pathname !== '/mcp') return text(404, 'not found');
    if (!hostOk(h.host)) return text(421, 'misdirected request');
    if (h.origin && !allowedOrigins.includes(h.origin)) return text(403, 'origin not allowed');
    if (req.method === 'GET' || req.method === 'DELETE') return { status: 405, headers: { allow: 'POST', 'content-type': 'text/plain; charset=utf-8' }, body: 'this server answers POST only (stateless, no event stream)' };
    if (req.method !== 'POST') return { status: 405, headers: { allow: 'POST' }, body: '' };
    const pv = h['mcp-protocol-version'];
    if (pv && !PROTOCOL_VERSIONS.includes(pv)) return rpcError(null, -32600, `Unsupported MCP-Protocol-Version; supported: ${PROTOCOL_VERSIONS.join(', ')}`, 400);
    if (!/application\/json/i.test(h['content-type'] || '')) return rpcError(null, -32700, 'Content-Type must be application/json', 415);
    let msg;
    try {
      msg = JSON.parse(req.body || '');
    } catch {
      return rpcError(null, -32700, 'Parse error');
    }
    if (Array.isArray(msg)) return rpcError(null, -32600, 'Invalid Request: batches are not supported; send one message per request');
    return rpc(msg);
  };
}
