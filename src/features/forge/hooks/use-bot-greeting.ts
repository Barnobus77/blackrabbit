import { useEffect, useRef } from 'react';

import { apiPost } from '@/lib/api';
import { useForgeStore } from '@/features/forge/store/forge-store';
import type { Bot } from '@/features/forge/types/bot';

/**
 * A freshly struck bot has no opening line yet. Ask the backend to write one in the
 * bot's own voice, once, and keep it in the store so it survives a relaunch.
 */
export function useBotGreeting(bot: Bot | undefined): void {
  const setGreeting = useForgeStore((s) => s.setGreeting);
  const asked = useRef<string | null>(null);

  useEffect(() => {
    if (!bot || bot.greeting || asked.current === bot.id) return;
    asked.current = bot.id;

    let cancelled = false;
    void (async () => {
      try {
        const result = await apiPost<{ greeting: string }>('/chat/greet', {
          bot: { name: bot.name, temperament: bot.temperament, brief: bot.brief },
        });
        if (cancelled) return;
        if (result.greeting) setGreeting(bot.id, result.greeting);
      } catch {
        // A missing opening line is not worth an error banner; the person can just talk.
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [bot, setGreeting]);
}
