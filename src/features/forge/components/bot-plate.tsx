import { Text, View } from 'react-native';

import { Card } from '@/components/card';
import { Pressable } from '@/components/pressable';
import type { Bot } from '@/features/forge/types/bot';

interface BotPlateProps {
  bot: Bot;
  /** The plate the user talked to most recently keeps the ember lit. */
  live: boolean;
  onPress: () => void;
}

function lastLine(bot: Bot): string {
  const last = bot.messages[bot.messages.length - 1];
  if (last) return last.role === 'user' ? `You: ${last.text}` : last.text;
  return bot.greeting || 'A fresh plate, still warm.';
}

/**
 * A bot's plate: its struck monogram on a cooled-steel face, its name, temperament and
 * where the conversation left off. The most recently opened plate carries the ember.
 */
export function BotPlate({ bot, live, onPress }: BotPlateProps) {
  return (
    <Pressable onPress={onPress}>
      <Card>
        <View className="flex-row items-center gap-3.5">
          <View
            className={`h-14 w-14 items-center justify-center rounded-xl ${
              live ? 'bg-accent' : 'bg-surface-tertiary'
            }`}>
            <Text
              className={`text-lg font-black tracking-widest ${
                live ? 'text-accent-foreground' : 'text-foreground'
              }`}>
              {bot.monogram}
            </Text>
          </View>

          <View className="flex-1 gap-1">
            <View className="flex-row items-center gap-2">
              <Text className="flex-shrink text-lg font-bold text-foreground" numberOfLines={1}>
                {bot.name}
              </Text>
              {bot.tempered ? (
                <View className="rounded-md bg-surface-tertiary px-1.5 py-0.5">
                  <Text className="text-[10px] font-bold uppercase tracking-wider text-quench">
                    Tempered
                  </Text>
                </View>
              ) : null}
            </View>
            <Text className="text-xs font-semibold uppercase tracking-wide text-muted">
              {bot.temperament}
              {bot.messages.length === 0
                ? ' · not spoken yet'
                : ` · ${bot.messages.length} ${bot.messages.length === 1 ? 'line' : 'lines'}`}
            </Text>
            <Text className="text-sm leading-5 text-muted" numberOfLines={2}>
              {lastLine(bot)}
            </Text>
          </View>
        </View>
      </Card>
    </Pressable>
  );
}
