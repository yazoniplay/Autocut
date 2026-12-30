import { z } from 'zod';

export const REACTIONS = ['heart', 'laugh', 'shock', 'sad', 'fire', 'skull'] as const;
export const SOUNDS = ['auto', 'send', 'receive', 'notify', 'none'] as const;
export const GENRES = ['drama', 'mystery', 'comedy', 'horror', 'wholesome'] as const;
export const THEME_IDS = ['ledger', 'nightshift', 'walkie', 'sticky', 'letter'] as const;
export const MUSIC_IDS = ['none', 'slowburn', 'undertow', 'bright'] as const;

export const LIMITS = {
  messages: 80,
  textChars: 400,
  comfortableTextChars: 160,
  characters: 4,
} as const;

export const characterSchema = z.object({
  id: z.string().min(1).max(40),
  name: z.string().trim().min(1).max(24),
  voiceId: z.string().max(80).nullable().default(null),
});

export const messageSchema = z.object({
  id: z.string().min(1).max(40),
  senderId: z.string().min(1).max(40),
  text: z.string().max(LIMITS.textChars),
  /** Pause before this message starts (before typing dots). */
  delayMs: z.number().int().min(0).max(10_000).default(150),
  /** How long typing dots show. 0 hides them. */
  typingMs: z.number().int().min(0).max(6_000).default(0),
  /** Manual time on screen before the next message. null = from voice or reading speed. */
  holdMs: z.number().int().min(200).max(15_000).nullable().default(null),
  reaction: z.enum(REACTIONS).nullable().default(null),
  image: z.string().max(2_000).nullable().default(null),
  sound: z.enum(SOUNDS).default('auto'),
  emphasis: z.boolean().default(false),
});

export const scriptSchema = z
  .object({
    version: z.literal(1),
    title: z.string().trim().max(100),
    language: z.string().min(2).max(10).default('en'),
    /** Character whose bubbles sit on the right. */
    povId: z.string(),
    characters: z.array(characterSchema).min(2).max(LIMITS.characters),
    messages: z.array(messageSchema).max(LIMITS.messages),
    openWithNotification: z.boolean().default(true),
    loopEnding: z.boolean().default(false),
  })
  .superRefine((script, ctx) => {
    const ids = new Set(script.characters.map((c) => c.id));
    if (ids.size !== script.characters.length) {
      ctx.addIssue({ code: 'custom', path: ['characters'], message: 'Character ids must be unique' });
    }
    if (!ids.has(script.povId)) {
      ctx.addIssue({ code: 'custom', path: ['povId'], message: 'povId must be one of the characters' });
    }
    const messageIds = new Set<string>();
    script.messages.forEach((message, index) => {
      if (!ids.has(message.senderId)) {
        ctx.addIssue({ code: 'custom', path: ['messages', index, 'senderId'], message: 'Unknown sender' });
      }
      if (messageIds.has(message.id)) {
        ctx.addIssue({ code: 'custom', path: ['messages', index, 'id'], message: 'Duplicate message id' });
      }
      messageIds.add(message.id);
    });
  });

export const styleSchema = z.object({
  themeId: z.enum(THEME_IDS).default('ledger'),
  background: z
    .discriminatedUnion('kind', [
      z.object({ kind: z.literal('theme') }),
      z.object({ kind: z.literal('solid'), color: z.string().regex(/^#[0-9a-f]{6}$/i) }),
      z.object({ kind: z.literal('motion') }),
      z.object({ kind: z.literal('video'), src: z.string().max(2_000) }),
    ])
    .default({ kind: 'motion' }),
  music: z.enum(MUSIC_IDS).default('none'),
});

export type Script = z.infer<typeof scriptSchema>;
export type Message = z.infer<typeof messageSchema>;
export type Character = z.infer<typeof characterSchema>;
export type Style = z.infer<typeof styleSchema>;
export type ReactionId = (typeof REACTIONS)[number];
export type ThemeId = (typeof THEME_IDS)[number];
export type MusicId = (typeof MUSIC_IDS)[number];
export type Genre = (typeof GENRES)[number];

export const defaultStyle = (): Style => styleSchema.parse({});
