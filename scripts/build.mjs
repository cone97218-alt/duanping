import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const srcDir = path.join(rootDir, 'src');
const distDir = path.join(rootDir, 'dist');
const loaderDir = path.join(rootDir, 'loader');

const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));

const srcFiles = fs.readdirSync(srcDir)
  .filter(f => f.endsWith('.js'))
  .sort();

const joinedBody = srcFiles
  .map(f => fs.readFileSync(path.join(srcDir, f), 'utf8').trim())
  .join('\n\n');

const buildHash = crypto.createHash('sha256').update(joinedBody).digest('hex').slice(0, 12);
const builtAt = new Date().toISOString();

const bundleContent = [
  `/* 段评 v${pkg.version} (${buildHash}) — Built at ${builtAt} */`,
  '(() => {',
  "'use strict';",
  joinedBody.replace(/__BUILD_HASH__/g, buildHash),
  '})();',
  '',
].join('\n');

fs.mkdirSync(distDir, { recursive: true });
const bundlePath = path.join(distDir, 'duanping.bundle.js');
fs.writeFileSync(bundlePath, bundleContent, 'utf8');

// Fail-fast 语法校验
execFileSync(process.execPath, ['--check', bundlePath], { stdio: 'inherit' });

const versionJson = {
  name: 'duanping',
  version: pkg.version,
  buildHash,
  builtAt,
};
fs.writeFileSync(path.join(distDir, 'version.json'), JSON.stringify(versionJson, null, 2) + '\n', 'utf8');

// 生成酒馆助手可直接导入的 Loader JSON（button.enabled: false，不注入 QR 栏）
const loaderJs = fs.readFileSync(path.join(loaderDir, 'loader.js'), 'utf8');
execFileSync(process.execPath, ['--check', path.join(loaderDir, 'loader.js')], { stdio: 'inherit' });

const loaderJson = {
  type: 'script',
  enabled: true,
  name: '段评',
  id: 'duanping-hotloader-v2',
  content: loaderJs,
  info: '晋江段落评论二改版（远程热更新）\n入口位于魔法棒扩展菜单「段评」，楼层手动生成位于消息更多菜单。',
  button: {
    enabled: false,
    buttons: [],
  },
  data: {},
};
fs.writeFileSync(path.join(loaderDir, 'duanping-loader.json'), JSON.stringify(loaderJson, null, 2) + '\n', 'utf8');

console.log(`[build] OK: dist/duanping.bundle.js (${bundleContent.length} bytes, hash=${buildHash})`);
console.log(`[build] OK: dist/version.json & loader/duanping-loader.json`);
