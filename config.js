// config.js — 部署时注入的唯一配置出口（不入代码库密钥）
// P0 演示站：保持 mock；P1+ 生产由 ConfigMap / 发布脚本覆盖为 http
window.__RAG_API_MODE__ = 'mock';
window.__RAG_API_BASE__ = '';
