import { GCS, ROLE_INFO, SKILLS, SHIFT_END_HOUR, SHIFT_START_HOUR } from "./content";
import { dayOf } from "./clock";
import { createRng } from "./rng";
import { skillLevel } from "./skills";
import { addLog, logAchievements } from "./sim";
import { growAttributes, skillDemand } from "./attributes";
import {
  addHistory,
  adjustOpinion,
  bumpSignal,
  careerStageOf,
  cityOf,
  homeXpMult,
  legacyOf,
  peopleOf,
  portCityOf,
  workerTraitMods,
} from "./state";
import { isAvailable } from "./supervision";
import {
  COMPONENT_UNITS,
  PROJECT_DEFS,
  activeMegaProject,
  buildableComponent,
  componentPct,
  ensureMegaProjects,
  industryOf,
  projectOf,
  projectTotalPct,
} from "./industry";
import type {
  GameState,
  OfflineAssignment,
  OfflineProject,
  OfflineProjectKind,
  ReturnReport,
  SideWorkFocus,
  SkillId,
  TradeComponentId,
  Worker,
} from "./types";

/**
 * Side work & offline mega-projects (v1.15). Richard's design: offline
 * time is not the firm running itself — it is hired-hand work on a
 * commercial-scale project somewhere else, and later a whole crew on a
 * mega-project the town's growth demanded. One decision made online,
 * executed in absence, reported on return. Shift hours only, always:
 * nobody moonlights at 3 a.m.
 *
 * Tuning (bot-checked, see docs/balance.md):
 * - Focus XP 2.5/h — a quarter of productive online work (10/h), under
 *   half of yard practice (6/h). Absence must not out-grind presence.
 * - Side sq ft at 45% of the online task base rate.
 * - Hired-hand wage at 35% of role wage, capped at the journeyperson
 *   rate (the outfit keeps its margin; an owner moonlighting is a hand,
 *   not a foreman).
 *   The player's wage lands in company cash whole; crew labour hired
 *   out nets the firm a 15% coordination margin on the gross wage —
 *   the project pays the hand, the firm does not also pocket the wage
 *   it never paid. Same rule on the mall.
 * - Mall: 1,000 work units across three zones; a hand adds ~1.15
 *   units/day, so a full crew moves it well under 1%/day and finishing
 *   is an era of absences, not a weekend.
 * - Fatigue on return: +2.5 per offline day worked, capped +18 and
 *   never pushed past 65 — well below the fatigue-70 incident line.
 */

export const SIDE_XP_PER_HOUR = 2.5;
export const SIDE_SQFT_RATE = 0.45;
export const SIDE_WAGE_RATE = 0.35;
export const CREW_LABOUR_MARGIN = 0.15;
export const MALL_XP_PER_HOUR = 1.5;
export const MALL_WAGE_RATE = 0.85;
export const FATIGUE_PER_OFFLINE_DAY = 2.5;
export const FATIGUE_CAP_ADD = 18;
export const FATIGUE_RETURN_CEILING = 65;

export const SIDE_FOCI: { id: SideWorkFocus; label: string; baseRate: number }[] = [
  { id: "framing", label: "Framing", baseRate: 135 },
  { id: "insulation", label: "Insulation", baseRate: 130 },
  { id: "boardHanging", label: "Board hanging", baseRate: 120 },
  { id: "taping", label: "Taping and finishing", baseRate: 100 },
];

export const focusLabel = (focus: SideWorkFocus): string =>
  SIDE_FOCI.find((f) => f.id === focus)?.label ?? focus;

const skillLabel = (skill: SkillId): string => SKILLS.find((s) => s.id === skill)?.label ?? skill;

/** The side-work plan, lazy-created so old saves grow it on first touch. */
export const sideWorkOf = (state: GameState): NonNullable<GameState["sideWork"]> =>
  (state.sideWork ??= {
    assignments: {},
    stats: { absences: 0, shiftHours: 0, sideSqFt: 0, sideWages: 0, mallWages: 0, mallShiftHours: 0 },
  });

