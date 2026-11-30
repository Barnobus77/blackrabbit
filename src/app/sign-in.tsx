import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Input, Label, TextField } from 'heroui-native';

import { Button } from 'heroui-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

import { Pressable, pressHaptic } from '@/components/pressable';
import { Segmented } from '@/components/segmented';
import { useAuth } from '@/contexts/auth-context';

type Mode = 'sign-in' | 'sign-up';

export default function SignInScreen() {
  const router = useRouter();
  const { user, signInWithEmail, signUpWithEmail } = useAuth();

  const [mode, setMode] = useState<Mode>('sign-up');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) router.replace('/(tabs)');
  }, [user, router]);

  const canSubmit = email.includes('@') && password.length >= 8;

  async function submit() {
    if (!canSubmit || busy) return;
    pressHaptic();
    setError(null);
    setBusy(true);
    try {
      if (mode === 'sign-up') await signUpWithEmail(email.trim(), password);
      else await signInWithEmail(email.trim(), password);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAwareScrollView
      className="flex-1 bg-background"
      contentContainerClassName="px-5 pt-safe-offset-2 pb-safe-offset-4 gap-6"
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      <View className="gap-4 pt-8">
        <View className="h-16 w-16 items-center justify-center rounded-2xl bg-accent">
          <Text className="text-2xl font-black tracking-widest text-accent-foreground">CF</Text>
        </View>
        <View className="gap-2">
          <Text className="text-4xl font-extrabold tracking-tight text-foreground">ChatForge</Text>
          <Text className="text-base leading-6 text-muted">
            Strike your own bots — a name, a way of talking, whatever you want them to know — and
            talk to them in their own voice.
          </Text>
        </View>
      </View>

      <View className="gap-4">
        <Segmented
          values={['sign-up', 'sign-in'] as const}
          labels={['I am new', 'I have an account']}
          value={mode}
          onChange={setMode}
        />

        <TextField>
          <Label>Email</Label>
          <Input
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            className="leading-none"
          />
        </TextField>

        <TextField>
          <Label>Password</Label>
          <Input
            value={password}
            onChangeText={setPassword}
            placeholder="At least 8 characters"
            secureTextEntry
            autoCapitalize="none"
            className="leading-none"
          />
        </TextField>

        {error ? (
          <View className="rounded-xl border border-border bg-surface px-4 py-3">
            <Text className="text-sm leading-5 text-muted">{error}</Text>
          </View>
        ) : null}

        <Button size="lg" isDisabled={!canSubmit || busy} onPress={submit}>
          <Button.Label>
            {busy ? 'One moment…' : mode === 'sign-up' ? 'Start forging' : 'Sign in'}
          </Button.Label>
        </Button>

        <Pressable onPress={() => setMode(mode === 'sign-up' ? 'sign-in' : 'sign-up')}>
          <Text className="text-center text-sm text-muted">
            {mode === 'sign-up' ? 'Already forging? ' : 'New here? '}
            <Text className="font-semibold text-accent">
              {mode === 'sign-up' ? 'Sign in' : 'Create an account'}
            </Text>
          </Text>
        </Pressable>
      </View>

      <Text className="text-xs leading-5 text-muted">
        Your bots and conversations live on this phone. Signing in is how the ChatForge server
        knows who is asking for a reply.
      </Text>
    </KeyboardAwareScrollView>
  );
}
