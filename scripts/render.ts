/** Usage: npm run render -- [script.json] [out.mp4] [themeId] */
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { defaultStyle, scriptSchema, styleSchema } from '../src/engine/schema';
import { renderStory } from '../src/remotion/render';

const [input = 'fixtures/demo-script.json', output = 'out/story.mp4', themeId] = process.argv.slice(2);
const script = scriptSchema.parse(JSON.parse(readFileSync(input, 'utf8')));
const style = styleSchema.parse({ ...defaultStyle(), themeId: themeId ?? 'ledger', music: 'slowburn' });
mkdirSync(path.dirname(output), { recursive: true });

let last = -1;
await renderStory({ script, style, voices: {}, watermark: false, audio: true }, output, (p) => {
  const percent = Math.floor(p * 10) * 10;
  if (percent !== last) console.log(`${(last = percent)}%`);
});
console.log(output);
