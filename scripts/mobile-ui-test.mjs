#!/usr/bin/env node
/**
 * 移动端演示版页面断言（零依赖，Node >= 18）
 * 验证：三 Tab 切换 / 四步诊断与归因前置分流 / 归档入库 / 记录查看弹窗 / 反哺看板 tab 与状态机 / 未命中边界
 * 用法：node scripts/mobile-ui-test.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errs = [];

function makeEl(id) {
  return {
    id, textContent: '', value: '', className: '', dataset: {}, style: {}, children: [],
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
  addEventListener() {},
  body: { style: {} },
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
  fs.readFileSync(path.join(ROOT, 'config.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(ROOT, 'aftersales-data.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(ROOT, 'service-records-data.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(ROOT, 'api.js'), 'utf8'),
  ctx,
  { filename: 'mobile-ui-fixture.js' }
);
const html = fs.readFileSync(path.join(ROOT, 'mobile.html'), 'utf8');
const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
if (!blocks.length) throw new Error('mobile.html: 未找到页面逻辑脚本');
vm.runInContext(blocks[blocks.length - 1][1], ctx, { filename: 'mobile-page.js' });
await vm.runInContext('initMobile()', ctx);

const el = (id) => document.getElementById(id);
const expect = (cond, msg) => { if (!cond) errs.push(msg); };

// 1. 初始化与三 Tab 切换
expect(el('pageDiag').className.includes('active'), '默认应显示诊断页');
expect(el('shortcuts').innerHTML.includes('Err23'), '快捷演示样例应包含 Err23');
expect(el('recClass').innerHTML.match(/<option value="/g).length === 5, '记录归因分类筛选应含全部 + 4 类');
expect(el('recAction').innerHTML.match(/<option value="/g).length === 14, '记录动作类型筛选应含全部 + 13 项');
expect(el('fbActionFilter').innerHTML.match(/<option value="/g).length === 14, '反哺动作类型筛选应含全部 + 13 项');
await vm.runInContext("setTab('records')", ctx);
expect(el('pageRecords').className.includes('active') && !el('pageDiag').className.includes('active'), '应切到记录页');
expect(el('mHeadTitle').textContent === '诊断记录', '切到记录页应更新标题');
expect((el('recList').innerHTML.match(/m-rec"/g) || []).length === 32, '记录页应展示 32 条种子');
await vm.runInContext("setTab('feedback')", ctx);
expect(el('pageFeedback').className.includes('active'), '应切到反哺页');
expect(el('cntQuality').textContent === 18 && el('cntNonQuality').textContent === 14, '反哺 tab 计数应为质量 18 / 非质量 14');
expect((el('fbBoard').innerHTML.match(/m-item"/g) || []).length === 18, '默认研发侧应展示 18 条');
expect((el('fbBoard').innerHTML.match(/m-col"/g) || []).length === 4, '看板应有 4 个状态列');
await vm.runInContext("setTab('diag')", ctx);

// 2. 四步诊断：快捷样例仅填入 → 点「开始诊断」才执行 → 归因分类前置阻断 → 确认归档
await vm.runInContext("runShortcut('AS-VFD-01')", ctx);
expect(el('phenomenaInput').value.includes('Err23'), '快捷样例应填入故障现象输入框');
expect(el('diagHint').style.display === 'block', '填入样例后应提示点击「开始诊断」');
expect(vm.runInContext('M.step', ctx) === 0 && vm.runInContext('M.result', ctx) === null, '点「开始诊断」前不得自动发起诊断');
expect(!el('mDiagBody').innerHTML.includes('部件定位'), '未点「开始诊断」前不应渲染诊断结果');
await vm.runInContext('runDiagnose()', ctx);
expect(el('diagHint').style.display === 'none', '开始诊断后应隐藏填入提示');
expect(vm.runInContext('M.step', ctx) === 3, '诊断成功应到第 3 步（根因分析）');
expect(el('diagResult').innerHTML.includes('部件定位'), '步骤条应含部件定位');
expect(el('diagResult').innerHTML.includes('m-step active"><span class="n">3'), '根因分析阶段应高亮第 3 步而非第 4 步');
expect(el('mDiagBody').innerHTML.includes('编码器反馈回路'), '应展示部件定位');
expect(el('mDiagBody').innerHTML.includes('验证方法'), '每条根因候选必须带现场验证方法');
expect(el('mDiagBody').innerHTML.includes('验证并确认'), '应展示「验证并确认」按钮');
// 未选归因分类直接确认：阻断，不归档
const before = vm.runInContext('M.records.length', ctx);
await vm.runInContext('confirmRank(1)', ctx);
expect(vm.runInContext('M.confirmedRank', ctx) === null, '未选归因分类不得确认根因');
expect(el('mDiagBody').innerHTML.includes('请先选择归因分类'), '应给出归因分类必选提示');
expect(vm.runInContext('M.records.length', ctx) === before, '未选归因分类不得归档');
await vm.runInContext("pickFaultClass('quality')", ctx);
await vm.runInContext('confirmRank(1)', ctx);
expect(vm.runInContext('M.confirmedRank', ctx) === 1, '选定归因分类后应确认候选 #1');
expect(vm.runInContext('M.step', ctx) === 4, '确认后应跳第 4 步处置建议');
expect(el('diagResult').innerHTML.includes('m-step active"><span class="n">4'), '确认后步骤条应高亮第 4 步');
expect(el('mDiagBody').innerHTML.includes('处置步骤') && el('mDiagBody').innerHTML.includes('已归档'), '应解锁处置建议并生成归档回执');
expect(vm.runInContext('M.records.length', ctx) === 33, '归档后记录应变为 33 条');
expect(el('recList').innerHTML.includes(vm.runInContext('M.archive.workOrderNo', ctx)), '归档记录应即时出现在记录页');

// 3. 记录查看弹窗与筛选
await vm.runInContext("openRecDetail('WO-20261118-001')", ctx);
expect(el('recModal').className.includes('show'), '点击记录应打开详情弹窗');
expect(el('recModalBody').innerHTML.includes('编码器线缆端子松脱或屏蔽接地不良'), '详情应展示已确认根因');
expect(el('recModalBody').innerHTML.includes('反哺流转'), '详情应展示反哺流转');
await vm.runInContext('closeRecDetail()', ctx);
expect(!el('recModal').className.includes('show'), '关闭后弹窗应收起');
await vm.runInContext("M.recClass='wear'; renderRecords()", ctx);
expect((el('recList').innerHTML.match(/m-rec"/g) || []).length === 6, '按正常损耗筛选应显示 6 条');
await vm.runInContext("M.recClass=''; renderRecords()", ctx);

// 4. 反哺看板 tab 与状态机
await vm.runInContext("setBoardTab('nonquality')", ctx);
expect((el('fbBoard').innerHTML.match(/m-item"/g) || []).length === 14, '非研发侧应展示 14 条');
expect(el('fbBoard').innerHTML.includes('服务告知') && el('fbBoard').innerHTML.includes('维保策略'), '非研发侧应含服务告知与维保策略列');
expect(!el('fbBoard').innerHTML.includes('产品立项'), '非研发侧不得出现产品立项列');
await vm.runInContext("openAction('WO-20261216-024')", ctx);
expect(el('actionModal').className.includes('show'), '应打开推进弹窗');
expect(el('actionModalBody').innerHTML.includes('维保策略') && !el('actionModalBody').innerHTML.includes('质量评审'), '正常损耗出口只能是维保策略');
el('afStatus').value = '维保策略';
el('afType').value = '维保计划更新';
el('afOwner').value = '李工';
el('afNote').value = '';
await vm.runInContext('submitAction()', ctx);
expect(!el('actionModal').className.includes('show'), '推进成功后应关闭弹窗');
const rec24 = vm.runInContext("M.records.filter(r=>r.workOrderNo==='WO-20261216-024')[0]", ctx);
expect(rec24.feedback.status === '维保策略', '正常损耗推进后状态应为维保策略');
// 归因分类筛选联动 tab
await vm.runInContext("M.boardTab='nonquality'", ctx);
el('fbClassFilter').value = 'quality';
el('fbActionFilter').value = '';
await vm.runInContext('onBoardFilter()', ctx);
expect(vm.runInContext('M.boardTab', ctx) === 'quality', '选质量类筛选应自动切到研发侧');
el('fbClassFilter').value = 'wear';
await vm.runInContext('onBoardFilter()', ctx);
expect(vm.runInContext('M.boardTab', ctx) === 'nonquality', '选正常损耗筛选应自动切到非研发侧');
expect((el('fbBoard').innerHTML.match(/m-item"/g) || []).length === 6, '正常损耗筛选后应展示 6 条');
el('fbClassFilter').value = '';
el('fbActionFilter').value = '';
await vm.runInContext('onBoardFilter()', ctx);

// 5. 边界样例：未命中不得生成伪结论
await vm.runInContext("resetDiag()", ctx);
await vm.runInContext("runShortcut('AS-EDGE-01')", ctx);
expect(vm.runInContext('M.result', ctx) === null, '边界样例同样只填入、不自动诊断');
await vm.runInContext('runDiagnose()', ctx);
expect(vm.runInContext('M.step', ctx) === 1, '通用边界样例应只到第 1 步');
expect(el('mDiagBody').innerHTML.includes('不生成伪部件定位'), '未命中不得生成伪部件定位与伪根因');

console.log('\n=== 移动端演示版状态 ===');
if (errs.length) {
  console.log(`✗ FAIL (${errs.length})`);
  errs.forEach((e) => console.log('   - ' + e));
  process.exitCode = 1;
} else {
  console.log('✓ 三 Tab / 显式开始诊断 / 四步诊断 / 归因前置分流 / 归档 / 记录查看 / 反哺看板 — ALL GREEN');
}
