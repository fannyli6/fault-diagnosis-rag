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

// ===== SPEC-13 / SPEC-14 诊断记录留存与质量反哺 =====
var RECORD_STORAGE_KEY = 'rag_service_records';
// 归因分类：反哺前置分流。只有 quality 进研发反哺，其余走服务/维保/现场出口
var FAULT_CLASSES = ['quality', 'operation', 'wear', 'environment'];
var FAULT_CLASS_META = {
  quality: { label: '产品质量问题', short: '质量', route: '研发反哺', desc: '设计 / 工艺 / 器件 / 供应商失效' },
  operation: { label: '客户操作不当', short: '操作', route: '服务告知', desc: '安装接线 / 参数设置 / 使用方式' },
  wear: { label: '正常损耗', short: '损耗', route: '维保策略', desc: '易损件到寿 / 磨损 / 老化' },
  environment: { label: '外部环境', short: '环境', route: '现场整改', desc: '供电 / 粉尘 / 温湿度 / 第三方' }
};
var FEEDBACK_STATUSES = ['待分流', '质量评审', '产品立项', '验证关闭', '服务告知', '维保策略', '现场整改'];
var FEEDBACK_TERMINAL = ['验证关闭', '服务告知', '维保策略', '现场整改'];
var FEEDBACK_TRANSITIONS_BY_CLASS = {
  quality: { '待分流': ['质量评审', '产品立项', '验证关闭'], '质量评审': ['产品立项', '验证关闭'], '产品立项': ['验证关闭'], '验证关闭': [] },
  operation: { '待分流': ['服务告知'], '服务告知': [] },
  wear: { '待分流': ['维保策略'], '维保策略': [] },
  environment: { '待分流': ['现场整改'], '现场整改': [] }
};
var FEEDBACK_TRANSITIONS = FEEDBACK_TRANSITIONS_BY_CLASS.quality;
var FEEDBACK_ACTION_TYPES = ['批次排查', '供应商失效分析', '复测验证', '设计变更', '工艺卡补强', '指导书修订', '知识库补充', '验证闭环', '客户告知', '操作培训', '维保计划更新', '备件策略', '现场整改告知'];
var FEEDBACK_ACTION_BY_STATUS = {
  '质量评审': ['批次排查', '供应商失效分析', '复测验证'],
  '产品立项': ['设计变更', '工艺卡补强', '指导书修订', '知识库补充'],
  '验证关闭': ['验证闭环'],
  '服务告知': ['客户告知', '操作培训'],
  '维保策略': ['维保计划更新', '备件策略'],
  '现场整改': ['现场整改告知']
};
var FEEDBACK_DEFAULT_ACTION = {
  '质量评审': '批次排查',
  '产品立项': '设计变更',
  '验证关闭': '验证闭环',
  '服务告知': '客户告知',
  '维保策略': '维保计划更新',
  '现场整改': '现场整改告知'
};

// 服务日志：一个工单 1:N 条（可能跨多天）。日志只记过程，不承载工单级根因结论与反哺状态
var SERVICE_LOG_STAGES = ['首次到场排查', '带件/备件更换', '复测与验证', '客户沟通培训', '现场整改', '关闭确认'];
var SERVICE_LOG_RESULTS = ['待备件', '待复测', '已恢复', '已闭环', '待评审'];

function recordSeed() {
  return (typeof window !== 'undefined' && window.SERVICE_RECORDS_SEED) || [];
}

var RECORD_SEED_VER_KEY = 'rag_service_records_seed_ver';

function recordSeedVersion() {
  return (typeof window !== 'undefined' && window.SERVICE_RECORDS_SEED_VER) || '';
}

function recordWrite(list) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(RECORD_STORAGE_KEY, JSON.stringify(list));
      var v = recordSeedVersion();
      if (v) localStorage.setItem(RECORD_SEED_VER_KEY, v);
    }
  } catch (e) {}
}

