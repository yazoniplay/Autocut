import { describe, expect, it } from 'vitest';
import demo from '../fixtures/demo-script.json';
import { scriptSchema } from '@/engine/schema';
import { FPS, buildTimeline, holdMs, msToFrames } from '@/engine/timeline';
import { getWarnings } from '@/engine/warnings';

const script = scriptSchema.parse(demo);

describe('timeline', () => {
  it('is ordered, non-overlapping and deterministic', () => {
    const a = buildTimeline(script);
    expect(buildTimeline(script)).toEqual(a);
    a.cues.forEach((cue, i) => {
      expect(cue.typingFrom).toBeLessThanOrEqual(cue.at);
      expect(cue.at).toBeLessThan(cue.until);
      if (i > 0) expect(cue.typingFrom).toBeGreaterThanOrEqual(a.cues[i - 1]!.until);
    });
    expect(a.durationInFrames).toBeGreaterThan(a.cues.at(-1)!.until);
  });

  it('shows the hook within the first two seconds', () => {
    expect(buildTimeline(script).cues[0]!.at).toBeLessThanOrEqual(2 * FPS);
  });

  it('follows real voice length and never cuts a voice line', () => {
    const voices = { m2: { src: 'a.mp3', durationMs: 5000 } };
    const cue = buildTimeline(script, voices).cues[1]!;
    expect(cue.until - cue.at).toBeGreaterThanOrEqual(msToFrames(5000));
    expect(holdMs({ ...script.messages[1]!, holdMs: 300 }, voices.m2)).toBeGreaterThanOrEqual(5000);
  });
});

describe('schema', () => {
  it('rejects unknown senders and duplicate ids', () => {
    const bad = { ...demo, messages: [{ id: 'a', senderId: 'nobody', text: 'x' }, { id: 'a', senderId: 'me', text: 'y' }] };
    const result = scriptSchema.safeParse(bad);
    expect(result.success).toBe(false);
    expect(result.error!.issues.map((i) => i.message)).toEqual(expect.arrayContaining(['Unknown sender', 'Duplicate message id']));
  });
});

describe('warnings', () => {
  it('flags overflow, unreadable speed and over-length', () => {
    const noisy = scriptSchema.parse({
      ...demo,
      messages: [
        { id: 'a', senderId: 'me', text: 'word '.repeat(60) },
        { id: 'b', senderId: 'dana', text: 'this one vanishes before anyone reads it', holdMs: 300 },
      ],
    });
    expect(getWarnings(noisy, 5).map((w) => w.code)).toEqual(expect.arrayContaining(['overflow', 'too_fast', 'over_length']));
  });
});
