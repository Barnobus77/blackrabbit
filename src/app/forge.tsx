import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Text, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { Description, Input, Label, TextField, useThemeColor } from 'heroui-native';

import { Button } from 'heroui-native';
import { Pressable, pressHaptic } from '@/components/pressable';
import { StrikeMoment } from '@/features/forge/components/strike-moment';
import { SUGGESTED_BRIEFS } from '@/features/forge/data/suggestions';
import { useForgeStore } from '@/features/forge/store/forge-store';
import type { Temperament } from '@/features/forge/types/bot';

const TEMPERAMENTS: Temperament[] = ['Blunt', 'Warm', 'Wry', 'Clinical', 'Theatrical'];

function monogram(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '·';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export default function ForgeScreen() {
  const router = useRouter();
  const forgeBot = useForgeStore((s) => s.forgeBot);

  const [name, setName] = useState('');
  const [brief, setBrief] = useState('');
  const [temperament, setTemperament] = useState<Temperament>('Warm');
  const [struck, setStruck] = useState<string | null>(null);

  const accent = useThemeColor('accent');
  const accentForeground = useThemeColor('accent-foreground');

  const canStrike = name.trim().length > 1 && brief.trim().length > 10;

  function strike() {
    if (!canStrike) return;
    pressHaptic();
    const id = forgeBot({
      name,
      temperament,
      brief,
      monogram: monogram(name),
    });
    setStruck(id);
  }

  if (struck) {
    return (
      <StrikeMoment
        name={name.trim()}
        monogram={monogram(name)}
        onDone={() => router.replace(`/bot/${struck}`)}
      />
    );
  }

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-background">
      <KeyboardAwareScrollView
        contentContainerClassName="px-5 pt-safe-offset-2 pb-safe-offset-4 gap-6"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center justify-between">
          <Pressable onPress={() => router.back()} className="h-11 w-11 items-center justify-center">
            <Ionicons name="chevron-down" size={22} color={accent} />
          </Pressable>
          <Text className="text-xs font-bold uppercase tracking-widest text-muted">The bench</Text>
          <View className="h-11 w-11" />
        </View>

        <View className="gap-1">
          <Text className="text-3xl font-extrabold tracking-tight text-foreground">
            Strike a bot
          </Text>
          <Text className="text-sm leading-5 text-muted">
            Give it a name, a way of talking, and what it knows. It keeps all three.
          </Text>
        </View>

        <TextField>
          <Label>Name</Label>
          <Input
            placeholder="Anvil, Lantern, Mr. Glass…"
            value={name}
            onChangeText={setName}
            maxLength={40}
            className="leading-none"
          />
        </TextField>

        <View className="gap-2.5">
          <Text className="text-sm font-semibold text-foreground">How it talks</Text>
          <View className="flex-row flex-wrap gap-2">
            {TEMPERAMENTS.map((option) => {
              const selected = option === temperament;
              return (
                <Pressable
                  key={option}
                  onPress={() => setTemperament(option)}
                  className={`rounded-full border px-4 py-2.5 ${
                    selected ? 'border-accent bg-accent' : 'border-border bg-surface'
                  }`}>
                  <Text
                    className={`text-sm font-semibold ${
                      selected ? 'text-accent-foreground' : 'text-foreground'
                    }`}>
                    {option}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <TextField>
          <Label>What it knows</Label>
          <Input
            placeholder="A blunt engineer who finds the flaw in my plans…"
            value={brief}
            onChangeText={setBrief}
            multiline
            numberOfLines={5}
            maxLength={600}
            className="min-h-28 py-3"
            textAlignVertical="top"
          />
          <Description>{brief.length}/600 — the more specific, the more it sounds like itself.</Description>
        </TextField>

        <View className="gap-2.5">
          <Text className="text-sm font-semibold text-foreground">Or start from a sketch</Text>
          <View className="gap-2">
            {SUGGESTED_BRIEFS.map((idea) => (
              <Pressable
                key={idea.name}
                onPress={() => {
                  setName(idea.name);
                  setBrief(idea.brief);
                  setTemperament(idea.temperament);
                }}
                className="rounded-xl border border-border bg-surface p-3.5">
                <Text className="text-sm font-semibold text-foreground">{idea.name}</Text>
                <Text className="text-xs text-muted" numberOfLines={1}>
                  {idea.blurb}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Button
          size="lg"
          isDisabled={!canStrike}
          onPress={strike}
          accessibilityLabel="Strike the hammer">
          <Ionicons name="hammer" size={18} color={accentForeground} />
          <Button.Label>Strike the hammer</Button.Label>
        </Button>
      </KeyboardAwareScrollView>
    </KeyboardAvoidingView>
  );
}
