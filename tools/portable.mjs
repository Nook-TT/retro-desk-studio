import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const read = file => readFileSync(file, 'utf8');
const notices = (read('LICENSE') + '\n' + read('THIRD_PARTY.md')).replaceAll('--','- -');
const html = read('docs/index.html')
  .replace('<head>', () => '<head>\n<!--\n'+notices+'\n-->')
  .replace(/<link rel="stylesheet" href="(src\/[a-z-]+\.css)\?v=[\d.]+">/g,
    (_, file) => '<style>' + read('docs/'+file) + '</style>')
  .replace(/<script src="(src\/[a-z-]+\.js)\?v=[\d.]+"><\/script>/g,
    (_, file) => '<script>' + read('docs/'+file).replace(/<\/script/gi,'<\\/script') + '</script>')
  .replace('请保留docs/index.html 旁的 src 文件夹。','这是单文件编辑器。导出视频需配合完整工程的 export.cmd。');
if (/(?:src|href)="src\//.test(html)) throw Error('还有未内嵌的文件');
mkdirSync('output',{recursive:true});
writeFileSync('output/时光桌面-创作台-4.1.5.html',html);
console.log('已生成 output/时光桌面-创作台-4.1.5.html');
