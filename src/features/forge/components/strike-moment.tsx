import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Presets } from 'react-native-pulsar';

import { HeatRamp } from '@/constants/theme';
import { durations, easings } from '@/lib/motion';

/** The hammer lands here, in ms from the overlay opening. */
const IMPACT_AT = 300;
/** The plate then cools from white-hot to the bot's steel face. */
const COOL_MS = 520;
const TOTAL_MS = IMPACT_AT + COOL_MS + 200;

interface StrikeMomentProps {
  name: string;
  monogram: string;
  onDone: () => void;
}

/**
 * The Strike: a graphite plate holds a white-hot core. The core swells, the name
 * strikes in with a success haptic, and the plates cools from white through ember to
 * steel as it settles. Plays once, then hands off to the new bot's conversation.
 */
export function StrikeMoment({ name, monogram, onDone }: StrikeMomentProps) {
  const reduced = useReducedMotion();
  // 0 = cold steel, 1 = white-hot.
  const heat = useSharedValue(0);
  const nameIn = useSharedValue(0);

  useEffect(() => {
    if (reduced) {
      Presets.System.notificationSuccess();
      const short = setTimeout(onDone, durations.gentle);
      return () => clearTimeout(short);
    }

    heat.set(
      withTiming(1, { duration: IMPACT_AT, easing: easings.enter }, () => {
        // The strike lands: name in, haptic, then the cool begins.
        nameIn.set(withTiming(1, { duration: durations.base, easing: easings.enter }));
        Presets.System.notificationSuccess();
        heat.set(withTiming(0, { duration: COOL_MS, easing: easings.move }));
      }),
    );
    const out = setTimeout(onDone, TOTAL_MS);
    return () => clearTimeout(out);
  }, [reduced, heat, nameIn, onDone]);

  const coreStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      heat.get(),
      [0, 0.45, 1],
      [HeatRamp.cold, HeatRamp.ember, HeatRamp.white],
    ),
    transform: [{ scale: 0.88 + heat.get() * 0.26 }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: heat.get() * 0.5,
    transform: [{ scale: 1 + heat.get() * 0.4 }],
  }));

  const nameStyle = useAnimatedStyle(() => ({
    opacity: nameIn.get(),
    transform: [{ translateY: (1 - nameIn.get()) * 10 }],
  }));

  return (
    <View className="flex-1 items-center justify-center gap-8 bg-background px-8">
      <View className="items-center justify-center">
        <Animated.View
          style={glowStyle}
          className="absolute h-44 w-44 rounded-full bg-accent"
        />
        <Animated.View style={coreStyle} className="h-32 w-32 items-center justify-center rounded-3xl">
          <Text className="text-4xl font-black tracking-widest text-foreground">{monogram}</Text>
        </Animated.View>
      </View>
      <Animated.View style={nameStyle} className="items-center gap-2">
        <Text className="text-center text-2xl font-extrabold tracking-tight text-foreground">
          {name}
        </Text>
        <Text className="text-sm text-muted">Forged. It is on your bench.</Text>
      </Animated.View>
    </View>
  );
}
