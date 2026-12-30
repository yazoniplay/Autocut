import type { CSSProperties } from 'react';
import { Img, interpolate, spring } from 'remotion';
import type { Message } from '@/engine/schema';
import { FPS } from '@/engine/timeline';
import { ReactionGlyph } from './glyphs';
import type { Theme } from './themes';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/**
 * Grows a row from zero to its natural height. Chrome interpolates fr tracks below 1,
 * so the list scrolls smoothly without measuring the DOM.
 */
export function GrowRow({ progress, gap, children }: { progress: number; gap: number; children: React.ReactNode }) {
  return (
    <div style={{ display: 'grid', gridTemplateRows: `${progress}fr`, marginTop: gap * progress }}>
      <div style={{ minHeight: 0 }}>{children}</div>
    </div>
  );
}

function bubbleStyle(theme: Theme, own: boolean, index: number): CSSProperties {
  const skin = own ? theme.own : theme.other;
  const base: CSSProperties = {
    background: skin.bg, color: skin.ink, padding: '26px 34px', maxWidth: 690,
    fontSize: theme.textSize, lineHeight: 1.28, fontWeight: theme.textWeight,
    overflowWrap: 'anywhere', whiteSpace: 'pre-wrap', position: 'relative',
  };
  if (theme.shape === 'pill') {
    return { ...base, borderRadius: own ? '40px 40px 10px 40px' : '40px 40px 40px 10px' };
  }
  if (theme.shape === 'block') {
    return { ...base, borderRadius: 6, borderLeft: own ? 'none' : `12px solid ${theme.accent}`, borderRight: own ? `12px solid ${theme.accent}` : 'none' };
  }
  if (theme.shape === 'note') {
    return { ...base, borderRadius: 4, padding: '34px 36px', transform: `rotate(${(index % 2 ? 1 : -1) * 1.2}deg)`, boxShadow: '0 10px 0 rgba(20,50,40,0.14)' };
  }
  return own
    ? { ...base, borderRadius: 4 }
    : { ...base, padding: '8px 0 20px', borderBottom: `3px solid ${theme.accent}` };
}

type BubbleProps = {
  theme: Theme;
  message: Message;
  senderName: string;
  own: boolean;
  index: number;
  /** Frames since the bubble appeared. */
  age: number;
  seen: boolean;
};

export function Bubble({ theme, message, senderName, own, index, age, seen }: BubbleProps) {
  const enter = spring({ frame: age, fps: FPS, config: { damping: 13, stiffness: 190, mass: 0.7 } });
  const reveal = interpolate(age, [4, 20], [100, 0], clamp);
  const pop = spring({ frame: age - 20, fps: FPS, config: { damping: 9, stiffness: 220, mass: 0.6 } });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: own ? 'flex-end' : 'flex-start', paddingBottom: message.reaction ? 30 : 0 }}>
      {!own && theme.shape !== 'pill' && (
        <div style={{ color: theme.muted, fontSize: 28, fontWeight: 700, margin: '0 0 8px 2px' }}>{senderName}</div>
      )}
      <div style={{ scale: String(0.7 + 0.3 * enter), opacity: Math.min(1, age / 3), transformOrigin: own ? 'bottom right' : 'bottom left', display: 'flex', flexDirection: 'column', alignItems: own ? 'flex-end' : 'flex-start' }}>
        {message.image && (
          <div style={{ marginBottom: message.text ? 10 : 0, borderRadius: 24, overflow: 'hidden', width: 560, height: 420, clipPath: `inset(0 0 ${reveal}% 0)` }}>
            <Img src={message.image} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        )}
        {(message.text || !message.image) && (
          <div style={bubbleStyle(theme, own, index)}>
            {theme.shape === 'note' && <div style={{ position: 'absolute', top: -13, left: '38%', width: 92, height: 28, background: 'rgba(255,255,255,0.65)', rotate: '-3deg' }} />}
            {message.text || ' '}
            {message.reaction && age >= 20 && (
              <div style={{ position: 'absolute', bottom: -34, [own ? 'left' : 'right']: -6, scale: String(pop), background: '#fff', borderRadius: 40, padding: 8, display: 'flex', boxShadow: '0 4px 0 rgba(0,0,0,0.16)' }}>
                <ReactionGlyph id={message.reaction} size={48} />
              </div>
            )}
          </div>
        )}
      </div>
      {seen && <div style={{ color: theme.muted, fontSize: 26, marginTop: message.reaction ? 36 : 10 }}>Seen</div>}
    </div>
  );
}

export function TypingBubble({ theme, own, frame, name }: { theme: Theme; own: boolean; frame: number; name: string }) {
  const skin = own ? theme.own : theme.other;
  const flat = skin.bg === 'transparent';
  return (
    <div style={{ display: 'flex', justifyContent: own ? 'flex-end' : 'flex-start' }}>
      <div aria-label={`${name} is typing`} style={{ background: flat ? 'rgba(0,0,0,0.06)' : skin.bg, borderRadius: theme.shape === 'pill' ? 40 : 6, padding: '32px 34px', display: 'flex', gap: 14 }}>
        {[0, 1, 2].map((dot) => {
          const phase = Math.sin((frame / FPS) * Math.PI * 3.2 - dot * 0.9);
          return <div key={dot} style={{ width: 18, height: 18, borderRadius: 9, background: skin.ink, opacity: 0.45 + 0.45 * Math.max(0, phase), translate: `0 ${-8 * Math.max(0, phase)}px` }} />;
        })}
      </div>
    </div>
  );
}
