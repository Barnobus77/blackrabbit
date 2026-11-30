import { useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';

import { Card } from '@/components/card';
import { ListRow } from '@/components/list-row';
import { Pressable } from '@/components/pressable';
import { Section } from '@/components/section';
import { ThemeToggleButton } from '@/components/theme-toggle-button';
import { useAuth } from '@/contexts/auth-context';
import { useForgeStore } from '@/features/forge/store/forge-store';
import { confirmDelete } from '@/lib/confirm';
import { Input, Label, TextField } from 'heroui-native';

export default function YouScreen() {
  const { user, signOut, deleteAccount } = useAuth();
  const bots = useForgeStore((s) => s.bots);
  const clearBench = useForgeStore((s) => s.clearBench);

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const lines = bots.reduce((total, bot) => total + bot.messages.length, 0);
  const tempered = bots.filter((b) => b.tempered).length;

  async function runDelete() {
    if (!password) return;
    setBusy(true);
    try {
      await deleteAccount(password);
      clearBench();
      setPassword('');
      setConfirmingDelete(false);
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'Could not delete the account.';
      Alert.alert('Account not deleted', message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="px-5 pt-safe-offset-2 pb-safe-offset-22 gap-6"
      showsVerticalScrollIndicator={false}>
      <View className="flex-row items-end justify-between gap-3">
        <View className="flex-1 gap-1">
          <Text className="text-3xl font-extrabold tracking-tight text-foreground">you</Text>
          <Text className="text-sm text-muted" numberOfLines={1}>
            {user?.email ?? 'Signed in'}
          </Text>
        </View>
        <ThemeToggleButton />
      </View>

      <Card>
        <View className="flex-row gap-3">
          <View className="flex-1 gap-1">
            <Text className="text-2xl font-black text-foreground">{bots.length}</Text>
            <Text className="text-xs font-semibold uppercase tracking-wide text-muted">
              {bots.length === 1 ? 'bot' : 'bots'}
            </Text>
          </View>
          <View className="w-px bg-border" />
          <View className="flex-1 gap-1">
            <Text className="text-2xl font-black text-foreground">{lines}</Text>
            <Text className="text-xs font-semibold uppercase tracking-wide text-muted">
              {lines === 1 ? 'line traded' : 'lines traded'}
            </Text>
          </View>
          <View className="w-px bg-border" />
          <View className="flex-1 gap-1">
            <Text className="text-2xl font-black text-quench">{tempered}</Text>
            <Text className="text-xs font-semibold uppercase tracking-wide text-muted">
              tempered
            </Text>
          </View>
        </View>
      </Card>

      <Section title="How it works">
        <Card>
          <Text className="text-base leading-6 text-foreground">
            ChatForge keeps your bots and their conversations on this phone. When you send a line,
            your bot's name, temperament, brief and the recent conversation go to the ChatForge
            server, which asks the model for the reply and streams it back. Nothing else is sent.
          </Text>
          <Text className="text-sm leading-5 text-muted">
            Model replies run on Newly AI. Your account only exists so the server knows who is
            asking.
          </Text>
        </Card>
      </Section>

      <Section title="Account">
        <Card list>
          <ListRow title="Email" subtitle={user?.email ?? '—'} />
          <ListRow
            title="Sign out"
            subtitle="Your bots stay on this phone for next time"
            onPress={() => void signOut()}
          />
        </Card>
      </Section>

      <Section title="Danger zone">
        {confirmingDelete ? (
          <Card>
            <Text className="text-base leading-6 text-foreground">
              Delete your account and everything tied to it. Your bots on this phone go too.
            </Text>
            <TextField>
              <Label>Confirm with your password</Label>
              <Input
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                placeholder="Password"
                className="leading-none"
                autoCapitalize="none"
              />
            </TextField>
            <View className="flex-row gap-3">
              <Pressable
                onPress={() => {
                  setConfirmingDelete(false);
                  setPassword('');
                }}
                className="flex-1 items-center rounded-xl border border-border py-3">
                <Text className="text-sm font-semibold text-foreground">Keep my account</Text>
              </Pressable>
              <Pressable
                onPress={() => void runDelete()}
                isDisabled={!password || busy}
                className={`flex-1 items-center rounded-xl py-3 ${
                  password && !busy ? 'bg-accent' : 'bg-surface-tertiary'
                }`}>
                <Text
                  className={`text-sm font-semibold ${
                    password && !busy ? 'text-accent-foreground' : 'text-muted'
                  }`}>
                  {busy ? 'Deleting…' : 'Delete for good'}
                </Text>
              </Pressable>
            </View>
          </Card>
        ) : (
          <Card list>
            <ListRow
              title="Delete account"
              subtitle="Permanently removes your sign-in and this phone's bench"
              onPress={() => {
                confirmDelete({
                  title: 'Delete your account?',
                  message: 'You will need to sign up again to keep chatting.',
                  confirmLabel: 'Continue',
                  onConfirm: () => setConfirmingDelete(true),
                });
              }}
            />
          </Card>
        )}
      </Section>
    </ScrollView>
  );
}
