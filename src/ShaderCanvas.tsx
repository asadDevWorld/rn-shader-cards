import { useMemo } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Canvas, Fill, Shader } from '@shopify/react-native-skia';
import {
  isSharedValue,
  useDerivedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { defaultParams, type ShaderEffect } from './shaders';
import { useShaderClock } from './useShaderClock';

export interface ShaderCanvasProps {
  /** The effect to draw, for example `shaders.aurora`. */
  effect: ShaderEffect;
  width: number;
  height: number;
  /**
   * Values for `u0` to `u3`. A plain array or a shared value; a shared value updates the
   * uniforms on the UI thread without re-rendering. Defaults to the effect's defaults.
   */
  params?: number[] | SharedValue<number[]>;
  /** Time in seconds. Pass one clock to keep several canvases in sync. Defaults to an own clock. */
  time?: SharedValue<number>;
  /** Stops the canvas's own clock. Ignored when `time` is passed; pause that clock instead. */
  paused?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Fills a canvas with a runtime effect driven by time and four tunable values. */
export function ShaderCanvas({
  effect,
  width,
  height,
  params,
  time,
  paused = false,
  style,
}: ShaderCanvasProps) {
  const ownTime = useShaderClock({ paused: paused || time !== undefined });
  const clock = time ?? ownTime;
  const defaults = useMemo(() => defaultParams(effect), [effect]);
  const shared = isSharedValue<number[]>(params) ? params : undefined;
  const fixed = shared
    ? defaults
    : ((params as number[] | undefined) ?? defaults);
  const uniforms = useDerivedValue(() => {
    const values = shared ? shared.value : fixed;
    return {
      resolution: [width, height],
      time: clock.value,
      u0: values[0] ?? 0,
      u1: values[1] ?? 0,
      u2: values[2] ?? 0,
      u3: values[3] ?? 0,
    };
  });
  return (
    <Canvas style={[{ width, height }, style]} pointerEvents="none">
      <Fill>
        <Shader source={effect.runtimeEffect} uniforms={uniforms} />
      </Fill>
    </Canvas>
  );
}
