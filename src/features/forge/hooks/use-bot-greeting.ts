import { useEffect, useRef, useState } from 'react';

import { apiPost, isOutOfCredits } from '@/lib/api';
import { useAiStatusStore } from '@/features/forge/store/ai-status-store';
import { useForgeStore } from '@/features/forge/store/forge-store';
import type { Bot } from '@/features/forge/types/bot';

export type GreetingState = 'idle' | 'writing' | 'done' | 'failed';

/** The fallback opening line, used when the server cannot write one. */
export function fallbackGreeting(bot: Bot): string {
  return `I am ${bot.name}. Ask me anything — I will answer in my own way.`;
}

/**
 * A freshly struck bot has no opening line yet. Ask the backend to write one in the
 * bot's own voice, once, and keep it in the store so it survives a relaunch. If the server
 * cannot write one (no credits, offline), the bot gets a plain line instead of a spinner
 * that never stops.
 */
export function useBotGreeting(bot: Bot | undefined): GreetingState {
  const setGreeting = useForgeStore((s) => s.setGreeting);
  const setPaused = useAiStatusStore((s) => s.setPaused);
  const asked = useRef<string | null>(null);
  const [state, setState] = useState<GreetingState>('idle');

  useEffect(() => {
    if (!bot) return;
    if (bot.greeting) {
      setState('done');
      return;
    }
    if (asked.current === bot.id) return;
    asked.current = bot.id;
    setState('writing');

    let cancelled = false;
    void (async () => {
      try {
        const result = await apiPost<{ greeting: string }>('/chat/greet', {
          bot: { name: bot.name, temperament: bot.temperament, brief: bot.brief },
        });
        if (cancelled) return;
        setGreeting(bot.id, result.greeting || fallbackGreeting(bot));
        setPaused(false);
        setState('done');
      } catch (caught) {
        if (cancelled) return;
        setPaused(isOutOfCredits(caught));
        setGreeting(bot.id, fallbackGreeting(bot));
        setState('failed');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [bot, setGreeting, setPaused]);

  return state;
}
