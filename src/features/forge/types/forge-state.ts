import type { Bot, Message, Temperament } from '@/features/forge/types/bot';

export interface BotDraft {
  name: string;
  temperament: Temperament;
  brief: string;
  monogram: string;
  sparkID?: string;
}

export interface ForgeState {
  bots: Bot[];
  /** The most recently opened bot — its plate holds the ember. */
  lastOpenedID: string | null;
  forgeBot: (draft: BotDraft) => string;
  removeBot: (id: string) => void;
  /** Wipe the bench — signing out hands the phone back to nobody. */
  clearBench: () => void;
  setGreeting: (id: string, greeting: string) => void;
  openBot: (id: string) => void;
  addMessage: (botID: string, message: Message) => void;
  /** Update a message in place — the streaming reply grows through this. */
  updateMessage: (botID: string, messageID: string, patch: Partial<Message>) => void;
  removeMessage: (botID: string, messageID: string) => void;
  markTempered: (id: string) => void;
}
