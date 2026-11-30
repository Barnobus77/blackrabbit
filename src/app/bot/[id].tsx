import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { useThemeColor } from 'heroui-native';

import { Pressable, pressHaptic } from '@/components/pressable';
import { MessageBubble } from '@/features/forge/components/message-bubble';
import { TemperedMoment } from '@/features/forge/components/tempered-moment';
import { useBotChat } from '@/features/forge/hooks/use-bot-chat';
import { useBotGreeting } from '@/features/forge/hooks/use-bot-greeting';
import { useAiStatusStore } from '@/features/forge/store/ai-status-store';
import { useForgeStore } from '@/features/forge/store/forge-store';
import { confirmDelete } from '@/lib/confirm';

export default function BotScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const bot = useForgeStore((s) => s.bots.find((b) => b.id === id));
  const openBot = useForgeStore((s) => s.openBot);
  const removeBot = useForgeStore((s) => s.removeBot);

  const accent = useThemeColor('accent');
  const accentForeground = useThemeColor('accent-foreground');
  const muted = useThemeColor('muted');
  const border = useThemeColor('border');
  const surface = useThemeColor('surface');
  const foreground = useThemeColor('foreground');

  const paused = useAiStatusStore((s) => s.paused);

  const [draft, setDraft] = useState('');
  const scroller = useRef<ScrollView>(null);

  const { thinking, error, send, retry, temperedNow, clearTempered } = useBotChat(bot);
  const greetingState = useBotGreeting(bot);

  useEffect(() => {
    if (id) openBot(id);
  }, [id, openBot]);

  if (!bot) {
    return (
      <View className="flex-1 items-center justify-center gap-3 bg-background px-5">
        <Text className="text-lg font-bold text-foreground">This plate is gone</Text>
        <Text className="text-center text-base text-muted">
          The bot was removed from your bench.
        </Text>
        <Pressable onPress={() => router.back()} className="rounded-full bg-accent px-5 py-3">
          <Text className="font-semibold text-accent-foreground">Back to the forge</Text>
        </Pressable>
      </View>
    );
  }

  function submit() {
    const text = draft.trim();
    if (!text || thinking) return;
    setDraft('');
    send(text);
  }

  function askDelete() {
    confirmDelete({
      title: `Retire ${bot?.name}?`,
      message: 'Its plate and every line you traded leave the bench. This cannot be undone.',
      confirmLabel: 'Retire',
      onConfirm: () => {
        if (!bot) return;
        removeBot(bot.id);
        router.back();
      },
    });
  }

  const lines = bot.messages.length;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className="flex-1 bg-background">
      <View className="gap-1 px-5 pb-3 pt-safe-offset-2">
        <View className="flex-row items-center justify-between">
          <Pressable
            onPress={() => router.back()}
            accessibilityLabel="Back to the forge"
            className="-ml-1 h-11 w-11 items-center justify-center">
            <Ionicons name="chevron-back" size={24} color={accent} />
          </Pressable>
          <View className="flex-row items-center gap-1">
            <Pressable
              onPress={askDelete}
              accessibilityLabel={`Retire ${bot.name}`}
              className="h-11 w-11 items-center justify-center">
              <Ionicons name="trash-outline" size={19} color={muted} />
            </Pressable>
          </View>
        </View>

        <View className="flex-row items-center gap-3">
          <View className="h-11 w-11 items-center justify-center rounded-xl bg-accent">
            <Text className="text-base font-black tracking-widest text-accent-foreground">
              {bot.monogram}
            </Text>
          </View>
          <View className="flex-1 gap-0.5">
            <Text className="text-xl font-extrabold tracking-tight text-foreground" numberOfLines={1}>
              {bot.name}
            </Text>
            <Text className="text-xs font-semibold uppercase tracking-wide text-muted">
              {bot.temperament}
              {lines > 0 ? ` · ${lines} ${lines === 1 ? 'line' : 'lines'}` : ' · a fresh plate'}
              {bot.tempered ? ' · tempered' : ''}
            </Text>
          </View>
        </View>
      </View>

      <View className="h-px" style={{ backgroundColor: border }} />

      <ScrollView
        ref={scroller}
        className="flex-1"
        contentContainerClassName="px-5 py-4 gap-5"
        keyboardDismissMode="interactive"
        onContentSizeChange={() => scroller.current?.scrollToEnd({ animated: true })}
        showsVerticalScrollIndicator={false}>
        {bot.greeting ? (
          <MessageBubble
            message={{ id: 'greeting', role: 'bot', text: bot.greeting, at: bot.createdAt }}
            monogram={bot.monogram}
            name={bot.name}
          />
        ) : null}

        {lines === 0 && !bot.greeting && greetingState === 'writing' ? (
          <Text className="text-center text-sm text-muted">
            Forging the opening line in {bot.name}'s voice…
          </Text>
        ) : null}

        {bot.messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            monogram={bot.monogram}
            name={bot.name}
          />
        ))}

        {error && !paused ? (
          <View className="flex-row items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3">
            <Text className="flex-1 text-sm leading-5 text-muted">{error}</Text>
            <Pressable onPress={retry}>
              <Text className="text-sm font-semibold text-accent">Try again</Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>

      {temperedNow ? (
        <TemperedMoment name={bot.name} monogram={bot.monogram} onDone={clearTempered} />
      ) : null}

      {paused ? (
        <View className="gap-2 border-t border-border bg-surface px-5 py-3">
          <Text className="text-sm font-semibold text-foreground">
            {bot.name} cannot answer yet
          </Text>
          <Text className="text-sm leading-5 text-muted">
            The model has no credits left, so replies are paused. Add credits in Newly under
            Billing, then check again and it will pick up where you left off.
          </Text>
          <Pressable onPress={retry} className="items-start">
            <Text className="text-sm font-semibold text-accent">Check again</Text>
          </Pressable>
        </View>
      ) : null}

      <View
        className="flex-row items-end gap-2 border-t px-4 pt-3 pb-safe-offset-3"
        style={{ borderColor: border }}>
        <View
          className="flex-1 rounded-3xl border px-4 py-1"
          style={{ borderColor: border, backgroundColor: surface }}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder={`Say something to ${bot.name}…`}
            placeholderTextColor={muted}
            multiline
            maxLength={2000}
            style={{ color: foreground, maxHeight: 120, paddingVertical: 10, fontSize: 16 }}
            className="leading-none"
            onSubmitEditing={submit}
            submitBehavior="submit"
          />
        </View>
        <Pressable
          onPress={() => {
            pressHaptic();
            submit();
          }}
          isDisabled={!draft.trim() || thinking}
          accessibilityLabel="Send"
          className={`h-11 w-11 items-center justify-center rounded-full ${
            draft.trim() && !thinking ? 'bg-accent' : 'bg-surface-tertiary'
          }`}>
          <Ionicons
            name="arrow-up"
            size={20}
            color={draft.trim() && !thinking ? accentForeground : muted}
          />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
