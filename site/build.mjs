#!/usr/bin/env node
// Build the live demo site (GitHub Pages) from the real code:
//   node site/build.mjs <out-dir> [<commit-sha>]
// It runs this commit's offline demo (bin/demo.mjs: `uie lint` on the bundled page, plus the stored browser findings,
// labelled as stored) in English and Chinese, and writes static pages around its output, the page under review as the
// agent built it, and the README images with the README's own alt texts. .github/workflows/pages.yml deploys it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { demo } from '../bin/demo.mjs';
import { legalPages } from './legal.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [outArg, shaArg] = process.argv.slice(2);
if (!outArg) {
  console.error('usage: node site/build.mjs <out-dir> [<commit-sha>]');
  process.exit(1);
}
const OUT = path.resolve(outArg);
const SHA = (shaArg || '').slice(0, 7);
const REPO = 'https://github.com/Horace-Maxwell/UI-Studio';
const IMAGES = ['audit-annotated', 'before-after-cafe', 'before-after-calligraphy', 'workflow'];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Width and height of a PNG, from its IHDR chunk. */
function pngSize(file) {
  const b = fs.readFileSync(file);
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}

/** The alt text the README gives an image, so the site and the README describe it the same way. */
function altFromReadme(readme, name) {
  const text = fs.readFileSync(path.join(ROOT, readme), 'utf8');
  const m = text.match(new RegExp(`<img src="docs/assets/${name}\\.png"[^>]*\\balt="([^"]+)"`));
  if (!m) throw new Error(`${readme} has no alt text for ${name}.png`);
  return m[1];
}

function figure(lang, name, caption) {
  const file = `${name}-${lang}.png`;
  const { width, height } = pngSize(path.join(ROOT, 'docs/assets', file));
  const alt = altFromReadme(lang === 'zh' ? 'README.zh-CN.md' : 'README.md', `${name}-${lang}`);
  const src = `${lang === 'zh' ? '../' : ''}assets/${file}`;
  return `<figure><img src="${src}" width="${width}" height="${height}" alt="${esc(alt)}" loading="lazy" decoding="async">${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`;
}

