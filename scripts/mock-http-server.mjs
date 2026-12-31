#!/usr/bin/env node
/**
 * 契约测试用零依赖 HTTP 服务（仅供本地/CI 双模式回归，不用于生产）
 * 按 docs/04-API规格.md §2 与 docs/11-售后工单四步诊断规格.md §4 暴露 REST 契约
 * 用法：node scripts/mock-http-server.mjs [port]
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.argv[2] || 4179);

// 加载 mock.js + api.js，消除演示延迟，保证契约测试快速稳定
const store = new Map();
const ctx = vm.createContext({
  window: { __RAG_API_MODE__: 'mock', __RAG_API_BASE__: '' },
  localStorage: {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  },
  setTimeout: (fn) => { fn(); return 0; },
  console,
});
vm.runInContext(
  fs.readFileSync(path.join(ROOT, 'mock.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(ROOT, 'aftersales-data.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(ROOT, 'service-records-data.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(ROOT, 'api.js'), 'utf8'),
  ctx,
  { filename: 'contract-fixture.js' }
);
const pure = {
  filter: vm.runInContext('filterServiceRecords', ctx),
  normalize: vm.runInContext('normalizeServiceRecord', ctx),
  stats: vm.runInContext('aggregateFeedbackStats', ctx),
  action: vm.runInContext('applyFeedbackAction', ctx),
  appendLog: vm.runInContext('appendServiceLogToList', ctx),
  now: vm.runInContext('recordNow', ctx),
};
let records = JSON.parse(JSON.stringify(vm.runInContext('recordSeed()', ctx)));

const routes = {
  'POST /api/diagnose': (body) => vm.runInContext(`diagnose(${JSON.stringify(body.query || '')})`, ctx),
  'POST /api/aftersales/diagnose': (body) => vm.runInContext(
    `aftersalesDiagnose(${JSON.stringify(body.phenomena || '')}, ${JSON.stringify({ category: body.category || '', workOrderType: body.workOrderType || '' })})`,
    ctx
  ),
  'GET /api/aftersales/catalog': () => vm.runInContext('aftersalesCatalog()', ctx),
  'POST /api/aftersales/confirm-custom': (body) => vm.runInContext(`aftersalesConfirmCustom(${JSON.stringify(body)})`, ctx),
  'GET /api/documents': () => vm.runInContext('fetchDocuments()', ctx),
  'GET /api/cases': () => vm.runInContext('fetchCases()', ctx),
  'GET /api/modules': () => vm.runInContext('fetchModules()', ctx),
  'GET /api/data-sources': () => vm.runInContext('fetchDataSources()', ctx),
  'GET /api/metrics': () => vm.runInContext('fetchMetrics()', ctx),
  'GET /api/usage-stats': () => vm.runInContext('fetchUsageStats()', ctx),
  'GET /api/iot-sensors': () => vm.runInContext('fetchIotSensors()', ctx),
  'GET /api/service-records': (body, url) => ({ code: 0, data: pure.filter(records, Object.fromEntries(url.searchParams)) }),
  'POST /api/service-records': (body) => {
    const no = String(body.workOrderNo || '').trim();
    const idx = records.findIndex((r) => r.workOrderNo === no);
    const res = pure.normalize(body, idx >= 0 ? records[idx] : null, body._now || pure.now());
    if (!res.ok) return { code: res.code, data: null, error: res.error };
    if (idx >= 0) records[idx] = res.record; else records.push(res.record);
    return { code: 0, data: { record: res.record, deduped: res.deduped } };
  },
  'POST /api/service-logs': (body) => {
    const res = pure.appendLog(records, body, body._now || pure.now());
    if (!res.ok) return { code: res.code, data: null, error: res.error };
    records = res.list;
    return { code: 0, data: { log: res.log, record: res.record } };
  },
  'GET /api/feedback/stats': () => ({ code: 0, data: pure.stats(records) }),
  'POST /api/feedback/actions': (body) => {
    const res = pure.action(records, body.workOrderNo, body, body._now || pure.now());
    if (!res.ok) return { code: res.code, data: null, error: res.error };
    records = res.list;
    return { code: 0, data: res.record };
  },
};

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  const key = `${req.method} ${url.pathname}`;

  // 仅供契约测试重置记录存储（与 mock 端 localStorage.removeItem 对齐）
  if (key === 'POST /api/__test/reset-records') {
    store.delete('rag_service_records');
    records = JSON.parse(JSON.stringify(vm.runInContext('recordSeed()', ctx)));
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ code: 0, data: records.length }));
    return;
  }

  // 仅供契约测试验证 04 §3 错误码映射
  if (key === 'GET /api/__test_status') {
    const code = Number(url.searchParams.get('code') || 500);
    res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ code, data: null, error: 'Contract test error ' + code }));
    return;
  }

  const handler = routes[key];
  if (!handler) {
    res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ code: 404, data: null, error: 'Not Found' }));
    return;
  }

  let body = {};
  if (req.method === 'POST') {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch (e) {}
  }
  const result = await handler(body, url);
  res.writeHead(result && result.code ? result.code : 200, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(result));
});

server.listen(PORT, '127.0.0.1', () => console.log(`READY ${PORT}`));
