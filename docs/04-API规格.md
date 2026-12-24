# 04 · API 规格

> 版本：v1.0 ｜ 前端唯一出口：`api.js` ｜ 格式：JSON ｜ 鉴权：P0 无，P1+ Bearer Token

## 1. 现状契约（`api.js` 冻结）

`api.js` 暴露 7 个全局异步函数，返回统一包装 `{ code: 0, data: ... }`：

| 函数 | 对应意图 | 返回 `data` | 当前实现 |
|---|---|---|---|
| `diagnose(query)` | `POST /api/diagnose` | `Diagnosis`（见 `03` §1.2） | 精确匹配 → 关键词打分 → 首条兜底，`delay(600)` |
| `fetchDocuments()` | `GET /api/documents` | `DB.documents[]` | `delay(300)` |
| `fetchCases()` | `GET /api/cases` | `DB.cases[]` | `delay(300)` |
| `fetchModules()` | `GET /api/modules` | `DB.modules[]` | `delay(300)` |
| `fetchDataSources()` | `GET /api/data-sources` | `DB.dataSources[]` | `delay(200)` |
| `fetchMetrics()` | `GET /api/metrics` | `DB.metrics` | `delay(200)` |
| `fetchUsageStats()` | `GET /api/usage-stats` | `DB.usageStats` | `delay(200)` |

> `api.js` 顶部注释已写明：`// TODO: replace mock returns with fetch() to real backend`。**本 Spec 把这条 TODO 正式纳入 P1 任务，禁止各页面绕过 `api.js` 直接 fetch。**

## 2. 目标 REST 契约（P1/P2）

Base：`/api` ｜ Content-Type：`application/json` ｜ 鉴权头：`Authorization: Bearer <token>`（P1+）

### 2.1 `POST /api/diagnose`
```json
// req
{ "query": "CNC-07 报警代码 SP9050 怎么处理？", "equipmentId": "CNC-07", "sessionId": "S-xxx" }
// res 200
{
  "code": 0,
  "data": {
    "intent": { "type": "故障排查型", "color": "purple", "confidence": 96 },
    "modules": ["doc", "db", "iot", "case"],
    "answer": {
      "cause": "...",
      "causeSources": [{ "tag": "IoT-SCADA", "type": "iot" }],
      "steps": [{ "text": "...", "src": "手册 P142", "type": "doc", "src2": "ERP-库存", "type2": "db" }],
      "data": [{ "text": "...", "src": "IoT-趋势", "type": "iot" }],
      "cases": [{ "id": "2026-0712", "sim": 94, "desc": "...", "verified": true }],
      "validation": { "passed": true, "iterations": 1, "latency": "2.3s" }
    },
    "runId": "R-20261224-0001"
  }
}
```
**未命中硬规则**（检索无依据时）：
```json
{
  "code": 0,
  "data": {
    "intent": { "type": "咨询查询型", "color": "blue", "confidence": 0 },
    "modules": [],
    "answer": {
      "cause": "大模型通用回答·仅供参考",
      "causeSources": [],
      "steps": [], "data": [], "cases": [],
      "validation": { "passed": false, "iterations": 0, "latency": "..." },
      "general": true,
      "note": "大模型通用回答·仅供参考"
    }
  }
}
```
> 业务未命中**不报 5xx**，用 `general=true` 表达；前端必须渲染醒目提示（见 `05` §1）。

### 2.2 只读查询接口
| 方法/路径 | 返回 | 说明 |
|---|---|---|
| `GET /api/documents` | `{code:0, data: Document[]}` | 支持 `?status=&type=` |
| `GET /api/documents/{id}/chunks` | `{code:0, data: Chunk[]}` | 供 `doc-detail.html` 分片详情 |
| `GET /api/cases` | `{code:0, data: Case[]}` | 支持 `?verified=&q=` |
| `GET /api/cases/{id}` | `{code:0, data: CaseDetail}` | 供 `case-detail.html` 闭环审核 |
| `GET /api/modules` | `{code:0, data: Module[]}` | 模块清单与配置 |
| `GET /api/data-sources` | `{code:0, data: DataSource[]}` | 数据源连接状态 |
| `GET /api/metrics` | `{code:0, data: Metrics}` | 准确率看板指标 |
| `GET /api/usage-stats` | `{code:0, data: UsageStats}` | 使用统计 |
| `GET /api/iot-sensors?equipmentId=` | `{code:0, data: IotSensor[]}` | 传感器弹窗数据 |

### 2.3 鉴权与用户（P1+）
| 方法/路径 | 权限 | 说明 |
|---|---|---|
| `POST /api/auth/login` | 公开 | `{username,password}` → `{token, user}`；密码加盐哈希校验 |
| `GET /api/auth/me` | 登录 | 返回当前用户与角色 |
| `GET /api/admin/users` | `admin` | 用户列表 |
| `POST /api/admin/users` | `admin` | 新增用户 |
| `PUT /api/admin/users/{id}` | `admin` | 改角色/密码/状态 |
| `DELETE /api/admin/users/{id}` | `admin` | 删除（禁止删当前登录账号） |
| `GET /api/sessions` / `GET /api/sessions/{id}/messages` | 登录 | 替代 `localStorage` 提问历史，按 `user_id` 隔离 |

### 2.4 契约转换说明（对接现有后端）
现有 `diagnosis-platform/backend` 提供 `/api/rag/chat`、`/api/rag/retrieve`、`/api/chat/message` 等接口，**不直接暴露给本前端**。BFF 负责把现有响应映射成 §2.1 的 `intent + modules + answer` 结构；映射器必须有单测覆盖。

## 3. 错误约定

| HTTP | `code` | 场景 | 前端表现 |
|---|---|---|---|
| 200 | 0 | 正常（含未命中 `general=true`） | 正常渲染 |
| 400 | 400 | 参数缺失/格式错 | 轻提示，不阻断 |
| 401 | 401 | 未登录/token 失效 | 跳 `login.html` |
| 403 | 403 | 角色越权 | 轻提示「无权限」 |
| 404 | 404 | 文档/案例不存在 | 轻提示 |
| 429 | 429 | 限流 | 轻提示「稍后重试」 |
| 500/503 | 500 | 服务不可用/模型网关故障 | 降级为「仅检索+人工」提示，**不白屏** |

## 4. mock / http 切换机制

在 `api.js` 顶部增加唯一开关（P1 实现）：
```js
var API_MODE = window.__RAG_API_MODE__ || 'mock';   // 'mock' | 'http'
var API_BASE = window.__RAG_API_BASE__ || '';        // 同域空串，跨域填网关地址
```
- `mock`：保持现状 `DB` 匹配，用于本地开发与 P0 演示站。
- `http`：全部 7 个函数走 `fetch(API_BASE + path, {headers: authHeaders()})`，响应结构必须满足 §2，字段不符即抛契约错误并记录。
- 部署时由 `config.js`（随镜像/站点注入，不入代码库）覆盖 `window.__RAG_API_MODE__`；**禁止在 HTML 中散落硬编码域名**。

## 5. 契约测试（Harness 必跑）

- 用 `test-cases.html` 的 27 条问题做契约回归：`mock` 与 `http` 两种模式下，响应字段集合、`intent.type` 枚举、`modules` 枚举、`answer` 四要素、`validation` 结构必须一致。
- 任一字段缺失或类型变化 → CI 红灯，禁止合并。
