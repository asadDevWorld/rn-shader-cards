import { useEffect } from 'react';
import {
  useFrameCallback,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';

export interface ShaderClockOptions {
  /** Stops the clock where it is. It resumes from the same time. Default `false`. */
  paused?: boolean;
}

/** Seconds since mount, advanced every frame on the UI thread. */
export function useShaderClock({
  paused = false,
}: ShaderClockOptions = {}): SharedValue<number> {
  const time = useSharedValue(0);
  const frame = useFrameCallback((info) => {
    time.value += (info.timeSincePreviousFrame ?? 16) / 1000;
  }, !paused);
  useEffect(() => {
    frame.setActive(!paused);
  }, [frame, paused]);
  return time;
}
