// The offline demo behind `npx github:Horace-Maxwell/UI-Evaluator demo` and `npm run demo`. No account, no key, no
// browser download, no network. It runs the skill's static checks (`uie lint`) on a page a coding agent built without
// the skill, the repair café of eval 1 (docs/assets/src/cafe-baseline-site), and prints what they find. It then lists
// what the browser audit adds on the same page, read from the stored capture (docs/assets/src/audit-cafe-hits.json)
// and labelled as stored, because that part needs Chromium.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const UIE = path.join(ROOT, 'skills/ui-evaluator/scripts/uie.mjs');
const PAGE = path.join(ROOT, 'docs/assets/src/cafe-baseline-site');
const STORED = path.join(ROOT, 'docs/assets/src/audit-cafe-hits.json');
const STORED_ON = '2026-10-04';
const RULES = JSON.parse(fs.readFileSync(path.join(ROOT, 'skills/ui-evaluator/assets/data/rules.json'), 'utf8')).rules;
const SITE = 'https://horace-maxwell.github.io/UI-Evaluator/';

// Plain words for the rules this page trips; any other rule falls back to its title in rules.json.
const PLAIN = {
  'SLP-13': ['A placeholder address shown as if it were real', '把占位的邮箱当成真的写在页面上'],
  'COL-01': ['Colours typed in by hand instead of the page\'s colour tokens', '颜色直接手写，没有用页面的颜色变量'],
  'LAY-01': ['Spacing values off the page\'s spacing scale', '间距不在统一的间距刻度上'],
  'SLP-20': ['A default display face chosen without a reason', '标题字体用了默认字体，没有说明理由'],
  'SLP-05': ['A small label above the main headline (an "eyebrow")', '大标题上方的小号标签（eyebrow）'],
  'SLP-06': ['A row of look-alike icon cards', '一排长得一样的图标卡片'],
  'SLP-07': ['A card inside a card', '卡片里套卡片'],
  'SLP-25': ['Part of the headline set in the accent colour', '标题里有一截染成强调色'],
  'TYP-03': ['Line height too tight on text that wraps', '换行文字的行高太挤'],
  'TYP-06': ['Headings and body text too close in size', '标题和正文字号拉不开层次'],
  'SHP-02': ['A hairline border with a wide soft shadow', '细边框配大片柔和阴影'],
  'CPY-03': ['Headings mix capitalisation styles', '标题的大小写规则不统一'],
};
const GATES = { G2: ['accessibility', '无障碍'], G3: ['craft basics', '基本工艺'], G4: ['AI look and honest content', 'AI 味与内容真实'] };

