# 08 · Harness 工程护栏

> 版本：v1.0 ｜ 目的：让 AI 按 Spec 编码的产出「可合并、可上线、可审计」

## 1. 分支与提交

- 长期分支：`main`（受保护，仅 PR 合入，且 CI 全绿；`deploy.yml` 只在 `main` 触发发布）。
- 功能分支：`feature/<spec-id>-<short>`，如 `feature/SPEC-04-api-http-mode`。
- 提交规范（Conventional Commits）：`feat:` / `fix:` / `docs:` / `chore:` / `test:`。
- **Spec 优先**：任何偏离 `00~07` 的改动，先更新对应文档并标注版本号，再编码；提交信息带 `spec-id` 便于回溯。

## 2. PR 合并闸门（必须全绿）

统一入口：`npm run verify`（即 `node scripts/verify.mjs`，**零外部依赖，Node ≥18**），分 6 道闸门：

| 闸门 | 工具/动作（适配纯静态仓库） | 不通过处理 |
|---|---|---|
| `format` | UTF-8 无 BOM、LF 换行、无孤立 CR、行尾无空白、JS 无 Tab、文件末尾换行 | 打回 |
| `html-link` | HTML 标签闭合、`lang="zh-CN"`、UTF-8、非空 `title`；全站 `href`/`src` 与 JS 页面跳转、docs 内部 `.md` 链接无死链 | 打回 |
| **`spec-diff`** | 比对 `api.js` 10 函数（含 `aftersalesConfirmCustom`）与双模式/人工归因要素（`04` §1/§4、`11` §4）、`config.js` 引入顺序；`NAV_ITEMS`（6 项）与 `05` §0；`DB` 顶层键与 `03` §1；`ROLE_MAP` 与 `01` §2；页面白名单 9 个（含 `aftersales.html`） | 打回，补 Spec |
| **`data-sync`** | `scripts/build-data.mjs --check`：校验 `test-cases.json`（27 条/7 类）、`source_ref_map.json`（Dxxx 映射）、`aftersales-cases.json`（12 正例 + 2 边界 + 9 文档，含 `alarmGroup`、ELV 6 类告警族覆盖、验证档位与来源合法性）与生成物一致，页面无硬编码 | 打回，先 `npm run build:data` |
| **`cases`** | vm 结构断言 + `scripts/contract-test.mjs`（27 用例 + 7 只读接口 + 12 售后正例 + 2 未命中 + 目录 + 人工归因 2 正例/2 必填校验 400，mock/http 深度一致、未命中 `general=true`、5 错误码映射）+ `scripts/aftersales-ui-test.mjs`（未确认锁处置 / 确认跳处置 / 回看仅已确认 / 未命中兜底 / 工单切换过滤 / 人工归因必填阻断与处置分支隔离） | 打回 |
| `secret-scan` | 正则扫描 sk-/ghp_/AKIA/AIza/私钥头（含 `docs/`、`deploy.yml`） | 阻断，轮换密钥 |
| 人审 | 研发负责人 + PM（按 `06` 判定） | 驳回重做 |

> P2 接入真实后端后追加 `pytest`（覆盖率 ≥70%）、`ruff`/`black` 与鉴权越权用例；密钥扫描同步接入 `gitleaks` 作为第二道兜底。

## 3. Pre-commit Hooks（本地）

- `prettier`、`eslint`、密钥扫描、禁止 `console.log` 打印敏感信息、禁止 `TODO` 留生产（除挂 issue 编号）。
- 由 `husky` 管理（P0 可先靠 `npm run verify` 本地手动执行）；CI 再跑一遍兜底。`package.json` 仅作工具载体，不引入运行时框架与外部 npm 依赖。

## 4. CI/CD 流水线

```
push / PR ─▶ npm run verify（format / html-link / spec-diff / data-sync / cases双模式 / secret-scan）─▶ smoke
                                                                          │
                                                                   all green ─▶ 可合 PR
merge main ─▶ actions/configure-pages ─▶ upload-pages-artifact ─▶ deploy-pages ─▶ 公网冒烟
```

- 沿用并加固现有 `.github/workflows/deploy.yml`（`concurrency: group: pages, cancel-in-progress: true` 已具备）。
- P2 Sealos 生产：`merge main ─▶ 增量镜像构建（--platform linux/amd64） ─▶ rollout restart ─▶ 公网冒烟 ─▶ 核对 Ingress`。

## 5. AI 编码护栏（关键）

1. **Spec 即真理**：只实现 `00~07` 定义的功能，禁止擅自新增页面、导航项、指标卡片或「顺手优化」。
2. **单一出口**：页面脚本**只允许调用 `api.js`**，禁止直接 `fetch()` 或读 `DB` 常量（P1 起 `DB` 仅服务 mock 模式与测试）。
3. **禁止硬编码**：密钥/域名/API 模式/来源映射表走配置，禁止散落 HTML；`renderSrcTag` 的 `docMap` 必须外置（M1-2）。
4. **禁止伪鉴权入生产**：`localStorage.currentUser` 仅供 P0 演示；P1 起登录、角色、会话全部服务端校验。
5. **禁止 mock 混生产**：`http` 模式下任何 `DB` 命中路径都必须关闭，违者 CI 红灯。
6. **来源必标 / 不冒充权威**：检索未命中必须标「大模型通用回答·仅供参考」，不得伪装为知识库结论；答案四要素与校验条不可省略。
7. **只读集成**：ERP/WMS/MES 仅只读，禁止任何写库存/写工单代码。
8. **可测可回滚**：每个 Story 配套用例；变更带 `spec-id`。

## 6. 安全与合规

- 数据出域：按 `02` §7 拍板结果执行；未拍板前**禁止**接入任何公网 LLM/Embedding 处理真实设备/客户数据。
- 日志脱敏：SN、客户名、手机号掩码；密码绝不入日志。
- 密钥：Secret / GitHub Actions Secrets，禁止进库（gitleaks 阻断）。
- 越权：接口鉴权 + 资源级权限（会话按 `user_id` 隔离，用户管理仅 `admin`）。
- 静态站公开可见性警告：GitHub Pages 为**公开仓库公开站点**，严禁上传涉密手册/真实客户案例；涉密内容必须走 Sealos 内网或私有化部署。

## 7. 回滚与应急

| 场景 | 动作 |
|---|---|
| GitHub Pages 发布异常 | Actions 回退到上一稳定 commit 并重新触发 `deploy.yml`；或本地 revert 后推 `main` |
| Sealos 生产异常 | 镜像按版本 tag，改 StatefulSet image 指向上一稳定 tag 一键回滚 |
| 诊断引擎异常 | 降级为「仅检索 + 人工」，不阻断用户提问 |
| Ingress 断连 | 控制台「重新部署/重启」可能断 Ingress，需按 `09` §4 重建 |

## 8. 文档即代码

- `00~09` 随代码同仓 `docs/` 管理（或作为独立受控文档仓），变更需 PR 评审。
- 每次发版在 `00-开发文档总览.md` 顶部更新版本与日期。
