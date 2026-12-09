import { GAME_MINUTES_PER_REAL_SECOND, OFFLINE_CAP_MINUTES } from "./content";
import { advance, type AdvanceSummary } from "./sim";
import type { GameState } from "./types";

const KEY = "trades-idle-save-v1";

/** JSON can't hold Infinity, so never-expiring certs are stored as a marker string. */
const INF = "__inf__";

export function serialize(state: GameState): string {
  return JSON.stringify(state, (_k, v) => (v === Infinity ? INF : v));
}

export function deserialize(json: string): GameState | null {
  try {
    const parsed = JSON.parse(json, (_k, v) => (v === INF ? Infinity : v)) as GameState;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.workers)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveGame(state: GameState): void {
  state.lastSavedReal = Date.now();
  try {
    localStorage.setItem(KEY, serialize(state));
  } catch {
    // Storage can be full or blocked (private mode). The game keeps running in memory.
  }
}

export function loadGame(): GameState | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? deserialize(raw) : null;
  } catch {
    return null;
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}

/** Simulate the time the player was away, up to the offline cap. */
export function catchUpOffline(state: GameState, nowMs = Date.now()): AdvanceSummary | null {
  const elapsedSec = Math.max(0, (nowMs - state.lastSavedReal) / 1000);
  const minutes = Math.min(OFFLINE_CAP_MINUTES, Math.floor(elapsedSec * GAME_MINUTES_PER_REAL_SECOND));
  if (minutes < 5) return null;
  return advance(state, minutes);
}
