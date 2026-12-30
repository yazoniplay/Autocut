import { AbsoluteFill, OffthreadVideo, useCurrentFrame } from 'remotion';
import type { Style } from '@/engine/schema';
import type { Theme } from './themes';

function Motif({ theme, t }: { theme: Theme; t: number }) {
  const { a, b, motif } = theme.backdrop;
  const svg = { width: '100%', height: '100%', viewBox: '0 0 1080 1920' };
  if (motif === 'cuts') {
    return (
      <svg {...svg}>
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d="M0 0L150 84L0 168Z" fill={i % 2 ? a : b}
            transform={`translate(${(i % 3) * 420 - 40 + Math.sin(t / 3 + i) * 24} ${((i * 260 + t * 22) % 2200) - 200}) rotate(${-30 + i * 7})`} />
        ))}
      </svg>
    );
  }
  if (motif === 'lamps') {
    return (
      <svg {...svg}>
        {Array.from({ length: 7 }, (_, i) => (
          <circle key={i} cx={((i * 379) % 1080) + Math.sin(t / 4 + i * 2) * 40} cy={((i * 571) % 1920) + Math.cos(t / 5 + i) * 40}
            r={70 + (i % 3) * 45} fill={i % 2 ? a : b} opacity={i % 2 ? 0.22 : 0.9} />
        ))}
      </svg>
    );
  }
  if (motif === 'rings') {
    return (
      <svg {...svg}>
        {Array.from({ length: 8 }, (_, i) => (
          <circle key={i} cx="940" cy="1700" r={((i * 260 + t * 45) % 2080) + 20} fill="none" stroke={i % 2 ? a : b} strokeWidth="34" />
        ))}
      </svg>
    );
  }
  if (motif === 'grid') {
    const shift = (t * 16) % 120;
    return (
      <svg {...svg}>
        {Array.from({ length: 11 }, (_, x) => <rect key={`x${x}`} x={x * 120 + shift - 120} width="6" height="1920" fill={b} />)}
        {Array.from({ length: 18 }, (_, y) => <rect key={`y${y}`} y={y * 120 + shift - 120} width="1080" height="6" fill={a} />)}
      </svg>
    );
  }
  return (
    <svg {...svg}>
      {Array.from({ length: 26 }, (_, i) => (
        <rect key={i} y={((i * 80 + t * 14) % 2080) - 80} width="1080" height="4" fill={i % 5 === 0 ? a : b} />
      ))}
    </svg>
  );
}

export function Backdrop({ theme, background }: { theme: Theme; background: Style['background'] }) {
  const frame = useCurrentFrame();
  if (background.kind === 'solid') return <AbsoluteFill style={{ background: background.color }} />;
  if (background.kind === 'video') {
    return (
      <AbsoluteFill style={{ background: theme.backdrop.base }}>
        <OffthreadVideo src={background.src} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <AbsoluteFill style={{ background: 'rgba(0,0,0,0.28)' }} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: theme.backdrop.base }}>
      {background.kind === 'motion' && <Motif theme={theme} t={frame / 30} />}
    </AbsoluteFill>
  );
}
