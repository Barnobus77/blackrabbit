import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { useThemeColor } from 'heroui-native';

import { Card } from '@/components/card';
import { Pressable } from '@/components/pressable';
import { SPARKS } from '@/features/forge/data/sparks';
import { useForgeStore } from '@/features/forge/store/forge-store';
import type { Spark } from '@/features/forge/types/bot';

/** The gallery: starter characters. Forging one puts a copy on the bench; the spark stays. */
export default function SparksScreen() {
  const router = useRouter();
  const bots = useForgeStore((s) => s.bots);
  const forgeBot = useForgeStore((s) => s.forgeBot);

  const accent = useThemeColor('accent');
  const accentForeground = useThemeColor('accent-foreground');

  function forge(spark: Spark) {
    const id = forgeBot({
      name: spark.name,
      temperament: spark.temperament,
      brief: spark.brief,
      monogram: spark.monogram,
      sparkID: spark.id,
    });
    router.push(`/bot/${id}`);
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="px-5 pt-safe-offset-2 pb-safe-offset-22 gap-4"
      showsVerticalScrollIndicator={false}>
      <View className="gap-1 pb-1">
        <Text className="text-3xl font-extrabold tracking-tight text-foreground">sparks</Text>
        <Text className="text-sm leading-5 text-muted">
          Whole characters you can strike in one tap. Forge one and it lands on your bench, ready
          to talk in its own voice.
        </Text>
      </View>

      {SPARKS.map((spark) => {
        const onBench = bots.some((b) => b.sparkID === spark.id);
        return (
          <Pressable key={spark.id} onPress={() => forge(spark)}>
            <Card>
              <View className="flex-row items-center gap-3.5">
                <View
                  className={`h-12 w-12 items-center justify-center rounded-xl ${
                    onBench ? 'bg-surface-tertiary' : 'bg-accent'
                  }`}>
                  <Text
                    className={`text-sm font-black tracking-widest ${
                      onBench ? 'text-foreground' : 'text-accent-foreground'
                    }`}>
                    {spark.monogram}
                  </Text>
                </View>
                <View className="flex-1 gap-1">
                  <View className="flex-row items-center gap-2">
                    <Text className="flex-shrink text-base font-bold text-foreground" numberOfLines={1}>
                      {spark.name}
                    </Text>
                    <Text className="text-[10px] font-bold uppercase tracking-wider text-muted">
                      {spark.temperament}
                    </Text>
                  </View>
                  <Text className="text-sm leading-5 text-muted" numberOfLines={2}>
                    {spark.use}
                  </Text>
                  {onBench ? (
                    <Text className="text-[11px] font-semibold uppercase tracking-wider text-quench">
                      Already on your bench
                    </Text>
                  ) : null}
                </View>
                <Ionicons name="add-circle" size={24} color={accent} />
              </View>
            </Card>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
