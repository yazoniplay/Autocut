import { Audio, Sequence, interpolate, staticFile } from 'remotion';
import type { MusicId, Script } from '@/engine/schema';
import { FPS, msToFrames, type Timeline, type VoiceClips } from '@/engine/timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const MUSIC_VOLUME = 0.32;
const DUCKED_VOLUME = 0.08;
const DUCK_RAMP = 6;

export function musicVolume(frame: number, spans: Array<[number, number]>): number {
  let duck = 0;
  for (const [from, to] of spans) {
    duck = Math.max(duck, interpolate(frame, [from - DUCK_RAMP, from, to, to + DUCK_RAMP], [0, 1, 1, 0], clamp));
  }
  return MUSIC_VOLUME - (MUSIC_VOLUME - DUCKED_VOLUME) * duck;
}

export function Soundtrack({ script, timeline, voices, music }: { script: Script; timeline: Timeline; voices: VoiceClips; music: MusicId }) {
  const spans: Array<[number, number]> = [];
  for (const cue of timeline.cues) {
    const voice = voices[cue.id];
    if (voice) spans.push([cue.at, cue.at + msToFrames(voice.durationMs)]);
  }

  return (
    <>
      {music !== 'none' && (
        <Audio src={staticFile(`audio/music-${music}.wav`)} loop loopVolumeCurveBehavior="extend" volume={(f) => musicVolume(f, spans)} />
      )}
      {script.openWithNotification && timeline.cues.length > 0 && (
        <Sequence durationInFrames={FPS}>
          <Audio src={staticFile('audio/notify.wav')} volume={0.7} />
        </Sequence>
      )}
      {timeline.cues.map((cue) => {
        const message = script.messages[cue.index]!;
        const auto = message.senderId === script.povId ? 'send' : 'receive';
        const sound = message.sound === 'auto' ? auto : message.sound;
        const voice = voices[cue.id];
        return (
          <Sequence key={cue.id} from={cue.at} layout="none">
            {sound !== 'none' && <Audio src={staticFile(`audio/${sound}.wav`)} volume={0.55} />}
            {voice && <Audio src={voice.src} />}
          </Sequence>
        );
      })}
    </>
  );
}
