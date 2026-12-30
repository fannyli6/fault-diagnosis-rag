#!/usr/bin/env node
/**
 * SPEC-13 诊断记录页面断言（零依赖，Node >= 18）
 * 验证：KPI 口径 / 列表渲染 / 筛选 / 详情与反哺流转 / 重置演示数据
 * 用法：node scripts/records-ui-test.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errs = [];

function makeEl(id) {
  return {
    id, textContent: '', value: '', dataset: {}, style: {}, children: [],
    classList: { add() {}, remove() {}, toggle() {} },
    appendChild(child) { this.children.push(child); },
    onclick: null, onchange: null, oninput: null,
    _innerHTML: '',
    get innerHTML() { return this._innerHTML; },
    set innerHTML(v) { this._innerHTML = v; this.children = []; },
  };
}

const els = new Map();
const document = {
  getElementById(id) { if (!els.has(id)) els.set(id, makeEl(id)); return els.get(id); },
  querySelectorAll() { return []; },
  createElement() { return makeEl('dyn'); },
};
const ls = new Map();
const ctx = vm.createContext({
  __RAG_API_MODE__: 'mock', __RAG_API_BASE__: '',
  document,
  localStorage: {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null),
    setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k),
  },
  location: { search: '' },
  URLSearchParams,
  setTimeout: (fn) => { fn(); return 0; },
  console,
});
ctx.window = ctx;
vm.runInContext(
  fs.readFileSync(path.join(ROOT, 'mock.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(ROOT, 'service-records-data.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(ROOT, 'api.js'), 'utf8'),
  ctx,
  { filename: 'records-ui-fixture.js' }
);
const html = fs.readFileSync(path.join(ROOT, 'records.html'), 'utf8');
const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
if (!blocks.length) throw new Error('records.html: 未找到页面逻辑脚本');
vm.runInContext(blocks[blocks.length - 1][1], ctx, { filename: 'records-page.js' });

const expect = (cond, msg) => { if (!cond) errs.push(msg); };
const el = (id) => document.getElementById(id);
await new Promise((r) => setImmediate(r));

expect(el('recStats').innerHTML.includes('8'), 'KPI 应展示 8 条种子工单');
expect(el('recStats').innerHTML.includes('人工归因 · 知识库盲区'), 'KPI 应区分人工归因盲区');
expect((el('recRows').innerHTML.match(/<tr/g) || []).length === 8, '列表应渲染 8 条工单记录');
expect(el('recRows').innerHTML.includes('WO-20261218-001'), '列表应展示工单号');

el('fWo').value = 'R-';
await vm.runInContext('loadRecords()', ctx);
expect((el('recRows').innerHTML.match(/<tr/g) || []).length === 4, '按 R- 筛选后应仅显示 4 条寄回维修记录');
expect(!el('recRows').innerHTML.includes('WO-20261218-001'), 'R- 筛选不应包含 WO 记录');

el('fWo').value = '';
el('fAction').value = '批次排查';
await vm.runInContext('loadRecords()', ctx);
expect((el('fAction').innerHTML.match(/<option value="/g) || []).length === 10, '动作类型筛选应含全部 + 待填写 + 8 项标准枚举');
expect((el('recRows').innerHTML.match(/<tr/g) || []).length === 1, '按标准动作类型筛选应仅显示 1 条记录');
el('fAction').value = '__empty__';
await vm.runInContext('loadRecords()', ctx);
expect((el('recRows').innerHTML.match(/<tr/g) || []).length === 3, '按待填写筛选应显示 3 条未填动作类型记录');
el('fAction').value = '';
await vm.runInContext('loadRecords()', ctx);
await vm.runInContext("selectRow('WO-20261218-001')", ctx);
expect(el('recDetail').innerHTML.includes('编码器线缆端子松脱或屏蔽接地不良'), '详情应展示已确认根因');
expect(el('recDetail').innerHTML.includes('断电后检查编码器插头端子紧固'), '详情应展示现场验证依据');
expect(el('recDetail').innerHTML.includes('反哺流转'), '详情应展示反哺流转信息');

await vm.runInContext('resetDemoRecords()', ctx);
expect((el('recRows').innerHTML.match(/<tr/g) || []).length === 8, '重置演示数据后应恢复 8 条种子记录');

console.log('\n=== SPEC-13 诊断记录页面状态 ===');
if (errs.length) {
  console.log(`✗ FAIL (${errs.length})`);
  errs.forEach((e) => console.log('   - ' + e));
  process.exitCode = 1;
} else {
  console.log('✓ KPI 口径 / 筛选 / 详情 / 重置 — ALL GREEN');
}
