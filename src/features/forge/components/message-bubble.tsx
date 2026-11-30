import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { durations, easings } from '@/lib/motion';
import type { Message } from '@/features/forge/types/bot';

interface MessageBubbleProps {
  message: Message;
  monogram: string;
  name: string;
}

/** The bot has been asked something and nothing has arrived yet: the plate is quenching. */
function Quench() {
  const pulse = useSharedValue(0.35);

  useEffect(() => {
    pulse.set(withRepeat(withTiming(1, { duration: durations.gentle, easing: easings.move }), -1, true));
    return () => pulse.set(1);
  }, [pulse]);

  const style = useAnimatedStyle(() => ({ opacity: pulse.get() }));

  return (
    <Animated.View style={style}>
      <Text className="text-sm font-semibold tracking-widest text-quench">•••</Text>
    </Animated.View>
  );
}

/** One turn of the conversation. The person's own lines carry the ember. */
export function MessageBubble({ message, monogram, name }: MessageBubbleProps) {
  if (message.role === 'user') {
    return (
      <View className="items-end">
        <View className="max-w-[85%] rounded-2xl rounded-br-md bg-accent px-4 py-3">
          <Text className="text-base leading-6 text-accent-foreground">{message.text}</Text>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-row items-start gap-3">
      <View className="h-7 w-7 items-center justify-center rounded-md bg-surface-tertiary">
        <Text className="text-[10px] font-black tracking-wider text-foreground">{monogram}</Text>
      </View>
      <View className="max-w-[85%] flex-1 gap-1">
        <Text className="text-[11px] font-bold uppercase tracking-widest text-muted">{name}</Text>
        {message.text ? (
          <Text className="text-base leading-6 text-foreground">{message.text}</Text>
        ) : (
          <Quench />
        )}
      </View>
    </View>
  );
}
