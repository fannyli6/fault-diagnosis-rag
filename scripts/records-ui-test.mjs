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

expect(el('recStats').innerHTML.includes('>32<'), 'KPI 应展示 32 条种子工单');
expect(el('recStats').innerHTML.includes('>18<') && el('recStats').innerHTML.includes('>8<'), 'KPI 应展示 18 条质量类与 8 条待分流');
expect(el('recStats').innerHTML.includes('产品质量问题') && el('recStats').innerHTML.includes('非质量分流'), 'KPI 应区分质量类与非质量分流');
expect((el('recRows').innerHTML.match(/<tr/g) || []).length === 32, '列表应渲染 32 条工单记录');
expect(el('recRows').innerHTML.includes('正常损耗') && el('recRows').innerHTML.includes('客户操作不当'), '列表应展示归因分类徽章');
expect(el('recRows').innerHTML.includes('WO-20261118-001'), '列表应展示工单号');

el('fWo').value = 'R-';
await vm.runInContext('loadRecords()', ctx);
expect((el('recRows').innerHTML.match(/<tr/g) || []).length === 9, '按 R- 筛选后应仅显示 9 条寄回维修记录');
expect(!el('recRows').innerHTML.includes('WO-20261118-001'), 'R- 筛选不应包含 WO 记录');

el('fWo').value = '';
el('fFaultClass').value = 'wear';
await vm.runInContext('loadRecords()', ctx);
expect((el('recRows').innerHTML.match(/<tr/g) || []).length === 6, '按归因分类「正常损耗」筛选应显示 6 条');
expect(!el('recRows').innerHTML.includes('WO-20261118-001'), '归因分类筛选不应包含质量类记录');
el('fFaultClass').value = 'operation';
await vm.runInContext('loadRecords()', ctx);
expect((el('recRows').innerHTML.match(/<tr/g) || []).length === 5 && el('recRows').innerHTML.includes('WO-20261129-009'), '按归因分类「客户操作不当」筛选应命中 5 条');
el('fFaultClass').value = '';
await vm.runInContext('loadRecords()', ctx);
el('fAction').value = '批次排查';
await vm.runInContext('loadRecords()', ctx);
expect((el('fAction').innerHTML.match(/<option value="/g) || []).length === 15, '动作类型筛选应含全部 + 待填写 + 13 项标准枚举（8 质量/产品 + 5 服务/维保/现场）');
expect((el('recRows').innerHTML.match(/<tr/g) || []).length === 3, '按标准动作类型筛选应显示 3 条批次排查记录');
el('fAction').value = '__empty__';
await vm.runInContext('loadRecords()', ctx);
expect((el('recRows').innerHTML.match(/<tr/g) || []).length === 8, '按待填写筛选应显示 8 条未填动作类型记录');
el('fAction').value = '';
await vm.runInContext('loadRecords()', ctx);
expect((el('recRows').innerHTML.match(/rec-view-btn/g) || []).length === 32, '32 条记录每行都应有「查看」按钮');
expect(el('recRows').innerHTML.includes('查看</button>'), '列表行应展示查看入口');
await vm.runInContext("selectRow('WO-20261118-001')", ctx);
expect(el('recModal').style.display === 'flex', '点击查看后应打开详情弹窗');
expect(el('recModalTitle').textContent.includes('WO-20261118-001'), '弹窗标题应展示工单号');
expect(el('recDetail').innerHTML.includes('编码器线缆端子松脱或屏蔽接地不良'), '详情应展示已确认根因');
expect(el('recDetail').innerHTML.includes('断电紧固编码器插头端子并复核屏蔽单端接地'), '详情应展示现场验证依据');
expect(el('recDetail').innerHTML.includes('反哺流转'), '详情应展示反哺流转信息');
expect(el('recDetail').innerHTML.includes('归因分类') && el('recDetail').innerHTML.includes('研发反哺'), '详情应展示归因分类与流向');
expect(el('recDetail').innerHTML.includes('服务日志'), '详情应展示服务日志时间线');
await vm.runInContext('closeDetail()', ctx);
expect(el('recModal').style.display === 'none', '关闭详情后弹窗应隐藏');
expect(vm.runInContext('REC.selected', ctx) === null, '关闭详情后应清空选中态');

await vm.runInContext('resetDemoRecords()', ctx);
expect((el('recRows').innerHTML.match(/<tr/g) || []).length === 32, '重置演示数据后应恢复 32 条种子记录');

// 种子版本升级迁移：旧缓存被新种子替换，用户自建记录保留
ls.set('rag_service_records', JSON.stringify([
  { workOrderNo: 'WO-20250101-900', audit: { recorded: true } },
  { workOrderNo: 'WO-20261230-999', audit: { recorded: true, origin: 'user' } },
]));
ls.set('rag_service_records_seed_ver', 'stale-ver');
const migrated = vm.runInContext('recordRead()', ctx);
const curVer = vm.runInContext('SERVICE_RECORDS_SEED_VER', ctx);
expect(migrated.length === 33, `种子升级应保留 32 条新种子 + 1 条用户自建，实际 ${migrated.length}`);
expect(migrated.some((r) => r.workOrderNo === 'WO-20261230-999'), '种子升级不得丢失用户自建记录');
expect(!migrated.some((r) => r.workOrderNo === 'WO-20250101-900'), '种子升级应替换旧种子来源记录');
expect(ls.get('rag_service_records_seed_ver') === curVer, '种子升级后应写入当前种子版本号');

console.log('\n=== SPEC-13 诊断记录页面状态 ===');
if (errs.length) {
  console.log(`✗ FAIL (${errs.length})`);
  errs.forEach((e) => console.log('   - ' + e));
  process.exitCode = 1;
} else {
  console.log('✓ KPI 口径 / 筛选 / 查看弹窗 / 重置 — ALL GREEN');
}
