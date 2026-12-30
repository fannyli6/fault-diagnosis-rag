#!/usr/bin/env node
/**
 * 由 Spec 数据真理源（test-cases.json / source_ref_map.json / aftersales-cases.json / service-records-seed.json）生成页面同步加载的 JS 数据文件
 * 用法：node scripts/build-data.mjs [--check]
 * --check 只比对不写入（Harness 使用）
 */
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const checkOnly = process.argv.includes('--check');
let dirty = false;

const targets = [
  ['test-cases.json', 'test-cases-data.js', 'TEST_CASES'],
  ['source_ref_map.json', 'source-ref-map.js', 'SOURCE_REF_MAP'],
  ['aftersales-cases.json', 'aftersales-data.js', 'AFTERSALES_DATA'],
  ['service-records-seed.json', 'service-records-data.js', 'SERVICE_RECORDS_SEED', true],
];

for (const [jsonName, jsName, globalName, withVer] of targets) {
  const json = fs.readFileSync(path.join(ROOT, jsonName), 'utf8');
  const parsed = JSON.parse(json);
  let out = `// 由 ${jsonName} 自动生成（scripts/build-data.mjs），请勿手工修改\nwindow.${globalName} = ${JSON.stringify(parsed, null, 2)};\n`;
  if (withVer) out += `window.${globalName}_VER = '${crypto.createHash('sha1').update(json).digest('hex').slice(0, 10)}';\n`;
  const file = path.join(ROOT, jsName);
  if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== out) {
    if (checkOnly) {
      console.error(`✗ ${jsName} 与 ${jsonName} 不同步，请运行 npm run build:data`);
      dirty = true;
    } else {
      fs.writeFileSync(file, out);
      console.log(`✓ 生成 ${jsName}`);
    }
  } else if (checkOnly) {
    console.log(`✓ ${jsName} 同步`);
  }
}

if (checkOnly && dirty) process.exit(1);