const statsOf = (state: GameState): NonNullable<NonNullable<GameState["sideWork"]>["stats"]> => {
  const sw = sideWorkOf(state);
  return (sw.stats ??= {
    absences: 0,
    shiftHours: 0,
    sideSqFt: 0,
    sideWages: 0,
    mallWages: 0,
    mallShiftHours: 0,
  });
};

/** The player's strongest field trade — the default focus, so an
 * absence works with zero setup. */
export function strongestFocus(state: GameState): SideWorkFocus {
  const player = state.workers.find((w) => w.isPlayer);
  let best: SideWorkFocus = "boardHanging";
  let bestLevel = -1;
  for (const f of SIDE_FOCI) {
    const level = player ? skillLevel(player, f.id) : 0;
    if (level > bestLevel) {
      bestLevel = level;
      best = f.id;
    }
  }
  return best;
}

export const focusOf = (state: GameState): SideWorkFocus =>
  state.sideWork?.focus && SIDE_FOCI.some((f) => f.id === state.sideWork!.focus)
    ? state.sideWork.focus
    : strongestFocus(state);

/**
 * Where a worker spends an absence. Defaults are the safety rule:
 * the player moonlights, the crew stays home — an absence never
 * silently strips the online crew. A mall assignment with no mall
 * standing reads as home; a PM coordinates the mall but does not
 * moonlight as a hired hand.
 */
export function assignmentOf(state: GameState, w: Worker): OfflineAssignment {
  const stored = state.sideWork?.assignments?.[w.id];
  const want: OfflineAssignment = stored ?? (w.isPlayer ? "side" : "home");
  if (want === "mall" || want === "project") {
    // "mall" is the v1.15 stored value; it reads as the active
    // mega-project (or the component being localized) in v1.22.
    if (careerStageOf(state) !== "owner") return "home";
    return activeMegaProject(state) || buildableComponent(state) ? "project" : "home";
  }
  if (want === "side" && w.role === "pm") return "home";
  return want;
}

export function setFocus(state: GameState, focus: SideWorkFocus): void {
  sideWorkOf(state).focus = focus;
}

export function setAssignment(state: GameState, workerId: number, where: OfflineAssignment): boolean {
  const w = state.workers.find((x) => x.id === workerId);
  if (!w) return false;
  if (where === "side" && w.role === "pm") return false;
  if (where === "mall" || where === "project") {
    ensureMegaProjectsAnnounced(state);
    if (careerStageOf(state) !== "owner") return false;
    if (!activeMegaProject(state) && !buildableComponent(state)) return false;
    where = "project";
  }
  const sw = sideWorkOf(state);
  (sw.assignments ??= {})[workerId] = where;
  return true;
}

/** Point the offline crew at a different mega-project (one at a
 * time). Choosing a finished factory/farm points them at its
 * component work instead. */
export function setActiveProject(state: GameState, kind: OfflineProjectKind): boolean {
  ensureMegaProjectsAnnounced(state);
  if (!projectOf(state, kind)) return false;
  industryOf(state).active = kind;
  return true;
}

/** Choose the next component to localize. The decision is online;
 * the crew build it offline once its parent project stands. */
export function setTradeTarget(state: GameState, id: TradeComponentId): boolean {
  ensureMegaProjectsAnnounced(state);
  const ind = industryOf(state);
  if (ind.components?.[id]?.local) return false;
  ind.target = id;
  return true;
}

/* ---------- The mega-projects (mall v1.15; factory & farm v1.22) ---------- */

export const MALL_ZONES = PROJECT_DEFS.mall.zones;

export const mallTotalPct = (mall: OfflineProject): number => projectTotalPct(mall);

export { projectTotalPct };