const COPY = {
  en: {
    lang: 'en',
    title: 'UI-Studio: the whole UI and UX process for coding agents',
    description: 'An Agent Skill and Claude Code plugin: the whole UI and UX process for coding agents, from research and design to build, audit and fix, with checks you can verify: WCAG 2.2 AA, honest content, no generic AI look.',
    skip: 'Skip to the content',
    nav: [['#try', 'Try it'], ['#page', 'The page'], ['#findings', 'Findings'], ['#results', 'Results'], ['#use', 'Use it'], [REPO, 'GitHub'], ['zh/', '中文']],
    navLabel: 'Sections',
    lede: 'The whole UI and UX process for coding agents, from research and design to build, audit and fix, with checks you can verify: WCAG 2.2 AA, honest content, no generic AI look.',
    intro: 'UI-Studio is an Agent Skill and Claude Code plugin. Every finding it reports has a rule ID, a location on the page and its evidence, and it fixes one verified problem at a time.',
    cmdClaude: 'In a terminal, for Claude Code',
    cmdOther: 'For Codex, Cursor, Gemini CLI and other Agent Skills clients',
    tryH: 'Try it in one line',
    tryP: 'Offline, with no account and no browser download. It runs the skill\'s static checks on a page that a coding agent built without the skill, then lists what the browser audit adds on the same page.',
    tryCap: (sha) => `The output of the demo at ${sha ? `commit <code>${sha}</code>` : 'this commit'}, generated when this site was built. The second part is read from a stored browser audit and says so.`,
    tryLabel: 'Output of the demo',
    pageH: 'The page under review',
    pageP: 'A one-page site for a repair café, built by a coding agent without the skill in the project\'s build benchmark. It looks finished, and it carries the patterns the skill checks for.',
    pageLink: 'Open the page as the agent built it',
    pageCap: 'The boxes are the detectors\' own bounding boxes from one browser audit of this page, numbered by finding.',
    findH: 'Every finding has a rule, a place and evidence',
    findP: 'The findings from the demo above. A rule fails at gate level until it is fixed, or, for a craft or style rule, until the owner accepts it with a reason. Addresses and text quoted from that page are its example data, shown as the checks found them.',
    caption: (n) => `${n} rules, from the static checks run at build time and the stored browser audit`,
    cols: ['Rule', 'What it means', 'Gate', 'Where', 'Found by'],
    byLint: 'static checks, now',
    byStored: (d) => `browser audit, stored ${d}`,
    resultsH: 'Before and after',
    resultsP: 'Same prompt, same model: one page built without the skill, one with it. Under each page are the numbers from the audit of the shipped files.',
    note: '<strong>These two pairs were picked.</strong> The project owner, judging blind, preferred the skill\'s page in both, and they are not typical: across the four benchmark rounds, the page built without the skill was more often judged the more beautiful one. What the skill changes reliably is the numbers: no hard AI tells, the accessibility floor, honest content and the brief met.',
    resultsLink: 'All measured results, with their caveats',
    howH: 'How it works',
    how: [
      ['Build from the product, not from defaults.', '<code>PRODUCT.md</code> records who the users are and the one job of each page; <code>DESIGN.md</code> records tokens and decisions.'],
      ['Check the rendered page.', 'Deterministic browser checks run first: axe, keyboard, contrast on the composited background, layout, motion, target sizes and AI tells.'],
      ['Review with people who did not build it.', 'Isolated evaluators review the design, a verifier re-checks every candidate finding on the page, and raters judge severity blind.'],
      ['Fix one thing at a time.', 'Each fix is re-tested and committed on its own, and a reviewer who did not make it confirms it.'],
      ['Report only what the evidence shows.', 'A language check blocks "users struggle…" without observed evidence, and any claim of completeness or WCAG conformance.'],
    ],
    useH: 'Use it',
    useP: 'In a Claude Code session, the same install in two steps:',
    useAsk: 'Then ask as you normally would: "Review this checkout page for usability and accessibility before we ship". A review starts a standard audit, which took about an hour in the benchmark; ask for a quick look if you want less. The first time it needs a browser, it asks before it downloads Playwright\'s Chromium (about 110 MB).',
    readme: 'README',
    footer: (sha) => `<a href="privacy.html">Privacy</a> · <a href="terms.html">Terms</a> · <a href="support.html">Support</a>. Apache-2.0. Built from ${sha ? `commit <a href="${REPO}/commit/${sha}"><code>${sha}</code></a>` : 'the current commit'} by <code>site/build.mjs</code>.`,
  },
  zh: {
    lang: 'zh-CN',
    title: 'UI-Studio：从调研到交付的完整界面设计流程',
    description: '一个 Agent Skill 和 Claude Code 插件：给编程 agent 的完整界面设计流程，从调研、设计到构建、审查和修复，检查结果都能核对：WCAG 2.2 AA 无障碍、内容不编造、没有千篇一律的 AI 味。',
    skip: '跳到正文',
    nav: [['#try', '试用'], ['#page', '被审的页面'], ['#findings', '发现'], ['#results', '结果'], ['#use', '安装'], [REPO, 'GitHub'], ['../', 'English']],
    navLabel: '章节',
    lede: '给编程 agent 的完整界面设计流程，从调研、设计到构建、审查和修复，检查结果都能核对：WCAG 2.2 AA 无障碍、内容不编造、没有千篇一律的 AI 味。',
    intro: 'UI-Studio 是一个 Agent Skill，也是一个 Claude Code 插件。它报告的每条问题都带有规则编号、在页面上的位置和证据；它一次只修一个经过验证的问题。',
    cmdClaude: '在终端里，给 Claude Code 安装',
    cmdOther: '给 <span lang="en">Codex、Cursor、Gemini CLI</span> 等支持 <span lang="en">Agent Skills</span> 的客户端',
    tryH: '一行命令试用',
    tryP: '离线运行，不需要账号，也不下载浏览器。它对一个编程 agent 在不用技能时做出的页面运行技能的静态检查，然后列出浏览器审查在同一页面上还会查到什么。',
    tryCap: (sha) => `${sha ? `提交 <code>${sha}</code>` : '本次提交'}的演示输出，在构建这个网站时生成。第二部分读自一次存档的浏览器审查，输出里也写明了。`,
    tryLabel: '演示的输出',
    pageH: '被审的页面',
    pageP: '一个修理咖啡馆的单页网站，是项目构建基准里编程 agent 在不用技能时做出来的。它看起来已经完工，也带着技能要查的那些套路。',
    pageLink: '打开 agent 做出来的原页面',
    pageCap: '框是检测器在这一页的一次浏览器审查中给出的位置，按发现编号。',
    findH: '每条发现都有规则、位置和证据',
    findP: '上面演示里的发现。门禁级别的规则在修好之前一直不通过；工艺和风格类的规则，也可以由负责人写明理由后接受。表中引用的地址和文字是那个页面里的示例数据，按检查发现时的原样列出。',
    caption: (n) => `共 ${n} 条规则，来自构建时运行的静态检查和存档的浏览器审查`,
    cols: ['规则', '含义', '门禁', '位置', '发现方式'],
    byLint: '静态检查，现场运行',
    byStored: (d) => `浏览器审查，${d} 存档`,
    resultsH: '用之前和用之后',
    resultsP: '同一个需求，同一个模型：一个页面不用技能，一个用技能。每个页面下方是对交付文件的审计数字。',
    note: '<strong>这两组是挑出来的。</strong>项目负责人盲评时，这两组都选了技能版，它们并不典型：四轮基准测试综合来看，不用技能的页面更常被判为更美。技能稳定改变的是那几行数字：没有硬性 AI 痕迹，守住无障碍底线，内容不编造，满足需求。',
    resultsLink: '全部实测结果及其局限',
    howH: '工作方式',
    how: [
      ['从产品出发，而不是从默认值出发。', '<code>PRODUCT.md</code> 记录用户是谁、每个页面唯一要完成的事；<code>DESIGN.md</code> 记录设计令牌和决策。'],
      ['检查渲染出来的页面。', '先跑确定性的浏览器检查：axe、键盘、在合成背景上算对比度、布局、动效、触控目标和 AI 痕迹。'],
      ['由没参与构建的人来评审。', '彼此隔离的评估者评审设计，验证者在页面上复核每条候选问题，评分者盲评严重度。'],
      ['一次只修一个问题。', '每次修复单独复测、单独提交，并由没有参与修复的复核者确认。'],
      ['报告只说证据撑得住的话。', '语言检查会拦下没有观察证据的“用户很困惑”，以及任何“问题已全部解决”“完全符合 WCAG”之类的声明。'],
    ],
    useH: '安装',
    useP: '在 Claude Code 会话里，分两步安装：',
    useAsk: '然后像平常一样提需求，比如“上线前帮我从可用性和无障碍角度审一下这个结算页”。审查请求会启动一次标准审计，基准测试里约需一小时；想省一些，可以说只要快速看一眼。第一次需要浏览器时，技能会先征求同意，再下载 Playwright 的 Chromium（约 110 MB）。',
    readme: '中文 README',
    footer: (sha) => `<a href="../privacy.html">隐私</a> · <a href="../terms.html">条款</a> · <a href="../support.html">支持</a>。Apache-2.0。由 <code>site/build.mjs</code> 从${sha ? `提交 <a href="${REPO}/commit/${sha}"><code>${sha}</code></a>` : '当前提交'}构建。`,
  },
};

