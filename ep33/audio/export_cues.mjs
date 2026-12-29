// writes audio/cues.json (every cue of main.js) for build_audio.py, without a browser: only the head of main.js is run
import fs from 'node:fs'; import path from 'node:path';
const D = path.dirname(new URL(import.meta.url).pathname), src = fs.readFileSync(D + '/../src/main.js', 'utf8'), cap = await import('../src/captions.js');
const a = src.indexOf('const bare ='), b = src.indexOf('window.CUE = CUE'), c = src.indexOf('const M15 ='), body = src.slice(a, b).replace('export const CUE', 'const CUE') + 'const C = CUE; ' + src.slice(c, src.indexOf('\n', c)) + '; return CUE;';
const CUE = new Function('WORDS', 'SCENES', 'DURATION', body)(cap.WORDS, cap.SCENES, cap.DURATION); fs.writeFileSync(D + '/cues.json', JSON.stringify({ ...CUE, SCENES: cap.SCENES, DURATION: cap.DURATION }, null, 1)); console.log(Object.entries(CUE).filter(([k]) => k !== 'B').map(([k, v]) => `${k} ${v.toFixed(2)}`).join(' | '), '\nB', CUE.B.map(x => x.toFixed(2)).join(' '));