// 种子升级迁移：版本变化时用新种子替换种子来源记录，保留用户自行归档的记录（audit.origin='user'）
function migrateSeedRecords(list) {
  var curVer = recordSeedVersion();
  var storedVer = null;
  try { if (typeof localStorage !== 'undefined') storedVer = localStorage.getItem(RECORD_SEED_VER_KEY); } catch (e) {}
  if (!curVer || storedVer === curVer) return list;
  var userRows = (list || []).filter(function (r) { return r.audit && r.audit.origin === 'user'; });
  var seen = {};
  userRows.forEach(function (r) { seen[r.workOrderNo] = true; });
  var seedRows = JSON.parse(JSON.stringify(recordSeed())).filter(function (r) { return !seen[r.workOrderNo]; });
  return seedRows.concat(userRows);
}

function recordRead() {
  try {
    if (typeof localStorage !== 'undefined') {
      var raw = localStorage.getItem(RECORD_STORAGE_KEY);
      if (raw) {
        var stored = JSON.parse(raw);
        var migrated = migrateSeedRecords(stored);
        if (migrated !== stored) recordWrite(migrated);
        return migrated;
      }
    }
  } catch (e) {}
  var seed = JSON.parse(JSON.stringify(recordSeed()));
  recordWrite(seed);
  return seed;
}

function recordNow() {
  var d = new Date();
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
    ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
}

function recordFaultClass(r) {
  var f = r && r.faultClass;
  return FAULT_CLASSES.indexOf(f) > -1 ? f : 'quality';
}

function faultClassLabel(cls) {
  return (FAULT_CLASS_META[cls] || FAULT_CLASS_META.quality).label;
}

function nextStatusesFor(record) {
  var cls = recordFaultClass(record);
  var table = FEEDBACK_TRANSITIONS_BY_CLASS[cls] || {};
  var cur = (record && record.feedback && record.feedback.status) || '待分流';
  return (table[cur] || []).slice();
}

// 服务日志纯函数（mock/http 共用）：服务天数按 date 去重，同日多条日志只算 1 天
function serviceLogDays(logs) {
  var seen = {};
  (logs || []).forEach(function (l) { if (l && l.date) seen[l.date] = true; });
  return Object.keys(seen).length;
}

function normalizeServiceLogItem(raw, seq, fallbackEngineer, fallbackDate) {
  var p = raw || {};
  function pad2(n) { return n < 10 ? '0' + n : String(n); }
  return {
    logId: 'L' + pad2(seq),
    date: String(p.date || fallbackDate || '').trim(),
    engineer: String(p.engineer || fallbackEngineer || '李工'),
    stage: String(p.stage || '').trim(),
    content: String(p.content || '').trim(),
    result: String(p.result || '').trim(),
    hours: Number(p.hours) >= 0 ? Number(p.hours) : 0
  };
}

function validateServiceLogItem(log) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(log.date) || isNaN(new Date(log.date + 'T00:00:00').getTime())) {
    return { ok: false, error: '服务日期须为 YYYY-MM-DD 的合法日期' };
  }
  if (SERVICE_LOG_STAGES.indexOf(log.stage) === -1) return { ok: false, error: '服务阶段不在标准枚举内：' + (log.stage || '空') };
  if (SERVICE_LOG_RESULTS.indexOf(log.result) === -1) return { ok: false, error: '当日结论不在标准枚举内：' + (log.result || '空') };
  if (!log.content) return { ok: false, error: '服务日志内容必填' };
  return { ok: true };
}

function sortServiceLogs(logs) {
  return (logs || []).slice().sort(function (a, b) {
    return a.date.localeCompare(b.date) || a.logId.localeCompare(b.logId);
  });
}

