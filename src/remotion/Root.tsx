import { Composition, registerRoot } from 'remotion';
import demo from '../../fixtures/demo-script.json';
import { defaultStyle, scriptSchema } from '@/engine/schema';
import { FPS, HEIGHT, WIDTH, buildTimeline } from '@/engine/timeline';
import { ChatStory, type ChatStoryProps } from './ChatStory';

const defaultProps: ChatStoryProps = { script: scriptSchema.parse(demo), style: defaultStyle(), voices: {}, watermark: false, audio: true };

function Root() {
  return (
    <Composition
      id="ChatStory"
      component={ChatStory}
      width={WIDTH}
      height={HEIGHT}
      fps={FPS}
      durationInFrames={FPS}
      defaultProps={defaultProps}
      calculateMetadata={({ props }) => ({ durationInFrames: buildTimeline(props.script, props.voices).durationInFrames })}
    />
  );
}

registerRoot(Root);