export function demo({ lang = 'en', color = false } = {}) {
  const zh = lang === 'zh';
  const t = (en, cn) => (zh ? cn : en);
  const paint = (code, s) => (color ? `\x1b[${code}m${s}\x1b[0m` : s);
  const plain = (id) => (PLAIN[id] ? PLAIN[id][zh ? 1 : 0] : RULES[id]?.title || id);
  const gate = (id) => {
    const g = RULES[id]?.gate;
    return g && GATES[g] ? `${g} ${GATES[g][zh ? 1 : 0]}` : g || '';
  };
  const out = [];
  const say = (s = '') => out.push(s);
  // The same findings as rows, for the demo site's table.
  const rows = [];

  // 1. The static checks, run now.
  const started = Date.now();
  const res = spawnSync(process.execPath, [UIE, 'lint', '--root', PAGE, '--json'], { cwd: PAGE, encoding: 'utf8' });
  let lint;
  try {
    lint = JSON.parse(res.stdout);
  } catch {
    throw new Error(`uie lint did not return JSON (exit ${res.status}): ${(res.stderr || res.stdout).trim().split('\n').slice(-3).join(' | ')}`);
  }
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  const byRule = new Map();
  for (const h of lint.hits.filter((x) => x.level === 'gate' || x.level === 'soft')) {
    const id = h.criteria[0].id;
    if (!byRule.has(id)) byRule.set(id, { level: h.level, hits: [] });
    byRule.get(id).hits.push(h);
  }

  say(paint('1', t('UI-Evaluator demo', 'UI-Evaluator 演示')) + t('  ·  offline, no account, no browser download', '  ·  离线运行，不需要账号，也不下载浏览器'));
  say();
  say(t('The page: a one-page site for a repair café, built by a coding agent without the skill', '页面：一个修理咖啡馆的单页网站，由编程 agent 在不用这个技能时做出来'));
  say(t(`(eval 1 of the build benchmark; ${lint.files} files in docs/assets/src/cafe-baseline-site).`, `（构建基准的第 1 号需求；共 ${lint.files} 个文件，在 docs/assets/src/cafe-baseline-site）。`));
  say();
  say(paint('1', t(`1. Static checks, run now on its source (uie lint, ${seconds} s)`, `1. 静态检查，现在对它的源码运行（uie lint，${seconds} 秒）`)));
  const order = [...byRule.entries()].sort((a, b) => (a[1].level === b[1].level ? 0 : a[1].level === 'gate' ? -1 : 1));
  for (const [id, { level, hits }] of order) {
    const mark = level === 'gate' ? paint('31', '✗') : paint('33', '!');
    const kind = level === 'gate' ? gate(id) : t('soft AI tell', '软性 AI 痕迹');
    say(`   ${mark} ${id.padEnd(7)} ${plain(id)}  ${paint('2', t(`(${kind})`, `（${kind}）`))}`);
    const m = lint.metrics?.[id];
    if (m && typeof m.share === 'number') {
      const where = t(`${m.conforming} of ${m.total} values follow the system; the bar is ${Math.round(m.threshold * 100)}%`, `${m.total} 个取值里有 ${m.conforming} 个符合规范；门槛是 ${Math.round(m.threshold * 100)}%`);
      say(`             ${where}`);
      rows.push({ id, plain: plain(id), kind, level, where, count: hits.length, by: 'lint' });
    } else {
      const s = hits[0].locations[0].source;
      const more = hits.length > 1 ? t(`  (+${hits.length - 1} more)`, `（另有 ${hits.length - 1} 处）`) : '';
      const value = hits[0].evidence?.[0]?.value ? `"${String(hits[0].evidence[0].value).slice(0, 60)}"` : '';
      say(`             ${s.file}:${s.line}  ${value}${more}`);
      rows.push({ id, plain: plain(id), kind, level, where: `${s.file}:${s.line} ${value}`.trim(), count: hits.length, by: 'lint' });
    }
  }

  // 2. What the browser audit adds, from the stored capture.
  const stored = JSON.parse(fs.readFileSync(STORED, 'utf8')).filter((h) => h.gate && !h.advisory && !byRule.has(h.id));
  const storedBy = new Map();
  for (const h of stored) storedBy.set(h.id, [...(storedBy.get(h.id) || []), h]);
  say();
  say(paint('1', t(`2. What the browser audit adds (stored run of ${STORED_ON}; \`uie audit\` runs it on your pages)`, `2. 浏览器审查还会查到的（${STORED_ON} 的存档结果；\`uie audit\` 会在你的页面上实际运行）`)));
  for (const [id, hs] of [...storedBy.entries()].sort((a, b) => (RULES[b[0]]?.gate || '').localeCompare(RULES[a[0]]?.gate || ''))) {
    const quoted = (hs[0].title.match(/"([^"]+)"/) || [])[1];
    const count = hs.length > 1 ? t(` ×${hs.length}`, ` ×${hs.length}`) : '';
    say(`   ${paint('31', '✗')} ${id.padEnd(7)} ${plain(id)}${count}  ${paint('2', t(`(${gate(id)})`, `（${gate(id)}）`))}${quoted ? `\n             "${quoted.slice(0, 60)}"` : ''}`);
    rows.push({ id, plain: plain(id), kind: gate(id), level: 'gate', where: quoted ? `"${quoted.slice(0, 60)}" (${hs[0].selector})` : hs[0].selector, count: hs.length, by: 'stored' });
  }

  const gateRules = order.filter(([, v]) => v.level === 'gate').length + storedBy.size;
  say();
  say(t(`${gateRules} rules fail at gate level. Each ✗ blocks the page from passing until it is fixed, or, for a craft or`, `共有 ${gateRules} 条规则在门禁级别不通过。每个 ✗ 都要修掉，页面才能通过；工艺和风格类的规则`));
  say(t('style rule, the owner accepts it with a reason. Every finding has a rule ID, a location and its evidence.', '也可以由负责人写明理由后接受。每条发现都带规则编号、位置和证据。'));
  say();
  say(paint('1', t('Use it on your own pages', '在自己的页面上使用')));
  say(`   claude plugin install ui-evaluator --marketplace Horace-Maxwell/UI-Evaluator`);
  say(`   npx skills add Horace-Maxwell/UI-Evaluator   ${paint('2', t('# Codex, Cursor, Gemini CLI and other Agent Skills clients', '# Codex、Cursor、Gemini CLI 等支持 Agent Skills 的客户端'))}`);
  say(`   ${t('Live demo', '在线演示')}: ${SITE}`);
  return { text: out.join('\n'), lint, rows, storedOn: STORED_ON, storedRules: [...storedBy.keys()], gateRules };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const lang = args.includes('--lang') ? args[args.indexOf('--lang') + 1] : 'en';
  console.log(demo({ lang, color: process.stdout.isTTY && !process.env.NO_COLOR }).text);
}