// 纯函数：记录规范化与必填校验（mock/http 共用）
function normalizeServiceRecord(payload, existing, now) {
  var p = payload || {};
  var prev = existing || {};
  var no = String(p.workOrderNo || '').trim();
  var rc = String(p.confirmedRootCause || '').trim();
  var ev = String(p.verifyEvidence || '').trim();
  var wot = String(p.workOrderType || '').trim();
  var fc = String(p.faultClass || prev.faultClass || '').trim();
  if (!no || !rc || !ev || (wot !== 'WO' && wot !== 'R-') || FAULT_CLASSES.indexOf(fc) === -1) {
    return { ok: false, code: 400, error: '工单号、工单类型、归因分类、已确认根因与现场验证依据均为必填' };
  }
  var ts = now || recordNow();
  var mode = p.confirmMode === 'custom' ? 'custom' : 'kb';
  // 工单级唯一诊断结论；服务日志只是过程证据（1:N），不得承载根因/归因/反哺状态
  var rawLogs = Array.isArray(p.serviceLogs) ? p.serviceLogs : (prev.serviceLogs || []);
  var eng = String(p.engineer || prev.engineer || '李工');
  var logs = rawLogs.map(function (x, i) { return normalizeServiceLogItem(x, i + 1, eng, ts.slice(0, 10)); });
  if (!logs.length) {
    logs = [normalizeServiceLogItem({
      date: ts.slice(0, 10), stage: '首次到场排查', result: '待评审', hours: 2,
      content: '现场按验证方法完成检测与确认：' + ev.slice(0, 48) + (ev.length > 48 ? '…' : '')
    }, 1, eng, ts.slice(0, 10))];
  }
  for (var li = 0; li < logs.length; li++) {
    var lv = validateServiceLogItem(logs[li]);
    if (!lv.ok) return { ok: false, code: 400, error: '服务日志非法：' + lv.error };
  }
  var rec = {
    workOrderNo: no,
    workOrderType: wot,
    faultClass: fc,
    category: String(p.category || prev.category || ''),
    categoryLabel: String(p.categoryLabel || prev.categoryLabel || ''),
    phenomena: Array.isArray(p.phenomena) ? p.phenomena.slice() : (prev.phenomena || []),
    locatedPart: String(p.locatedPart || prev.locatedPart || ''),
    confirmedRootCause: rc,
    confirmMode: mode,
    confirmedRank: p.confirmedRank != null && p.confirmedRank !== ''
      ? (mode === 'custom' ? 'custom' : Number(p.confirmedRank))
      : (prev.confirmedRank != null ? prev.confirmedRank : (mode === 'custom' ? 'custom' : 1)),
    verifyEvidence: ev,
    verifyType: p.verifyType === 'disassemble' ? 'disassemble' : 'power_on',
    engineer: eng,
    createdAt: prev.createdAt || ts,
    serviceLogs: sortServiceLogs(logs),
    feedback: prev.feedback || {
      status: '待分流', owner: '', actionType: '', note: '', updatedAt: ts
    },
    audit: {
      recorded: true, feedbackTag: '待回流案例库',
      origin: existing ? ((existing.audit && existing.audit.origin) || 'seed') : 'user'
    }
  };
  return { ok: true, record: rec, deduped: !!existing };
}

function filterServiceRecords(list, filters) {
  var f = filters || {};
  var kw = String(f.keyword || '').trim().toLowerCase();
  return (list || []).filter(function (r) {
    if (f.workOrderType && r.workOrderType !== f.workOrderType) return false;
    if (f.category && r.category !== f.category) return false;
    if (f.confirmMode && r.confirmMode !== f.confirmMode) return false;
    if (f.status && (!r.feedback || r.feedback.status !== f.status)) return false;
    if (f.faultClass && recordFaultClass(r) !== f.faultClass) return false;
    if (f.actionType === '__empty__') {
      if (r.feedback && r.feedback.actionType) return false;
    } else if (f.actionType && (!r.feedback || r.feedback.actionType !== f.actionType)) return false;
    if (kw) {
      var text = [r.workOrderNo, r.phenomena.join(' '), r.locatedPart, r.confirmedRootCause, r.engineer].join(' ').toLowerCase();
      if (text.indexOf(kw) === -1) return false;
    }
    return true;
  });
}

function _ratio(n, total) {
  return total ? Math.round((n / total) * 10000) / 10000 : 0;
}

