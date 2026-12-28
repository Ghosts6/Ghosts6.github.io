// Run from frontend with ffmpeg installed. Keep original recordings intact.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { parse } from 'node:path';

const directory = 'public/static/previews';
mkdirSync(directory, { recursive: true });
const data = readFileSync('src/data/projectsData.ts', 'utf8');
for (const [, path] of data.matchAll(/(?:media|poster): '(static\/(?:img|video)\/[^']+)'/g)) {
  const { name, ext } = parse(path);
  const video = ext === '.webm';
  const args = video
    ? ['-t', '12', '-an', '-vf', 'fps=15,scale=720:-2:flags=lanczos', '-c:v', 'libvpx-vp9',
       '-crf', '33', '-b:v', '0', '-row-mt', '1', '-threads', '4', '-cpu-used', '4', '-pix_fmt', 'yuv420p']
    : ['-vf', "scale='min(840,iw)':-1:flags=lanczos", '-frames:v', '1', '-c:v', 'libwebp', '-quality', '84'];
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...(video ? ['-ss', '4'] : []),
    '-i', 'public/' + path, ...args, directory + '/' + name + (video ? '.webm' : '.webp')]);
}
