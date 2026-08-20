// api.js — async stub layer; signatures match future real API
// TODO: replace mock returns with fetch() to real backend

function delay(ms) { return new Promise(function(r){ setTimeout(r, ms); }); }

// POST /api/diagnose — main diagnostic query
// Request: { query: string, equipmentId?: string }
// Response: { intent, modules, answer }
async function diagnose(query) {
  await delay(600);
  var q = query.trim();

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

  // 3. Fallback: intent模糊 response (not the first one)
  var fallback = DB.diagnoses['设备故障'] || DB.diagnoses[Object.keys(DB.diagnoses)[0]];
  return { code: 0, data: fallback };
}

// GET /api/documents
async function fetchDocuments() {
  await delay(300);
  return { code: 0, data: DB.documents };
}

// GET /api/cases
async function fetchCases() {
  await delay(300);
  return { code: 0, data: DB.cases };
}

// GET /api/modules
async function fetchModules() {
  await delay(300);
  return { code: 0, data: DB.modules };
}

// GET /api/data-sources
async function fetchDataSources() {
  await delay(200);
  return { code: 0, data: DB.dataSources };
}

// GET /api/metrics
async function fetchMetrics() {
  await delay(200);
  return { code: 0, data: DB.metrics };
}

// GET /api/usage-stats
async function fetchUsageStats() {
  await delay(200);
  return { code: 0, data: DB.usageStats };
}

// GET /api/iot-sensors?equipmentId=CNC-07
async function fetchIotSensors(equipmentId) {
  await delay(300);
  return { code: 0, data: DB.iotSensors };
}
