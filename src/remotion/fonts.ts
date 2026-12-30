import '@fontsource/archivo/900-italic.css';
import '@fontsource/instrument-sans/500.css';
import '@fontsource/instrument-sans/700.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/800.css';
import '@fontsource/lora/500.css';
import '@fontsource/lora/700.css';
import { useEffect, useState } from 'react';
import { cancelRender, continueRender, delayRender } from 'remotion';

const FACES = [
  'italic 900 48px Archivo',
  '500 48px "Instrument Sans"',
  '700 48px "Instrument Sans"',
  '500 48px "Space Grotesk"',
  '700 48px "Space Grotesk"',
  '700 48px Nunito',
  '800 48px Nunito',
  '500 48px Lora',
  '700 48px Lora',
];

/** Holds the render until fonts are ready, so line breaks match between preview and export. */
export function useFonts(sample: string): void {
  const [handle] = useState(() => delayRender('Loading fonts'));
  useEffect(() => {
    Promise.all(FACES.map((face) => document.fonts.load(face, sample || 'a')))
      .then(() => continueRender(handle))
      .catch((error: unknown) => cancelRender(error));
  }, [handle, sample]);
}
