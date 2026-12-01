# rn-shader-cards

[![npm](https://img.shields.io/npm/v/@asaddevworld/shader-cards)](https://www.npmjs.com/package/@asaddevworld/shader-cards)

Five live Skia shaders for React Native, plus the pieces to show them: a canvas that draws any effect, a frame clock on the UI thread, and a 3D card carousel. Aurora, plasma, fractal glass, a Fibonacci spiral and metaballs, all written as SkSL runtime effects. Scroll the carousel and the cards tilt with a mirrored reflection; drive the four uniforms of each effect from React state or straight from a shared value.



<a href="https://github.com/asadDevWorld/rn-shader-cards/blob/main/docs/demo.mp4"><img src="https://raw.githubusercontent.com/asadDevWorld/rn-shader-cards/main/docs/demo.gif" width="300" alt="rn-shader-cards demo" /></a>



_Demo recorded on the iOS Simulator from the example app, shown at 2.5x speed. Full video: [docs/demo.mp4](docs/demo.mp4)._

## Install

```bash
npm install @asaddevworld/shader-cards @shopify/react-native-skia react-native-reanimated react-native-worklets
```

With Expo:

```bash
npx expo install @asaddevworld/shader-cards @shopify/react-native-skia react-native-reanimated react-native-worklets
```

Requires React Native 0.76 or newer, Skia 2 and Reanimated 4. Follow their installation guides once (Babel plugin for Worklets).

## Usage

A carousel of the five built-in effects:

```tsx
import { ShaderCarousel } from '@asaddevworld/shader-cards';

<ShaderCarousel onSelect={(effect) => navigation.navigate('Shader', { id: effect.id })} />
```

One effect in a canvas of any size:

```tsx
import { ShaderCanvas, shaders } from '@asaddevworld/shader-cards';

<ShaderCanvas effect={shaders.aurora} width={320} height={200} params={[1.2, 1.4, 0.3, 0.6]} />
```

Tune the uniforms on the UI thread with a shared value, and keep several canvases in step with one clock:

```tsx
import { useSharedValue } from 'react-native-reanimated';
import { ShaderCanvas, defaultParams, shaders, useShaderClock } from '@asaddevworld/shader-cards';

function Tuner({ paused }: { paused: boolean }) {
  const time = useShaderClock({ paused });
  const params = useSharedValue(defaultParams(shaders.metaballs));
  // A slider gesture can write params.value = [...] without a re-render.
  return <ShaderCanvas effect={shaders.metaballs} width={360} height={420} time={time} params={params} />;
}
```

Your own effect, using the shared header (`resolution`, `time`, `u0` to `u3`, `hash`, `noise`, `fbm`, `palette`):

```tsx
import { createShaderEffect } from '@asaddevworld/shader-cards';

const ripples = createShaderEffect({
  id: 'ripples',
  name: 'Ripples',
  tagline: 'Rings from the centre',
  sksl: `
half4 main(float2 pos) {
  float d = length(pos / resolution - 0.5);
  return half4(palette(sin(d * 40.0 - time * u0) * 0.5, u1, u2), 1.0);
}`,
  params: [
    { key: 'u0', label: 'Speed', min: 0, max: 4, default: 2 },
    { key: 'u1', label: 'Hue A', min: 0, max: 1, default: 0.2 },
    { key: 'u2', label: 'Hue B', min: 0, max: 1, default: 0.7 },
  ],
});
```

## API

### `ShaderCanvas`

| prop | type | default | description |
|---|---|---|---|
| `effect` | `ShaderEffect` | required | The effect to draw, for example `shaders.plasma`. |
| `width` | `number` | required | Canvas width. Passed to the shader as `resolution.x`. |
| `height` | `number` | required | Canvas height. Passed to the shader as `resolution.y`. |
| `params` | `number[] \| SharedValue<number[]>` | effect defaults | Values for `u0` to `u3`. A shared value updates the uniforms without re-rendering. |
| `time` | `SharedValue<number>` | own clock | Time in seconds. Share one clock to keep canvases in sync. |
| `paused` | `boolean` | `false` | Stops the canvas's own clock. Ignored when `time` is passed. |
| `style` | `ViewStyle` | | Canvas style. |

### `ShaderCarousel`

| prop | type | default | description |
|---|---|---|---|
| `data` | `ShaderEffect[]` | `shaderList` | Effects to show, one card each. |
| `renderItem` | `({ item, index }) => ReactNode` | name and tagline | Content drawn over each card's shader. |
| `onSelect` | `(item, index) => void` | | Called when a card is tapped. |
| `haptics` | `(event: 'select') => void` | | Called on a card tap, before `onSelect`. Wire `expo-haptics` or any haptics library here. |
| `time` | `SharedValue<number>` | own clock | Shared clock for every card. |
| `paused` | `boolean` | `false` | Stops the carousel's own clock. Ignored when `time` is passed. |
| `cardWidth` | `number` | `300` | Card width. |
| `cardHeight` | `number` | `420` | Card height. |
| `spacing` | `number` | `16` | Gap between cards. |
| `style` | `ViewStyle` | | Scroll view style. |

Cards snap one at a time; scroll position drives rotateY (±25 degrees), scale (0.9 to 1) and the reflection's opacity.

### `useShaderClock({ paused })`

Returns a `SharedValue<number>` of seconds since mount, advanced every frame on the UI thread. `paused` stops it where it is and it resumes from the same time.

### Effects

| export | name | `u0` | `u1` | `u2` | `u3` |
|---|---|---|---|---|---|
| `shaders.aurora` | Aurora | Speed 0 to 2 | Intensity 0.2 to 2 | Hue A 0 to 1 | Hue B 0 to 1 |
| `shaders.plasma` | Plasma | Speed 0 to 3 | Scale 0.5 to 4 | Hue A 0 to 1 | Hue B 0 to 1 |
| `shaders.fractalGlass` | Fractal glass | Speed 0 to 2 | Detail 0.3 to 3 | Refraction 0 to 3 | Hue 0 to 1 |
| `shaders.fibonacci` | Fibonacci | Speed 0 to 2 | Count 0.2 to 1.2 | Pulse 0 to 2 | Hue 0 to 1 |
| `shaders.metaballs` | Metaballs | Speed 0 to 3 | Size 0.3 to 3 | Threshold 0.5 to 4 | Hue 0 to 1 |

Each effect is also exported on its own (`aurora`, `plasma`, `fractalGlass`, `fibonacci`, `metaballs`), and `shaderList` holds all five in carousel order.

`ShaderEffect` has `id`, `name`, `tagline`, `source` (the full SkSL), `params` (`{ key, label, min, max, default }[]`, so you can build sliders from it) and `runtimeEffect` (the compiled `SkRuntimeEffect`, compiled on first use).

| helper | description |
|---|---|
| `createShaderEffect({ id, name, tagline, sksl, params })` | Builds an effect from SkSL that defines `half4 main(float2 pos)`. It is appended to `SHADER_HEADER`. |
| `defaultParams(effect)` | The effect's default values, in uniform order. |
| `SHADER_HEADER` | The shared SkSL header: uniforms, `hash`, `noise`, `fbm` and a cosine `palette(t, hueA, hueB)`. |

## Run the example

```bash
yarn
yarn example ios
```

The example is the original showcase: the carousel, and a playground per effect with pan-driven sliders that write straight into the uniform array, plus a reset button.

## Credits

Inspired by the shader demos by Enzo Mangano at reactiive.io. Shaders and code written from scratch for this package.

## License

MIT © Asad Ali
