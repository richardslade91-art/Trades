import { taskById } from "./content";
import { dayOf } from "./clock";
import {
  GROUND_ORDER,
  GROUND_TASK_INFO,
  GROUND_TASK_OF,
  lotCuring,
  lotTaskDone,
  nextGroundTask,
} from "./groundwork";
import {
  activeProjects,
  careerStageOf,
  contractProjects,
  gigScopeOf,
  heldGigs,
  workerProject,
} from "./state";
import { addLog, framedOf, gigNextTask, insulatedOf, projectHung } from "./sim";
import type { CalendarState, GameState, GroundTaskId, PlanPin, Project, TaskId, Worker } from "./types";

/**
 * The Calendar (v1.25): binding phase scheduling. Richard's spec
 * (2026-12-10): "phase one on Monday and phase 2 on Thursday
 * because two other projects are active on Tuesday and Wednesday.
 * I want the double booking and short scheduling to be part of it.
 * If you overwhelm yourself you'll be too strained and fail flat,
 * learning how to schedule jobs."
 *
 * Pins are decisions made in advance, like every delegation
 * policy. Advisory by default — pins warn, show buffer, and teach.
 * Binding is earned with a foreman or PM on staff: the plan
 * becomes policy and the foreman's board prefers pinned work
 * (manual assignment still always wins). Double booking and short
 * scheduling are allowed and warned, never blocked — the gamble
 * is deliberate and visible, and strain (state.ts) collects.
 * Buffer is not laziness: a promise planned with slack and kept
 * is noted, and word travels.
 *
 * With no pins this module is inert: no RNG, no cash, no
 * assignments — old saves play exactly as v1.24.
 */

/** Two-week planning horizon: today through today+13. */
export const PLAN_HORIZON_DAYS = 14;
export const PLAN_MAX_PINS = 40;

export const calendarOf = (state: GameState): CalendarState => {
  const c = (state.calendar ??= { pins: [] });
  c.pins ??= [];
  c.stats ??= { kept: 0, slipped: 0, buffered: 0 };
  return c;
};

/** Binding is delegation-consistent: earned by putting a foreman
 * or project manager on staff — somebody has to run the plan. */
export const bindingEarned = (state: GameState): boolean =>
  careerStageOf(state) === "owner" &&
  state.workers.some((w) => !w.isPlayer && (w.role === "foreman" || w.role === "pm"));

export const planBinding = (state: GameState): boolean =>
  state.calendar?.binding === true && bindingEarned(state);

export const pinsOf = (state: GameState): PlanPin[] => state.calendar?.pins ?? [];

export const pinsOn = (state: GameState, day: number): PlanPin[] =>
  pinsOf(state).filter((p) => p.day === day);

const siteKey = (pin: PlanPin): string =>
  pin.kind === "lot" ? `lot:${pin.lotId}` : `project:${pin.projectId}`;

/** Distinct sites pinned on a day — the double-booking measure. */
export const pinnedSitesOn = (state: GameState, day: number): number =>
  new Set(pinsOn(state, day).map(siteKey)).size;

/** Hands that can be in two places at once: everyone but PMs. */
export const planCapacity = (state: GameState): number =>
  Math.max(1, state.workers.filter((w) => w.role !== "pm").length);

export function pinTargetLabel(state: GameState, pin: PlanPin): string {
  if (pin.kind === "lot") {
    const lot = state.subdivision?.lots.find((l) => l.id === pin.lotId);
    return lot ? `Lot ${lot.number}` : "Lot (gone)";
  }
  const p = activeProjects(state).find((x) => x.id === pin.projectId);
  return p ? p.name : "Job (gone)";
}

export function pinPhaseLabel(pin: PlanPin): string {
  if (pin.kind === "lot" && pin.groundTask) return GROUND_TASK_INFO[pin.groundTask].label;
  return pin.task ? taskById(pin.task).label : "Work";
}

export const pinLabel = (state: GameState, pin: PlanPin): string =>
  `${pinPhaseLabel(pin)} at ${pinTargetLabel(state, pin)}`;

/** Buffer between a pin and its gig's promise, in days. Positive
 * is slack planned in; negative is planning to be late. Null when
 * the pin carries no promise (contracts, lots). */
