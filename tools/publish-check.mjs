// Local preflight. This never uploads, stages or modifies any files.
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const issues = [];
const allowed = new Set([
  'README.md', 'LICENSE', 'package.json', 'package-lock.json', '.gitignore', '.gitattributes',
  'export.cmd', 'docs/index.html', 'docs/.nojekyll', 'examples/demo.json', 'examples/scenes.json',
  'preview.png', 'tools/player.html', 'THIRD_PARTY.md', 'docs/src/bank.js','docs/src/icons.js','docs/src/gsap-min.js',
]);
// Bundles reviewed for the XP edition. Check replacements before updating this list.
const reviewed = new Map([
  ['docs/src/icons.js', 'd3916de3a4015243c5964dd61cf1224977853989c6cf845cb26bb5092a7ff48e'],
  ['docs/src/bank.js', '08eef793854565e5e6c6f262951da66df5d313f8bc272b0fec7de217df7603fa'],
  ['docs/src/gsap-min.js', '3d1bea374ab1b703cc5c4105358eec63c4465efdc573931dc116e34a0a190c1b'],
  ['preview.png', '3b8069297a4a1eb791258ed93f0687d59e2822d33f282b723c0996f19e93373f'],
]);
const ignored = new Set(['.git', 'node_modules', '.cache', 'output', 'dist', 'build']);
const files = new Set();
function walk(base = '') {
  for (const entry of readdirSync(base || '.', { withFileTypes: true })) {
    if (!base && ignored.has(entry.name)) continue;
    const path = base + entry.name;
    if (entry.isSymbolicLink()) issues.push('请手动检查符号链接 ' + path);
    else if (entry.isDirectory()) walk(path + '/');
    else files.add(path);
  }
}
walk();
const known = path => allowed.has(path) || /^(docs\/src\/[a-z-]+\.(js|css)|tools\/[a-z-]+\.mjs)$/.test(path);
for (const path of files) {
  if (!known(path)) {
    issues.push('请确认是否需要公开此文件 ' + path);
    continue;
  }
  if (reviewed.has(path)) {
    const bytes = path === 'preview.png' ? readFileSync(path) : readFileSync(path, 'utf8').replaceAll('\r\n','\n');
    if (createHash('sha256').update(bytes).digest('hex') !== reviewed.get(path)) issues.push('请重新核对素材及来源 ' + path);
    continue;
  }
  const text = readFileSync(path, 'utf8');
  if (path === 'LICENSE' && (!text.includes('MIT License') || text.includes('YOUR_' + 'GITHUB_USERNAME'))) {
    issues.push('请将 LICENSE 第 3 行的占位符替换为自己的公开署名。');
  }
  if (/(?:[a-z]:[\\/]Users[\\/]|\/Users\/[^/]+\/|\/home\/[^/]+\/)/i.test(text)) {
    issues.push('发现本机用户路径 ' + path);
  }
  if (/data:[\w.+-]+\/[\w.+-]+;base64,[A-Za-z0-9+\/]{32}/i.test(text)) {
    issues.push('发现内嵌媒体，请检查 ' + path);
  }
  if (/(?:github_pat_[a-zA-Z0-9_]{30,}|gh[pousr]_[\da-zA-Z]{28,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/.test(text)) {
    issues.push('发现疑似凭据 ' + path);
  }
}
for (const path of allowed) if (!files.has(path)) issues.push('缺少文件 ' + path);
const git = spawnSync('git', ['rev-parse', '--show-prefix'], { encoding: 'utf8' });
if (git.status === 0 && git.stdout.trim() === '') {
  const tracked = spawnSync('git', ['ls-files', '-z'], { encoding: 'utf8' });
  if (tracked.status !== 0) issues.push('无法核对 Git 文件列表');
  for (const f of (tracked.stdout || '').split('\0').filter(Boolean)) {
    if (!known(f) || !files.has(f)) issues.push('请检查 Git 已跟踪的文件 ' + f);
  }
}
if (issues.length) {
  console.error(issues.join('\n'));
  process.exitCode = 1;
} else {
  console.log('已检查 ' + files.size + ' 个文件。提交前请再核对实际上传清单和示例内容。');
}
