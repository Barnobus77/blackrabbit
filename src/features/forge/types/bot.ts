export type Temperament = 'Blunt' | 'Warm' | 'Wry' | 'Clinical' | 'Theatrical';

export type BotSource = 'custom' | 'spark';

export interface Message {
  id: string;
  role: 'user' | 'bot';
  text: string;
  at: number;
  /** True while the bot's reply is still arriving. */
  streaming?: boolean;
}

export interface Bot {
  id: string;
  name: string;
  temperament: Temperament;
  brief: string;
  source: BotSource;
  /** The spark this was forged from, for the gallery's "already on your bench" state. */
  sparkID?: string;
  /** Two-letter monogram struck into the bot's plate. */
  monogram: string;
  /** The opening line, in the bot's own voice. Empty while it is being written. */
  greeting: string;
  messages: Message[];
  createdAt: number;
  /** The one-time tempered celebration has fired. */
  tempered: boolean;
}

export interface Spark {
  id: string;
  name: string;
  /** What this bot is for, in the user's words. */
  use: string;
  temperament: Temperament;
  brief: string;
  monogram: string;
}
