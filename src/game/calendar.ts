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
import type { Appetite, CalendarState, GameState, GroundTaskId, PendingChoice, PlanPin, Project, TaskId, Worker } from "./types";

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
 *
 * v1.52 Auto-Scheduling (Richard, 2026-12-11): manual placement
 * doesn't work at 1 real sec = 1 game min, so the foreman
 * auto-plans phases onto days around inspection waits and the
 * week strip becomes a readout. The player sets one dial —
 * Light / Steady / Loaded appetite — instead of placing slots.
 * The gamble survives: Loaded deliberately double-books, and
 * strain (state.ts) collects exactly as it did for manual
 * pins. Manual pins remain as overrides, honoured until
 * cleared or completed. Decision cards pause the clock online
 * (main.ts) and queue here instead of expiring unread.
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
  Math.max(
    1,
    state.workers.filter(
      (w) =>
        w.role !== "pm" &&
        !(w.injuredUntil !== undefined && w.injuredUntil > state.time) &&
        !(w.trainingUntil !== undefined && w.trainingUntil > state.time) &&
        !(w.expeditionUntil !== undefined && w.expeditionUntil > state.time),
    ).length,
  );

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
    if (pin.auto) continue; // the foreman's plan is a readout, not a kept promise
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
  const today = dayOf(state.time);
  const binding = planBinding(state);
  const pinned = pinsOf(state).some(
    (pin) =>
      pin.kind === "project" &&
      pin.projectId === p.id &&
      pin.task === task &&
      pin.day === today &&
      // v1.52: the foreman's auto-plan feeds the board whenever
      // the board runs; manual pins still need binding to bind.
      (pin.auto || binding),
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


/* ---------- v1.52 Auto-Scheduling: appetite + auto-plan ---------- */

export const APPETITES: Appetite[] = ["light", "steady", "loaded"];

export const appetiteOf = (state: GameState): Appetite =>
  state.calendar?.appetite ?? "steady";

export interface AppetiteInfo {
  label: string;
  glyph: string;
  /** Days of slack the plan tries to keep before a promise. */
  bufferDays: number;
  /** Days between successive phases of one job in the plan. */
  phaseGapDays: number;
  blurb: string;
}

export const APPETITE_INFO: Record<Appetite, AppetiteInfo> = {
  light: {
    label: "Light",
    glyph: "🌿",
    bufferDays: 2,
    phaseGapDays: 2,
    blurb: "One promise at a time, buffer everywhere. Lower income, calm calendar.",
  },
  steady: {
    label: "Steady",
    glyph: "⚖️",
    bufferDays: 1,
    phaseGapDays: 1,
    blurb: "Promises kept with buffer. The foreman plans around inspection waits.",
  },
  loaded: {
    label: "Loaded",
    glyph: "🔥",
    bufferDays: 0,
    phaseGapDays: 0,
    blurb: "Deliberate stacking: more sites than hands, strain and dock risk up front.",
  },
};

/** Sites the auto-plan may stack on one day at this appetite.
 * Loaded exceeds hands on purpose — that excess is what
 * juggleStrain prices. Light holds one site whatever the crew. */
export const appetiteSiteCap = (state: GameState, appetite: Appetite): number => {
  const capacity = planCapacity(state);
  return appetite === "light" ? 1 : appetite === "loaded" ? capacity + 2 : capacity;
};

const COVER_TASKS: TaskId[] = ["insulate", "hangWalls", "hangCeilings", "tape"];

/**
 * Rebuild the foreman's auto-plan: every remaining phase of
 * every held gig, contract and lot, placed on the earliest day
 * the appetite allows — never before its predecessor inspection
 * resolves or the foundation cures, never stacking more sites
 * on a day than the dial permits. Manual pins occupy their day
 * first and suppress the auto pin for that phase (override
 * honoured). Deterministic, no RNG, no cash: the plan is a
 * readout and a board preference, assignments still flow
 * through the earned foreman's board / binding plan / the
 * player's own hand. No work and no calendar = untouched
 * (isolation for careers that never hold a job).
 */
export function autoPlan(state: GameState): void {
  const projects = activeProjects(state);
  const lots = state.subdivision?.lots ?? [];
  if (!state.calendar && projects.length === 0 && lots.length === 0) return;
  const cal = calendarOf(state);
  const today = dayOf(state.time);
  const appetite = appetiteOf(state);
  const info = APPETITE_INFO[appetite];
  const siteCap = appetiteSiteCap(state, appetite);
  const manual = cal.pins.filter((p) => !p.auto);
  const manualPhase = new Set(
    manual.map((p) => (p.kind === "lot" ? `lot:${p.lotId}:${p.groundTask}` : `project:${p.projectId}:${p.task}`)),
  );
  // Sites already spoken for each day, manual pins first.
  const sitesOn = new Map<number, Set<string>>();
  const claim = (day: number, key: string) => {
    if (!sitesOn.has(day)) sitesOn.set(day, new Set());
    sitesOn.get(day)!.add(key);
  };
  for (const pin of manual) claim(pin.day, siteKey(pin));
  const findDay = (earliest: number, key: string): number | null => {
    for (let day = Math.max(today, earliest); day <= today + PLAN_HORIZON_DAYS - 1; day++) {
      const sites = sitesOn.get(day);
      if (!sites || sites.has(key) || sites.size < siteCap) return day;
    }
    return null;
  };
  const auto: PlanPin[] = [];
  let seq = 0;
  const room = () => manual.length + auto.length < PLAN_MAX_PINS;
  const ordered = [...projects].sort(
    (a, b) =>
      (a.gig?.promiseDay ?? Number.MAX_SAFE_INTEGER) - (b.gig?.promiseDay ?? Number.MAX_SAFE_INTEGER) ||
      a.name.localeCompare(b.name),
  );
  for (const p of ordered) {
    let earliest = today;
    for (const task of remainingPhaseTasks(p)) {
      if (!room()) break;
      if (manualPhase.has(`project:${p.id}:${task}`)) {
        const pin = manual.find((x) => x.kind === "project" && x.projectId === p.id && x.task === task)!;
        earliest = Math.max(earliest, pin.day + info.phaseGapDays);
        continue;
      }
      // Cover work waits for its inspection — the plan shows the
      // wait instead of booking crew into a parked phase.
      if (COVER_TASKS.includes(task) && p.inspectionDueAt)
        earliest = Math.max(earliest, dayOf(p.inspectionDueAt));
      let day = findDay(earliest, `project:${p.id}`);
      if (day === null) break;
      // A promise beats the dial (v1.52.2): Light/Steady never
      // plan a gig phase past its promise day — stack it on the
      // promise day and let strain price the squeeze honestly.
      const promise = p.gig?.promiseDay;
      if (promise !== undefined && appetite !== "loaded" && day > promise)
        day = Math.max(today, earliest, promise);
      claim(day, `project:${p.id}`);
      auto.push({ id: -(++seq), day, kind: "project", projectId: p.id, task, createdDay: today, auto: true });
      earliest = day + info.phaseGapDays;
      if (promise !== undefined && earliest > promise) earliest = Math.max(day, promise);
    }
  }
  for (const lot of lots) {
    const next = nextGroundTask(lot);
    if (!next) continue;
    let earliest = today;
    for (const groundTask of GROUND_ORDER.slice(GROUND_ORDER.indexOf(next), GROUND_ORDER.indexOf(next) + 3)) {
      if (!room()) break;
      if (manualPhase.has(`lot:${lot.id}:${groundTask}`)) continue;
      if (groundTask === "backfill" && lot.cureUntil) earliest = Math.max(earliest, dayOf(lot.cureUntil));
      const day = findDay(earliest, `lot:${lot.id}`);
      if (day === null) break;
      claim(day, `lot:${lot.id}`);
      auto.push({ id: -(++seq), day, kind: "lot", lotId: lot.id, groundTask, createdDay: today, auto: true });
      earliest = day + info.phaseGapDays;
    }
  }
  cal.pins = [...manual, ...auto];
}

/** Strain/dock forecast for the dial, shown before the player
 * turns it: sites the plan stacks today against hands. */
export function appetiteForecast(state: GameState, appetite: Appetite): string {
  const capacity = planCapacity(state);
  const cap = appetiteSiteCap(state, appetite);
  if (appetite === "light") return "One site a day — strain stays Steady, promises keep their buffer.";
  if (appetite === "steady") return `Up to ${cap} site${cap === 1 ? "" : "s"} a day for ${capacity} hand${capacity === 1 ? "" : "s"} — buffer kept, no double-booking.`;
  return `Up to ${cap} sites a day for ${capacity} hand${capacity === 1 ? "" : "s"} — double-booked on purpose: strain climbs, inspections and grades suffer, missed promises dock 10% then 25%.`;
}

/* ---------- v1.52 decision queue ---------- */

/** Decisions waiting behind the open card. Total waiting
 * (open + queued) caps at 5; overflow lapses oldest-first. */
export const CHOICE_QUEUE_CAP = 4;

export const choiceQueueOf = (state: GameState): PendingChoice[] => state.choiceQueue ?? [];

/** A decision card is open (or waiting): the online clock
 * pauses on this in main.ts. Story beats and live-shift
 * prompts pause too — checked where they render. */
export const decisionWaiting = (state: GameState): boolean =>
  !!state.pendingChoice || choiceQueueOf(state).length > 0 || !!state.liveShift?.prompt;

/**
 * Offer a decision: opens immediately if none is open, else
 * queues behind it (v1.52 — events queue instead of expiring
 * unread in under 3 real seconds). Overflow beyond the cap
 * lapses the oldest queued decision to its default (first)
 * option with a log note — nobody is punished for a pile-up,
 * and offline behaviour is unchanged because generators still
 * skip while a card is open, exactly as before.
 */
export function offerChoice(state: GameState, choice: PendingChoice): void {
  if (!state.pendingChoice) {
    state.pendingChoice = choice;
    return;
  }
  const queue = (state.choiceQueue ??= []);
  if (queue.some((c) => c.id === choice.id) || state.pendingChoice.id === choice.id) return;
  queue.push(choice);
  while (queue.length > CHOICE_QUEUE_CAP) {
    const lapsed = queue.shift()!;
    addLog(state, {
      kind: "warn",
      title: "Decision lapsed",
      body: `"${lapsed.title}" waited too long behind other decisions and lapsed unanswered — nothing was decided and nothing was charged. The queue holds ${CHOICE_QUEUE_CAP} — answer the open card and the rest follow.`,
    });
  }
}

/** Promote the oldest queued decision after one is answered. */
export function promoteChoice(state: GameState): void {
  if (state.pendingChoice) return;
  const next = state.choiceQueue?.shift();
  if (next) state.pendingChoice = next;
  if (state.choiceQueue && state.choiceQueue.length === 0) state.choiceQueue = undefined;
}

/**
 * Day rollover for the plan: yesterday's unhonoured pins slip to
 * today with the reason named — inspection wait, cure, or the
 * crew never got there. Finished work retires its pins quietly.
 * No pins, no-op: isolation holds.
 */
export function dailyPlan(state: GameState, today: number): void {
  const cal = state.calendar;
  if (!cal) {
    autoPlan(state); // first plan for a working career; inert with no work
    return;
  }
  const kept: PlanPin[] = [];
  for (const pin of cal.pins) {
    if (pin.auto) continue; // rebuilt below, never slipped or scored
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
  autoPlan(state);
}