const UNLOCK_LINES: Record<OfflineProjectKind, { title: string; body: (name: string, city: string) => string }> = {
  mall: {
    title: "The town wants a mall",
    body: (_name, city) =>
      `${city} has grown enough that a shopping centre is going up on the edge of town — and the developer is hiring hands. Assign crew to it on the Crew tab; they will work it while you're away, a few percent at a time.`,
  },
  factory: {
    title: "The town wants a factory",
    body: (name, city) =>
      `Jobs in ${city} lag the rooftops, so ${name} is going up — offline work, a few percent at a time. Until its components are built locally, everything it needs rides in as imports; what it makes ships out. The trade ledger is on the City tab.`,
  },
  farm: {
    title: "The town wants feeding",
    body: (name, city) =>
      `${city} has outgrown imported food. ${name} is being raised — barns, silos and packing sheds, worked while you're away. Feed and cold storage are imported until the crew builds them local.`,
  },
};

/** Ensure demand-unlocked mega-projects exist, announcing new ones. */
export function ensureMegaProjectsAnnounced(state: GameState): OfflineProjectKind[] {
  const unlocked = ensureMegaProjects(state);
  for (const kind of unlocked) {
    const project = projectOf(state, kind)!;
    const city = project.town === "portsable" ? portCityOf(state) : cityOf(state);
    const line = UNLOCK_LINES[kind];
    addLog(state, { kind: "info", title: line.title, body: line.body(project.name, city.name) });
  }
  return unlocked;
}

/** Create the mall the moment demand is met (v1.15 entry point,
 * kept for compatibility; industry unlocks ride along). */
export function ensureOfflineProject(state: GameState): OfflineProject | undefined {
  ensureMegaProjectsAnnounced(state);
  return state.offlineProject;
}

/* ---------- Shift hours ---------- */

/** Shift hours (07:00–15:00) inside [start, start+minutes). Offline
 * work counts these and only these — never raw absence. */
export function shiftHoursBetween(start: number, minutes: number): number {
  const end = start + minutes;
  let total = 0;
  const firstDay = Math.floor(start / 1440);
  const lastDay = Math.floor(Math.max(start, end - 1) / 1440);
  for (let d = firstDay; d <= lastDay; d++) {
    const shiftStart = d * 1440 + SHIFT_START_HOUR * 60;
    const shiftEnd = d * 1440 + SHIFT_END_HOUR * 60;
    total += Math.max(0, Math.min(end, shiftEnd) - Math.max(start, shiftStart));
  }
  return total / 60;
}

/* ---------- The absence ---------- */

export interface OfflinePlan {
  /** Workers who will be away from the firm for the whole catch-up. */
  awayIds: Set<number>;
  side: Worker[];
  mall: Worker[];
  /** Assigned but unable to go (training, injury, mid-drive) — they stay home. */
  stayedHome: string[];
  mallUnlockedNow: boolean;
  /** Mega-project kinds demand unlocked at departure (v1.22). */
  unlockedKinds: OfflineProjectKind[];
  /** The project (or component) the project crew will work. */
  project?: OfflineProject;
  componentId?: TradeComponentId;
}

/**
 * Resolve the pre-made assignment at the moment of absence. Whoever
 * goes isn't home: the sim excludes them from online work, wages and
 * supervision for the whole catch-up, while promises, inspections and
 * the rest of the firm run exactly as they would have.
 */
