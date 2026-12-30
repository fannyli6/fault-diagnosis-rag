#!/usr/bin/env node
/**
 * SPEC-14 质量与产品反哺页面断言（零依赖，Node >= 18）
 * 验证：统计口径护栏 / 归因分流分布 / 双视角指标 / 按类分叉状态机 / 动作类型枚举 / 看板筛选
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
const saved = () => JSON.parse(ls.get('rag_service_records') || '[]');
await new Promise((r) => setImmediate(r));

expect(html.includes('仅统计已按验证方法现场确认根因的工单'), '页面必须有统计口径护栏');
expect(html.includes('质量 / 研发指标只基于「产品质量问题」类工单'), '口径护栏必须写明质量指标仅基于产品质量类');
expect(el('fbStats').innerHTML.includes('32'), 'KPI 应展示 32 条已归档工单');
expect(el('fbStats').innerHTML.includes('56.3%'), '产品质量问题占比应为 18/32 = 56.3%');
expect(el('fbStats').innerHTML.includes('31.3%'), '知识库盲区率应为 10/32 = 31.3%');
expect(el('fbStats').innerHTML.includes('43.8%'), '分流闭环率应为 14/32 = 43.8%');

// 质量工程师视角
expect(el('fbView').innerHTML.includes('归因分流分布'), '质量视角应展示归因分流分布');
expect(el('fbView').innerHTML.includes('根因 Top N（仅产品质量类）') && el('fbView').innerHTML.includes('重复故障告警（仅产品质量类'), '质量指标标题应限定仅产品质量类');
expect(el('fbView').innerHTML.includes('编码器线缆端子松脱或屏蔽接地不良'), '重复告警应命中同根因 ≥2 次');
expect(!el('fbView').innerHTML.includes('客户输入电缆 U 相与接地错接'), '非质量类根因不得进入质量视角根因 Top');
expect(el('fbView').innerHTML.includes('客户操作不当 → 服务告知'), '分流分布应展示分类 → 出口映射');

// 产品经理视角
await vm.runInContext("FB.perspective = 'product'; renderView();", ctx);
expect(el('fbView').innerHTML.includes('知识库盲区清单（人工归因）'), '产品视角应展示知识库盲区清单');
expect(el('fbView').innerHTML.includes('高频报修现象 Top N（仅产品质量类）'), '产品视角应展示现象 Top N 改进候选');
expect(el('fbView').innerHTML.includes('非质量类线索 Top N（不进研发立项）'), '产品视角应展示非质量类线索且声明不进研发立项');
expect(el('fbView').innerHTML.includes('客户输入电缆 U 相与接地错接'), '非质量类根因应出现在服务/维保线索而非研发输入');
await vm.runInContext("FB.perspective = 'quality'; renderView();", ctx);

// 看板左右切换：默认「研发反哺闭环」，切到「非研发分流」只渲染当前一侧
expect(el('fbBoard').innerHTML.includes('研发反哺闭环 · 仅「产品质量问题」'), '看板默认应有研发反哺行');
expect(!el('fbBoard').innerHTML.includes('非研发分流 · 客户操作不当 / 正常损耗 / 外部环境'), '看板默认不应同时渲染非研发分流行');
expect((el('fbBoard').innerHTML.match(/board-item/g) || []).length === 18, '研发反哺看板应展示 18 条质量类工单');
expect((el('fbBoard').innerHTML.match(/已闭环 · /g) || []).length === 5, '研发反哺看板应有 5 条验证关闭记录');
expect(el('fbTabQualityCnt').textContent === 18 && el('fbTabNonQualityCnt').textContent === 14, '切换 tab 计数应为 18 / 14');
expect(el('fbTabQuality').className.includes('btn-primary'), '默认激活 tab 应为研发反哺闭环');
await vm.runInContext("setBoardTab('nonquality')", ctx);
expect(el('fbBoard').innerHTML.includes('非研发分流 · 客户操作不当 / 正常损耗 / 外部环境'), '切换到非研发分流应有对应行');
expect(!el('fbBoard').innerHTML.includes('研发反哺闭环 · 仅「产品质量问题」'), '切到非研发分流后不应再渲染研发反哺行');
expect((el('fbBoard').innerHTML.match(/board-item/g) || []).length === 14, '非研发分流看板应展示 14 条非质量类工单');
expect((el('fbBoard').innerHTML.match(/已闭环 · /g) || []).length === 9, '非研发分流看板应有 9 条终态闭环记录');
expect(el('fbTabNonQuality').className.includes('btn-primary'), '切到非研发分流后激活样式应切换');
await vm.runInContext("setBoardTab('quality')", ctx);
expect((el('fbBoard').innerHTML.match(/board-item/g) || []).length === 18, '切回研发反哺应恢复 18 条');

// 归因分类 + 动作类型筛选看板（仅影响展示，不改统计口径）
expect((el('fbClassFilter').innerHTML.match(/<option value="/g) || []).length === 5, '归因分类筛选应含全部 + 4 类');
expect((el('fbActionFilter').innerHTML.match(/<option value="/g) || []).length === 14, '动作类型筛选应含全部 + 13 项标准枚举');
el('fbClassFilter').value = 'wear';
await vm.runInContext('onBoardFilter()', ctx);
expect(vm.runInContext('FB.boardTab', ctx) === 'nonquality', '选择非质量类筛选应自动切到非研发分流看板');
expect((el('fbBoard').innerHTML.match(/board-item/g) || []).length === 6, '按正常损耗筛选看板应仅显示 6 条');
expect(el('fbFilterHint').textContent.includes('6 / 32'), '筛选提示应显示 6/32 条');
expect(el('fbStats').innerHTML.includes('43.8%'), '看板筛选不应改变分流闭环率统计口径');
el('fbClassFilter').value = '';
el('fbActionFilter').value = '批次排查';
await vm.runInContext('onBoardFilter()', ctx);
expect(vm.runInContext('FB.boardTab', ctx) === 'quality', '按质量类动作「批次排查」筛选应落在研发反哺看板');
expect((el('fbBoard').innerHTML.match(/board-item/g) || []).length === 3, '按动作类型筛选看板应仅显示 3 条批次排查工单');
expect(el('fbStats').innerHTML.includes('43.8%'), '动作类型筛选不应改统计口径');
el('fbActionFilter').value = '';
await vm.runInContext('onBoardFilter()', ctx);

// 质量类推进：待分流 → 质量评审，动作类型为枚举下拉且随状态联动
await vm.runInContext("openAction('WO-20261211-019')", ctx);
const selMatch = el('fbBoard').innerHTML.match(/<select id="afStatus"[^>]*>([\s\S]*?)<\/select>/);
const opts = selMatch ? (selMatch[1].match(/<option value="([^"]+)"/g) || []).map((s) => s.match(/value="([^"]+)"/)[1]) : [];
expect(opts.join(',') === '质量评审,产品立项,验证关闭', '质量类待分流合法流转应不含自身，实际 ' + opts.join(','));
const typeMatch = el('fbBoard').innerHTML.match(/<select id="afType"[^>]*>([\s\S]*?)<\/select>/);
expect(!!typeMatch, '动作类型应为标准枚举下拉，不得自由输入');
expect((typeMatch[1].match(/<option value="/g) || []).length === 3, '质量评审动作类型应为 3 项质量动作');
expect(typeMatch[1].includes('value="批次排查" selected'), '质量评审默认动作类型应预填批次排查');

el('afStatus').value = '产品立项';
await vm.runInContext('onAfStatusChange()', ctx);
expect(el('afType').value === '设计变更', '切换目标状态应联动默认动作类型');
expect((el('afType').innerHTML.match(/<option value="/g) || []).length === 4, '产品立项动作类型应为 4 项产品动作');

el('afOwner').value = '';
await vm.runInContext("submitAction('WO-20261211-019')", ctx);
await new Promise((r) => setImmediate(r));
expect(el('fbErr').style.display === 'block', '缺责任人应阻断反哺流转');

el('afStatus').value = '质量评审';
el('afOwner').value = '周工';
el('afType').value = '客户告知';
await vm.runInContext("submitAction('WO-20261211-019')", ctx);
await new Promise((r) => setImmediate(r));
expect(el('fbErr').style.display === 'block' && el('fbErr').textContent.includes('允许范围'), '质量评审提交非本方动作类型应被阻断');

el('afType').value = '批次排查';
await vm.runInContext("submitAction('WO-20261211-019')", ctx);
await new Promise((r) => setImmediate(r));
const rec = saved().filter((r) => r.workOrderNo === 'WO-20261211-019')[0];
expect(rec && rec.feedback.status === '质量评审' && rec.feedback.owner === '周工' && rec.faultClass === 'quality', '合法流转应写回状态、责任人与归因分类');
expect(el('fbStats').innerHTML.includes('43.8%'), '推进到质量评审不应改变分流闭环率');

// 非质量类推进：正常损耗 → 维保策略（出口唯一、不可跳质量评审）
await vm.runInContext("setBoardTab('nonquality')", ctx);
await vm.runInContext("openAction('WO-20261216-024')", ctx);
const nqMatch = el('fbBoard').innerHTML.match(/<select id="afStatus"[^>]*>([\s\S]*?)<\/select>/);
const nqOpts = nqMatch ? (nqMatch[1].match(/<option value="([^"]+)"/g) || []).map((s) => s.match(/value="([^"]+)"/)[1]) : [];
expect(nqOpts.join(',') === '维保策略', '正常损耗类待分流只允许流向维保策略，实际 ' + nqOpts.join(','));
const nqType = el('fbBoard').innerHTML.match(/<select id="afType"[^>]*>([\s\S]*?)<\/select>/);
expect(!!nqType && nqType[1].includes('value="维保计划更新" selected') && nqType[1].includes('备件策略'), '维保策略动作类型应为 维保计划更新 / 备件策略');
el('afStatus').value = '维保策略';
el('afType').value = '维保计划更新';
el('afOwner').value = '陈工';
el('afNote').value = '风扇纳入 12 个月更换清单';
await vm.runInContext("submitAction('WO-20261216-024')", ctx);
await new Promise((r) => setImmediate(r));
const nqRec = saved().filter((r) => r.workOrderNo === 'WO-20261216-024')[0];
expect(nqRec && nqRec.feedback.status === '维保策略' && nqRec.feedback.actionType === '维保计划更新', '正常损耗类应流转到维保策略出口');
expect(el('fbStats').innerHTML.includes('46.9%'), '非质量分流后闭环率应重算为 15/32 = 46.9%');

console.log('\n=== SPEC-14 质量与产品反哺页面 ===');
if (errs.length) {
  console.log(`✗ FAIL (${errs.length})`);
  errs.forEach((e) => console.log('   - ' + e));
  process.exitCode = 1;
} else {
  console.log('✓ 口径护栏 / 归因分流 / 双视角 / 分类型状态机 / 动作枚举 / 筛选 — ALL GREEN');
}
