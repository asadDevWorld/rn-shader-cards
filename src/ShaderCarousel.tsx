import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { ShaderCanvas } from './ShaderCanvas';
import { shaderList, type ShaderEffect } from './shaders';
import { useShaderClock } from './useShaderClock';

export type ShaderCarouselHapticEvent = 'select';

export interface ShaderCarouselItemInfo {
  item: ShaderEffect;
  index: number;
}

export interface ShaderCarouselProps {
  /** Effects to show, one card each. Defaults to the five built-in effects. */
  data?: ShaderEffect[];
  /** Content drawn over each card's shader. Defaults to the effect's name and tagline. */
  renderItem?: (info: ShaderCarouselItemInfo) => ReactNode;
  /** Called when a card is tapped. */
  onSelect?: (item: ShaderEffect, index: number) => void;
  /** Called on a card tap, before `onSelect`. Wire your haptics library here. */
  haptics?: (event: ShaderCarouselHapticEvent) => void;
  /** Shared clock for every card. Defaults to an own clock. */
  time?: SharedValue<number>;
  /** Stops the carousel's own clock. Ignored when `time` is passed. */
  paused?: boolean;
  /** Card width. Default `300`. */
  cardWidth?: number;
  /** Card height. Default `420`. */
  cardHeight?: number;
  /** Gap between cards. Default `16`. */
  spacing?: number;
  style?: StyleProp<ViewStyle>;
}

/** A snapping carousel of live shader cards that tilt in 3D and reflect below. */
export function ShaderCarousel({
  data = shaderList,
  renderItem,
  onSelect,
  haptics,
  time,
  paused = false,
  cardWidth = 300,
  cardHeight = 420,
  spacing = 16,
  style,
}: ShaderCarouselProps) {
  const { width: screen } = useWindowDimensions();
  const ownTime = useShaderClock({ paused: paused || time !== undefined });
  const clock = time ?? ownTime;
  const step = cardWidth + spacing;
  const side = (screen - cardWidth) / 2;
  const x = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      x.value = e.contentOffset.x;
    },
  });
  return (
    <Animated.ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={step}
      decelerationRate="fast"
      onScroll={onScroll}
      scrollEventThrottle={16}
      style={style}
      contentContainerStyle={[
        styles.content,
        { paddingHorizontal: side, gap: spacing },
      ]}
    >
      {data.map((shader, i) => (
        <Card
          key={shader.id}
          shader={shader}
          index={i}
          x={x}
          step={step}
          width={cardWidth}
          height={cardHeight}
          time={clock}
          renderItem={renderItem}
          onPress={() => {
            haptics?.('select');
            onSelect?.(shader, i);
          }}
        />
      ))}
    </Animated.ScrollView>
  );
}

interface CardProps {
  shader: ShaderEffect;
  index: number;
  x: SharedValue<number>;
  step: number;
  width: number;
  height: number;
  time: SharedValue<number>;
  renderItem?: (info: ShaderCarouselItemInfo) => ReactNode;
  onPress: () => void;
}

function Card({
  shader,
  index,
  x,
  step,
  width,
  height,
  time,
  renderItem,
  onPress,
}: CardProps) {
  const input = [(index - 1) * step, index * step, (index + 1) * step];

  const cardStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 1000 },
      {
        rotateY: `${interpolate(x.value, input, [25, 0, -25], Extrapolation.CLAMP)}deg`,
      },
      {
        scale: interpolate(x.value, input, [0.9, 1, 0.9], Extrapolation.CLAMP),
      },
    ],
  }));
  const reflectionStyle = useAnimatedStyle(() => ({
    opacity: interpolate(x.value, input, [0.1, 0.35, 0.1], Extrapolation.CLAMP),
    transform: [
      { perspective: 1000 },
      {
        rotateY: `${interpolate(x.value, input, [25, 0, -25], Extrapolation.CLAMP)}deg`,
      },
      { scaleY: -0.6 },
      {
        scale: interpolate(x.value, input, [0.9, 1, 0.9], Extrapolation.CLAMP),
      },
    ],
  }));

  const size = { width, height };
  return (
    <View style={{ width, height: height + height * 0.6 + 8 }}>
      <Animated.View style={[styles.card, size, cardStyle]}>
        <Pressable
          onPress={onPress}
          style={StyleSheet.absoluteFill}
          accessibilityRole="button"
          accessibilityLabel={`${shader.name} shader`}
        >
          <ShaderCanvas
            effect={shader}
            width={width}
            height={height}
            time={time}
          />
          {renderItem ? (
            renderItem({ item: shader, index })
          ) : (
            <View style={styles.caption}>
              <Text style={styles.name}>{shader.name}</Text>
              <Text style={styles.tagline}>{shader.tagline}</Text>
            </View>
          )}
        </Pressable>
      </Animated.View>
      <Animated.View
        style={[
          styles.card,
          size,
          styles.reflection,
          { top: height + 8 },
          reflectionStyle,
        ]}
        pointerEvents="none"
      >
        <ShaderCanvas
          effect={shader}
          width={width}
          height={height}
          time={time}
        />
        <View style={styles.reflectionFade} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingVertical: 20 },
  card: { borderRadius: 26, overflow: 'hidden', backgroundColor: '#111' },
  reflection: { position: 'absolute' },
  reflectionFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(7,8,11,0.35)',
  },
  caption: { position: 'absolute', left: 20, right: 20, bottom: 20 },
  name: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.4,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowRadius: 8,
  },
  tagline: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginTop: 2 },
});