export function pinBufferDays(state: GameState, pin: PlanPin): number | null {
  if (pin.kind !== "project") return null;
  const p = activeProjects(state).find((x) => x.id === pin.projectId);
  if (!p?.gig?.promiseDay) return null;
  return p.gig.promiseDay - pin.day;
}

/** Is the pinned phase's work already done (pin can retire)? */
function pinWorkDone(state: GameState, pin: PlanPin): boolean {
  if (pin.kind === "lot") {
    const lot = state.subdivision?.lots.find((l) => l.id === pin.lotId);
    if (!lot || !pin.groundTask) return true;
    return lotTaskDone(lot, pin.groundTask);
  }
  const p = (state.projects ?? []).find((x) => x.id === pin.projectId);
  if (!p || p.completed) return true;
  return !remainingPhaseTasks(p).includes(pin.task!);
}

/** Phase tasks still ahead on a project, in order. Gig scopes map
 * to their built phases; contracts run the full sequence. */
export function remainingPhaseTasks(p: Project): TaskId[] {
  if (p.completed) return [];
  const total = p.totalSqFt;
  const tasks: TaskId[] = [];
  if (p.inspectionFaults?.length) tasks.push("fixFaults");
  if (p.gig) {
    const scope = gigScopeOf(p);
    if (scope.includes("framing") && framedOf(p) < total - 0.001) tasks.push("frameWalls");
    if (scope.includes("insulation") && insulatedOf(p) < total - 0.001) tasks.push("insulate");
    if (scope.includes("hang") && projectHung(p) < total - 0.001) {
      tasks.push("hangWalls");
      if (p.ceilingShare > 0) tasks.push("hangCeilings");
    }
    if (scope.includes("tape") && p.taped < total - 0.001) tasks.push("tape");
    if (scope.includes("hvac") && (p.hvacDone ?? 0) < total - 0.001) tasks.push("hvacCall");
    return tasks;
  }
  if (p.requiresDig && (p.dug ?? 0) < total - 0.001) tasks.push("excavate");
  if (framedOf(p) < total - 0.001) tasks.push("frameWalls");
  if (insulatedOf(p) < total - 0.001) tasks.push("insulate");
  if (projectHung(p) < total - 0.001) {
    tasks.push("hangWalls");
    if (p.ceilingShare > 0) tasks.push("hangCeilings");
  }
  if (p.taped < total - 0.001) tasks.push("tape");
  return tasks;
}

/**
 * Warnings for a pin (existing or candidate): double booking with
 * its strain forecast, short scheduling against the predecessor
 * inspection's date math, planning past a promise. Warnings teach;
 * they never block — the gamble is the player's to take.
 */
