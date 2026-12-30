import type { ThemeId } from '@/engine/schema';

export type Theme = {
  id: ThemeId;
  name: string;
  blurb: string;
  font: string;
  textWeight: number;
  textSize: number;
  backdrop: { base: string; a: string; b: string; motif: 'cuts' | 'lamps' | 'rings' | 'grid' | 'rules' };
  panel: string;
  ink: string;
  muted: string;
  accent: string;
  own: { bg: string; ink: string };
  other: { bg: string; ink: string };
  shape: 'pill' | 'block' | 'note' | 'rule';
};

export const THEMES: Record<ThemeId, Theme> = {
  ledger: {
    id: 'ledger', name: 'Cut paper', blurb: 'Ink on warm paper with an orange reply.',
    font: 'Instrument Sans', textWeight: 500, textSize: 46,
    backdrop: { base: '#ff4d2e', a: '#e63a1c', b: '#ff6a50', motif: 'cuts' },
    panel: '#f6f4ef', ink: '#121212', muted: '#6d6a63', accent: '#ff4d2e',
    own: { bg: '#121212', ink: '#f6f4ef' }, other: { bg: '#e7e3da', ink: '#121212' }, shape: 'pill',
  },
  nightshift: {
    id: 'nightshift', name: 'Night shift', blurb: 'Sodium-lamp amber for late-hour stories.',
    font: 'Instrument Sans', textWeight: 500, textSize: 46,
    backdrop: { base: '#0c1214', a: '#e8930c', b: '#173038', motif: 'lamps' },
    panel: '#151d20', ink: '#f2ede1', muted: '#8f9b9d', accent: '#ffb02e',
    own: { bg: '#ffb02e', ink: '#1a1204' }, other: { bg: '#243034', ink: '#f2ede1' }, shape: 'pill',
  },
  walkie: {
    id: 'walkie', name: 'Field radio', blurb: 'Stamped labels and hard edges for mysteries.',
    font: 'Space Grotesk', textWeight: 500, textSize: 44,
    backdrop: { base: '#3d4a2f', a: '#56663f', b: '#2b3521', motif: 'rings' },
    panel: '#e4e6d6', ink: '#1d2416', muted: '#5f6a50', accent: '#c8501e',
    own: { bg: '#2f3b23', ink: '#eef0e2' }, other: { bg: '#f7f8ee', ink: '#1d2416' }, shape: 'block',
  },
  sticky: {
    id: 'sticky', name: 'Fridge notes', blurb: 'Taped notes for comedy and wholesome stories.',
    font: 'Nunito', textWeight: 700, textSize: 45,
    backdrop: { base: '#8fc7b8', a: '#7ab9a9', b: '#a7d6c9', motif: 'grid' },
    panel: '#fdfbf4', ink: '#23302c', muted: '#66756f', accent: '#d6456b',
    own: { bg: '#ffe27a', ink: '#2c2405' }, other: { bg: '#ffc9d6', ink: '#371019' }, shape: 'note',
  },
  letter: {
    id: 'letter', name: 'Midnight letter', blurb: 'Serif type on ruled stock for slow-burn drama.',
    font: 'Lora', textWeight: 500, textSize: 45,
    backdrop: { base: '#3a1220', a: '#52192d', b: '#230a13', motif: 'rules' },
    panel: '#f3e9dc', ink: '#2b1319', muted: '#7c5f63', accent: '#8e2341',
    own: { bg: '#8e2341', ink: '#fbf1e6' }, other: { bg: 'transparent', ink: '#2b1319' }, shape: 'rule',
  },
};
