import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Presets } from 'react-native-pulsar';

import { Card } from '@/components/card';
import { durations, timing } from '@/lib/motion';

const HOLD_MS = 1400;

interface TemperedMomentProps {
  name: string;
  monogram: string;
  onDone: () => void;
}

/**
 * The app's one celebration: a bot that has traded ten lines is tempered. It rises over
 * the conversation on its own, then leaves. Non-blocking, and it fires once.
 */
export function TemperedMoment({ name, monogram, onDone }: TemperedMomentProps) {
  const shown = useSharedValue(0);

  useEffect(() => {
    Presets.System.notificationSuccess();
    shown.set(withTiming(1, timing.enter));
    const fadeID = setTimeout(() => shown.set(withTiming(0, timing.exit)), HOLD_MS);
    const doneID = setTimeout(onDone, HOLD_MS + durations.fast);
    return () => {
      clearTimeout(fadeID);
      clearTimeout(doneID);
    };
  }, [onDone, shown]);

  const style = useAnimatedStyle(() => ({
    opacity: shown.get(),
    transform: [{ translateY: (1 - shown.get()) * -6 }],
  }));

  return (
    <Animated.View style={style} pointerEvents="none" className="px-5 pb-2">
      <Card>
        <View className="flex-row items-center gap-3">
          <View className="h-9 w-9 items-center justify-center rounded-lg bg-quench">
            <Text className="text-sm font-black tracking-widest text-background">{monogram}</Text>
          </View>
          <View className="flex-1 gap-0.5">
            <Text className="text-[11px] font-bold uppercase tracking-widest text-quench">
              Tempered
            </Text>
            <Text className="text-sm leading-5 text-muted">
              {name} has traded ten lines. It holds an edge now.
            </Text>
          </View>
        </View>
      </Card>
    </Animated.View>
  );
}
