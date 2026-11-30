import { useCallback, useEffect, useRef, useState } from 'react';

import { streamPost } from '@/lib/api';
import { useForgeStore } from '@/features/forge/store/forge-store';
import type { Bot } from '@/features/forge/types/bot';

/** Messages traded before a bot earns its tempered mark. */
const TEMPER_AT = 10;

function newID(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

interface UseBotChatResult {
  /** True while the bot's reply is arriving. */
  thinking: boolean;
  error: string | null;
  send: (text: string) => void;
  retry: () => void;
  temperedNow: boolean;
  clearTempered: () => void;
}

/**
 * Sends a turn to the bot and streams the reply into the store message by message,
 * so the conversation survives leaving the screen and a relaunch.
 */
export function useBotChat(bot: Bot | undefined): UseBotChatResult {
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [temperedNow, setTemperedNow] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const lastSent = useRef<string | null>(null);

  const addMessage = useForgeStore((s) => s.addMessage);
  const updateMessage = useForgeStore((s) => s.updateMessage);
  const markTempered = useForgeStore((s) => s.markTempered);

  useEffect(
    () => () => {
      abortRef.current?.abort();
    },
    [],
  );

  const run = useCallback(
    async (text: string, history: { role: 'user' | 'bot'; text: string }[]) => {
      if (!bot) return;
      setError(null);
      setThinking(true);

      const replyID = newID('msg');
      addMessage(bot.id, { id: replyID, role: 'bot', text: '', at: Date.now(), streaming: true });

      const controller = new AbortController();
      abortRef.current = controller;

      let reply = '';
      try {
        await streamPost(
          '/chat',
          {
            bot: { name: bot.name, temperament: bot.temperament, brief: bot.brief },
            turns: [...history, { role: 'user', text }],
          },
          (chunk) => {
            reply += chunk;
            updateMessage(bot.id, replyID, { text: reply });
          },
          controller.signal,
        );

        if (!reply.trim()) {
          updateMessage(bot.id, replyID, { streaming: false });
          setError('The bot answered with nothing. Try asking again.');
          return;
        }
        updateMessage(bot.id, replyID, { streaming: false });

        const total = history.length + 1;
        if (total >= TEMPER_AT && !bot.tempered) {
          markTempered(bot.id);
          setTemperedNow(true);
        }
      } catch (caught) {
        if (controller.signal.aborted) {
          updateMessage(bot.id, replyID, { streaming: false });
          return;
        }
        const message =
          caught instanceof Error && caught.message.includes('401')
            ? 'You are signed out. Sign back in to keep talking.'
            : 'The forge went cold mid-reply. Try again.';
        // Keep whatever arrived; a partial answer beats a vanished one.
        updateMessage(bot.id, replyID, {
          streaming: false,
          text: reply || message,
        });
        if (!reply) setError(message);
      } finally {
        setThinking(false);
        abortRef.current = null;
      }
    },
    [bot, addMessage, updateMessage, markTempered],
  );

  const send = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!bot || !trimmed || thinking) return;
      lastSent.current = trimmed;
      const history = bot.messages
        .filter((m) => !m.streaming && m.text)
        .map((m) => ({ role: m.role, text: m.text }));
      addMessage(bot.id, { id: newID('msg'), role: 'user', text: trimmed, at: Date.now() });
      void run(trimmed, history);
    },
    [bot, thinking, addMessage, run],
  );

  const retry = useCallback(() => {
    if (!lastSent.current || !bot) return;
    const history = bot.messages
      .filter((m) => !m.streaming && m.text && m.role === 'user')
      .map((m) => ({ role: m.role, text: m.text }));
    // The failed turn's user message is already in the store; resend only the prompt.
    void run(lastSent.current, history.slice(0, -1));
  }, [bot, run]);

  const clearTempered = useCallback(() => setTemperedNow(false), []);

  return { thinking, error, send, retry, temperedNow, clearTempered };
}
