#!/usr/bin/env node
/**
 * SPEC-14 质量与产品反哺页面断言（零依赖，Node >= 18）
 * 验证：统计口径护栏 / 双视角指标 / 反哺状态机非法跳转阻断 / 合法流转与闭环率重算
 * 用法：node scripts/feedback-ui-test.mjs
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
  setTimeout: (fn) => { fn(); return 0; },
  console,
});
ctx.window = ctx;
vm.runInContext(
  fs.readFileSync(path.join(ROOT, 'mock.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(ROOT, 'service-records-data.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(ROOT, 'api.js'), 'utf8'),
  ctx,
  { filename: 'feedback-ui-fixture.js' }
);
const html = fs.readFileSync(path.join(ROOT, 'feedback.html'), 'utf8');
const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
if (!blocks.length) throw new Error('feedback.html: 未找到页面逻辑脚本');
vm.runInContext(blocks[blocks.length - 1][1], ctx, { filename: 'feedback-page.js' });

const expect = (cond, msg) => { if (!cond) errs.push(msg); };
const el = (id) => document.getElementById(id);
await new Promise((r) => setImmediate(r));

expect(html.includes('仅统计已按验证方法现场确认根因的工单'), '页面必须有统计口径护栏');
expect(el('fbStats').innerHTML.includes('25.0%'), '知识库盲区率应为 2/8 = 25.0%');
expect(el('fbStats').innerHTML.includes('12.5%'), '反哺闭环率应为 1/8 = 12.5%');
expect(el('fbView').innerHTML.includes('根因 Top N') && el('fbView').innerHTML.includes('重复故障告警'), '质量视角应展示根因 Top 与重复故障告警');
expect(el('fbView').innerHTML.includes('编码器线缆端子松脱或屏蔽接地不良'), '重复告警应命中同根因 ≥2 次');
expect((el('fbBoard').innerHTML.match(/board-item/g) || []).length === 8, '反哺看板应展示全部 8 条工单');
expect((el('fbBoard').innerHTML.match(/已闭环<\/div>/g) || []).length === 1, '初始应仅 1 条已闭环记录');

await vm.runInContext("FB.perspective = 'product'; renderView();", ctx);
expect(el('fbView').innerHTML.includes('知识库盲区清单（人工归因）'), '产品视角应展示知识库盲区清单');
expect(el('fbView').innerHTML.includes('高频报修现象 Top N'), '产品视角应展示现象 Top N 改进候选');

await vm.runInContext("openAction('R-20261218-002')", ctx);
const selMatch = el('fbBoard').innerHTML.match(/<select id="afStatus">([\s\S]*?)<\/select>/);
const opts = selMatch ? (selMatch[1].match(/<option value="([^"]+)"/g) || []).map((s) => s.match(/value="([^"]+)"/)[1]) : [];
expect(opts.join(',') === '质量评审,产品立项,验证关闭', '待分流状态合法流转应不含自身，实际 ' + opts.join(','));
el('afOwner').value = '';
await vm.runInContext("submitAction('R-20261218-002')", ctx);
await new Promise((r) => setImmediate(r));
expect(el('fbErr').style.display === 'block', '缺责任人应阻断反哺流转');

el('afStatus').value = '质量评审';
el('afOwner').value = '周工';
el('afType').value = '批次端子排查';
await vm.runInContext("submitAction('R-20261218-002')", ctx);
await new Promise((r) => setImmediate(r));
const rec = JSON.parse(ls.get('rag_service_records') || '[]').filter((r) => r.workOrderNo === 'R-20261218-002')[0];
expect(rec && rec.feedback.status === '质量评审' && rec.feedback.owner === '周工', '合法流转应写回记录状态与责任人');
expect(el('fbStats').innerHTML.includes('12.5%'), '推进到质量评审不应改变闭环率');

console.log('\n=== SPEC-14 质量与产品反哺页面 ===');
if (errs.length) {
  console.log(`✗ FAIL (${errs.length})`);
  errs.forEach((e) => console.log('   - ' + e));
  process.exitCode = 1;
} else {
  console.log('✓ 统计口径 / 双视角 / 状态机护栏 / 闭环率重算 — ALL GREEN');
}
