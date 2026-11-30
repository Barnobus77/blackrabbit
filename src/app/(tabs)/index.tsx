import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Button, useThemeColor } from 'heroui-native';

import { Card } from '@/components/card';
import { pressHaptic } from '@/components/pressable';
import { BotPlate } from '@/features/forge/components/bot-plate';
import { useForgeStore } from '@/features/forge/store/forge-store';
import { enterStaggered } from '@/lib/motion';

export default function BenchScreen() {
  const router = useRouter();
  const bots = useForgeStore((s) => s.bots);
  const lastOpenedID = useForgeStore((s) => s.lastOpenedID);
  const background = useThemeColor('background');
  const accentForeground = useThemeColor('accent-foreground');

  // NativeTabs mounts tabs off-screen, so a mount-time entrance plays unseen. Rows
  // mount on first focus, play the stagger once, then stay.
  const [revealed, setRevealed] = useState(false);
  useFocusEffect(
    useCallback(() => {
      setRevealed(true);
    }, []),
  );

  const lines = bots.reduce((total, bot) => total + bot.messages.length, 0);
  const liveID = lastOpenedID && bots.some((b) => b.id === lastOpenedID) ? lastOpenedID : bots[0]?.id;

  return (
    <View className="flex-1" style={{ backgroundColor: background }}>
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pt-safe-offset-2 pb-safe-offset-22 gap-5"
        showsVerticalScrollIndicator={false}>
        <View className="gap-1">
          <Text className="text-3xl font-extrabold tracking-tight text-foreground">the forge</Text>
          <Text className="text-sm text-muted">
            {bots.length === 0
              ? 'Your bench is bare.'
              : `${bots.length} ${bots.length === 1 ? 'bot' : 'bots'} · ${lines} ${
                  lines === 1 ? 'line' : 'lines'
                } traded`}
          </Text>
        </View>

        {bots.length === 0 ? (
          <Card>
            <View className="items-start gap-3">
              <Ionicons name="hammer-outline" size={28} color={accentForeground} />
              <Text className="text-lg font-bold text-foreground">Nothing forged yet</Text>
              <Text className="text-base leading-6 text-muted">
                A bot is a name, a temperament and whatever you want it to know. Forge your first
                one and it starts talking in its own voice.
              </Text>
              <Button
                onPress={() => {
                  pressHaptic();
                  router.push('/forge');
                }}>
                <Button.Label>Strike your first bot</Button.Label>
              </Button>
            </View>
          </Card>
        ) : null}

        {revealed
          ? bots.map((bot, index) => (
              <Animated.View key={bot.id} entering={enterStaggered(index)}>
                <BotPlate
                  bot={bot}
                  live={bot.id === liveID}
                  onPress={() => router.push(`/bot/${bot.id}`)}
                />
              </Animated.View>
            ))
          : null}
      </ScrollView>

      {bots.length > 0 ? (
        <View className="absolute inset-x-0 bottom-safe-offset-20 items-center px-5">
          <Button
            size="lg"
            className="w-full"
            onPress={() => {
              pressHaptic();
              router.push('/forge');
            }}>
            <Ionicons name="hammer" size={18} color={accentForeground} />
            <Button.Label>Strike a new bot</Button.Label>
          </Button>
        </View>
      ) : null}
    </View>
  );
}