function _topBy(list, field, limit) {
  var map = {};
  list.forEach(function (r) {
    var k = r[field];
    if (k) map[k] = (map[k] || 0) + 1;
  });
  return Object.keys(map)
    .map(function (k) { return { name: k, count: map[k], ratio: _ratio(map[k], list.length) }; })
    .sort(function (a, b) { return b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'); })
    .slice(0, limit || 6);
}

// 纯函数：统计聚合（仅基于已确认根因的 ServiceRecord）
// 口径护栏：质量/研发指标只算产品质量类；客户操作 / 正常损耗 / 外部环境仅做认因分流与线索，不进研发立项
function aggregateFeedbackStats(list) {
  var rows = list || [];
  var total = rows.length;
  var qualityRows = rows.filter(function (r) { return recordFaultClass(r) === 'quality'; });
  var nonQualityRows = rows.filter(function (r) { return recordFaultClass(r) !== 'quality'; });
  var qTotal = qualityRows.length;
  var nqTotal = nonQualityRows.length;
  var kbCount = rows.filter(function (r) { return r.confirmMode === 'kb'; }).length;
  var customCount = total - kbCount;
  var woCount = rows.filter(function (r) { return r.workOrderType === 'WO'; }).length;
  var disCount = rows.filter(function (r) { return r.verifyType === 'disassemble'; }).length;
  // 服务日志派生指标：只反映服务成本，分母仍为工单数（total），不参与根因排行 / 重复告警 / 闭环率
  var logRows = rows.reduce(function (a, r) { return a.concat(r.serviceLogs || []); }, []);
  var serviceLogCount = logRows.length;
  var serviceDaysTotal = rows.reduce(function (n, r) { return n + serviceLogDays(r.serviceLogs); }, 0);
  var multiVisitCount = rows.filter(function (r) { return serviceLogDays(r.serviceLogs) > 1; }).length;
  var serviceHoursTotal = Math.round(logRows.reduce(function (n, l) { return n + (Number(l.hours) || 0); }, 0) * 10) / 10;
  var stageCount = {};
  SERVICE_LOG_STAGES.forEach(function (s) { stageCount[s] = 0; });
  logRows.forEach(function (l) { if (stageCount[l.stage] != null) stageCount[l.stage]++; });

  var classCount = {};
  FAULT_CLASSES.forEach(function (c) { classCount[c] = 0; });
  rows.forEach(function (r) { classCount[recordFaultClass(r)]++; });
  var faultClassDist = FAULT_CLASSES.map(function (k) {
    return {
      key: k,
      label: FAULT_CLASS_META[k].label,
      route: FAULT_CLASS_META[k].route,
      desc: FAULT_CLASS_META[k].desc,
      count: classCount[k],
      ratio: _ratio(classCount[k], total)
    };
  });

  var statusCount = {};
  FEEDBACK_STATUSES.forEach(function (s) { statusCount[s] = 0; });
  rows.forEach(function (r) {
    var s = r.feedback && r.feedback.status;
    if (s && statusCount[s] != null) statusCount[s]++;
  });
  var terminalCount = 0;
  FEEDBACK_TERMINAL.forEach(function (s) { terminalCount += statusCount[s]; });
  var qualityClosed = statusCount['验证关闭'];
  var nonQualityClosed = terminalCount - qualityClosed;

  var rcMap = {};
  qualityRows.forEach(function (r) {
    if (!rcMap[r.confirmedRootCause]) rcMap[r.confirmedRootCause] = { key: r.confirmedRootCause, count: 0, categories: {} };
    rcMap[r.confirmedRootCause].count++;
    if (r.category) rcMap[r.confirmedRootCause].categories[r.category] = true;
  });
  var repeatAlerts = Object.keys(rcMap)
    .filter(function (k) { return rcMap[k].count >= 2; })
    .map(function (k) {
      return { key: k, count: rcMap[k].count, categories: Object.keys(rcMap[k].categories).sort() };
    })
    .sort(function (a, b) { return b.count - a.count || a.key.localeCompare(b.key, 'zh-CN'); });

  var matMap = {};
  qualityRows.forEach(function (r) {
    var k = (r.category || '未知') + '|' + (r.locatedPart || '未知');
    matMap[k] = (matMap[k] || 0) + 1;
  });
  var matrix = Object.keys(matMap).map(function (k) {
    var parts = k.split('|');
    return { category: parts[0], part: parts[1], count: matMap[k] };
  }).sort(function (a, b) { return b.count - a.count || a.category.localeCompare(b.category, 'zh-CN'); });

  return {
    total: total,
    qualityCount: qTotal,
    nonQualityCount: nqTotal,
    qualityShare: _ratio(qTotal, total),
    nonQualityShare: _ratio(nqTotal, total),
    faultClassDist: faultClassDist,
    kbCount: kbCount,
    customCount: customCount,
    kbBlindSpotRate: _ratio(customCount, total),
    woCount: woCount,
    rCount: total - woCount,
    disassembleRate: _ratio(disCount, total),
    serviceLogCount: serviceLogCount,
    serviceDaysTotal: serviceDaysTotal,
    multiVisitCount: multiVisitCount,
    multiVisitRate: _ratio(multiVisitCount, total),
    avgServiceDays: total ? Math.round((serviceDaysTotal / total) * 100) / 100 : 0,
    serviceHoursTotal: serviceHoursTotal,
    serviceLogStageDist: SERVICE_LOG_STAGES.map(function (s) {
      return { stage: s, count: stageCount[s], ratio: _ratio(stageCount[s], serviceLogCount) };
    }),
    qualityRootCauseTop: _topBy(qualityRows, 'confirmedRootCause', 6),
    qualityPartTop: _topBy(qualityRows, 'locatedPart', 6),
    qualityPhenomenaTop: _topBy(qualityRows.map(function (r) {
      return { name: (r.phenomena || []).join('；') };
    }), 'name', 6),
    categoryPartMatrix: matrix,
    repeatAlerts: repeatAlerts,
    nonQualityTop: _topBy(nonQualityRows, 'confirmedRootCause', 6),
    feedbackStatusCount: statusCount,
    closureRate: _ratio(terminalCount, total),
    qualityClosureRate: _ratio(qualityClosed, qTotal),
    nonQualityCloseRate: _ratio(nonQualityClosed, nqTotal)
  };
}

// 纯函数：反哺分流状态机（按归因分类分叉）
function applyFeedbackAction(list, workOrderNo, payload, now) {
  var no = String(workOrderNo || '').trim();
  var p = payload || {};
  var rows = (list || []).slice();
  var idx = -1;
  for (var i = 0; i < rows.length; i++) if (rows[i].workOrderNo === no) { idx = i; break; }
  if (idx === -1) return { ok: false, code: 404, error: '工单号不存在：' + no };
  var cls = recordFaultClass(rows[idx]);
  var table = FEEDBACK_TRANSITIONS_BY_CLASS[cls] || {};
  var cur = (rows[idx].feedback && rows[idx].feedback.status) || '待分流';
  var next = String(p.status || '').trim();
  var allowed = table[cur] || [];
  if (allowed.indexOf(next) === -1) {
    return { ok: false, code: 400, error: '按归因分类「' + FAULT_CLASS_META[cls].label + '」非法反哺流转：' + cur + ' → ' + (next || '空') };
  }
  var owner = String(p.owner || '').trim();
  if (!owner) return { ok: false, code: 400, error: '推进反哺状态必须填写责任人' };
  var types = FEEDBACK_ACTION_BY_STATUS[next] || [];
  var actionType = String(p.actionType || '').trim() || types[0] || '';
  if (types.indexOf(actionType) === -1) {
    return { ok: false, code: 400, error: '动作类型不在「' + next + '」允许范围：' + actionType };
  }
  var ts = now || recordNow();
  var updated = JSON.parse(JSON.stringify(rows[idx]));
  updated.feedback = {
    status: next,
    owner: owner,
    actionType: actionType,
    note: String(p.note || '').trim(),
    updatedAt: ts
  };
  rows[idx] = updated;
  return { ok: true, record: updated, list: rows };
}

// 纯函数：向已有工单追加一条服务日志（不改工单级诊断结论与反哺状态）
function appendServiceLogToList(list, payload, now) {
  var p = payload || {};
  var no = String(p.workOrderNo || '').trim();
  var rows = (list || []).slice();
  var idx = -1;
  for (var i = 0; i < rows.length; i++) if (rows[i].workOrderNo === no) { idx = i; break; }
  if (idx === -1) return { ok: false, code: 404, error: '工单号不存在：' + no };
  var existing = rows[idx].serviceLogs || [];
  var ts = now || recordNow();
  var log = normalizeServiceLogItem(p, existing.length + 1, rows[idx].engineer, String(ts).slice(0, 10));
  var v = validateServiceLogItem(log);
  if (!v.ok) return { ok: false, code: 400, error: v.error };
  var updated = JSON.parse(JSON.stringify(rows[idx]));
  updated.serviceLogs = sortServiceLogs(existing.concat([log]));
  updated.audit = updated.audit || { recorded: true, feedbackTag: '待回流案例库' };
  updated.audit.logAppendedAt = ts;
  rows[idx] = updated;
  return { ok: true, log: log, record: updated, list: rows };
}

function recordQuery(filters) {
  var f = filters || {};
  var parts = [];
  ['workOrderType', 'category', 'confirmMode', 'status', 'faultClass', 'actionType', 'keyword'].forEach(function (k) {
    if (f[k]) parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(f[k]));
  });
  return parts.length ? '?' + parts.join('&') : '';
}

// GET /api/service-records — 诊断记录留存（SPEC-13）
async function fetchServiceRecords(filters) {
  if (API_MODE === 'http') return apiRequest('GET', '/api/service-records' + recordQuery(filters));
  await delay(200);
  return { code: 0, data: filterServiceRecords(recordRead(), filters) };
}

// POST /api/service-records — 按工单号归档（upsert 去重）
async function createServiceRecord(payload) {
  if (API_MODE === 'http') return apiRequest('POST', '/api/service-records', payload || {});
  await delay(150);
  var rows = recordRead();
  var no = String((payload || {}).workOrderNo || '').trim();
  var existing = null;
  for (var i = 0; i < rows.length; i++) if (rows[i].workOrderNo === no) { existing = rows[i]; break; }
  var res = normalizeServiceRecord(payload, existing, (payload && payload._now) || recordNow());
  if (!res.ok) { setApiError(res.code, res.error); return { code: res.code, data: null, error: res.error }; }
  if (existing) rows[i] = res.record; else rows.push(res.record);
  recordWrite(rows);
  return { code: 0, data: { record: res.record, deduped: res.deduped } };
}

// POST /api/service-logs — 向已有工单追加一条服务日志（多天服务日志，SPEC-13 v1.4）
async function appendServiceLog(workOrderNo, payload) {
  var body = Object.assign({ workOrderNo: workOrderNo }, payload || {});
  if (API_MODE === 'http') return apiRequest('POST', '/api/service-logs', body);
  await delay(120);
  var res = appendServiceLogToList(recordRead(), body, (payload && payload._now) || recordNow());
  if (!res.ok) { setApiError(res.code, res.error); return { code: res.code, data: null, error: res.error }; }
  recordWrite(res.list);
  return { code: 0, data: { log: res.log, record: res.record } };
}

// GET /api/feedback/stats — 质量/产品双视角统计（SPEC-14）
async function fetchFeedbackStats() {
  if (API_MODE === 'http') return apiRequest('GET', '/api/feedback/stats');
  await delay(200);
  return { code: 0, data: aggregateFeedbackStats(recordRead()) };
}

// POST /api/feedback/actions — 反哺状态机推进
async function updateFeedbackAction(workOrderNo, payload) {
  if (API_MODE === 'http') return apiRequest('POST', '/api/feedback/actions', Object.assign({ workOrderNo: workOrderNo }, payload || {}));
  await delay(150);
  var res = applyFeedbackAction(recordRead(), workOrderNo, payload, (payload && payload._now) || recordNow());
  if (!res.ok) { setApiError(res.code, res.error); return { code: res.code, data: null, error: res.error }; }
  recordWrite(res.list);
  return { code: 0, data: res.record };
}
