#!/usr/bin/env node
/**
 * M1 双模式契约回归（Spec: docs/04 §5、docs/06 §2、docs/08 §2）
 * 对 27 条验证问题 + 7 个只读接口 + 8 条售后诊断用例跑 mock / http 双模式深度一致性比对
 * 用法：node scripts/contract-test.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.CONTRACT_PORT || 4179);
const BASE = `http://127.0.0.1:${PORT}`;
const errs = [];

function loadMode(mode) {
  const w = { __RAG_API_MODE__: mode, __RAG_API_BASE__: mode === 'http' ? BASE : '' };
  const ls = new Map();
  const ctx = vm.createContext({
    window: w,
    localStorage: {
      getItem: (k) => (ls.has(k) ? ls.get(k) : null),
      setItem: (k, v) => ls.set(k, String(v)),
      removeItem: (k) => ls.delete(k),
      clear: () => ls.clear(),
    },
    setTimeout: (fn) => { fn(); return 0; },
    fetch: mode === 'http' ? globalThis.fetch : () => { throw new Error('mock 模式不得发起网络请求'); },
    console,
  });
  vm.runInContext(
    fs.readFileSync(path.join(ROOT, 'mock.js'), 'utf8') + '\n' +
    fs.readFileSync(path.join(ROOT, 'aftersales-data.js'), 'utf8') + '\n' +
    fs.readFileSync(path.join(ROOT, 'service-records-data.js'), 'utf8') + '\n' +
    fs.readFileSync(path.join(ROOT, 'api.js'), 'utf8'),
    ctx,
    { filename: `${mode}-fixture.js` }
  );
  return ctx;
}

function assertSame(label, a, b) {
  const sa = JSON.stringify(a);
  const sb = JSON.stringify(b);
  if (sa !== sb) errs.push(`${label}: mock/http 响应不一致\n    mock: ${sa.slice(0, 300)}\n    http: ${sb.slice(0, 300)}`);
}

async function waitReady(child) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('契约测试服务启动超时')), 8000);
    child.stdout.on('data', (d) => {
      if (d.toString().includes('READY')) { clearTimeout(timer); resolve(); }
    });
    child.on('exit', (code) => { clearTimeout(timer); reject(new Error('契约测试服务退出 ' + code)); });
  });
}

const server = spawn(process.execPath, [path.join(ROOT, 'scripts/mock-http-server.mjs'), String(PORT)], { stdio: ['ignore', 'pipe', 'pipe'] });
let serverErr = '';
server.stderr.on('data', (d) => { serverErr += d.toString(); });

try {
  await waitReady(server);
  const mockCtx = loadMode('mock');
  const httpCtx = loadMode('http');

  // 1. 27 条验证问题双模式回归
  const cases = JSON.parse(fs.readFileSync(path.join(ROOT, 'test-cases.json'), 'utf8'));
  if (cases.length !== 27) errs.push(`test-cases.json 应为 27 条，实际 ${cases.length}`);
  const EDGE = new Set(['非诊断意图', '超范围', '意图不完整', '意图模糊']);

  for (const tc of cases) {
    const rMock = await vm.runInContext(`diagnose(${JSON.stringify(tc.q)})`, mockCtx);
    const rHttp = await vm.runInContext(`diagnose(${JSON.stringify(tc.q)})`, httpCtx);
    assertSame(`用例 ${tc.id} (${tc.q})`, rMock, rHttp);
    if (rMock.code !== 0 || !rMock.data || !rMock.data.intent || !rMock.data.answer) {
      errs.push(`用例 ${tc.id}: 契约响应结构不完整`);
      continue;
    }
    if (rMock.data.intent.type !== tc.intent) errs.push(`用例 ${tc.id}: 预期意图 ${tc.intent}，实际 ${rMock.data.intent.type}`);
    if (EDGE.has(tc.intent) && rMock.data.modules.length !== 0) errs.push(`用例 ${tc.id}: 边界意图不应激活检索模块`);
  }

  // 2. 7 个只读接口双模式回归
  const getters = [
    ['fetchDocuments', 'GET /api/documents'],
    ['fetchCases', 'GET /api/cases'],
    ['fetchModules', 'GET /api/modules'],
    ['fetchDataSources', 'GET /api/data-sources'],
    ['fetchMetrics', 'GET /api/metrics'],
    ['fetchUsageStats', 'GET /api/usage-stats'],
    ['fetchIotSensors', 'GET /api/iot-sensors'],
  ];
  for (const [fn, pathName] of getters) {
    const a = await vm.runInContext(`${fn}()`, mockCtx);
    const b = await vm.runInContext(`${fn}()`, httpCtx);
    assertSame(`${fn} (${pathName})`, a, b);
    if (a.code !== 0 || a.data === undefined) errs.push(`${fn}: 契约响应缺少 code=0/data`);
  }

  // 3. 未命中硬规则（04 §2.1 / 05 §1.5）
  const unknown = 'zzqx-9999-nomatch'; // 不含任何预置关键词，确保走未命中分支
  const uMock = await vm.runInContext(`diagnose(${JSON.stringify(unknown)})`, mockCtx);
  const uHttp = await vm.runInContext(`diagnose(${JSON.stringify(unknown)})`, httpCtx);
  assertSame('未命中回答', uMock, uHttp);
  for (const [label, r] of [['mock', uMock], ['http', uHttp]]) {
    const a = r.data && r.data.answer;
    if (!a || a.general !== true) errs.push(`未命中(${label}): 缺少 general=true`);
    if (a && a.note !== '大模型通用回答·仅供参考') errs.push(`未命中(${label}): note 文案不符`);
    if (r.data && r.data.modules.length !== 0) errs.push(`未命中(${label}): 不应激活模块`);
    if (a && a.validation && a.validation.passed !== false) errs.push(`未命中(${label}): validation.passed 应为 false`);
  }

  // 4. 错误码映射（04 §3）
  for (const code of [401, 403, 404, 429, 500]) {
    const r = await vm.runInContext(`apiRequest('GET', '/api/__test_status?code=${code}')`, httpCtx);
    if (r.code !== code || r.data !== null) errs.push(`错误码映射 ${code}: 实际 ${JSON.stringify(r)}`);
    const lastErr = vm.runInContext('window.__RAG_API_ERROR__', httpCtx);
    if (!lastErr || lastErr.code !== code) errs.push(`错误码 ${code}: window.__RAG_API_ERROR__ 未记录`);
  }
  const notFound = await vm.runInContext(`apiRequest('GET', '/api/not-exist')`, httpCtx);
  if (notFound.code !== 404) errs.push(`未知路径应返回 404，实际 ${notFound.code}`);

  // 5. SPEC-11 售后四步诊断双模式回归（12 正例 + 2 未命中）
  const asData = JSON.parse(fs.readFileSync(path.join(ROOT, 'aftersales-cases.json'), 'utf8'));
  const asAll = asData.cases.concat(asData.edgeCases);
  const docIds = new Set(asData.docs.map((d) => d.id));
  let asPositive = 0;
  let asMiss = 0;
  for (const item of asAll) {
    const q = item.phenomena.join('；');
    const opts = { category: item.category || '', workOrderType: item.workOrderType || '' };
    const a = await vm.runInContext(`aftersalesDiagnose(${JSON.stringify(q)}, ${JSON.stringify(opts)})`, mockCtx);
    const b = await vm.runInContext(`aftersalesDiagnose(${JSON.stringify(q)}, ${JSON.stringify(opts)})`, httpCtx);
    assertSame(`售后用例 ${item.id}`, a, b);
    if (a.code !== 0 || !a.data) { errs.push(`售后用例 ${item.id}: 契约响应结构不完整`); continue; }
    const d = a.data;
    if (d.general) {
      asMiss++;
      if (d.candidates.length !== 0 || d.action !== null) errs.push(`售后用例 ${item.id}: 未命中不得生成候选或处置`);
      if (!d.note.includes('仅供参考')) errs.push(`售后用例 ${item.id}: 未命中文案不符`);
      continue;
    }
    asPositive++;
    if (!d.locatedPart || !d.locatedPartEvidence) errs.push(`售后用例 ${item.id}: 部件定位缺失`);
    if (!Array.isArray(d.candidates) || d.candidates.length !== 3) errs.push(`售后用例 ${item.id}: 根因候选应为 3 条`);
    else {
      const types = new Set();
      d.candidates.forEach((c, idx) => {
        if (c.rank !== idx + 1) errs.push(`售后用例 ${item.id}: rank 不连续`);
        if (!c.verify) errs.push(`售后用例 ${item.id}: 候选 #${c.rank} 缺少验证方法`);
        if (!['power_on', 'disassemble'].includes(c.verifyType)) errs.push(`售后用例 ${item.id}: verifyType 非法`);
        types.add(c.verifyType);
      });
      if (!types.has('power_on') || !types.has('disassemble')) errs.push(`售后用例 ${item.id}: 必须同时含上电目检与拆机量测两档`);
    }
    if (!d.sources || !d.sources.length || d.sources.some((s) => !docIds.has(s.docId))) errs.push(`售后用例 ${item.id}: 来源 docId 非法`);
    if (!d.action || !Array.isArray(d.action.steps) || d.action.steps.length < 2) errs.push(`售后用例 ${item.id}: 处置步骤不足`);
  }
  const catMock = await vm.runInContext('aftersalesCatalog()', mockCtx);
  const catHttp = await vm.runInContext('aftersalesCatalog()', httpCtx);
  assertSame('售后目录 aftersalesCatalog', catMock, catHttp);

  // 6. SPEC-12 人工归因双模式回归（2 正例 + 2 必填校验）
  const customCases = [
    { rootCause: '门机编码器线缆压伤导致反馈丢脉冲', verifyEvidence: '逐项排除 #1/#2 后拆检发现线缆绝缘破损', verifyType: 'disassemble', referenceRank: 1 },
    { rootCause: '端子排虚接', verifyEvidence: '上电轻晃端子排复现故障，紧固后恢复正常', verifyType: 'power_on', referenceRank: null }
  ];
  for (const cc of customCases) {
    const payload = Object.assign({
      phenomena: ['上电报 Err23，电机抖动'], category: 'VFD', categoryLabel: '变频器 / 伺服驱动',
      workOrderType: 'WO', locatedPart: '编码器反馈回路'
    }, cc);
    const a = await vm.runInContext(`aftersalesConfirmCustom(${JSON.stringify(payload)})`, mockCtx);
    const b = await vm.runInContext(`aftersalesConfirmCustom(${JSON.stringify(payload)})`, httpCtx);
    assertSame(`人工归因 ${cc.rootCause}`, a, b);
    if (a.code !== 0 || !a.data) { errs.push(`人工归因 ${cc.rootCause}: 契约响应结构不完整`); continue; }
    const d = a.data;
    if (d.custom !== true || d.manual !== true || d.general !== false) errs.push(`人工归因 ${cc.rootCause}: 标识位非法`);
    if (d.rootCause.confirmMode !== 'manual' || !d.rootCause.verifyEvidence || !['power_on', 'disassemble'].includes(d.rootCause.verifyType)) {
      errs.push(`人工归因 ${cc.rootCause}: 根因/验证依据/档位不完整`);
    }
    if (!d.action || d.action.mode !== 'manual' || !(d.action.template || []).length || !d.action.note.includes('非知识库依据')) {
      errs.push(`人工归因 ${cc.rootCause}: 人工处置分支不完整`);
    }
    for (const forbidden of ['steps', 'recommendParts', 'estimatedTime', 'riskNote', 'sources']) {
      if (d.action[forbidden] !== undefined) errs.push(`人工归因 ${cc.rootCause}: 不得包含预设处置字段 ${forbidden}`);
    }
    if (!d.audit || d.audit.recorded !== true) errs.push(`人工归因 ${cc.rootCause}: 缺少留痕审计`);
  }
  for (const bad of [
    { rootCause: '', verifyEvidence: '有依据' },
    { rootCause: '有根因', verifyEvidence: '   ' }
  ]) {
    const a = await vm.runInContext(`aftersalesConfirmCustom(${JSON.stringify(bad)})`, mockCtx);
    const b = await vm.runInContext(`aftersalesConfirmCustom(${JSON.stringify(bad)})`, httpCtx);
    assertSame(`人工归因必填校验 ${bad.rootCause || '空根因'}`, a, b);
    if (a.code !== 400 || a.data !== null) errs.push(`人工归因必填校验: 缺根因或验证依据应返回 400`);
  }

  // 7. SPEC-13/14 记录留存、统计口径与反哺状态机双模式回归
  const resetBoth = async () => {
    await vm.runInContext('localStorage.clear()', mockCtx);
    await vm.runInContext(`apiRequest('POST', '/api/__test/reset-records')`, httpCtx);
  };
  await resetBoth();
  const recMock = await vm.runInContext('fetchServiceRecords()', mockCtx);
  const recHttp = await vm.runInContext('fetchServiceRecords()', httpCtx);
  assertSame('诊断记录种子 fetchServiceRecords', recMock, recHttp);
  if (recMock.data.length !== 32) errs.push(`诊断记录种子应为 32 条，实际 ${recMock.data.length}`);

  const stMock = await vm.runInContext('fetchFeedbackStats()', mockCtx);
  const stHttp = await vm.runInContext('fetchFeedbackStats()', httpCtx);
  assertSame('反馈统计 fetchFeedbackStats', stMock, stHttp);
  const st = stMock.data;
  if (st.total !== 32 || st.customCount !== 10 || st.kbBlindSpotRate !== 0.3125) errs.push('反馈统计口径错误：total/customCount/kbBlindSpotRate');
  if (st.qualityCount !== 18 || st.nonQualityCount !== 14 || st.qualityShare !== 0.5625) errs.push('归因分类统计错误：qualityCount/nonQualityCount/qualityShare');
  if (st.closureRate !== 0.4375) errs.push(`分流闭环率应为 14/32=0.4375，实际 ${st.closureRate}`);
  if (st.qualityClosureRate !== 0.2778) errs.push(`研发闭环率应为 5/18=0.2778，实际 ${st.qualityClosureRate}`);
  if (st.nonQualityCloseRate !== 0.6429) errs.push(`非质量分流闭环率应为 9/14=0.6429，实际 ${st.nonQualityCloseRate}`);
  if (!st.repeatAlerts.some((a) => a.key === '编码器线缆端子松脱或屏蔽接地不良' && a.count === 3)) errs.push('重复故障告警应命中同根因 ≥2 次（最高 3 次）');
  if (st.repeatAlerts.length !== 4) errs.push('重复故障告警应命中 4 组（只统计产品质量类）');
  if (st.faultClassDist.length !== 4 || st.faultClassDist.reduce((a, x) => a + x.count, 0) !== 32) errs.push('归因分流分布应覆盖 4 类且合计等于 total');
  if (Object.values(st.feedbackStatusCount).reduce((a, b) => a + b, 0) !== 32) errs.push('分流状态计数之和应等于 total');

  for (const bad of [
    { workOrderNo: '', workOrderType: 'WO', faultClass: 'quality', confirmedRootCause: '根因', verifyEvidence: '依据' },
    { workOrderNo: 'WO-20261230-900', workOrderType: 'WO', faultClass: 'quality', confirmedRootCause: '根因', verifyEvidence: '' },
    { workOrderNo: 'WO-20261230-900', workOrderType: 'XX', faultClass: 'quality', confirmedRootCause: '根因', verifyEvidence: '依据' },
    { workOrderNo: 'WO-20261230-900', workOrderType: 'WO', confirmedRootCause: '根因', verifyEvidence: '依据' },
    { workOrderNo: 'WO-20261230-900', workOrderType: 'WO', faultClass: 'unknown', confirmedRootCause: '根因', verifyEvidence: '依据' }
  ]) {
    const a = await vm.runInContext(`createServiceRecord(${JSON.stringify(bad)})`, mockCtx);
    const b = await vm.runInContext(`createServiceRecord(${JSON.stringify(bad)})`, httpCtx);
    assertSame(`记录必填校验 ${bad.workOrderNo || '空工单号'}`, a, b);
    if (a.code !== 400 || a.data !== null) errs.push(`记录必填校验应返回 400：${JSON.stringify(bad)}`);
  }

  const newRec = {
    workOrderNo: 'WO-20261230-900', workOrderType: 'WO', faultClass: 'quality', category: 'VFD', categoryLabel: '变频器',
    phenomena: ['上电报 Err23，电机抖动'], locatedPart: '编码器反馈回路',
    confirmedRootCause: '现场新增归因测试', confirmMode: 'kb', confirmedRank: 1,
    verifyEvidence: '上电点动验证', verifyType: 'power_on', engineer: '李工', _now: '2026-12-30 20:00'
  };
  const c1m = await vm.runInContext(`createServiceRecord(${JSON.stringify(newRec)})`, mockCtx);
  const c1h = await vm.runInContext(`createServiceRecord(${JSON.stringify(newRec)})`, httpCtx);
  assertSame('新增诊断记录', c1m, c1h);
  if (c1m.code !== 0 || c1m.data.deduped !== false) errs.push('新增记录应返回 deduped=false');
  const stAfterNew = await vm.runInContext('fetchFeedbackStats()', mockCtx);
  if (stAfterNew.data.total !== 33) errs.push(`新增后统计总数应为 33，实际 ${stAfterNew.data.total}`);

  const dup = Object.assign({}, newRec, { confirmedRootCause: '同号复测更新后的根因' });
  const c2m = await vm.runInContext(`createServiceRecord(${JSON.stringify(dup)})`, mockCtx);
  const c2h = await vm.runInContext(`createServiceRecord(${JSON.stringify(dup)})`, httpCtx);
  assertSame('同工单号 upsert 去重', c2m, c2h);
  if (c2m.code !== 0 || c2m.data.deduped !== true) errs.push('同工单号再次确认应返回 deduped=true');
  const stAfterDup = await vm.runInContext('fetchFeedbackStats()', mockCtx);
  if (stAfterDup.data.total !== 33) errs.push('同工单号去重后统计总数不应增加');

  const filteredM = await vm.runInContext(`fetchServiceRecords(${JSON.stringify({ workOrderType: 'R-', confirmMode: 'custom' })})`, mockCtx);
  const filteredH = await vm.runInContext(`fetchServiceRecords(${JSON.stringify({ workOrderType: 'R-', confirmMode: 'custom' })})`, httpCtx);
  assertSame('记录筛选 fetchServiceRecords(filters)', filteredM, filteredH);
  const actM = await vm.runInContext(`fetchServiceRecords({ actionType: '批次排查' })`, mockCtx);
  const actH = await vm.runInContext(`fetchServiceRecords({ actionType: '批次排查' })`, httpCtx);
  assertSame('动作类型枚举筛选', actM, actH);
  if (actM.data.length !== 3) errs.push(`动作类型筛选应命中 3 条批次排查记录，实际 ${actM.data.length}`);
  const emptyActM = await vm.runInContext(`fetchServiceRecords({ actionType: '__empty__' })`, mockCtx);
  const emptyActH = await vm.runInContext(`fetchServiceRecords({ actionType: '__empty__' })`, httpCtx);
  assertSame('动作类型待填写筛选', emptyActM, emptyActH);
  if (emptyActM.data.length !== 9) errs.push('待填写动作类型筛选应命中 9 条（8 条种子 + 1 条新建）');
  const wearM = await vm.runInContext(`fetchServiceRecords({ faultClass: 'wear' })`, mockCtx);
  const wearH = await vm.runInContext(`fetchServiceRecords({ faultClass: 'wear' })`, httpCtx);
  assertSame('归因分类筛选', wearM, wearH);
  if (wearM.data.length !== 6) errs.push('按正常损耗筛选应命中 6 条种子记录');

  for (const badAct of [
    { workOrderNo: 'WO-20261230-900', status: '质量评审', owner: '' },
    { workOrderNo: 'WO-20261230-900', status: '待分流', owner: '周工' },
    { workOrderNo: 'WO-NOT-EXIST', status: '质量评审', owner: '周工' },
    { workOrderNo: 'WO-20261230-900', status: '质量评审', owner: '周工', actionType: '自由输入动作' },
    { workOrderNo: 'WO-20261230-900', status: '服务告知', owner: '周工', actionType: '客户告知' },
    { workOrderNo: 'WO-20261230-900', status: '质量评审', owner: '周工', actionType: '客户告知' },
    { workOrderNo: 'WO-20261216-024', status: '质量评审', owner: '周工', actionType: '批次排查' },
    { workOrderNo: 'WO-20261209-017', status: '验证关闭', owner: '周工', actionType: '验证闭环' }
  ]) {
    const a = await vm.runInContext(`updateFeedbackAction(${JSON.stringify(badAct.workOrderNo)}, ${JSON.stringify(badAct)})`, mockCtx);
    const b = await vm.runInContext(`updateFeedbackAction(${JSON.stringify(badAct.workOrderNo)}, ${JSON.stringify(badAct)})`, httpCtx);
    assertSame(`反哺非法流转 ${badAct.status || '空状态'}`, a, b);
    if (a.code === 0 || a.data !== null) errs.push(`反哺非法流转应返回错误：${JSON.stringify(badAct)}`);
  }
  for (const step of [
    { status: '质量评审', owner: '周工', actionType: '批次排查', note: '抽检端子' },
    { status: '产品立项', owner: '赵工', actionType: '设计变更', note: 'ECN 评审' },
    { status: '验证关闭', owner: '赵工', actionType: '验证闭环', note: '连续 20 台无复现' }
  ]) {
    const a = await vm.runInContext(`updateFeedbackAction('WO-20261230-900', ${JSON.stringify(Object.assign({ _now: '2026-12-30 20:10' }, step))})`, mockCtx);
    const b = await vm.runInContext(`updateFeedbackAction('WO-20261230-900', ${JSON.stringify(Object.assign({ _now: '2026-12-30 20:10' }, step))})`, httpCtx);
    assertSame(`反哺流转 ${step.status}`, a, b);
    if (a.code !== 0 || a.data.feedback.status !== step.status) errs.push(`反哺流转 ${step.status} 失败`);
  }
  const finalStatsM = await vm.runInContext('fetchFeedbackStats()', mockCtx);
  const finalStatsH = await vm.runInContext('fetchFeedbackStats()', httpCtx);
  assertSame('反哺闭环后统计', finalStatsM, finalStatsH);
  if (finalStatsM.data.feedbackStatusCount['验证关闭'] !== 6) errs.push('闭环后验证关闭数应为 6');

  // 非质量类走独立分流出口：正常损耗 → 维保策略（默认动作 / 指定动作），不得进入质量评审/产品立项
  const nqM = await vm.runInContext(`updateFeedbackAction('WO-20261216-024', ${JSON.stringify({ status: '维保策略', owner: '陈工', actionType: '备件策略', note: '风扇纳入 12 个月更换清单', _now: '2026-12-30 20:20' })})`, mockCtx);
  const nqH = await vm.runInContext(`updateFeedbackAction('WO-20261216-024', ${JSON.stringify({ status: '维保策略', owner: '陈工', actionType: '备件策略', note: '风扇纳入 12 个月更换清单', _now: '2026-12-30 20:20' })})`, httpCtx);
  assertSame('非质量类分流 维保策略', nqM, nqH);
  if (nqM.code !== 0 || nqM.data.feedback.status !== '维保策略') errs.push('正常损耗类应可流转至维保策略');
  const opM = await vm.runInContext(`updateFeedbackAction('WO-20261209-017', ${JSON.stringify({ status: '服务告知', owner: '王工', note: '终态再次推进应 400' })})`, mockCtx);
  if (opM.code !== 400) errs.push('服务告知为终态，再次推进应返回 400');
  const nqStats = await vm.runInContext('fetchFeedbackStats()', mockCtx);
  if (nqStats.data.feedbackStatusCount['维保策略'] !== 5) errs.push('维保策略计数应更新为 5');
  if (nqStats.data.closureRate !== 0.4848) errs.push(`非质量分流后闭环率应为 16/33=0.4848，实际 ${nqStats.data.closureRate}`);
  await resetBoth();

  // 服务日志：工单 1:N 多天日志（POST /api/service-logs），统计口径仍按工单
  const preLogStats = await vm.runInContext('fetchFeedbackStats()', mockCtx);
  const logBody1 = { date: '2026-11-25', stage: '复测与验证', engineer: '李工', content: '复测复现确认，端子已重新压接', result: '已恢复', hours: 2.5, _now: '2026-12-30 20:30' };
  const lg1M = await vm.runInContext(`appendServiceLog('WO-20261118-001', ${JSON.stringify(logBody1)})`, mockCtx);
  const lg1H = await vm.runInContext(`appendServiceLog('WO-20261118-001', ${JSON.stringify(logBody1)})`, httpCtx);
  assertSame('追加服务日志', lg1M, lg1H);
  if (lg1M.code !== 0 || lg1M.data.record.serviceLogs.length !== 2) errs.push('追加服务日志应返回 code 0 且 serviceLogs 变为 2 条');
  if (lg1M.data.record.confirmedRootCause !== '编码器线缆端子松脱或屏蔽接地不良') errs.push('追加日志不得改变工单级已确认根因');
  const logBody2 = { date: '2026-11-25', stage: '关闭确认', engineer: '李工', content: '同日二次到场复核并关闭', result: '已闭环', hours: 1, _now: '2026-12-30 20:35' };
  const lg2M = await vm.runInContext(`appendServiceLog('WO-20261118-001', ${JSON.stringify(logBody2)})`, mockCtx);
  const lg2H = await vm.runInContext(`appendServiceLog('WO-20261118-001', ${JSON.stringify(logBody2)})`, httpCtx);
  assertSame('同日追加服务日志', lg2M, lg2H);
  if (lg2M.code !== 0 || lg2M.data.record.serviceLogs.length !== 3) errs.push('同日追加日志应变为 3 条（同日多条合法）');
  const badStageLog = await vm.runInContext(`appendServiceLog('WO-20261118-001', ${JSON.stringify({ date: '2026-11-26', stage: '随便写', content: 'x', result: '待复测' })})`, mockCtx);
  if (badStageLog.code !== 400) errs.push('服务日志阶段不在枚举内应返回 400');
  const badDateLog = await vm.runInContext(`appendServiceLog('WO-20261118-001', ${JSON.stringify({ date: '2026/11/26', stage: '复测与验证', content: 'x', result: '待复测' })})`, mockCtx);
  if (badDateLog.code !== 400) errs.push('服务日志日期非 YYYY-MM-DD 应返回 400');
  const noContentLog = await vm.runInContext(`appendServiceLog('WO-20261118-001', ${JSON.stringify({ date: '2026-11-26', stage: '复测与验证', content: '', result: '待复测' })})`, mockCtx);
  if (noContentLog.code !== 400) errs.push('服务日志内容为空应返回 400');
  const noWoLog = await vm.runInContext(`appendServiceLog('WO-20990101-000', ${JSON.stringify({ date: '2026-11-26', stage: '复测与验证', content: 'x', result: '待复测' })})`, mockCtx);
  if (noWoLog.code !== 404) errs.push('向不存在的工单追加日志应返回 404');
  const postLogStats = await vm.runInContext('fetchFeedbackStats()', mockCtx);
  if (postLogStats.data.total !== preLogStats.data.total) errs.push('追加服务日志不得改变工单总数');
  if (postLogStats.data.closureRate !== preLogStats.data.closureRate) errs.push('追加服务日志不得改变闭环率（统计按工单）');
  if (postLogStats.data.serviceLogCount !== preLogStats.data.serviceLogCount + 2) errs.push(`两次成功追加后 serviceLogCount 应 +2，实际 ${preLogStats.data.serviceLogCount} → ${postLogStats.data.serviceLogCount}`);
  if (postLogStats.data.serviceDaysTotal !== preLogStats.data.serviceDaysTotal + 1) errs.push(`同一天两次追加只算 1 天，serviceDaysTotal 应 +1，实际 ${preLogStats.data.serviceDaysTotal} → ${postLogStats.data.serviceDaysTotal}`);
  await resetBoth();

  console.log('\n=== 双模式契约回归 ===');
  console.log(`用例: ${cases.length}/27 | 只读接口: ${getters.length}/7 | 未命中: 2/2 | 错误码: 5/5 | 售后: ${asPositive}/${asData.cases.length} 正例 + ${asMiss}/${asData.edgeCases.length} 未命中 + 目录 | 人工归因: ${customCases.length}/2 正例 + 2/2 必填校验 | 记录与反哺: 5 接口 + upsert去重 + 400校验 + 分类型状态机 + 归因分类筛选 + 服务日志 1:N`);
  if (errs.length) {
    console.log(`✗ FAIL (${errs.length})`);
    errs.forEach((e) => console.log('   - ' + e));
    process.exitCode = 1;
  } else {
    console.log('✓ ALL GREEN');
  }
} catch (e) {
  console.error('✗ 契约测试执行失败:', e.message, serverErr);
  process.exitCode = 1;
} finally {
  server.kill();
}
