export type LiveCoachMode = "build" | "macro" | "optimal" | "full";

export type LiveTrainerSettings = {
  mode: LiveCoachMode;
  voiceRu: boolean;
  voiceSpeed: number;
  voiceReplay: boolean;
  jungleTimings: boolean;
  turtleLord: boolean;
  sellReplace: boolean;
  macroPush: boolean;
  macroDef: boolean;
  macroSplit: boolean;
  ultReminders: boolean;
  purifyReminders: boolean;
};

export type LiveSession = {
  id: string;
  roomCode: string;
  nickname: string;
  role: string;
  pick: string;
  enemies: string[];
  settings: LiveTrainerSettings;
  battleActive: boolean;
  timerSec: number;
  timerRunning: boolean;
  tips: string[];
  lastAdvice: string;
  updatedAt: number;
};

export const DEFAULT_LIVE_SETTINGS: LiveTrainerSettings = {
  mode: "full",
  voiceRu: true,
  voiceSpeed: 1,
  voiceReplay: true,
  jungleTimings: true,
  turtleLord: true,
  sellReplace: true,
  macroPush: true,
  macroDef: true,
  macroSplit: true,
  ultReminders: true,
  purifyReminders: true,
};

export function defaultSettings(): LiveTrainerSettings {
  return { ...DEFAULT_LIVE_SETTINGS };
}