export function planOfflineAbsence(state: GameState): OfflinePlan {
  const hadMall = state.offlineProject !== undefined;
  const unlockedKinds = ensureMegaProjectsAnnounced(state);
  // A buildable component the player pointed at (active choice on its
  // finished parent) wins over other unfinished projects; otherwise
  // the active mega-project is the work.
  const component = buildableComponent(state);
  const project =
    component && state.industry?.active === component.parent
      ? undefined
      : activeMegaProject(state);
  const plan: OfflinePlan = {
    awayIds: new Set(),
    side: [],
    mall: [],
    stayedHome: [],
    mallUnlockedNow: !hadMall && state.offlineProject !== undefined,
    unlockedKinds,
    project,
    componentId: component?.id,
  };
  for (const w of state.workers) {
    const where = assignmentOf(state, w);
    if (where === "home") continue;
    const travelling = w.travel != null || (w.isPlayer && state.travel != null);
    if (!isAvailable(w, state.time) || travelling) {
      plan.stayedHome.push(w.name);
      continue;
    }
    plan.awayIds.add(w.id);
    if (where === "side") plan.side.push(w);
    else plan.mall.push(w);
  }
  return plan;
}

const wageOf = (w: Worker): number =>
  Math.min(w.isPlayer ? ROLE_INFO[w.role].wage : w.wagePerHour, ROLE_INFO.journeyperson.wage);

/** Competency grade from the focus hand, QC eye, safety and fatigue,
 * with a little weather in it. Deterministic per absence. */
function competencyGrade(state: GameState, w: Worker, focus: SideWorkFocus, salt: number): number {
  const rng = createRng((state.seed ^ salt ^ (w.id * 2654435761)) >>> 0);
  const base =
    58 +
    skillLevel(w, focus) * 1.6 +
    skillLevel(w, "qualityControl") * 0.7 +
    skillLevel(w, "safety") * 0.4 -
    Math.max(0, w.fatigue - 40) * 0.25 +
    (rng.next() * 2 - 1) * 7;
  return Math.round(Math.max(35, Math.min(98, base)));
}

export const gradeLabel = (grade: number): string =>
  grade >= 90 ? "The foreman asked for you by name" :
  grade >= 80 ? "Clean work, no callbacks" :
  grade >= 70 ? "Solid hand, kept pace" :
  grade >= 60 ? "Got through it" :
  "A rough stretch — the foreman noticed";

/**
 * Who hired the hands. Early on it is generic; once the firm has a
 * name, GCs hire you onto their commercial work, and occasionally —
 * if Brent can stand you — QuickHang does. Small ledger movement.
 */
function hiringOutfit(state: GameState, salt: number): { name: string; personId?: string } {
  if (careerStageOf(state) !== "owner" || state.reputation < 2)
    return { name: "a commercial outfit across town" };
  const rng = createRng((state.seed ^ salt ^ 0x51de) >>> 0);
  const brent = peopleOf(state).brent;
  if (brent && brent.opinion > -25 && rng.chance(0.18))
    return { name: "Brent's QuickHang Bros", personId: "brent" };
  const gc = rng.pick(GCS);
  return { name: `${gc.name}'s commercial crew`, personId: gc.id === "harbourline" ? "dana" : undefined };
}

/**
 * Apply the absence's offline work after the sim has run the firm at
 * home. `startTime`/`minutes` describe the simulated interval;
 * `fatigueBefore` is each away worker's fatigue at departure, so the
 * return number is theirs, not whatever rest the sim handed them.
 * Returns the report sections; cash/XP/fatigue are applied here.
 */
