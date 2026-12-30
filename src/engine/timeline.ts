import type { Message, Script } from './schema';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

/** Measured voice line per message id. */
export type VoiceClips = Record<string, { src: string; durationMs: number }>;

const MIN_HOLD_MS = 900;
const MS_PER_WORD = 300;
const MS_PER_CJK_CHAR = 160;
const VOICE_TAIL_MS = 220;
const NOTIFICATION_MS = 700;
const END_HOLD_MS = 1600;
const LOOP_END_HOLD_MS = 500;
const IMAGE_EXTRA_MS = 900;

export function readingMs(text: string): number {
  const cjk = text.match(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g)?.length ?? 0;
  const rest = text.replace(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g, ' ');
  const words = rest.split(/\s+/).filter(Boolean).length;
  return Math.max(MIN_HOLD_MS, Math.round(words * MS_PER_WORD + cjk * MS_PER_CJK_CHAR + 250));
}

export function holdMs(message: Message, voice: VoiceClips[string] | undefined): number {
  // A voice line is never cut off, even when a manual hold is shorter.
  const voiced = voice ? voice.durationMs + VOICE_TAIL_MS : 0;
  const base = message.holdMs ?? (voice ? voiced : readingMs(message.text) + (message.image ? IMAGE_EXTRA_MS : 0));
  return Math.max(base, voiced);
}

export type Cue = {
  id: string;
  index: number;
  typingFrom: number;
  /** Frame where the bubble appears. */
  at: number;
  /** Frame where the next message's pause begins. */
  until: number;
};

export type Timeline = {
  cues: Cue[];
  /** Frames the opening notification is on screen before the chat starts. */
  introFrames: number;
  durationInFrames: number;
};

export const msToFrames = (ms: number): number => Math.round((ms / 1000) * FPS);

export function buildTimeline(script: Script, voices: VoiceClips = {}): Timeline {
  const introFrames = script.openWithNotification && script.messages.length > 0 ? msToFrames(NOTIFICATION_MS) : 0;
  let cursor = introFrames;

  const cues = script.messages.map((message, index): Cue => {
    // The first message is the hook: it lands with no pause and no typing dots.
    const delay = index === 0 ? 0 : msToFrames(message.delayMs);
    const typing = index === 0 ? 0 : msToFrames(message.typingMs);
    const typingFrom = cursor + delay;
    const at = typingFrom + typing;
    const until = at + Math.max(1, msToFrames(holdMs(message, voices[message.id])));
    cursor = until;
    return { id: message.id, index, typingFrom, at, until };
  });

  const tail = msToFrames(script.loopEnding ? LOOP_END_HOLD_MS : END_HOLD_MS);
  return { cues, introFrames, durationInFrames: Math.max(FPS, cursor + tail) };
}
