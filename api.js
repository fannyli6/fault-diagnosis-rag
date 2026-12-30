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

// ===== SPEC-11 售后工单四步诊断 =====
function aftersalesMissResponse() {
  return {
    general: true,
    locatedPart: '待诊断定位',
    locatedPartEvidence: '未检索到知识库依据',
    candidates: [],
    sources: [],
    action: null,
    note: '未检索到知识库依据 · 大模型通用回答 · 仅供参考'
  };
}

function aftersalesPool() {
  return (typeof window !== 'undefined' && window.AFTERSALES_DATA) || { cases: [], edgeCases: [], docs: [] };
}

// GET /api/aftersales/catalog — 快捷入口与来源文档目录（UI 元数据）
async function aftersalesCatalog() {
  if (API_MODE === 'http') return apiRequest('GET', '/api/aftersales/catalog');
  await delay(150);
  var pool = aftersalesPool();
  var all = (pool.cases || []).concat(pool.edgeCases || []);
  return {
    code: 0,
    data: {
      categories: [
        { key: '', label: '全部设备' },
        { key: 'VFD', label: '变频器 / 伺服驱动' },
        { key: 'ELV', label: '电梯控制柜' },
        { key: 'PLC', label: 'PLC 控制器' }
      ],
      shortcuts: all.map(function (c) {
        return {
          id: c.id,
          category: c.category,
          categoryLabel: c.categoryLabel,
          alarmGroup: c.alarmGroup || '',
          workOrderType: c.workOrderType,
          phenomena: c.phenomena.join('；'),
          general: !!c.general
        };
      }),
      docs: pool.docs || []
    }
  };
}

// POST /api/aftersales/diagnose — 现象→部件→根因Top3→处置建议
async function aftersalesDiagnose(phenomena, options) {
  if (API_MODE === 'http') {
    var body = { phenomena: phenomena };
    if (options && options.category) body.category = options.category;
    if (options && options.workOrderType) body.workOrderType = options.workOrderType;
    return apiRequest('POST', '/api/aftersales/diagnose', body);
  }
  await delay(500);
  var q = Array.isArray(phenomena) ? phenomena.join(' ') : String(phenomena || '').trim();
  var cat = options && options.category ? options.category : '';
  var wot = options && options.workOrderType ? options.workOrderType : '';
  var pool = aftersalesPool();
  var all = (pool.cases || []).concat(pool.edgeCases || []);

  // 1. 精确/关键词匹配（类别与工单类型作为过滤条件）
  var best = null;
  var bestScore = 0;
  for (var i = 0; i < all.length; i++) {
    var item = all[i];
    if (cat && item.category && item.category !== cat) continue;
    if (wot && item.workOrderType && item.workOrderType !== wot) continue;
    var text = (item.phenomena || []).join(' ') + ' ' + (item.keywords || []).join(' ');
    var score = 0;
    if (q && (item.phenomena || []).some(function (p) { return q.indexOf(p) > -1 || p.indexOf(q) > -1; })) score += 3;
    for (var j = 0; j < (item.keywords || []).length; j++) {
      if (q.indexOf(item.keywords[j]) > -1) score++;
    }
    if (score > bestScore) { bestScore = score; best = item; }
  }
  if (best && bestScore > 0) {
    if (best.general) return { code: 0, data: aftersalesMissResponse() };
    return { code: 0, data: JSON.parse(JSON.stringify(best)) };
  }

  // 2. 未命中不得冒充权威（SPEC-11 §2.5）
  return { code: 0, data: aftersalesMissResponse() };
}

// POST /api/aftersales/confirm-custom — 人工归因确认（SPEC-12）
// 当 Top3 候选经现场验证均不符合时，工程师录入自定义根因 + 现场验证依据；
// 契约硬规则：必填校验 + 不套用预设 action（避免冒充知识库权威）
function aftersalesCustomResponse(payload) {
  var p = payload || {};
  var ref = p.referenceRank != null && p.referenceRank !== '' ? Number(p.referenceRank) : null;
  return {
    custom: true,
    general: false,
    manual: true,
    workOrderType: p.workOrderType || 'WO',
    category: p.category || '',
    categoryLabel: p.categoryLabel || '现场人工归因',
    phenomena: Array.isArray(p.phenomena) ? p.phenomena : [String(p.phenomena || '')],
    locatedPart: p.locatedPart || '',
    rootCause: {
      title: String(p.rootCause || '').trim(),
      verifyType: p.verifyType === 'disassemble' ? 'disassemble' : 'power_on',
      verifyEvidence: String(p.verifyEvidence || '').trim(),
      confirmMode: 'manual'
    },
    action: {
      mode: 'manual',
      note: '非知识库依据 · 由现场工程师录入',
      template: [
        '按现场确认的根因执行处置，完整记录量测读数、更换部件与操作人',
        '如需备件领用或返修流转，按工单类型（WO/R-）走线下审批，不引用本系统预设备件清单',
        '处置完成后补充现场照片与验证结果，提交专家复核并回流案例库'
      ],
      referenceRank: ref,
      referenceNote: ref != null
        ? '仅可参考候选 #' + ref + ' 的处置思路，须在工单中注明与人工根因的差异；本系统不自动套用其步骤与备件'
        : ''
    },
    audit: {
      recorded: true,
      feedbackTag: '待回流案例库',
      fields: ['phenomena', 'category', 'workOrderType', 'locatedPart', 'rootCause', 'verifyEvidence', 'verifyType', 'referenceRank']
    }
  };
}

async function aftersalesConfirmCustom(payload) {
  var p = payload || {};
  var rootCause = String(p.rootCause || '').trim();
  var verifyEvidence = String(p.verifyEvidence || '').trim();
  var verifyType = p.verifyType === 'disassemble' ? 'disassemble' : 'power_on';
  if (!rootCause || !verifyEvidence) {
    var msg = '人工归因必须填写根因描述与现场验证依据';
    setApiError(400, msg);
    return { code: 400, data: null, error: msg };
  }
  var clean = {
    phenomena: p.phenomena,
    category: p.category || '',
    categoryLabel: p.categoryLabel || '',
    workOrderType: p.workOrderType || '',
    locatedPart: p.locatedPart || '',
    rootCause: rootCause,
    verifyEvidence: verifyEvidence,
    verifyType: verifyType,
    referenceRank: p.referenceRank != null && p.referenceRank !== '' ? Number(p.referenceRank) : null
  };
  if (API_MODE === 'http') return apiRequest('POST', '/api/aftersales/confirm-custom', clean);
  await delay(200);
  return { code: 0, data: aftersalesCustomResponse(clean) };
}