export function applyOfflineWork(
  state: GameState,
  plan: OfflinePlan,
  startTime: number,
  minutes: number,
  fatigueBefore: Map<number, number>,
): Pick<ReturnReport, "side" | "mall" | "fatigue" | "notes"> & { localized: string[] } {
  const shiftHours = shiftHoursBetween(startTime, minutes);
  const daysWorked = shiftHours / (SHIFT_END_HOUR - SHIFT_START_HOUR);
  const notes: string[] = [];
  const fatigue: ReturnReport["fatigue"] = [];
  const stats = statsOf(state);
  stats.absences += 1;
  stats.shiftHours += shiftHours;

  if (plan.stayedHome.length)
    notes.push(`${plan.stayedHome.join(", ")} couldn't go — training, injury or a drive in progress kept them home.`);

  const applyFatigue = (w: Worker, workedDays: number): void => {
    const before = fatigueBefore.get(w.id) ?? w.fatigue;
    const add = Math.min(FATIGUE_CAP_ADD, FATIGUE_PER_OFFLINE_DAY * workedDays);
    w.fatigue = before >= FATIGUE_RETURN_CEILING ? before : Math.min(FATIGUE_RETURN_CEILING, before + add);
    if (workedDays > 0) fatigue.push({ name: w.name, fatigue: Math.round(w.fatigue) });
  };

  let side: ReturnReport["side"];
  if (plan.side.length && shiftHours > 0) {
    const focus = focusOf(state);
    const def = SIDE_FOCI.find((f) => f.id === focus)!;
    const outfit = hiringOutfit(state, startTime);
    let sqFt = 0;
    let xp = 0;
    let wages = 0;
    let cashWages = 0;
    for (const w of plan.side) {
      if (!state.workers.includes(w)) continue;
      const mods = workerTraitMods(state, w);
      const level = skillLevel(w, focus);
      const workerSqFt =
        def.baseRate * SIDE_SQFT_RATE * (1 + level * 0.02) * mods.rateMult * shiftHours;
      const workerXp =
        SIDE_XP_PER_HOUR * shiftHours * mods.xpMult * (w.isPlayer ? homeXpMult(state) : 1);
      const workerWage = wageOf(w) * SIDE_WAGE_RATE * shiftHours;
      w.xp[focus] += workerXp;
      w.xp.safety += 0.5 * shiftHours * mods.xpMult;
      // Side work maintains the body (v1.16): the focus trade's
      // attributes grow in absence, and absence never decays.
      growAttributes(w, skillDemand(focus), shiftHours, dayOf(startTime), 0.6);
      sqFt += workerSqFt;
      xp += workerXp;
      wages += workerWage;
      cashWages += w.isPlayer ? workerWage : workerWage * CREW_LABOUR_MARGIN;
      applyFatigue(w, daysWorked);
    }
    wages = Math.round(wages);
    // v1.52.2 QA: the report prints what cash actually received —
    // crew hands are paid by the outfit; the firm keeps its margin.
    const credited = Math.round(cashWages);
    state.cash += credited;
    stats.sideSqFt += Math.round(sqFt);
    stats.sideWages += credited;
    const lead = plan.side.find((w) => w.isPlayer) ?? plan.side[0];
    const grade = competencyGrade(state, lead, focus, startTime);
    // The grade is a character signal (v1.6): clean hired-hand work is
    // skill pride; a rough stretch that still paid is money talking.
    if (lead.isPlayer) {
      if (grade >= 80) bumpSignal(state, "skillOriented", 1);
      else if (grade < 60) bumpSignal(state, "moneyMotivated", 1);
    }
    if (outfit.personId && lead.isPlayer) {
      if (grade >= 80)
        adjustOpinion(state, outfit.personId, 1, "Clean work as a hired hand");
      else if (grade < 55)
        adjustOpinion(state, outfit.personId, -1, "Rough stretch as a hired hand");
    }
    side = {
      focus,
      focusLabel: focusLabel(focus),
      outfit: outfit.name,
      workers: plan.side.map((w) => w.name),
      sqFt: Math.round(sqFt),
      xp: Math.round(xp),
      wages: credited,
      grade,
      gradeLabel: gradeLabel(grade),
    };
    addLog(state, {
      kind: "money",
      title: "Side work",
      body: `${side.workers.join(", ")} hired out to ${outfit.name} — ${side.sqFt.toLocaleString()} sq ft of ${focusLabel(focus).toLowerCase()}, $${credited.toLocaleString()} banked${credited < wages ? ` (crew wages paid by the outfit; the firm keeps its margin of the $${wages.toLocaleString()} gross)` : " in wages"}. Foreman's grade: ${grade}.`,
    });
  } else {
    for (const w of plan.side) applyFatigue(w, 0);
  }

  let mall: ReturnReport["mall"];
  const localized: string[] = [];
  const project = plan.project;
  const unlockedNow = project !== undefined && plan.unlockedKinds.includes(project.kind);
  if (project && (plan.mall.length || unlockedNow)) {
    const defs = PROJECT_DEFS[project.kind].zones;
    const totalFrom = projectTotalPct(project);
    const zoneFrom = new Map(project.zones.map((z) => [z.id, z.pct]));
    let wages = 0;
    let completed = false;
    if (plan.mall.length && shiftHours > 0 && project.completedDay === undefined) {
      // Crew output in work units per day, split across zones in order:
      // each hand works the earliest unfinished zone, at a rate their
      // relevant skills set. A PM coordinates instead of swinging.
      let remainingUnits = 0;
      const perWorker: { w: Worker; unitsPerDay: number; skill: SkillId }[] = [];
      for (const w of plan.mall) {
        if (!state.workers.includes(w)) continue;
        const zoneDef = defs.find(
          (d) => (project.zones.find((z) => z.id === d.id)?.pct ?? 0) < 100,
        );
        const skills = zoneDef?.skills ?? ["framing"];
        const skill = skills.reduce((a, b) => (skillLevel(w, b) > skillLevel(w, a) ? b : a), skills[0]);
        const level = w.role === "pm" ? skillLevel(w, "supervision") : skillLevel(w, skill);
        const factor = Math.min(1.35, 0.75 + level * 0.02) * workerTraitMods(state, w).rateMult;
        const unitsPerDay = 1.15 * factor * (w.role === "pm" ? 0.6 : 1);
        perWorker.push({ w, unitsPerDay, skill: w.role === "pm" ? "supervision" : skill });
        remainingUnits += unitsPerDay * daysWorked;
      }
      const potential = remainingUnits;
      let applied = 0;
      for (const def of defs) {
        const zone = project.zones.find((z) => z.id === def.id)!;
        const room = (def.units * (100 - zone.pct)) / 100;
        const use = Math.min(room, remainingUnits);
        zone.pct = Math.min(100, zone.pct + (use / def.units) * 100);
        remainingUnits -= use;
        applied += use;
        if (remainingUnits <= 0) break;
      }
      // If it finished mid-absence, wages/XP/fatigue only run until
      // the doors opened — the rest of the absence was rest.
      const workedShare = potential > 0 ? applied / potential : 0;
      const effectiveHours = shiftHours * workedShare;
      for (const { w, skill } of perWorker) {
        const mods = workerTraitMods(state, w);
        w.xp[skill] += MALL_XP_PER_HOUR * effectiveHours * mods.xpMult * (w.isPlayer ? homeXpMult(state) : 1);
        w.xp.safety += 0.5 * effectiveHours * mods.xpMult;
        growAttributes(w, skillDemand(skill), effectiveHours, dayOf(startTime), 0.6);
        wages += wageOf(w) * MALL_WAGE_RATE * effectiveHours;
        applyFatigue(w, daysWorked * workedShare);
      }
      wages = Math.round(wages * CREW_LABOUR_MARGIN);
      state.cash += wages;
      stats.mallWages += wages;
      stats.mallShiftHours += effectiveHours;
      if (project.zones.every((z) => z.pct >= 100)) {
        completed = true;
        completeMegaProject(state, project);
      }
    } else {
      for (const w of plan.mall) applyFatigue(w, 0);
    }
    mall = {
      kind: project.kind,
      name: project.name,
      workers: plan.mall.map((w) => w.name),
      zoneDeltas: project.zones.map((z) => ({
        name: z.name,
        from: Math.round((zoneFrom.get(z.id) ?? 0) * 10) / 10,
        to: Math.round(z.pct * 10) / 10,
      })),
      totalFrom,
      totalTo: projectTotalPct(project),
      wages,
      completed,
      unlocked: unlockedNow,
    };
  } else if (plan.componentId && plan.mall.length) {
    // Component localization (v1.22): the parent stands, the player
    // chose what to stop importing, and the crew build it in absence
    // at the same reduced offline rate.
    const ind = industryOf(state);
    const compDef = buildableComponent(state);
    const compState = ((ind.components ??= {})[plan.componentId] ??= {});
    const from = componentPct(state, plan.componentId);
    let wages = 0;
    let completed = false;
    if (shiftHours > 0 && !compState.local) {
      const skills = compDef?.skills ?? ["framing"];
      let remainingUnits = 0;
      const perWorker: { w: Worker; skill: SkillId }[] = [];
      for (const w of plan.mall) {
        if (!state.workers.includes(w)) continue;
        const skill = skills.reduce((a, b) => (skillLevel(w, b) > skillLevel(w, a) ? b : a), skills[0]);
        const level = w.role === "pm" ? skillLevel(w, "supervision") : skillLevel(w, skill);
        const factor = Math.min(1.35, 0.75 + level * 0.02) * workerTraitMods(state, w).rateMult;
        remainingUnits += 1.15 * factor * (w.role === "pm" ? 0.6 : 1) * daysWorked;
        perWorker.push({ w, skill: w.role === "pm" ? "supervision" : skill });
      }
      const room = (COMPONENT_UNITS * (100 - from)) / 100;
      const applied = Math.min(room, remainingUnits);
      const workedShare = remainingUnits > 0 ? applied / remainingUnits : 0;
      const effectiveHours = shiftHours * workedShare;
      compState.pct = Math.min(100, from + (applied / COMPONENT_UNITS) * 100);
      for (const { w, skill } of perWorker) {
        const mods = workerTraitMods(state, w);
        w.xp[skill] += MALL_XP_PER_HOUR * effectiveHours * mods.xpMult * (w.isPlayer ? homeXpMult(state) : 1);
        w.xp.safety += 0.5 * effectiveHours * mods.xpMult;
        growAttributes(w, skillDemand(skill), effectiveHours, dayOf(startTime), 0.6);
        wages += wageOf(w) * MALL_WAGE_RATE * effectiveHours;
        applyFatigue(w, daysWorked * workedShare);
      }
      wages = Math.round(wages * CREW_LABOUR_MARGIN);
      state.cash += wages;
      stats.mallWages += wages;
      stats.mallShiftHours += effectiveHours;
      if (compState.pct >= 100) {
        completed = true;
        compState.local = true;
        compState.pct = 100;
        if (ind.target === plan.componentId) ind.target = undefined;
        const name = compDef?.name ?? plan.componentId;
        localized.push(name);
        addHistory(state, {
          kind: "milestone",
          text: `The ${name.toLowerCase()} went local — one import line closed for good.`,
        });
        addLog(state, {
          kind: "money",
          title: `${name} is local now`,
          body: `The crew finished the ${name.toLowerCase()} in absence. That component no longer rides in as imports; the trade ledger keeps the difference.`,
        });
        resetProjectAssignments(state);
        logAchievements(state);
      }
    } else {
      for (const w of plan.mall) applyFatigue(w, 0);
    }
    mall = {
      kind: compDef?.parent,
      name: compDef ? `${compDef.name} (localizing)` : "Component work",
      workers: plan.mall.map((w) => w.name),
      zoneDeltas: [
        { name: compDef?.name ?? plan.componentId, from: Math.round(from * 10) / 10, to: Math.round(componentPct(state, plan.componentId) * 10) / 10 },
      ],
      totalFrom: Math.round(from * 10) / 10,
      totalTo: Math.round(componentPct(state, plan.componentId) * 10) / 10,
      wages,
      completed,
      unlocked: false,
    };
  } else if (plan.unlockedKinds.length) {
    // Industry was demanded at departure but nobody was assigned to
    // it — the report still names what is hiring.
    const kind = plan.unlockedKinds[0];
    const unlockedProject = projectOf(state, kind);
    if (unlockedProject) {
      mall = {
        kind,
        name: unlockedProject.name,
        workers: [],
        zoneDeltas: unlockedProject.zones.map((z) => ({ name: z.name, from: 0, to: Math.round(z.pct * 10) / 10 })),
        totalFrom: 0,
        totalTo: projectTotalPct(unlockedProject),
        wages: 0,
        completed: false,
        unlocked: true,
      };
    }
    for (const w of plan.mall) applyFatigue(w, 0);
  } else {
    for (const w of plan.mall) applyFatigue(w, 0);
  }

  return { side, mall, fatigue, notes, localized };
}

