#!/usr/bin/env node
/**
 * Harness 校验脚本（零依赖，Node >= 18）
 * 对应 Spec：00-开发文档总览.md / 04-API规格.md / 05-页面与交互规格.md / 06-验收标准.md / 08-Harness工程护栏.md
 * 用法：node scripts/verify.mjs [--quick]
 * 闸门：format / html-link / spec-diff / data-sync / cases(双模式) / secret-scan
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const results = [];
let failed = false;

function gate(name, fn) {
  const errors = [];
  try {
    fn(errors);
  } catch (e) {
    errors.push(`执行异常: ${e.message}`);
  }
  results.push({ name, errors });
  if (errors.length) failed = true;
}

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function listFiles(dir, rel = '', out = []) {
  for (const ent of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    if (ent.name === '.git' || ent.name === 'node_modules') continue;
    const r = rel ? `${rel}/${ent.name}` : ent.name;
    if (ent.isDirectory()) listFiles(path.join(dir, ent.name), r, out);
    else out.push(r);
  }
  return out;
}

const TEXT_EXT = new Set(['.html', '.css', '.js', '.mjs', '.json', '.yml', '.yaml', '.md']);
const ALL_FILES = listFiles('.');
const TEXT_FILES = ALL_FILES.filter((f) => TEXT_EXT.has(path.extname(f)));
const HTML_FILES = ALL_FILES.filter((f) => f.endsWith('.html')).sort();

// ---------- 1. format ----------
gate('format', (errs) => {
  for (const f of TEXT_FILES) {
    const buf = fs.readFileSync(path.join(ROOT, f));
    if (buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) errs.push(`${f}: 禁止 UTF-8 BOM`);
    if (buf.includes(Buffer.from('\r\n'))) errs.push(`${f}: 使用 LF 换行，禁止 CRLF`);
    if (buf.includes(0x0d)) errs.push(`${f}: 禁止孤立 CR 字符`);
    if (buf.length && !buf.toString('utf8').endsWith('\n')) errs.push(`${f}: 文件末尾需换行`);
    const lines = buf.toString('utf8').split('\n');
    lines.forEach((l, i) => {
      if (/[ \t]+$/.test(l)) errs.push(`${f}:${i + 1}: 行尾多余空白`);
    });
    if (f.endsWith('.js') || f.endsWith('.mjs')) {
      lines.forEach((l, i) => {
        if (/\t/.test(l)) errs.push(`${f}:${i + 1}: 禁止 Tab 缩进`);
      });
    }
  }
});

// ---------- 2. html + link ----------
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);

function checkHtmlStatic(content, file, errs) {
  // 剥离 script/style 内容与注释，避免 JS 字符串中的 HTML 标签干扰
  const clean = content
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');

  if (!/<html\b[^>]*\blang="zh-CN"/i.test(clean)) errs.push(`${file}: 缺少 <html lang="zh-CN">`);
  if (!/<meta\s+charset="UTF-8"/i.test(clean)) errs.push(`${file}: 缺少 UTF-8 charset`);
  if (!/<title>[^<]+<\/title>/i.test(clean)) errs.push(`${file}: 缺少非空 <title>`);

  const stack = [];
  const tagRe = /<\/?([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*>/g;
  let m;
  while ((m = tagRe.exec(clean))) {
    const raw = m[0];
    const tag = m[1].toLowerCase();
    if (raw.startsWith('</')) {
      const top = stack.pop();
      if (top !== tag) errs.push(`${file}: 标签闭合不匹配，期望 </${top || '空'}>，实际 </${tag}>`);
    } else if (!raw.endsWith('/>') && !VOID.has(tag)) {
      stack.push(tag);
    }
  }
  if (stack.length) errs.push(`${file}: 未闭合标签 ${stack.join(', ')}`);
}

function checkLinks(content, file, errs) {
  const refs = [...content.matchAll(/\b(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  for (const r of refs) {
    if (/^(https?:|#|javascript:|data:|mailto:)/i.test(r)) continue;
    if (/['"+]/.test(r)) continue; // 运行时拼接，不做静态路径校验
    const target = r.split(/[?#]/)[0];
    if (!target) continue;
    if (!fs.existsSync(path.join(ROOT, target))) errs.push(`${file}: 死链 ${r}`);
  }
}

gate('html-link', (errs) => {
  for (const f of HTML_FILES) {
    const content = read(f);
    checkHtmlStatic(content, f, errs);
    checkLinks(content, f, errs);
    // 本地脚本 / 样式必须带 ?v= 版本号：避免发版后浏览器拿到「新页面 + 旧脚本」混用导致渲染异常
    for (const m of content.matchAll(/<script src="([a-zA-Z0-9._-]+\.js)"/g)) {
      errs.push(`${f}: 本地脚本 ${m[1]} 需带 ?v= 版本号（防新旧脚本缓存混用）`);
    }
    for (const m of content.matchAll(/<link rel="stylesheet" href="([a-zA-Z0-9._-]+\.css)"/g)) {
      errs.push(`${f}: 本地样式 ${m[1]} 需带 ?v= 版本号（防新旧样式缓存混用）`);
    }
  }
  // JS 中静态页面跳转目标也纳入死链检查
  for (const f of ALL_FILES.filter((x) => x.endsWith('.js'))) {
    const content = read(f);
    for (const m of content.matchAll(/href="([a-z0-9-]+\.html)(?:\?|'|")/gi)) {
      if (!fs.existsSync(path.join(ROOT, m[1]))) errs.push(`${f}: 死链 ${m[1]}`);
    }
  }
  // docs/ 内部链接检查
  for (const f of ALL_FILES.filter((x) => x.startsWith('docs/') && x.endsWith('.md'))) {
    const content = read(f);
    for (const m of content.matchAll(/\]\(([^)]+\.md)\)/g)) {
      const target = path.normalize(path.join(path.dirname(f), m[1]));
      if (!fs.existsSync(path.join(ROOT, target))) errs.push(`${f}: 文档死链 ${m[1]}`);
    }
  }
});

// ---------- 3. spec-diff ----------
const EXPECTED_FUNCS = ['diagnose', 'fetchDocuments', 'fetchCases', 'fetchModules', 'fetchDataSources', 'fetchMetrics', 'fetchUsageStats', 'aftersalesDiagnose', 'aftersalesCatalog', 'aftersalesConfirmCustom', 'fetchServiceRecords', 'createServiceRecord', 'fetchFeedbackStats', 'updateFeedbackAction'];
const EXPECTED_NAV = ['diagnose', 'aftersales', 'records', 'feedback', 'knowledge', 'modules', 'test', 'users'];
const EXPECTED_DB_KEYS = ['equipment', 'diagnoses', 'documents', 'cases', 'modules', 'dataSources', 'metrics', 'usageStats', 'iotSensors'];
const EXPECTED_ROLES = ['admin', 'engineer', 'leader', 'planner', 'quality'];
const EXPECTED_INTENTS = new Set([
  '故障排查型', '异常分析型', '预测维护型', '咨询查询型', '统计查询型',
  '非诊断意图', '超范围', '意图不完整', '意图模糊', // 4 类边界意图（05 §1.5）
]);
const EXPECTED_MODULES = new Set(['doc', 'db', 'iot', 'case']);

gate('spec-diff', (errs) => {
  const api = read('api.js');
  const funcs = [...api.matchAll(/async function\s+(\w+)\s*\(/g)].map((m) => m[1]);
  for (const f of EXPECTED_FUNCS) {
    if (!funcs.includes(f)) errs.push(`api.js: 缺少契约函数 ${f}（04 §1）`);
  }
  for (const sym of ['API_MODE', 'API_BASE', 'authHeaders', 'generalFallbackAnswer']) {
    if (!api.includes(sym)) errs.push(`api.js: 缺少双模式契约要素 ${sym}（04 §4）`);
  }
  for (const sym of ['aftersalesCustomResponse', '人工归因必须填写根因描述与现场验证依据', 'mode: \'manual\'']) {
    if (!api.includes(sym)) errs.push(`api.js: 缺少人工归因契约要素 ${sym}（11 §4 / 12）`);
  }
  for (const sym of ['RECORD_STORAGE_KEY', 'RECORD_SEED_VER_KEY', 'recordSeedVersion', 'migrateSeedRecords', 'FEEDBACK_TRANSITIONS', 'FEEDBACK_ACTION_TYPES', 'FEEDBACK_DEFAULT_ACTION', 'FAULT_CLASSES', 'FAULT_CLASS_META', 'FEEDBACK_TRANSITIONS_BY_CLASS', 'FEEDBACK_ACTION_BY_STATUS', 'recordFaultClass', 'nextStatusesFor', 'normalizeServiceRecord', 'aggregateFeedbackStats', 'applyFeedbackAction', 'kbBlindSpotRate', 'qualityClosureRate', 'nonQualityCloseRate', 'repeatAlerts']) {
    if (!api.includes(sym)) errs.push(`api.js: 缺少记录与反哺契约要素 ${sym}（12 §3）`);
  }
  for (const [f, syms] of [
    ['records.html', ['fetchServiceRecords', '导出 CSV', '已归档工单', "id=\"fAction\"", "id=\"fFaultClass\"", 'faultClassBadge', 'FEEDBACK_ACTION_TYPES', 'id="recModal"', 'closeDetail', '查看']],
    ['feedback.html', ['fetchFeedbackStats', 'updateFeedbackAction', '统计口径护栏', '质量工程师视角', '产品经理视角', 'fbActionFilter', 'fbClassFilter', 'BOARD_ROWS', '非研发分流', "id=\"afType\"", 'FEEDBACK_DEFAULT_ACTION', 'fbTabQuality', 'fbTabNonQuality', 'setBoardTab', 'fb-board-tabs']],
    ['aftersales.html', ['createServiceRecord', 'woNoInput', 'archiveCurrentRecord', 'faultClassPickerHtml', 'pickFaultClass', 'cfFaultClass', '归因分类（确认前必选']],
    ['mobile.html', ['mPhone', 'pageDiag', 'pageRecords', 'pageFeedback', 'setTab', 'runDiagnose', 'confirmRank', 'pickFaultClass', 'archiveCurrentRecord', 'openRecDetail', 'setBoardTab', 'openAction', 'submitAction', '统计口径护栏', 'viewport-fit=cover', 'diagHint', '点击填入，再点开始诊断']],
  ]) {
    const c = read(f);
    for (const s of syms) if (!c.includes(s)) errs.push(`${f}: 缺少 SPEC-13/14 要素 ${s}`);
  }
  // KPI 卡片横排：.stat-row 网格必须定义在公共 styles.css，禁止只内联在单页导致其它页退化为竖排
  const stylesCss = read('styles.css');
  if (!/\.stat-row\{[^}]*grid-template-columns:repeat\(4,1fr\)/.test(stylesCss)) {
    errs.push('styles.css: 缺少全局 .stat-row 四列网格（KPI 卡片横排，12 §4.2）');
  }
  if (!/@media\(max-width:900px\)\{\.stat-row\{grid-template-columns:repeat\(2,1fr\)\}/.test(stylesCss)) {
    errs.push('styles.css: 缺少 .stat-row 窄屏两列降级（12 §4.2）');
  }
  for (const f of ['knowledge.html', 'users.html']) {
    if (/^\.stat-row\{/m.test(read(f))) errs.push(`${f}: .stat-row 不应内联定义，统一由 styles.css 提供`);
  }
  const asHtml = read('aftersales.html');
  for (const sym of ['customTriggerHtml', 'confirmCustom', 'renderCustomCard', 'renderManualAction']) {
    if (!asHtml.includes(sym)) errs.push(`aftersales.html: 缺少人工归因页面函数 ${sym}（12 §3）`);
  }
  for (const f of ['index.html', 'knowledge.html', 'modules.html']) {
    const c = read(f);
    const cfgPos = c.search(/<script src="config\.js(\?[^"]*)?"><\/script>/);
    const apiPos = c.search(/<script src="api\.js(\?[^"]*)?"><\/script>/);
    if (cfgPos === -1 || cfgPos > apiPos) {
      errs.push(`${f}: config.js 必须在 api.js 之前引入（04 §4）`);
    }
  }
  const mock = read('mock.js');
  const navBlock = mock.slice(mock.indexOf('const NAV_ITEMS'), mock.indexOf('// Lucide'));
  for (const k of EXPECTED_NAV) {
    if (!new RegExp(`key:\\s*'${k}'`).test(navBlock)) errs.push(`mock.js: NAV_ITEMS 缺少 ${k}（05 §0）`);
  }
  const dbBlock = mock.slice(mock.indexOf('const DB = {'), mock.indexOf('const ROLES'));
  for (const k of EXPECTED_DB_KEYS) {
    if (!new RegExp(`^  ${k}:`, 'm').test(dbBlock)) errs.push(`mock.js: DB 缺少 ${k}（03 §1）`);
  }
  const rolesBlock = mock.slice(mock.indexOf('const ROLE_MAP'), mock.indexOf('const NAV_ITEMS'));
  for (const r of EXPECTED_ROLES) {
    if (!new RegExp(`^  ${r}:`, 'm').test(rolesBlock)) errs.push(`mock.js: ROLE_MAP 缺少 ${r}（01 §2）`);
  }
  // 页面冻结：只允许 Spec 定义的 12 个 HTML（含 SPEC-11 aftersales.html、SPEC-13/14 records/feedback.html、SPEC-15 mobile.html）
  const allowed = new Set(['index.html', 'aftersales.html', 'records.html', 'feedback.html', 'knowledge.html', 'modules.html', 'test-cases.html', 'users.html', 'login.html', 'case-detail.html', 'doc-detail.html', 'mobile.html']);
  for (const f of HTML_FILES) {
    if (!allowed.has(f)) errs.push(`${f}: 未定义的页面，须先更新 Spec（08 §5.1）`);
  }
});

// ---------- 4. data-sync ----------
gate('data-sync', (errs) => {
  try {
    execFileSync(process.execPath, [path.join(ROOT, 'scripts/build-data.mjs'), '--check'], { cwd: ROOT, stdio: 'pipe' });
  } catch (e) {
    errs.push((e.stderr || e.stdout || e.message).toString().trim());
  }
  const cases = JSON.parse(read('test-cases.json'));
  if (cases.length !== 27) errs.push(`test-cases.json 应为 27 条，实际 ${cases.length}`);
  if (new Set(cases.map((c) => c.cat)).size !== 7) errs.push('test-cases.json 场景类别应为 7 类');
  const map = JSON.parse(read('source_ref_map.json'));
  if (Object.keys(map).length < 10) errs.push('source_ref_map.json 映射条目不足');
  for (const [k, v] of Object.entries(map)) {
    if (!/^D\d{3}$/.test(v)) errs.push(`source_ref_map.json: ${k} -> ${v} 非法文档 ID`);
  }
  if (/var CASES = \[/.test(read('test-cases.html'))) errs.push('test-cases.html: 用例不得硬编码，须引用 test-cases-data.js');
  if (/var docMap = \{/.test(read('index.html'))) errs.push('index.html: 来源映射不得硬编码，须引用 source-ref-map.js');
  // SPEC-11 售后数据源校验
  const as = JSON.parse(read('aftersales-cases.json'));
  if (as.cases.length !== 12) errs.push(`aftersales-cases.json 正例应为 12 条，实际 ${as.cases.length}`);
  if (as.edgeCases.length !== 2) errs.push(`aftersales-cases.json 边界用例应为 2 条，实际 ${as.edgeCases.length}`);
  if (as.docs.length !== 9) errs.push(`aftersales-cases.json 来源文档应为 9 条，实际 ${as.docs.length}`);
  const docIds = new Set(as.docs.map((d) => d.id));
  for (const d of as.docs) if (!/^D1\d{2}$/.test(d.id)) errs.push(`售后文档 ID 非法 ${d.id}`);
  for (const c of as.cases) {
    if (!['VFD', 'ELV', 'PLC'].includes(c.category)) errs.push(`售后用例 ${c.id}: category 非法`);
    if (!c.alarmGroup) errs.push(`售后用例 ${c.id}: 缺少告警族 alarmGroup`);
    if (!['WO', 'R-'].includes(c.workOrderType)) errs.push(`售后用例 ${c.id}: workOrderType 非法`);
    if (c.candidates.length !== 3) errs.push(`售后用例 ${c.id}: 候选应为 3 条`);
    const vt = new Set();
    c.candidates.forEach((x, i) => {
      if (x.rank !== i + 1 || !x.verify || !['power_on', 'disassemble'].includes(x.verifyType)) errs.push(`售后用例 ${c.id}: 候选 #${i + 1} 字段非法`);
      if (!Number.isFinite(x.confidence) || x.confidence < 0 || x.confidence > 1) errs.push(`售后用例 ${c.id}: 置信度非法`);
      vt.add(x.verifyType);
    });
    if (!vt.has('power_on') || !vt.has('disassemble')) errs.push(`售后用例 ${c.id}: 缺少两档验证方法`);
    if (!c.sources.length || c.sources.some((s) => !docIds.has(s.docId))) errs.push(`售后用例 ${c.id}: 来源 docId 非法`);
    if (!c.action || c.action.steps.length < 2 || !c.action.riskNote) errs.push(`售后用例 ${c.id}: 处置建议不完整`);
  }
  for (const e of as.edgeCases) if (e.general !== true) errs.push(`售后边界用例 ${e.id}: 必须标记 general=true`);
  // SPEC-11 电梯控制柜 6 类告警族覆盖 + WO/R- 各 4 条
  const elv = as.cases.filter((c) => c.category === 'ELV');
  const EXPECTED_ELV_GROUPS = ['门系统', '安全回路', '抱闸与曳引', '平层与井道信号', '驱动与功率', '电源与通讯'];
  if (elv.length !== 8) errs.push(`电梯控制柜案例应为 8 条，实际 ${elv.length}`);
  for (const g of EXPECTED_ELV_GROUPS) {
    if (!elv.some((c) => c.alarmGroup === g)) errs.push(`电梯控制柜缺少告警族 ${g}（11 §3.3）`);
  }
  for (const wot of ['WO', 'R-']) {
    if (elv.filter((c) => c.workOrderType === wot).length !== 4) errs.push(`电梯控制柜 ${wot} 案例应为 4 条`);
  }
  if (!/function renderShortcuts\(/.test(read('aftersales.html')) || !/function switchWo\(/.test(read('aftersales.html'))) {
    errs.push('aftersales.html: 缺少工单切换即时反馈与快捷样例过滤（11 §5.2）');
  }
  if (!/aftersales-data\.js/.test(read('aftersales.html'))) errs.push('aftersales.html: 须引用生成数据文件 aftersales-data.js');
  // SPEC-13/14 诊断记录种子数据源校验
  const seeds = JSON.parse(read('service-records-seed.json'));
  if (seeds.length !== 32) errs.push(`service-records-seed.json 应含 32 条脱敏种子，实际 ${seeds.length}`);
  const afCases = JSON.parse(read('aftersales-cases.json')).cases;
  const kbTitles = new Set(afCases.flatMap((c) => c.candidates.map((x) => x.title)));
  const STATUSES = new Set(['待分流', '质量评审', '产品立项', '验证关闭', '服务告知', '维保策略', '现场整改']);
  const CLASSES = new Set(['quality', 'operation', 'wear', 'environment']);
  const STATUS_CLASS = { '质量评审': 'quality', '产品立项': 'quality', '验证关闭': 'quality', '服务告知': 'operation', '维保策略': 'wear', '现场整改': 'environment' };
  const seen = new Set();
  for (const r of seeds) {
    if (seen.has(r.workOrderNo)) errs.push(`种子工单号重复 ${r.workOrderNo}`);
    seen.add(r.workOrderNo);
    if (!/^(WO|R)-/.test(r.workOrderNo)) errs.push(`种子工单号格式非法 ${r.workOrderNo}`);
    if (!['WO', 'R-'].includes(r.workOrderType) || !['VFD', 'ELV', 'PLC'].includes(r.category)) errs.push(`种子 ${r.workOrderNo}: 类型或类别非法`);
    if (!CLASSES.has(r.faultClass)) errs.push(`种子 ${r.workOrderNo}: 归因分类非法（须为 quality/operation/wear/environment）`);
    if (!['kb', 'custom'].includes(r.confirmMode) || !['power_on', 'disassemble'].includes(r.verifyType)) errs.push(`种子 ${r.workOrderNo}: 确认方式或验证档位非法`);
    if (!r.confirmedRootCause || !r.verifyEvidence) errs.push(`种子 ${r.workOrderNo}: 缺少已确认根因或验证依据`);
    if (r.confirmMode === 'custom') {
      if (kbTitles.has(r.confirmedRootCause)) errs.push(`种子 ${r.workOrderNo}: 人工归因却复用知识库候选标题「${r.confirmedRootCause}」，会虚高知识库盲区率`);
      if (r.confirmedRank !== 'custom') errs.push(`种子 ${r.workOrderNo}: custom 记录 confirmedRank 应为 custom`);
    } else if (r.confirmMode === 'kb') {
      if (!kbTitles.has(r.confirmedRootCause)) errs.push(`种子 ${r.workOrderNo}: kb 记录根因不在知识库候选题库中「${r.confirmedRootCause}」`);
      if (![1, 2, 3].includes(r.confirmedRank)) errs.push(`种子 ${r.workOrderNo}: kb 记录 confirmedRank 应为 1~3`);
    }
    if (!r.feedback || !STATUSES.has(r.feedback.status)) errs.push(`种子 ${r.workOrderNo}: 反哺状态非法`);
    else if (STATUS_CLASS[r.feedback.status] && STATUS_CLASS[r.feedback.status] !== r.faultClass) {
      errs.push(`种子 ${r.workOrderNo}: 状态「${r.feedback.status}」与归因分类 ${r.faultClass} 不匹配（分流状态机按类分叉）`);
    }
  }
  const classSeen = new Set(seeds.map((r) => r.faultClass));
  for (const c of CLASSES) if (!classSeen.has(c)) errs.push(`种子缺少归因分类 ${c} 的示例`);
  if (!seeds.some((r) => r.faultClass === 'quality')) errs.push('种子应含产品质量类示例');
});

// ---------- 5. 27 cases + mock/http 双模式回归 ----------
gate('cases', (errs) => {
  const ctx = vm.createContext({ window: {}, localStorage: { getItem: () => null }, console });
  vm.runInContext(read('mock.js') + '\n' + read('api.js'), ctx, { filename: 'mock+api.js' });
  const queries = vm.runInContext('Object.keys(DB.diagnoses)', ctx);
  if (queries.length !== 27) errs.push(`预置问答应为 27 条，实际 ${queries.length}（05 §4）`);
  // 校验 diagnose() 契约可调用
  const probe = vm.runInContext(`diagnose(${JSON.stringify(queries[0])})`, ctx);
  if (!probe || typeof probe.then !== 'function') errs.push('diagnose() 未返回 Promise（04 §1）');
  // 同步抽取结构做字段断言，避免异步竞态
  const data = vm.runInContext('DB.diagnoses', ctx);
  for (const [q, d] of Object.entries(data)) {
    if (!d.intent || !EXPECTED_INTENTS.has(d.intent.type)) errs.push(`用例 "${q}": intent.type 非法`);
    if (!Array.isArray(d.modules) || d.modules.some((m) => !EXPECTED_MODULES.has(m))) errs.push(`用例 "${q}": modules 非法`);
    const a = d.answer;
    if (!a || typeof a.cause !== 'string' || !Array.isArray(a.steps) || !Array.isArray(a.data) || !Array.isArray(a.cases) || !a.validation) {
      errs.push(`用例 "${q}": answer 四要素/validation 缺失（04 §2.1）`);
      continue;
    }
    const srcs = [...(a.causeSources || []), ...a.steps, ...a.data].flatMap((x) => [x, x.src2 ? { src: x.src2, type: x.type2 } : null].filter(Boolean));
    for (const s of srcs) {
      if (!EXPECTED_MODULES.has(s.type)) errs.push(`用例 "${q}": 来源类型非法 ${s.type}`);
      if (!s.tag && !s.src) errs.push(`用例 "${q}": 来源缺少标签`);
    }
  }
  try {
    execFileSync(process.execPath, [path.join(ROOT, 'scripts/contract-test.mjs')], { cwd: ROOT, stdio: 'pipe' });
  } catch (e) {
    errs.push('双模式契约回归失败：\n' + (e.stdout || e.stderr || e.message).toString().trim());
  }
  try {
    execFileSync(process.execPath, [path.join(ROOT, 'scripts/aftersales-ui-test.mjs')], { cwd: ROOT, stdio: 'pipe' });
  } catch (e) {
    errs.push('售后四步诊断页面状态机断言失败：\n' + (e.stdout || e.stderr || e.message).toString().trim());
  }
  for (const [script, label] of [
    ['records-ui-test.mjs', '诊断记录页面状态断言失败'],
    ['feedback-ui-test.mjs', '质量与产品反哺页面状态断言失败'],
    ['mobile-ui-test.mjs', '移动端演示版状态断言失败'],
  ]) {
    try {
      execFileSync(process.execPath, [path.join(ROOT, 'scripts', script)], { cwd: ROOT, stdio: 'pipe' });
    } catch (e) {
      errs.push(`${label}：\n` + (e.stdout || e.stderr || e.message).toString().trim());
    }
  }
});

// ---------- 6. secret-scan ----------
const SECRET_PATTERNS = [
  ['OpenAI/ DashScope key', /sk-[A-Za-z0-9_-]{20,}/g],
  ['GitHub token', /gh[pousr]_[A-Za-z0-9]{20,}/g],
  ['AWS access key', /AKIA[0-9A-Z]{16}/g],
  ['Google API key', /AIza[0-9A-Za-z_-]{30,}/g],
  ['Private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/g],
];
gate('secret-scan', (errs) => {
  for (const f of ALL_FILES) {
    if (f.startsWith('.git/') || f.endsWith('.ttf') || f.endsWith('.png')) continue;
    const content = fs.readFileSync(path.join(ROOT, f), 'utf8');
    for (const [label, re] of SECRET_PATTERNS) {
      if (re.test(content)) errs.push(`${f}: 疑似泄露密钥（${label}）`);
      re.lastIndex = 0;
    }
  }
});

// ---------- report ----------
console.log('\n=== Harness Verify ===');
for (const r of results) {
  if (r.errors.length) {
    console.log(`✗ ${r.name} (${r.errors.length})`);
    r.errors.slice(0, 20).forEach((e) => console.log(`   - ${e}`));
    if (r.errors.length > 20) console.log(`   ... 其余 ${r.errors.length - 20} 条`);
  } else {
    console.log(`✓ ${r.name}`);
  }
}
console.log(failed ? '\nFAILED\n' : '\nALL GREEN\n');
process.exit(failed ? 1 : 0);
