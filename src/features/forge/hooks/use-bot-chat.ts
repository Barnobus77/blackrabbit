import { useCallback, useEffect, useRef, useState } from 'react';

import { ApiError, isOutOfCredits, streamPost } from '@/lib/api';
import { useAiStatusStore } from '@/features/forge/store/ai-status-store';
import { useForgeStore } from '@/features/forge/store/forge-store';
import type { Bot } from '@/features/forge/types/bot';

/** Messages traded before a bot earns its tempered mark. */
const TEMPER_AT = 10;

function newID(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Turn the backend's error into a line the person can act on. */
function explain(error: unknown): string {
  if (isOutOfCredits(error)) {
    return 'The model has run out of credits, so it cannot answer yet. Add credits in Newly under Billing, then try again.';
  }
  if (error instanceof ApiError && error.status === 401) {
    return 'You are signed out. Sign back in to keep talking.';
  }
  if (error instanceof ApiError && error.code === 'no_prompt') {
    return 'That line arrived empty. Type it again.';
  }
  return 'The forge went cold mid-reply. Try again.';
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
  const removeMessage = useForgeStore((s) => s.removeMessage);
  const setPaused = useAiStatusStore((s) => s.setPaused);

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
          removeMessage(bot.id, replyID);
          setError('The bot answered with nothing. Try asking again.');
          return;
        }
        updateMessage(bot.id, replyID, { streaming: false });
        setPaused(false);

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
        setPaused(isOutOfCredits(caught));
        const message = explain(caught);
        // Keep whatever arrived; a partial answer beats a vanished one. With nothing
        // arrived, the empty bubble goes and the error line explains it in its place.
        if (reply) {
          updateMessage(bot.id, replyID, { streaming: false, text: reply });
        } else {
          removeMessage(bot.id, replyID);
        }
        setError(message);
      } finally {
        setThinking(false);
        abortRef.current = null;
      }
    },
    [bot, addMessage, updateMessage, markTempered, removeMessage, setPaused],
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