/** Nobody stays assigned to finished work; the next absence is
 * theirs to plan again. */
function resetProjectAssignments(state: GameState): void {
  const assignments = state.sideWork?.assignments;
  if (!assignments) return;
  for (const id of Object.keys(assignments)) {
    const where = assignments[Number(id)];
    if (where === "mall" || where === "project") assignments[Number(id)] = "home";
  }
}

/**
 * A mega-project opens: the tile settles into the normal palette as
 * a permanent building and the demand loop turns. The mall brings
 * commerce; the factory brings jobs and housing hunger; the farm
 * brings jobs and food security that settles people.
 */
function completeMegaProject(state: GameState, project: OfflineProject): void {
  project.completedDay = dayOf(state.time);
  const def = PROJECT_DEFS[project.kind];
  const city = project.town === "portsable" ? portCityOf(state) : cityOf(state);
  if (project.kind === "mall") {
    city.jobs = Math.min(100, city.jobs + 8);
    city.population += 120;
    // New jobs pull people in faster than roofs appear: housing
    // satisfaction dips, and the plan room hears about it —
    // residential tenders follow the demand.
    city.housing = Math.max(10, city.housing - 4);
    city.power = Math.max(10, city.power - 2);
    city.water = Math.max(10, city.water - 2);
  } else if (project.kind === "factory") {
    city.jobs = Math.min(100, city.jobs + 10);
    city.population += 90;
    city.housing = Math.max(10, city.housing - 5);
    city.power = Math.max(10, city.power - 3);
    city.water = Math.max(10, city.water - 2);
  } else {
    city.jobs = Math.min(100, city.jobs + 6);
    city.population += 60;
    // Food security settles a town: housing satisfaction steadies
    // even as farm families arrive.
    city.housing = Math.min(100, city.housing + 2);
    city.water = Math.max(10, city.water - 3);
  }
  city.buildings.push({ name: project.name, kind: "commercial", sqFt: def.sqFt, day: project.completedDay });
  if (city.buildings.length > 60) city.buildings.splice(0, city.buildings.length - 60);
  state.legacyScore = legacyOf(state) + def.legacy;
  addHistory(state, {
    kind: "milestone",
    text: `${project.name} opened in ${city.name} — built a few percent at a time, in the hours nobody was watching.`,
  });
  const body =
    project.kind === "mall"
      ? `${project.name} opened its doors in ${city.name}. Jobs up, people arriving, and every one of them needs somewhere to live — expect the plan room to feel it.`
      : project.kind === "factory"
        ? `${project.name} is producing in ${city.name}. Jobs up, families arriving for them, and housing demand right behind — the plan room will feel it. What it still imports is on the City tab trade ledger.`
        : `${project.name} is feeding ${city.name}. Farm jobs, settled families, and produce shipping out — check the trade ledger, and the plan room.`;
  addLog(state, {
    kind: "money",
    title: project.kind === "mall" ? "The mall is open" : `${project.name} is open`,
    body,
  });
  logAchievements(state);
  resetProjectAssignments(state);
}

export { skillLabel as offlineSkillLabel };