function page(key) {
  const c = COPY[key];
  const zh = key === 'zh';
  const up = zh ? '../' : '';
  const d = demo({ lang: key });
  const rows = d.rows.map((r) => `<tr><td class="rule">${esc(r.id)}</td><td>${esc(r.plain)}${r.count > 1 ? ` <span class="by-stored">×${r.count}</span>` : ''}</td><td>${esc(r.kind)}</td><td class="where"${/\p{Script=Han}/u.test(r.where) ? '' : ' lang="en"'}>${esc(r.where)}</td><td${r.by === 'stored' ? ' class="by-stored"' : ''}>${esc(r.by === 'lint' ? c.byLint : c.byStored(d.storedOn))}</td></tr>`).join('\n');
  const readmeHref = `${REPO}/blob/main/${zh ? 'README.zh-CN.md' : 'README.md'}`;
  return `<!doctype html>
<html lang="${c.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(c.title)}</title>
<meta name="description" content="${esc(c.description)}">
<meta property="og:title" content="${esc(c.title)}">
<meta property="og:description" content="${esc(c.description)}">
<meta property="og:image" content="https://horace-maxwell.github.io/UI-Studio/assets/social-preview.png">
<link rel="icon" href="${up}assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${up}style.css">
</head>
<body>
<a class="skip" href="#main">${c.skip}</a>
<header class="bar">
<nav aria-label="${c.navLabel}">
<a class="home" href="${zh ? './' : './'}">UI-Studio</a>
<ul>
${c.nav.map(([href, label]) => `<li><a href="${href}"${href.startsWith('http') ? '' : ''}${label === '中文' ? ' lang="zh-CN" hreflang="zh-CN"' : label === 'English' ? ' lang="en" hreflang="en"' : ''}>${label}</a></li>`).join('\n')}
</ul>
</nav>
</header>
<main id="main">
<h1>UI-Studio</h1>
<p class="lede">${c.lede}</p>
<p>${c.intro}</p>
<div class="commands">
<p>${c.cmdClaude}</p>
<pre lang="en"><code>claude plugin install ui-studio --marketplace Horace-Maxwell/UI-Studio</code></pre>
<p>${c.cmdOther}</p>
<pre lang="en"><code>npx skills add Horace-Maxwell/UI-Studio</code></pre>
</div>

<h2 id="try">${c.tryH}</h2>
<p>${c.tryP}</p>
<div class="commands"><pre lang="en"><code>npx github:Horace-Maxwell/UI-Studio demo${zh ? ' --lang zh' : ''}</code></pre></div>
<figure>
<pre class="terminal" tabindex="0" aria-label="${c.tryLabel}"><code>${esc(d.text)}</code></pre>
<figcaption>${c.tryCap(SHA)}</figcaption>
</figure>

<h2 id="page">${c.pageH}</h2>
<p>${c.pageP} <a href="${up}examples/repair-cafe/">${c.pageLink}</a>.</p>
${figure(key, 'audit-annotated', c.pageCap)}

<h2 id="findings">${c.findH}</h2>
<p>${c.findP}</p>
<div class="table-wrap" data-sample tabindex="0" role="region" aria-label="${esc(c.caption(d.rows.length))}">
<table>
<caption>${esc(c.caption(d.rows.length))}</caption>
<thead><tr>${c.cols.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>
<tbody>
${rows}
</tbody>
</table>
</div>

<h2 id="results">${c.resultsH}</h2>
<p>${c.resultsP}</p>
${figure(key, 'before-after-cafe')}
${figure(key, 'before-after-calligraphy')}
<p class="note">${c.note}</p>
<p><a href="${readmeHref}#${zh ? '实测结果' : 'measured-results'}">${c.resultsLink}</a></p>

<h2 id="how">${c.howH}</h2>
${figure(key, 'workflow')}
<ul>
${c.how.map(([b, rest]) => `<li><strong>${b}</strong> ${rest}</li>`).join('\n')}
</ul>

<h2 id="use">${c.useH}</h2>
<p>${c.useP}</p>
<div class="commands"><pre lang="en"><code>/plugin marketplace add Horace-Maxwell/UI-Studio
/plugin install ui-studio@ui-studio</code></pre></div>
<p>${c.useAsk}</p>
<p><a href="${readmeHref}">${c.readme}</a> · <a href="${REPO}">GitHub</a></p>
</main>
<footer><div class="inner"><p>${c.footer(SHA)}</p></div></footer>
</body>
</html>
`;
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'zh'), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'site/style.css'), path.join(OUT, 'style.css'));
fs.copyFileSync(path.join(ROOT, 'site/favicon.svg'), path.join(OUT, 'assets/favicon.svg'));
fs.copyFileSync(path.join(ROOT, 'docs/assets/social-preview.png'), path.join(OUT, 'assets/social-preview.png'));
for (const name of IMAGES) for (const lang of ['en', 'zh']) fs.copyFileSync(path.join(ROOT, 'docs/assets', `${name}-${lang}.png`), path.join(OUT, 'assets', `${name}-${lang}.png`));
fs.cpSync(path.join(ROOT, 'docs/assets/src/cafe-baseline-site'), path.join(OUT, 'examples/repair-cafe'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'index.html'), page('en'));
fs.writeFileSync(path.join(OUT, 'zh/index.html'), page('zh'));
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
for (const [name, html] of Object.entries(legalPages())) fs.writeFileSync(path.join(OUT, name), html);
console.log(`site written to ${OUT}`);
