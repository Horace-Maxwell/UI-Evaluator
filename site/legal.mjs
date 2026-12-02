// The publisher pages a plugin directory asks for: privacy policy, terms of use and support, in English and Chinese.
// site/build.mjs writes them as privacy.html, terms.html and support.html. The publisher named here must match the
// identity that submits the plugin (tools/openai-plugin/plugin.json), and tests/core/openai-plugin.test.mjs checks it.
export const PUBLISHER = 'Hongxu Dong';
export const EFFECTIVE = '2026-12-02';
const REPO = 'https://github.com/Horace-Maxwell/UI-Studio';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const PAGES = {
  privacy: {
    title: 'Privacy policy · UI-Studio',
    h1: ['Privacy policy', '隐私政策'],
    sections: [
      [['Who publishes UI-Studio', '发布者'], [`UI-Studio is open-source software (Apache-2.0) published by ${PUBLISHER}. Source: <a href="${REPO}">${REPO}</a>.`, `UI-Studio 是开源软件（Apache-2.0），发布者为 ${PUBLISHER}。源代码：<a href="${REPO}">${REPO}</a>。`]],
      [['What UI-Studio collects', '我们收集什么'], ['Nothing. UI-Studio is a set of skills (instructions and local scripts) that your AI assistant reads and runs. It has no server, no account and no analytics, and it sends nothing to the publisher.', '不收集任何信息。UI-Studio 是一组由你的 AI 助手读取和运行的技能（说明文件和本地脚本）。它没有服务器、没有账号、没有统计，不向发布者发送任何内容。']],
      [['What stays on your computer', '留在你电脑上的内容'], ['When your assistant runs the checks, the files they write (screenshots, findings, reports, PRODUCT.md, DESIGN.md and the .ui-evaluator/ folder) are written into your own project and stay there. You can delete them at any time.', '助手运行检查时，生成的文件（截图、问题记录、报告、PRODUCT.md、DESIGN.md 和 .ui-evaluator/ 文件夹）写在你自己的项目里，只留在本机，你可以随时删除。']],
      [['Downloads and other services', '下载与第三方服务'], ['Only when you agree, the checks download a browser (Chromium, from the Playwright project) into a local cache. Pages that UI-Studio builds or previews may load web fonts from Google Fonts and component libraries from public CDNs, under those services\' own policies. Your conversation with the assistant is handled by the assistant\'s provider under its policy, not by UI-Studio.', '只有在你同意后，检查工具才会把浏览器（Playwright 提供的 Chromium）下载到本地缓存。UI-Studio 构建或预览的页面可能从 Google Fonts 加载字体、从公共 CDN 加载组件库，适用这些服务各自的政策。你和 AI 助手的对话由助手的提供方按其政策处理，不经过 UI-Studio。']],
      [['Children', '未成年人'], ['UI-Studio is a developer tool and is not directed at children.', 'UI-Studio 是开发者工具，不面向儿童。']],
      [['Changes and contact', '变更与联系'], [`This policy is effective from ${EFFECTIVE}. Changes are published on this page and in the repository's history. Questions: <a href="${REPO}/issues">GitHub Issues</a>.`, `本政策自 ${EFFECTIVE} 起生效。如有变更，会发布在本页和仓库的提交历史中。有疑问请在 <a href="${REPO}/issues">GitHub Issues</a> 提出。`]],
    ],
  },
  terms: {
    title: 'Terms of use · UI-Studio',
    h1: ['Terms of use', '使用条款'],
    sections: [
      [['The software', '软件'], [`UI-Studio is published by ${PUBLISHER} under the Apache License 2.0 (<a href="${REPO}/blob/main/LICENSE">LICENSE</a>). You may use, copy and change it under that licence. Third-party sources it draws on are listed in <a href="${REPO}/blob/main/NOTICE.md">NOTICE.md</a>.`, `UI-Studio 由 ${PUBLISHER} 以 Apache License 2.0 发布（<a href="${REPO}/blob/main/LICENSE">LICENSE</a>），你可以按该许可使用、复制和修改。所借鉴的第三方来源列在 <a href="${REPO}/blob/main/NOTICE.md">NOTICE.md</a>。`]],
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

/** { 'privacy.html': html, 'terms.html': html, 'support.html': html } */
export function legalPages() {
  const out = {};
  for (const [key, p] of Object.entries(PAGES)) {
    const body = p.sections.map(([[hEn, hZh], [en, zh]]) => `<section>
<h2>${esc(hEn)} <span lang="zh-CN">${esc(hZh)}</span></h2>
<p>${en}</p>
<p lang="zh-CN">${zh}</p>
</section>`).join('\n');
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
<header class="bar"><nav aria-label="Site"><a class="home" href="./">UI-Studio</a><ul><li><a href="privacy.html">Privacy</a></li><li><a href="terms.html">Terms</a></li><li><a href="support.html">Support</a></li></ul></nav></header>
<main id="main">
<h1>${esc(p.h1[0])} <span lang="zh-CN">${esc(p.h1[1])}</span></h1>
<p>Publisher 发布者: ${esc(PUBLISHER)} · Effective 生效日期: ${EFFECTIVE}</p>
${body}
</main>
<footer><div class="inner"><p>UI-Studio · Apache-2.0 · <a href="privacy.html">Privacy</a> · <a href="terms.html">Terms</a> · <a href="support.html">Support</a></p></div></footer>
</body>
</html>
`;
  }
  return out;
}
