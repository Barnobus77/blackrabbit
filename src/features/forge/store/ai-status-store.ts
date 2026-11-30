import { create } from 'zustand';

interface AiStatusState {
  /** True once the backend has said the model has no credits to answer with. */
  paused: boolean;
  setPaused: (paused: boolean) => void;
}

/**
 * Whether the model can answer at all right now. Learned from the backend's own
 * error and cleared the moment a reply arrives, so it never outlives the problem.
 * Deliberately not persisted: it is a fact about the server, not about this phone.
 */
export const useAiStatusStore = create<AiStatusState>((set) => ({
  paused: false,
  setPaused: (paused) => set({ paused }),
}));
