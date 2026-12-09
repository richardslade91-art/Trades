import { MINUTES_PER_DAY, SHIFT_END_HOUR, SHIFT_START_HOUR } from "./content";

export const dayOf = (time: number): number => Math.floor(time / MINUTES_PER_DAY) + 1;
export const hourOf = (time: number): number => Math.floor((time % MINUTES_PER_DAY) / 60);

export const isShiftTime = (time: number): boolean => {
  const h = hourOf(time);
  return h >= SHIFT_START_HOUR && h < SHIFT_END_HOUR;
};

export function formatClock(time: number): string {
  const mins = time % MINUTES_PER_DAY;
  const h = Math.floor(mins / 60);
  const m = Math.floor(mins % 60);
  return `Day ${dayOf(time)} · ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export const daysToMinutes = (days: number): number => days * MINUTES_PER_DAY;
