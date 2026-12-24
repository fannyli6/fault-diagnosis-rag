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
  return {
    id,
    innerHTML: '',
    textContent: '',
    value: '',
    dataset: {},
    style: {},
    classList: { add() {}, remove() {}, toggle() {} },
    appendChild() {},
    onclick: null,
    onchange: null,
  };
}

const els = new Map();
const document = {
  getElementById(id) {
    if (!els.has(id)) els.set(id, makeEl(id));
    return els.get(id);
  },
  querySelectorAll() { return []; },
  createElement() { return makeEl('dyn'); },
};

const ctx = vm.createContext({
  __RAG_API_MODE__: 'mock',
  __RAG_API_BASE__: '',
  document,
  localStorage: { getItem: () => null },
  setTimeout: (fn) => { fn(); return 0; },
  console,
});
// 浏览器中 globalThis === window，vm 中需显式对齐
ctx.window = ctx;
vm.runInContext(
  fs.readFileSync(path.join(ROOT, 'mock.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(ROOT, 'aftersales-data.js'), 'utf8') + '\n' +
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

await vm.runInContext('confirmRank(2)', ctx);
expect(result().includes('处置步骤'), '确认后应展示处置建议');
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

console.log('\n=== 售后四步诊断页面状态机 ===');
if (errs.length) {
  console.log(`✗ FAIL (${errs.length})`);
  errs.forEach((e) => console.log('   - ' + e));
  process.exitCode = 1;
} else {
  console.log('✓ 未确认锁处置 / 确认跳处置 / 回看仅已确认 / 未命中兜底 — ALL GREEN');
}