export function planWarnings(state: GameState, pin: PlanPin): string[] {
  const warnings: string[] = [];
  const today = dayOf(state.time);

  // Double booking: more sites pinned that day than hands to stand
  // on them. Strain forecast mirrors state.ts juggleStrain.
  const sameDay = pinsOn(state, pin.day).filter((p) => p.id !== pin.id);
  const sites = new Set([...sameDay.map(siteKey), siteKey(pin)]).size;
  const capacity = planCapacity(state);
  if (sites > capacity) {
    const level = sites > capacity + 1 ? 2 : 1;
    warnings.push(
      `Double-booked day ${pin.day}: ${sites} sites pinned, ${capacity} hand${capacity === 1 ? "" : "s"} to stand on them — strain forecast ${level === 2 ? "Overwhelmed" : "Strained"} (fatigue climbs faster, inspections and grades suffer). Buffer is not laziness.`,
    );
  }

  if (pin.kind === "project") {
    const p = activeProjects(state).find((x) => x.id === pin.projectId);
    if (p && pin.task) {
      // Short scheduling: pinning a phase whose predecessor is
      // unfinished or uninspected. Show the inspection date math.
      const remaining = remainingPhaseTasks(p);
      const idx = remaining.indexOf(pin.task);
      const next = p.gig ? gigNextTask(p) : remaining[0];
      const inspDay0 = p.inspectionDueAt ? dayOf(p.inspectionDueAt) : null;
      // Cover work pinned before its predecessor inspection
      // resolves is short scheduling even when it's next in line:
      // you cannot insulate over un-inspected framing.
      if (
        idx === 0 &&
        inspDay0 !== null &&
        pin.day < inspDay0 &&
        (pin.task === "insulate" || pin.task === "hangWalls" || pin.task === "hangCeilings" || pin.task === "tape")
      ) {
        warnings.push(
          `Short schedule: ${pinPhaseLabel(pin)} pinned day ${pin.day}, but the ${p.inspectionKind === "closein" ? "close-in" : "framing"} inspection doesn't resolve until day ${inspDay0} — the phase can't legally start before it passes.`,
        );
      } else if (idx > 0 && next && next !== pin.task) {
        const inspDay = p.inspectionDueAt ? dayOf(p.inspectionDueAt) : null;
        warnings.push(
          inspDay !== null && pin.day < inspDay
            ? `Short schedule: ${pinPhaseLabel(pin)} pinned day ${pin.day}, but the ${p.inspectionKind === "closein" ? "close-in" : "framing"} inspection doesn't resolve until day ${inspDay} — the phase can't legally start before it passes.`
            : `Short schedule: ${pinPhaseLabel(pin)} pinned day ${pin.day} while ${taskById(next).label.toLowerCase()} is still ahead of it${inspDay !== null ? ` and its inspection resolves day ${inspDay}` : " and uninspected"} — the crew may arrive to a parked phase.`,
        );
      } else if (idx === -1) {
        warnings.push(`${pinPhaseLabel(pin)} at ${p.name} is already done — this pin plans finished work.`);
      }
      const buffer = pinBufferDays(state, pin);
      if (buffer !== null && buffer < 0)
        warnings.push(
          `Planned past the promise: ${pinPhaseLabel(pin)} day ${pin.day} against a promise due day ${p.gig!.promiseDay}. The dock starts the day after — this plan books it in.`,
        );
    }
  } else {
    const lot = state.subdivision?.lots.find((l) => l.id === pin.lotId);
    if (lot && pin.groundTask) {
      const next = nextGroundTask(lot);
      if (next && next !== pin.groundTask) {
        const cureDay = lot.cureUntil ? dayOf(lot.cureUntil) : null;
        warnings.push(
          pin.groundTask === "backfill" && cureDay !== null && pin.day < cureDay
            ? `Short schedule: backfill pinned day ${pin.day}, but the foundation cures until day ${cureDay} — green concrete waits, crew or no crew.`
            : `Short schedule: ${pinPhaseLabel(pin)} pinned day ${pin.day} while ${GROUND_TASK_INFO[next].label.toLowerCase()} is still ahead of it in the order — nothing gets covered before its inspection.`,
        );
      }
    }
  }
  if (pin.day < today) warnings.push(`Day ${pin.day} is already gone — this pin is history, not a plan.`);
  return warnings;
}

/** One plannable phase row for the planner UI. */
export interface PlannablePhase {
  kind: "project" | "lot";
  id: string;
  task?: TaskId;
  groundTask?: GroundTaskId;
  label: string;
  sub: string;
}

/** Everything pinnable right now: held gigs, contracts, lots. */
export function plannablePhases(state: GameState): PlannablePhase[] {
  const rows: PlannablePhase[] = [];
  const today = dayOf(state.time);
  for (const p of heldGigs(state)) {
    for (const task of remainingPhaseTasks(p)) {
      const buffer = p.gig?.promiseDay !== undefined ? p.gig.promiseDay - today : null;
      rows.push({
        kind: "project",
        id: p.id,
        task,
        label: `${taskById(task).label} — ${p.name}`,
        sub:
          buffer === null
            ? "Service gig"
            : buffer < 0
              ? `Promise overdue by ${-buffer} day${buffer === -1 ? "" : "s"}`
              : `Promise due day ${p.gig!.promiseDay} (${buffer} day${buffer === 1 ? "" : "s"} of room)`,
      });
    }
  }
  for (const p of contractProjects(state)) {
    for (const task of remainingPhaseTasks(p)) {
      rows.push({
        kind: "project",
        id: p.id,
        task,
        label: `${taskById(task).label} — ${p.name}`,
        sub: p.inspectionDueAt
          ? `Inspection resolves day ${dayOf(p.inspectionDueAt)}`
          : "Contract phase",
      });
    }
  }
  for (const lot of state.subdivision?.lots ?? []) {
    const next = nextGroundTask(lot);
    if (!next) continue;
    const start = GROUND_ORDER.indexOf(next);
    for (const groundTask of GROUND_ORDER.slice(start, start + 3)) {
      rows.push({
        kind: "lot",
        id: lot.id,
        groundTask,
        label: `${GROUND_TASK_INFO[groundTask].label} — Lot ${lot.number}`,
        sub:
          groundTask === next
            ? lotCuring(lot, state.time)
              ? `Curing until day ${dayOf(lot.cureUntil!)}`
              : "Next in order"
            : "Later in the order — pinning it early is short scheduling",
      });
    }
  }
  return rows;
}

