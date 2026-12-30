/** Server-side rendering, used by the CLI and the worker. Never imported by the web app. */
import { execFile } from 'node:child_process';
import { rename, rm } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import type { ChatStoryProps } from './ChatStory';

const run = promisify(execFile);
const root = path.resolve(import.meta.dirname, '../..');
let bundled: Promise<string> | null = null;

function serveUrl(): Promise<string> {
  bundled ??= bundle({
    entryPoint: path.join(root, 'src/remotion/Root.tsx'),
    publicDir: path.join(root, 'public'),
    webpackOverride: (config) => ({ ...config, resolve: { ...config.resolve, alias: { ...config.resolve?.alias, '@': path.join(root, 'src') } } }),
  }).catch((error: unknown) => {
    bundled = null;
    throw error;
  });
  return bundled;
}

const browser = () => ({
  browserExecutable: process.env.CHROME_PATH || null,
  chromeMode: process.env.CHROME_PATH ? ('chrome-for-testing' as const) : ('headless-shell' as const),
});

/** Two-pass EBU R128 to -14 LUFS, the level YouTube plays at. Video is copied untouched. */
async function normaliseLoudness(file: string): Promise<void> {
  const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
  const target = 'loudnorm=I=-14:TP=-1.5:LRA=11';
  const { stderr } = await run(ffmpeg, ['-hide_banner', '-i', file, '-af', `${target}:print_format=json`, '-f', 'null', '-']);
  const measured = JSON.parse(stderr.slice(stderr.lastIndexOf('{'), stderr.lastIndexOf('}') + 1)) as Record<string, string>;
  // Silence measures as -inf and cannot be normalised.
  if (!Number.isFinite(Number(measured.input_i))) return;
  const filter = `${target}:measured_I=${measured.input_i}:measured_TP=${measured.input_tp}:measured_LRA=${measured.input_lra}:measured_thresh=${measured.input_thresh}:offset=${measured.target_offset}`;
  const temp = `${file}.loud.mp4`;
  await run(ffmpeg, ['-y', '-i', file, '-c:v', 'copy', '-af', filter, '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', temp]);
  await rm(file);
  await rename(temp, file);
}

export async function renderStory(props: ChatStoryProps, outputLocation: string, onProgress?: (fraction: number) => void): Promise<void> {
  const url = await serveUrl();
  const inputProps = props as unknown as Record<string, unknown>;
  const composition = await selectComposition({ serveUrl: url, id: 'ChatStory', inputProps, ...browser() });
  await renderMedia({
    composition, serveUrl: url, inputProps, outputLocation,
    codec: 'h264', audioCodec: 'aac', pixelFormat: 'yuv420p', enforceAudioTrack: true,
    onProgress: ({ progress }) => onProgress?.(progress * 0.95),
    ...browser(),
  });
  if (props.audio) await normaliseLoudness(outputLocation);
  onProgress?.(1);
}

export async function renderPoster(props: ChatStoryProps, output: string, frame: number): Promise<void> {
  const url = await serveUrl();
  const inputProps = props as unknown as Record<string, unknown>;
  const composition = await selectComposition({ serveUrl: url, id: 'ChatStory', inputProps, ...browser() });
  await renderStill({ composition, serveUrl: url, inputProps, output, frame: Math.min(frame, composition.durationInFrames - 1), imageFormat: 'jpeg', ...browser() });
}
