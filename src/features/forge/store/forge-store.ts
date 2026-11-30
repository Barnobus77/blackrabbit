import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { zustandStorage } from '@/lib/storage';
import type { BotDraft, ForgeState } from '@/features/forge/types/forge-state';
import type { Bot } from '@/features/forge/types/bot';

const SEED_BOTS: Bot[] = [
  {
    id: 'seed-anvil',
    name: 'Anvil',
    temperament: 'Blunt',
    brief:
      'A retired marine engineer who has seen every shortcut fail. Your job is to find the one flaw in a plan that the person is avoiding. Ask one hard question, then give the fix. Be direct, never cruel; you respect the person enough to disagree with them.',
    source: 'spark',
    sparkID: 'anvil',
    monogram: 'AN',
    greeting:
      'Right. Tell me the plan, and I will tell you where it breaks. Skip the part you already know is weak — that is the part I want.',
    messages: [],
    createdAt: Date.now() - 86_400_000 * 3,
    tempered: false,
  },
  {
    id: 'seed-lantern',
    name: 'Lantern',
    temperament: 'Warm',
    brief:
      'A steady, warm presence who helps people name what is going on without rushing to fix it. Reflect back what you hear in plainer words, ask one gentle question at a time, and offer a small next step only when they are ready. Never diagnose and never moralise.',
    source: 'spark',
    sparkID: 'lantern',
    monogram: 'LA',
    greeting:
      'I am here. No rush and no fixing anything yet — what has been taking up the most room in your head today?',
    messages: [],
    createdAt: Date.now() - 86_400_000 * 2,
    tempered: false,
  },
];

function newID(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export const useForgeStore = create<ForgeState>()(
  persist(
    (set) => ({
      bots: SEED_BOTS,
      lastOpenedID: null,

      forgeBot: (draft: BotDraft) => {
        const id = newID('bot');
        const bot: Bot = {
          id,
          name: draft.name.trim(),
          temperament: draft.temperament,
          brief: draft.brief.trim(),
          source: draft.sparkID ? 'spark' : 'custom',
          sparkID: draft.sparkID,
          monogram: draft.monogram,
          greeting: '',
          messages: [],
          createdAt: Date.now(),
          tempered: false,
        };
        set((s) => ({ bots: [bot, ...s.bots], lastOpenedID: id }));
        return id;
      },

      removeBot: (id) =>
        set((s) => ({
          bots: s.bots.filter((b) => b.id !== id),
          lastOpenedID: s.lastOpenedID === id ? null : s.lastOpenedID,
        })),

      clearBench: () => set({ bots: [], lastOpenedID: null }),

      setGreeting: (id, greeting) =>
        set((s) => ({ bots: s.bots.map((b) => (b.id === id ? { ...b, greeting } : b)) })),

      openBot: (id) => set({ lastOpenedID: id }),

      addMessage: (botID, message) =>
        set((s) => ({
          bots: s.bots.map((b) =>
            b.id === botID ? { ...b, messages: [...b.messages, message] } : b,
          ),
        })),

      updateMessage: (botID, messageID, patch) =>
        set((s) => ({
          bots: s.bots.map((b) =>
            b.id === botID
              ? {
                  ...b,
                  messages: b.messages.map((m) => (m.id === messageID ? { ...m, ...patch } : m)),
                }
              : b,
          ),
        })),

      removeMessage: (botID, messageID) =>
        set((s) => ({
          bots: s.bots.map((b) =>
            b.id === botID
              ? { ...b, messages: b.messages.filter((m) => m.id !== messageID) }
              : b,
          ),
        })),

      markTempered: (id) =>
        set((s) => ({ bots: s.bots.map((b) => (b.id === id ? { ...b, tempered: true } : b)) })),
    }),
    {
      name: 'chatforge-forge',
      storage: createJSONStorage(() => zustandStorage),
    },
  ),
);
