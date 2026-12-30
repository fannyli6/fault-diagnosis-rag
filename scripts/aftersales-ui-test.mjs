#!/usr/bin/env node
/**
 * SPEC-11 售后四步诊断页面状态机断言（零依赖，Node >= 18）
 * 验证：未确认不得出处置建议 / 验证并确认后跳转处置 / 回看根因只显示已确认卡片 / 未命中不生成伪根因
 * 用法：node scripts/aftersales-ui-test.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errs = [];

function makeEl(id) {
  const el = {
    id,
    textContent: '',
    value: '',
    dataset: {},
    style: {},
    children: [],
    classList: { add() {}, remove() {}, toggle() {} },
    appendChild(child) { this.children.push(child); },
    onclick: null,
    onchange: null,
    _innerHTML: '',
    get innerHTML() { return this._innerHTML; },
    set innerHTML(v) { this._innerHTML = v; this.children = []; },
  };
  return el;
}

const els = new Map();
const woButtons = ['WO', 'R-'].map((w) => {
  const b = makeEl('wo-' + w);
  b.dataset.wo = w;
  return b;
});
const document = {
  getElementById(id) {
    if (!els.has(id)) els.set(id, makeEl(id));
    return els.get(id);
  },
  querySelectorAll(sel) { return sel === '#woSeg button' ? woButtons : []; },
  createElement() { return makeEl('dyn'); },
};

const ls = new Map();
const ctx = vm.createContext({
  __RAG_API_MODE__: 'mock',
  __RAG_API_BASE__: '',
  document,
  localStorage: {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null),
    setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k),
  },
  setTimeout: (fn) => { fn(); return 0; },
  console,
});
// 浏览器中 globalThis === window，vm 中需显式对齐
ctx.window = ctx;
vm.runInContext(
  fs.readFileSync(path.join(ROOT, 'mock.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(ROOT, 'aftersales-data.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(ROOT, 'service-records-data.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(ROOT, 'api.js'), 'utf8'),
  ctx,
  { filename: 'aftersales-ui-fixture.js' }
);

// 抽取 aftersales.html 的页面逻辑脚本（最后一个 <script> 块）
const html = fs.readFileSync(path.join(ROOT, 'aftersales.html'), 'utf8');
const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
if (!blocks.length) throw new Error('aftersales.html: 未找到页面逻辑脚本');
vm.runInContext(blocks[blocks.length - 1][1], ctx, { filename: 'aftersales-page.js' });

const result = () => document.getElementById('resultBody').innerHTML;
const expect = (cond, msg) => { if (!cond) errs.push(msg); };

await vm.runInContext('runFrom("上电报 Err23，电机抖动", "VFD", "WO")', ctx);
expect(result().includes('编码器反馈回路'), '诊断后应展示部件定位');
expect((result().match(/验证并确认/g) || []).length === 3, '根因分析应显示 3 条候选的验证并确认按钮');
expect((result().match(/验证方法/g) || []).length === 3, '每条候选必须带验证方法');
expect(!result().includes('处置步骤'), '未确认根因前不得输出处置建议');

const savedRecords = () => JSON.parse(ls.get('rag_service_records') || '[]');
expect(result().includes('归因分类（确认前必选，决定反哺流向）'), '根因分析区应展示归因分类选择');
const beforeConfirm = savedRecords().length;
await vm.runInContext('confirmRank(2)', ctx);
await new Promise((r) => setImmediate(r));
expect(vm.runInContext('AS.confirmedRank', ctx) === null, '未选归因分类不得完成确认');
expect(document.getElementById('fcError').style.display === 'block' || result().includes('请先选择归因分类'), '未选归因分类应给出提示');
expect(savedRecords().length === beforeConfirm, '未选归因分类不得归档记录');
await vm.runInContext('pickFaultClass("quality")', ctx);
expect(result().includes('fc-opt active'), '选中归因分类应高亮');
await vm.runInContext('confirmRank(2)', ctx);
await new Promise((r) => setImmediate(r));
expect(result().includes('处置步骤'), '确认后应展示处置建议');
expect(result().includes('产品质量问题 → 进入研发反哺'), '④ 应说明质量问题进入研发反哺');
expect(result().includes('已归档 ·'), '④ 应显示工单归档回执');
expect(savedRecords().length === beforeConfirm + 1, '确认根因后应新增一条工单记录');
const archived = savedRecords().slice(-1)[0];
expect(archived.confirmedRank === 2 && archived.confirmMode === 'kb' && !!archived.verifyEvidence, '归档记录应含已确认排名、来源与验证依据');
expect(archived.faultClass === 'quality', '归档记录应带归因分类 faultClass');
expect(archived.feedback.status === '待分流', '归档记录反哺状态应初始为待分流');
expect(result().includes('对应根因 #2'), '处置建议应对应已确认根因 #2');
expect(result().includes('推荐备件'), '处置建议应含推荐备件');
expect(result().includes('安全提示'), '处置建议应含安全提示');

await vm.runInContext('jumpStep(3)', ctx);
expect(result().includes('已现场确认'), '回看根因应标记已现场确认');
expect((result().match(/已现场确认/g) || []).length === 1, '回看根因只显示已确认卡片');
expect(!result().includes('验证并确认'), '回看根因不应再出现其他候选的确认按钮');
expect(result().includes('验证方法'), '已确认卡片仍须保留验证方法');

await vm.runInContext('runFrom("今天天气怎么样？", "", "WO")', ctx);
expect(result().includes('未检索到知识库依据 · 大模型通用回答 · 仅供参考'), '未命中应显示统一兜底文案');
expect(!result().includes('根因分析'), '未命中不得渲染根因分析');
expect(!result().includes('处置建议'), '未命中不得渲染处置建议');

// SPEC-11 工单切换即时反馈 + 快捷样例按工单类型过滤（R- 可测试性回归）
await new Promise((r) => setImmediate(r));
const shortcuts = () => document.getElementById('shortcuts');
const scText = () => shortcuts().children.map((c) => c.innerHTML).join('\n');
await vm.runInContext('switchWo("R-")', ctx);
await new Promise((r) => setImmediate(r));
expect(shortcuts().innerHTML.includes('寄回维修 R-'), '切换 R- 后快捷样例标题应显示寄回维修');
expect(!scText().includes('AS-ELV-01') && !scText().includes('AS-ELV-03'), 'R- 快捷样例不应包含 WO 正例');
expect(scText().includes('AS-ELV-04') && scText().includes('AS-ELV-06') && scText().includes('AS-ELV-08'), 'R- 快捷样例应包含新增 ELV 案例');
expect(document.getElementById('phenomenaInput').placeholder.includes('寄回维修'), '切换 R- 应更新输入框引导');
// 已有输入时切换工单类型应自动重跑
await vm.runInContext('runFrom("上电无显示；风扇不转", "VFD", "WO")', ctx);
expect(result().includes('未检索到知识库依据'), 'WO 下输入 R- 现象应判未命中，不跨类型冒答');
await vm.runInContext('switchWo("R-")', ctx);
await new Promise((r) => setImmediate(r));
expect(result().includes('输入电源与开关电源回路'), '切换 R- 后应自动按新工单类型重跑并命中');
expect(result().includes('寄回维修 R-'), '重跑结果应标注寄回维修 R-');

// SPEC-12 人工归因（Top3 均不符合时自定义根因 + 验证依据必填 + 不套用预设处置）
await vm.runInContext('runFrom("上电报 Err23，电机抖动", "VFD", "WO")', ctx);
expect(result().includes('以上均不符合 · 我来补充根因'), '未确认应提供人工归因入口');
await vm.runInContext('toggleCustomForm()', ctx);
expect(result().includes('cfRootCause') && result().includes('cfVerifyEvidence'), '展开后应展示人工归因表单');
await vm.runInContext('confirmCustom()', ctx);
await new Promise((r) => setImmediate(r));
expect(document.getElementById('cfError').style.display === 'block', '缺根因/验证依据时应阻断并报错');
expect(vm.runInContext('AS.confirmedRank', ctx) === null, '校验不通过不得确认人工归因');
expect(!result().includes('④ 处置建议'), '校验不通过处置区应保持锁定');

document.getElementById('cfRootCause').value = '门机编码器线缆压伤导致反馈丢脉冲';
document.getElementById('cfVerifyEvidence').value = '排除 #1/#2 后拆检发现线缆压伤，替换后故障消失';
document.getElementById('cfVerifyType').value = 'disassemble';
document.getElementById('cfRefRank').value = '1';
expect(result().includes('cfFaultClass'), '人工归因表单应含归因分类必选下拉');
document.getElementById('cfFaultClass').value = '';
await vm.runInContext('confirmCustom()', ctx);
await new Promise((r) => setImmediate(r));
expect(vm.runInContext('AS.confirmedRank', ctx) === null && document.getElementById('cfError').textContent.includes('归因分类'), '人工归因未选归因分类应阻断');
document.getElementById('cfFaultClass').value = 'quality';
await vm.runInContext('confirmCustom()', ctx);
await new Promise((r) => setImmediate(r));
expect(vm.runInContext('AS.confirmedRank', ctx) === 'custom', '填齐后应进入人工归因状态');
expect(document.getElementById('modeBadge').textContent.includes('已人工归因'), '顶栏应标记人工归因');
expect(result().includes('人工归因分支 · 非知识库依据'), '④ 应显示人工归因分支');
expect(result().includes('现场处置与记录模板'), '④ 应输出处置记录模板');
expect(result().includes('门机编码器线缆压伤导致反馈丢脉冲'), '③ 应显示自定义根因');
expect(result().includes('现场验证依据') && result().includes('排除 #1/#2 后拆检'), '③ 应显示现场验证依据');
const step4Html = () => { const s = result(); const i = s.indexOf('④ 处置建议'); return i >= 0 ? s.slice(i) : ''; };
expect(!step4Html().includes('处置步骤') && !step4Html().includes('推荐备件') && !step4Html().includes('安全提示'), '人工归因不得套用知识库预设置步骤/备件/安全提示');
expect(!step4Html().includes('src-link'), '人工归因处置分支不得冒充知识库来源标签');
expect(!result().includes('验证并确认') && !result().includes('conf-bar'), '人工归因卡片不应出现候选确认按钮与置信度条');
expect(result().includes('仅可参考候选 #1'), '选择参考候选应给出差异提示');
const manualRec = savedRecords().filter((r) => r.confirmMode === 'custom' && r.confirmedRootCause.indexOf('门机编码器线缆压伤') > -1)[0];
expect(!!manualRec && manualRec.verifyType === 'disassemble' && !!manualRec.verifyEvidence && manualRec.feedback.status === '待分流' && manualRec.faultClass === 'quality', '人工归因应归档含验证依据与归因分类的独立工单记录');

await vm.runInContext('jumpStep(3)', ctx);
expect((result().match(/已现场确认/g) || []).length === 1, '回看根因只显示人工归因卡片');
await vm.runInContext('resetDiag()', ctx);
expect(vm.runInContext('AS.custom', ctx) === null && vm.runInContext('AS.confirmedRank', ctx) === null, '重新诊断应清空人工归因状态');
// 非质量类（正常损耗）归档后流向服务/维保出口，不进入研发反哺
await vm.runInContext('runFrom("上电报 Err23，电机抖动", "VFD", "WO")', ctx);
document.getElementById('woNoInput').value = 'WO-20261230-950';
await vm.runInContext('pickFaultClass("wear")', ctx);
await vm.runInContext('confirmRank(1)', ctx);
await new Promise((r) => setImmediate(r));
const wearRec = savedRecords().filter((r) => r.workOrderNo === 'WO-20261230-950')[0];
expect(!!wearRec && wearRec.faultClass === 'wear', '非质量类归档应记录 faultClass=wear');
expect(result().includes('不进入研发反哺') && result().includes('维保策略'), '④ 应提示非质量问题不进研发反哺并给出分流去向');
expect(result().includes('分流看板'), '非质量类归档回执链接文案应为分流看板');

const beforeMiss = savedRecords().length;
await vm.runInContext('runFrom("zzqx-9999-nomatch", "VFD", "WO")', ctx);
expect(result().includes('未检索到知识库依据'), '未命中应显示统一兜底');
expect(savedRecords().length === beforeMiss, '未命中兜底不得归档诊断记录');

console.log('\n=== 售后四步诊断页面状态机（含人工归因） ===');
if (errs.length) {
  console.log(`✗ FAIL (${errs.length})`);
  errs.forEach((e) => console.log('   - ' + e));
  process.exitCode = 1;
} else {
  console.log('✓ 未确认锁处置 / 归因分类必选 / 确认跳处置 / 回看仅已确认 / 未命中兜底 / 人工归因护栏 / 非质量分流 — ALL GREEN');
}
