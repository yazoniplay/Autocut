import { useMemo } from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame } from 'remotion';
import type { Script, Style } from '@/engine/schema';
import { FPS, buildTimeline, type VoiceClips } from '@/engine/timeline';
import { Backdrop } from './Backdrop';
import { Bubble, GrowRow, TypingBubble } from './Bubble';
import { useFonts } from './fonts';
import { Soundtrack } from './Soundtrack';
import { THEMES, type Theme } from './themes';

export type ChatStoryProps = {
  script: Script;
  style: Style;
  voices: VoiceClips;
  watermark: boolean;
  /** Off for silent previews such as the free demo. */
  audio: boolean;
};

/** Keeps text clear of the Shorts title, channel row and right-hand buttons. */
export const SAFE_AREA = { left: 56, top: 200, right: 150, bottom: 420 };

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

function punch(frame: number, at: number): number {
  return interpolate(frame, [at, at + 6, at + 34, at + 46], [0, 1, 1, 0], clamp);
}

function Notification({ theme, sender, preview, progress }: { theme: Theme; sender: string; preview: string; progress: number }) {
  return (
    <div style={{ position: 'absolute', top: SAFE_AREA.top + 24, left: SAFE_AREA.left + 24, right: SAFE_AREA.right + 24, translate: `0 ${(progress - 1) * 520}px`, background: theme.panel, color: theme.ink, borderRadius: 30, padding: '30px 36px', boxShadow: '0 26px 60px rgba(0,0,0,0.35)', borderTop: `12px solid ${theme.accent}`, zIndex: 3 }}>
      <div style={{ fontSize: 32, fontWeight: 700, color: theme.muted }}>New message from {sender}</div>
      <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.25, marginTop: 10, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflowWrap: 'anywhere' }}>{preview}</div>
    </div>
  );
}

function Watermark() {
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 4 }}>
      {[420, 860, 1300].map((top) => (
        <div key={top} style={{ position: 'absolute', top, left: -100, width: 1280, rotate: '-24deg', textAlign: 'center', fontFamily: 'Archivo', fontStyle: 'italic', fontWeight: 900, fontSize: 96, color: 'rgba(255,255,255,0.55)', WebkitTextStroke: '2px rgba(18,18,18,0.45)' }}>
          autocut demo
        </div>
      ))}
    </AbsoluteFill>
  );
}

export function ChatStory({ script, style, voices, watermark, audio }: ChatStoryProps) {
  const frame = useCurrentFrame();
  const theme = THEMES[style.themeId];
  const timeline = useMemo(() => buildTimeline(script, voices), [script, voices]);
  useFonts(script.messages.map((m) => m.text).join(' ').slice(0, 4000));

  const nameOf = (id: string) => script.characters.find((c) => c.id === id)?.name ?? '';
  const others = script.characters.filter((c) => c.id !== script.povId).map((c) => c.name);
  const first = script.messages[0];
  const zoom = timeline.cues.reduce((max, cue) => (script.messages[cue.index]!.emphasis ? Math.max(max, punch(frame, cue.at)) : max), 0);

  // "Seen" marks my latest message once someone else starts to answer it.
  let seenId: string | null = null;
  for (const cue of timeline.cues) {
    const message = script.messages[cue.index]!;
    const next = timeline.cues[cue.index + 1];
    if (message.senderId !== script.povId || !next || script.messages[next.index]!.senderId === script.povId) continue;
    if (frame >= next.typingFrom) seenId = message.id;
  }

  // Frame 0 already shows the banner, so the hook is readable immediately and in the thumbnail.
  let banner = 0;
  if (script.openWithNotification && first) {
    banner = interpolate(frame, [timeline.introFrames - 4, timeline.introFrames + 4], [1, 0], clamp);
    if (script.loopEnding) {
      banner = Math.max(banner, spring({ frame: frame - (timeline.durationInFrames - 14), fps: FPS, config: { damping: 200 }, durationInFrames: 12 }));
    }
  }

  return (
    <AbsoluteFill style={{ fontFamily: `"${theme.font}", "Noto Sans", sans-serif` }}>
      <Backdrop theme={theme} background={style.background} />
      <div style={{ position: 'absolute', left: SAFE_AREA.left, top: SAFE_AREA.top, right: SAFE_AREA.right, bottom: SAFE_AREA.bottom, background: theme.panel, borderRadius: theme.shape === 'pill' ? 48 : 14, display: 'flex', flexDirection: 'column', overflow: 'hidden', scale: String(1 + 0.045 * zoom), boxShadow: '0 40px 80px rgba(0,0,0,0.28)' }}>
        <div style={{ padding: '38px 44px 30px', borderBottom: `3px solid ${theme.accent}`, color: theme.ink, display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 24 }}>
          <div style={{ fontSize: 48, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{others.join(', ')}</div>
          <div style={{ width: 22, height: 22, borderRadius: 11, background: theme.accent, flexShrink: 0 }} />
        </div>
        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', overflow: 'hidden', padding: '0 36px', position: 'relative' }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 56, background: `linear-gradient(${theme.panel}, transparent)`, zIndex: 2 }} />
          <div style={{ flexShrink: 0, marginBottom: 'auto', padding: '16px 0 56px' }}>
            {timeline.cues.map((cue) => {
              const message = script.messages[cue.index]!;
              const own = message.senderId === script.povId;
              const typing = frame >= cue.typingFrom && frame < cue.at && cue.at > cue.typingFrom;
              if (typing) {
                const progress = interpolate(frame, [cue.typingFrom, cue.typingFrom + 6], [0, 1], clamp);
                return (
                  <GrowRow key={cue.id} progress={progress} gap={30}>
                    <TypingBubble theme={theme} own={own} frame={frame - cue.typingFrom} name={nameOf(message.senderId)} />
                  </GrowRow>
                );
              }
              if (frame < cue.at) return null;
              const progress = interpolate(frame, [cue.at, cue.at + 8], [cue.at > cue.typingFrom ? 0.5 : 0, 1], clamp);
              return (
                <GrowRow key={cue.id} progress={progress} gap={30}>
                  <Bubble theme={theme} message={message} senderName={nameOf(message.senderId)} own={own} index={cue.index} age={frame - cue.at} seen={seenId === message.id} />
                </GrowRow>
              );
            })}
          </div>
        </div>
      </div>
      {banner > 0 && first && <Notification theme={theme} sender={nameOf(first.senderId)} preview={first.text} progress={banner} />}
      {watermark && <Watermark />}
      {audio && <Soundtrack script={script} timeline={timeline} voices={voices} music={style.music} />}
    </AbsoluteFill>
  );
}
