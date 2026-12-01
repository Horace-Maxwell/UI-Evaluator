// The offline demo (bin/demo.mjs, `npx github:Horace-Maxwell/UI-Evaluator demo`): it lints the bundled page with the real
// CLI, adds the stored browser findings labelled as stored, and leaves the page's folder as it found it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { demo } from '../../bin/demo.mjs';

const PAGE = new URL('../../docs/assets/src/cafe-baseline-site/', import.meta.url);

test('the demo lints the bundled page now and lists what the browser audit adds', () => {
  const before = fs.readdirSync(PAGE).sort();
  const en = demo({ lang: 'en' });
  assert.deepEqual(fs.readdirSync(PAGE).sort(), before, 'the demo writes nothing next to the page');
  const ruleIds = new Set(en.lint.hits.map((h) => h.criteria[0].id));
  for (const id of ['SLP-13', 'COL-01', 'LAY-01']) assert.ok(ruleIds.has(id), `lint finds ${id}`);
  for (const id of ['SLP-05', 'SLP-06', 'SLP-25']) assert.ok(en.storedRules.includes(id), `the stored audit adds ${id}`);
  assert.ok(!en.storedRules.some((id) => ruleIds.has(id)), 'a rule the lint found is not listed again as stored');
  assert.match(en.text, /Static checks, run now on its source/);
  assert.match(en.text, /stored run of 2026-10-04/);
  assert.match(en.text, /claude plugin install ui-evaluator --marketplace Horace-Maxwell\/UI-Evaluator/);
  assert.match(en.text, new RegExp(`${en.gateRules} rules fail at gate level`));
  assert.doesNotMatch(en.text, /\x1b\[/, 'no colour codes unless asked');
  const zh = demo({ lang: 'zh' });
  assert.match(zh.text, /静态检查，现在对它的源码运行/);
  assert.match(zh.text, /存档结果/);
  assert.equal(zh.gateRules, en.gateRules);
});