/**
 * Mark today's pins honoured when crew actually take the pinned
 * work up — by the foreman's board or the player's own hand.
 * Adherence is the taught skill made countable.
 */
export function notePlanWork(state: GameState, w: Worker): void {
  const cal = state.calendar;
  if (!cal?.pins.length) return;
  const today = dayOf(state.time);
  for (const pin of cal.pins) {
    if (pin.day !== today || pin.honouredDay !== undefined) continue;
    const matches =
      pin.kind === "lot"
        ? w.lotId === pin.lotId && pin.groundTask !== undefined && w.task === GROUND_TASK_OF[pin.groundTask]
        : workerProject(state, w)?.id === pin.projectId && w.task === pin.task;
    if (matches) {
      pin.honouredDay = today;
      calendarOf(state).stats!.kept += 1;
    }
  }
}

/** Score bonus the foreman's board gives pinned work on its day
 * when the plan is binding. Large enough to beat fit and promise
 * urgency, small enough that gas gates and sub-blocks still bind
 * (they filter before scoring). */
export const PLAN_PIN_BONUS = 30;

export const planBonusFor = (state: GameState, p: Project, task: TaskId): number => {
  if (!planBinding(state)) return 0;
  const today = dayOf(state.time);
  const pinned = pinsOf(state).some(
    (pin) => pin.kind === "project" && pin.projectId === p.id && pin.task === task && pin.day === today,
  );
  if (!pinned) return 0;
  // Prefer, don't monopolize: once two hands are on the pinned
  // phase, the rest of the crew spreads to the other sites —
  // phase one Monday only works if Tuesday's project still moves.
  const handsOn = state.workers.filter(
    (w) => !w.isPlayer && w.projectId === p.id && w.task === task,
  ).length;
  return handsOn >= 2 ? 0 : PLAN_PIN_BONUS;
};

/**
 * Day rollover for the plan: yesterday's unhonoured pins slip to
 * today with the reason named — inspection wait, cure, or the
 * crew never got there. Finished work retires its pins quietly.
 * No pins, no-op: isolation holds.
 */
export function dailyPlan(state: GameState, today: number): void {
  const cal = state.calendar;
  if (!cal?.pins.length) return;
  const kept: PlanPin[] = [];
  for (const pin of cal.pins) {
    if (pinWorkDone(state, pin)) continue; // phase done — pin retires
    if (pin.day < today && pin.honouredDay === undefined) {
      const from = pin.day;
      pin.day = today;
      pin.slipped = (pin.slipped ?? 0) + 1;
      calendarOf(state).stats!.slipped += 1;
      let reason = "the crew never got there";
      if (pin.kind === "project") {
        const p = activeProjects(state).find((x) => x.id === pin.projectId);
        if (p?.inspectionDueAt && dayOf(p.inspectionDueAt) >= today)
          reason = `inspection wait — it resolves day ${dayOf(p.inspectionDueAt)}`;
        else if (p?.gig && gigNextTask(p) === null) reason = "the phase is parked on its inspection";
        else if (p?.inspectionFaults?.length) reason = "inspection faults jumped the queue";
      } else {
        const lot = state.subdivision?.lots.find((l) => l.id === pin.lotId);
        if (lot && lotCuring(lot, state.time)) reason = `the foundation cures until day ${dayOf(lot.cureUntil!)}`;
        else if (lot && pin.groundTask && nextGroundTask(lot) !== pin.groundTask)
          reason = "an earlier task in the order is still ahead of it";
      }
      // Legible, not endless: first slip and every third after.
      if (pin.slipped === 1 || pin.slipped % 3 === 0)
        addLog(state, {
          kind: "warn",
          title: "Plan slipped",
          body: `${pinLabel(state, pin)} moved day ${from} → day ${today} — ${reason}. Buffer is not laziness; re-pin it where the week can hold it.`,
        });
    }
    if (pin.honouredDay !== undefined && pin.day < today) continue; // honoured and past: retire
    kept.push(pin);
  }
  cal.pins = kept;
}
