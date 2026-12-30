import type { ReactionId } from '@/engine/schema';

/** Original reaction marks, drawn so they look the same on every machine. */
export function ReactionGlyph({ id, size }: { id: ReactionId; size: number }) {
  const stroke = { fill: 'none', stroke: '#121212', strokeWidth: 3.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-label={id} role="img">
      {id === 'heart' && <path d="M24 41C9 31 5 23 8 15c3-7 12-7 16 0 4-7 13-7 16 0 3 8-1 16-16 26Z" fill="#ff4d2e" {...{ stroke: '#121212', strokeWidth: 3, strokeLinejoin: 'round' }} />}
      {id === 'laugh' && (<><circle cx="24" cy="24" r="19" fill="#ffd23f" /><circle cx="24" cy="24" r="19" {...stroke} /><path d="M13 19l7 2-7 3M35 19l-7 2 7 3" {...stroke} /><path d="M14 29h20c-2 12-18 12-20 0Z" fill="#121212" /></>)}
      {id === 'shock' && (<><circle cx="24" cy="24" r="19" fill="#ffd23f" /><circle cx="24" cy="24" r="19" {...stroke} /><circle cx="17" cy="19" r="3.5" fill="#121212" /><circle cx="31" cy="19" r="3.5" fill="#121212" /><ellipse cx="24" cy="32" rx="5" ry="7" fill="#121212" /></>)}
      {id === 'sad' && (<><circle cx="24" cy="24" r="19" fill="#8ec9ff" /><circle cx="24" cy="24" r="19" {...stroke} /><circle cx="17" cy="20" r="3" fill="#121212" /><circle cx="31" cy="20" r="3" fill="#121212" /><path d="M15 34c5-6 13-6 18 0" {...stroke} /></>)}
      {id === 'fire' && (<><path d="M25 4c2 9 14 14 14 26a15 15 0 0 1-30 0c0-7 4-11 7-14 0 4 2 7 5 8-2-8 0-14 4-20Z" fill="#ff6a2b" stroke="#121212" strokeWidth="3" strokeLinejoin="round" /><path d="M24 26c5 6 7 8 7 12a7 7 0 0 1-14 0c0-4 3-6 7-12Z" fill="#ffd23f" /></>)}
      {id === 'skull' && (<><path d="M24 6c-11 0-18 7-18 16 0 6 3 9 8 12v7h20v-7c5-3 8-6 8-12 0-9-7-16-18-16Z" fill="#fff" stroke="#121212" strokeWidth="3" strokeLinejoin="round" /><circle cx="17" cy="23" r="5" fill="#121212" /><circle cx="31" cy="23" r="5" fill="#121212" /><path d="M21 41v-5M27 41v-5" {...stroke} /></>)}
    </svg>
  );
}

export function Logo({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <clipPath id="ac-t"><path d="M-20 -20H220V40L-20 160Z" /></clipPath>
        <clipPath id="ac-b"><path d="M-20 160L220 40V220H-20Z" /></clipPath>
        <path id="ac-p" d="M62 46L160 100L62 154Z" fill="#f6f4ef" stroke="#f6f4ef" strokeWidth="12" strokeLinejoin="round" />
      </defs>
      <rect width="200" height="200" rx="46" fill="#ff4d2e" />
      <g transform="translate(3 -9)"><g clipPath="url(#ac-t)"><use href="#ac-p" /></g></g>
      <g transform="translate(-3 9)"><g clipPath="url(#ac-b)"><use href="#ac-p" /></g></g>
    </svg>
  );
}
