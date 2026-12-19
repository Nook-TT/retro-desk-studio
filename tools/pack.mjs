import { readFileSync as read, writeFileSync as write } from 'node:fs';
import { execFileSync } from 'node:child_process';

// Include the full notice in every offline player. Projects may contain arbitrary
// text, so only substitute trusted template tags with known local source names.
export function pack(base, project, track, output, cache) {
  const txt = (file) => read(file, 'utf8');
  const mp3 = cache + '/play.mp3';
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-y',
    '-i',
    track,
    '-codec:a',
    'libmp3lame',
    '-b:a',
    '192k',
    mp3,
  ]);
  let html = base.replace(
    /<link rel="stylesheet" href="(src\/[\w-]+\.css)">/g,
    (_, file) => '<style>' + txt('docs/' + file) + '</style>',
  );
  html = html.replace(
    /<script src="(src\/[\w-]+\.js)"><\/script>/g,
    (_, file) => '<script>' + txt('docs/' + file).replace(/<\/script/gi, '<\\/script') + '</script>',
  );
  html = html.replace(
    '<audio id="mix"',
    () => '<audio id="mix" src="data:audio/mpeg;base64,' + read(mp3).toString('base64') + '"',
  );
  html = html.replace('</body>', () => txt('tools/player.html') + '</body>');
  html = html.replace(
    '<head>',
    () => '<head>\n<!-- Retro Desk Studio\n' + (txt('LICENSE') + '\n\n' + txt('THIRD_PARTY.md')).replaceAll('--', '- -') + ' -->',
  );
  write(output, html);
  console.log('离线播放器已生成。');
}
