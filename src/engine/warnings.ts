import { LIMITS, type Script } from './schema';
import { FPS, buildTimeline, readingMs, type VoiceClips } from './timeline';

export type Warning = { code: 'overflow' | 'too_fast' | 'over_length' | 'empty'; messageId?: string; text: string };

export function getWarnings(script: Script, targetSeconds: number, voices: VoiceClips = {}): Warning[] {
  const warnings: Warning[] = [];

  script.messages.forEach((message, index) => {
    const label = `Message ${index + 1}`;
    if (!message.text.trim() && !message.image) {
      warnings.push({ code: 'empty', messageId: message.id, text: `${label} is empty.` });
    }
    const lines = message.text.split('\n').length;
    if (message.text.length > LIMITS.comfortableTextChars || lines > 6) {
      warnings.push({ code: 'overflow', messageId: message.id, text: `${label} is too long for one bubble. Split it.` });
    }
    // 70% of normal reading time is the point where viewers start missing text.
    if (message.holdMs !== null && !voices[message.id] && message.holdMs < readingMs(message.text) * 0.7) {
      warnings.push({ code: 'too_fast', messageId: message.id, text: `${label} disappears too fast to read.` });
    }
  });

  const seconds = buildTimeline(script, voices).durationInFrames / FPS;
  if (seconds > targetSeconds) {
    warnings.push({
      code: 'over_length',
      text: `The video runs ${Math.ceil(seconds)} s, over your ${targetSeconds} s target.`,
    });
  }
  return warnings;
}
