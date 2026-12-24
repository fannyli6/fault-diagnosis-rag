## Spec 关联（Spec 优先，必填）
- Spec-id：`SPEC-XX-...`
- 已同步更新的文档（若偏离原 Spec，先改 `docs/00~09` 并标注版本）：
  - [ ] 无需变更 Spec
  - [ ] 已更新 Spec（列出文件与版本号）：

## 变更内容
-

## Harness 自检
- [ ] `npm run verify` 五项全绿（format / html-link / spec-diff / cases / secret-scan）
- [ ] 27 条验证问题集未回退
- [ ] 无密钥硬编码、无真实客户/SN 数据
- [ ] 无未经 Spec 定义的新增页面、导航或功能

## 验收核对（对应 `docs/06-验收标准.md`）
- [ ] 已在浏览器核对关键用例：
- [ ] 公网来源跳转与资源加载无 404
