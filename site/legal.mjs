// The publisher pages a plugin directory asks for: privacy policy, terms of use and support, in English and Chinese.
// site/build.mjs writes them as privacy.html, terms.html and support.html. The publisher named here must match the
// identity that submits the plugin (tools/openai-plugin/plugin.json), and tests/core/openai-plugin.test.mjs checks it.
import { TOOLS } from '../mcp-server/lib/tools.mjs';

export const PUBLISHER = 'Hongxu Dong';
export const EFFECTIVE = '2026-12-02';
// The tools service: where it runs and the host name in tools/openai-plugin/mcp.json.
export const SERVICE_LOCATION = ['the United States', '美国'];
const REPO = 'https://github.com/Horace-Maxwell/UI-Studio';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const PAGES = {
  privacy: {
    title: 'Privacy policy · UI-Studio',
    h1: ['Privacy policy', '隐私政策'],
    sections: [
      [['Who publishes UI-Studio', '发布者'], [`UI-Studio is open-source software (Apache-2.0) published by ${PUBLISHER}. Source: <a href="${REPO}">${REPO}</a>.`, `UI-Studio 是开源软件（Apache-2.0），发布者为 ${PUBLISHER}。源代码：<a href="${REPO}">${REPO}</a>。`]],
      [['Two parts', '两个部分'], ['UI-Studio has two parts. The skills are instructions and local scripts that your AI assistant reads and runs; they send nothing to the publisher. The UI-Studio tools are an optional online service (a remote MCP server) that hosts such as ChatGPT and Codex can call; this policy describes what it receives and what happens to it.', 'UI-Studio 分两部分。技能是 AI 助手读取和运行的说明文件与本地脚本，不向发布者发送任何内容。UI-Studio 工具是一个可选的在线服务（远程 MCP 服务器），ChatGPT、Codex 等宿主可以调用它；本政策说明它收到什么、如何处理。']],
      [['What the tools service receives', '工具服务收到什么'], ['Only what your assistant puts into a tool call: search words, the names of looks, kits and design systems, colour values, the text of a DESIGN.md you give it, or the source of one UI file you ask it to scan. The table below lists every field. With each call the host may also attach its own metadata (for example a locale or anonymous identifiers); the service does not use it. Like any web service it also sees network data such as your host\'s IP address. It does not ask for your name, email address, location, account or payment details, and it has no sign-in.', '只有助手放进工具调用的内容：搜索词，外观、组件库与设计体系的名称，颜色值，你提供的 DESIGN.md 文本，或你要求扫描的单个界面源文件。下表列出全部字段。宿主每次调用时也可能附带它自己的元数据（例如语言区域或匿名标识），服务不使用这些内容。和所有网络服务一样，它也会看到网络数据，例如宿主的 IP 地址。服务不索取姓名、邮箱、位置、账号或支付信息，也没有登录。']],
      [['How it is used and how long it is kept', '如何使用、保存多久'], ['Each call is used only to compute that call\'s answer, in memory. The service keeps no request log, no database and no copy of what you send: the input is discarded when the answer is returned, within seconds. Do not paste secrets, credentials or personal data into source you ask it to scan; remove them first.', '每次调用的内容只在内存中用于计算这一次的回答。服务不记录请求日志，没有数据库，不保留你发送内容的副本：回答返回后（几秒之内）即丢弃。请不要在要扫描的源码里粘贴密钥、凭证或个人信息，先删掉再发送。']],
      [['Who else handles it', '还有谁会处理'], [`The answer goes back to your host and becomes part of your conversation there, under the host\'s own policy (for ChatGPT, OpenAI\'s). Traffic reaches the service through Cloudflare, which processes connection data under its own privacy policy. The service runs on hardware operated by the publisher in ${SERVICE_LOCATION[0]}. The publisher does not sell or share tool inputs, and uses them for nothing else.`, `回答返回给宿主，成为你在那里对话的一部分，适用宿主自己的政策（ChatGPT 适用 OpenAI 的政策）。请求经 Cloudflare 到达服务，Cloudflare 按其隐私政策处理连接数据。服务运行在发布者于${SERVICE_LOCATION[1]}运营的设备上。发布者不出售、不分享工具输入，也不作其他用途。`]],
      [['Your choices', '你的选择'], ['The tools are optional: you can use UI-Studio\'s skills without them, turn the plugin off in your host at any time, or run the same server yourself from the open source code. Because nothing is kept, there is nothing stored to delete; questions go to GitHub Issues (below).', '工具是可选的：可以只用技能、不调用工具，可以随时在宿主里关闭插件，也可以用开源代码自己运行同样的服务。因为不保留任何内容，所以没有可删除的存储；有疑问请在下方的 GitHub Issues 提出。']],
      [['On your computer', '在你电脑上'], ['When your assistant runs the local checks, the files they write (screenshots, findings, reports, PRODUCT.md, DESIGN.md and the .ui-evaluator/ folder) stay in your own project, and you can delete them at any time. Only when you agree, the checks download a browser (Chromium, from the Playwright project) into a local cache. Pages that UI-Studio builds or previews may load web fonts from Google Fonts and component libraries from public CDNs, under those services\' own policies.', '助手运行本地检查时，生成的文件（截图、问题记录、报告、PRODUCT.md、DESIGN.md 和 .ui-evaluator/ 文件夹）留在你自己的项目里，可以随时删除。只有在你同意后，检查工具才会把浏览器（Playwright 提供的 Chromium）下载到本地缓存。UI-Studio 构建或预览的页面可能从 Google Fonts 加载字体、从公共 CDN 加载组件库，适用这些服务各自的政策。']],
      [['Children', '未成年人'], ['UI-Studio is a design and developer tool. It is not directed at children under 13.', 'UI-Studio 是设计与开发工具，不面向 13 岁以下的儿童。']],
      [['Changes and contact', '变更与联系'], [`This policy is effective from ${EFFECTIVE}. Changes are published on this page and in the repository's history. Questions: <a href="${REPO}/issues">GitHub Issues</a>.`, `本政策自 ${EFFECTIVE} 起生效。如有变更，会发布在本页和仓库的提交历史中。有疑问请在 <a href="${REPO}/issues">GitHub Issues</a> 提出。`]],
    ],
  },
  terms: {
    title: 'Terms of use · UI-Studio',
    h1: ['Terms of use', '使用条款'],
    sections: [
      [['The software', '软件'], [`UI-Studio is published by ${PUBLISHER} under the Apache License 2.0 (<a href="${REPO}/blob/main/LICENSE">LICENSE</a>). You may use, copy and change it under that licence. Third-party sources it draws on are listed in <a href="${REPO}/blob/main/NOTICE.md">NOTICE.md</a>.`, `UI-Studio 由 ${PUBLISHER} 以 <span lang="en">Apache License 2.0</span> 发布（<a href="${REPO}/blob/main/LICENSE">LICENSE</a>），你可以按该许可使用、复制和修改。所借鉴的第三方来源列在 <a href="${REPO}/blob/main/NOTICE.md">NOTICE.md</a>。`]],
      [['No warranty', '不提供担保'], ['UI-Studio is provided as is, without warranty of any kind. Its checks report what they measured; they do not certify that a page is accessible, legal or fit for a purpose. You remain responsible for what you build and ship.', 'UI-Studio 按“现状”提供，不作任何担保。它的检查只报告实际测到的结果，不证明页面无障碍、合法或适合某种用途。你对自己构建和发布的内容负责。']],
      [['Names and design systems', '名称与设计体系'], ['Names of companies, products and design systems mentioned by UI-Studio belong to their owners and are used to describe them. UI-Studio summarises their public guidance in its own words and never asks you to copy a company\'s logo, product names, photographs or unlicensed fonts.', 'UI-Studio 提到的公司、产品和设计体系名称归各自所有者，仅用于描述。UI-Studio 用自己的话概括它们公开的规范，从不要求你使用他人的标志、产品名、照片或未获授权的字体。']],
      [['Changes and contact', '变更与联系'], [`These terms are effective from ${EFFECTIVE}. Questions: <a href="${REPO}/issues">GitHub Issues</a>.`, `本条款自 ${EFFECTIVE} 起生效。有疑问请在 <a href="${REPO}/issues">GitHub Issues</a> 提出。`]],
    ],
  },
  support: {
    title: 'Support · UI-Studio',
    h1: ['Support', '支持'],
    sections: [
      [['Get help', '获取帮助'], [`Open an issue at <a href="${REPO}/issues">${REPO}/issues</a>: describe what you asked the assistant, what happened and what you expected. Questions in English or Chinese are welcome.`, `请在 <a href="${REPO}/issues">${REPO}/issues</a> 提交问题，写明你让助手做了什么、实际发生了什么、你期望的结果。中文或英文都可以。`]],
      [['Security', '安全问题'], [`Report a security problem as described in <a href="${REPO}/blob/main/SECURITY.md">SECURITY.md</a>, not in a public issue.`, `安全问题请按 <a href="${REPO}/blob/main/SECURITY.md">SECURITY.md</a> 的方式报告，不要发在公开 issue 里。`]],
      [['Documentation', '文档'], [`Start with the <a href="${REPO}#readme">README</a>; the <a href="${REPO}/blob/main/CHANGELOG.md">CHANGELOG</a> lists every release.`, `先读 <a href="${REPO}/blob/main/README.zh-CN.md">中文 README</a>；<a href="${REPO}/blob/main/CHANGELOG.md">CHANGELOG</a> 记录了每个版本。`]],
      [['Publisher', '发布者'], [`UI-Studio is published by ${PUBLISHER}.`, `UI-Studio 的发布者为 ${PUBLISHER}。`]],
    ],
  },
};

