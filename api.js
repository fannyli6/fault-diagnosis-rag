// api.js — 唯一契约出口（Spec: docs/04-API规格.md）
// 由 config.js 注入 window.__RAG_API_MODE__ ('mock' | 'http') 与 window.__RAG_API_BASE__
// 页面脚本只允许调用本文件，禁止直接 fetch() 或读 DB 常量（08 §5.2）

function delay(ms) { return new Promise(function(r){ setTimeout(r, ms); }); }

var API_MODE = (typeof window !== 'undefined' && window.__RAG_API_MODE__) || 'mock';
var API_BASE = (typeof window !== 'undefined' && window.__RAG_API_BASE__) || '';

function authHeaders() {
  var h = { 'Content-Type': 'application/json' };
  try {
    var token = typeof localStorage !== 'undefined' ? localStorage.getItem('rag_token') : null;
    if (token) h['Authorization'] = 'Bearer ' + token;
  } catch (e) {}
  return h;
}

function setApiError(code, message) {
  if (typeof window !== 'undefined') window.__RAG_API_ERROR__ = { code: code, message: message };
}

async function apiRequest(method, path, body) {
  var url = API_BASE + path;
  try {
    var resp = await fetch(url, {
      method: method,
      headers: authHeaders(),
      body: body ? JSON.stringify(body) : undefined
    });
    var payload = null;
    try { payload = await resp.json(); } catch (e) {}
    if (!resp.ok) {
      var msg = (payload && payload.error) || ('HTTP ' + resp.status);
      setApiError(resp.status, msg);
      return { code: resp.status, data: null, error: msg };
    }
    // 契约校验：必须返回 { code: 0, data: ... }
    if (!payload || payload.code !== 0 || !('data' in payload)) {
      setApiError(500, '契约错误：响应缺少 code=0 或 data');
      return { code: 500, data: null, error: '契约错误：响应缺少 code=0 或 data' };
    }
    setApiError(0, '');
    return payload;
  } catch (e) {
    setApiError(503, '服务不可用：' + e.message);
    return { code: 503, data: null, error: '服务不可用：' + e.message };
  }
}

// 统一未命中回答（04 §2.1 / 05 §1.5）：检索无依据不得伪装为知识库结论
function generalFallbackAnswer() {
  return {
    intent: { type: '意图模糊', color: 'slate', confidence: 0 },
    modules: [],
    answer: {
      cause: '未检索到知识库依据 · 大模型通用回答 · 仅供参考',
      causeSources: [],
      steps: [],
      data: [],
      cases: [],
      validation: { passed: false, iterations: 0, latency: '0s' },
      general: true,
      note: '大模型通用回答·仅供参考'
    }
  };
}

// POST /api/diagnose — main diagnostic query
// Request: { query: string, equipmentId?: string, sessionId?: string }
// Response: { intent, modules, answer, runId? }
async function diagnose(query) {
  if (API_MODE === 'http') {
    var body = { query: query };
    if (arguments[1] && arguments[1].equipmentId) body.equipmentId = arguments[1].equipmentId;
    if (arguments[1] && arguments[1].sessionId) body.sessionId = arguments[1].sessionId;
    return apiRequest('POST', '/api/diagnose', body);
  }
  await delay(600);
  var q = String(query || '').trim();

  // 1. Exact match
  if (DB.diagnoses[q]) return { code: 0, data: DB.diagnoses[q] };

  // 2. Keyword scoring match
  var bestKey = null;
  var bestScore = 0;
  for (var k in DB.diagnoses) {
    var entry = DB.diagnoses[k];
    var keywords = entry.keywords || [];
    var score = 0;
    for (var i = 0; i < keywords.length; i++) {
      if (q.indexOf(keywords[i]) > -1) score++;
    }
    if (score > bestScore) { bestScore = score; bestKey = k; }
  }
  if (bestKey && bestScore > 0) return { code: 0, data: DB.diagnoses[bestKey] };

  // 3. Fallback: 与 04 §2.1 未命中硬规则对齐（不伪装为知识库结论）
  return { code: 0, data: generalFallbackAnswer() };
}

// GET /api/documents
async function fetchDocuments() {
  if (API_MODE === 'http') return apiRequest('GET', '/api/documents');
  await delay(300);
  return { code: 0, data: DB.documents };
}

// GET /api/cases
async function fetchCases() {
  if (API_MODE === 'http') return apiRequest('GET', '/api/cases');
  await delay(300);
  return { code: 0, data: DB.cases };
}

// GET /api/modules
async function fetchModules() {
  if (API_MODE === 'http') return apiRequest('GET', '/api/modules');
  await delay(300);
  return { code: 0, data: DB.modules };
}

// GET /api/data-sources
async function fetchDataSources() {
  if (API_MODE === 'http') return apiRequest('GET', '/api/data-sources');
  await delay(200);
  return { code: 0, data: DB.dataSources };
}

// GET /api/metrics
async function fetchMetrics() {
  if (API_MODE === 'http') return apiRequest('GET', '/api/metrics');
  await delay(200);
  return { code: 0, data: DB.metrics };
}

// GET /api/usage-stats
async function fetchUsageStats() {
  if (API_MODE === 'http') return apiRequest('GET', '/api/usage-stats');
  await delay(200);
  return { code: 0, data: DB.usageStats };
}

// GET /api/iot-sensors?equipmentId=CNC-07
async function fetchIotSensors(equipmentId) {
  if (API_MODE === 'http') {
    var qs = equipmentId ? '?equipmentId=' + encodeURIComponent(equipmentId) : '';
    return apiRequest('GET', '/api/iot-sensors' + qs);
  }
  await delay(300);
  return { code: 0, data: DB.iotSensors };
}
