import { SKILLS } from "./content";
import type { SkillId, Worker } from "./types";

export const MAX_LEVEL = 99;

/** XP needed to reach a level: 25 x (level - 1)^2. */
export const xpForLevel = (level: number): number => 25 * (level - 1) ** 2;

export function levelFromXp(xp: number): number {
  return Math.min(MAX_LEVEL, Math.floor(Math.sqrt(Math.max(0, xp) / 25)) + 1);
}

/** Tolerates a missing XP key (skills added after a save was written). */
export const skillLevel = (w: Worker, skill: SkillId): number => levelFromXp(w.xp[skill] ?? 0);

/** Progress from the current level to the next, 0 to 1. */
export function levelProgress(xp: number): number {
  const level = levelFromXp(xp);
  if (level >= MAX_LEVEL) return 1;
  const lo = xpForLevel(level);
  const hi = xpForLevel(level + 1);
  return (xp - lo) / (hi - lo);
}

export function blankXp(level = 1): Record<SkillId, number> {
  const xp = {} as Record<SkillId, number>;
  for (const s of SKILLS) xp[s.id] = xpForLevel(level);
  return xp;
}

export const totalLevel = (w: Worker): number =>
  SKILLS.reduce((sum, s) => sum + skillLevel(w, s.id), 0);