/** Every field each tool receives, from the tool definitions themselves, so the policy cannot fall behind them. */
export function toolFields() {
  return TOOLS.map((t) => ({ tool: t.name, fields: Object.entries(t.inputSchema.properties || {}).map(([name, sch]) => ({ name, what: sch.description || '' })) }));
}
function toolTable() {
  const rows = toolFields().map(({ tool, fields }) => `<tr><th scope="row"><code>${esc(tool)}</code></th><td>${fields.length ? fields.map((f) => `<code>${esc(f.name)}</code>: ${esc(f.what)}`).join('<br>') : 'none'}</td></tr>`).join('\n');
  return `<section>
<h2>Tool inputs <span lang="zh-CN">工具输入一览</span></h2>
<p>Every field the tools service can receive. <span lang="zh-CN">工具服务可能收到的全部字段。</span></p>
<div class="table-wrap" tabindex="0" role="region" aria-label="Tool inputs"><table>
<thead><tr><th scope="col">Tool</th><th scope="col">Fields</th></tr></thead>
<tbody>
${rows}
</tbody>
</table></div>
</section>`;
}

/** { 'privacy.html': html, 'terms.html': html, 'support.html': html } */
export function legalPages() {
  const out = {};
  for (const [key, p] of Object.entries(PAGES)) {
    const body = p.sections.map(([[hEn, hZh], [en, zh]]) => `<section>
<h2>${esc(hEn)} <span lang="zh-CN">${esc(hZh)}</span></h2>
<p>${en}</p>
<p lang="zh-CN">${zh}</p>
</section>`).join('\n') + (key === 'privacy' ? `\n${toolTable()}` : '');
    out[`${key}.html`] = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="style.css">
</head>
<body>
<header class="bar"><nav aria-label="Site"><a class="home" href="./">UI-Studio</a><ul><li><a href="zh/" lang="zh-CN" hreflang="zh-CN">中文</a></li></ul></nav></header>
<main id="main">
<h1>${esc(p.h1[0])} <span lang="zh-CN">${esc(p.h1[1])}</span></h1>
<p>Publisher <span lang="zh-CN">发布者</span>: ${esc(PUBLISHER)} · Effective <span lang="zh-CN">生效日期</span>: ${EFFECTIVE}</p>
${body}
</main>
<footer><div class="inner"><p>UI-Studio · Apache-2.0 · <a href="privacy.html">Privacy</a> · <a href="terms.html">Terms</a> · <a href="support.html">Support</a></p></div></footer>
</body>
</html>
`;
  }
  return out;
}
