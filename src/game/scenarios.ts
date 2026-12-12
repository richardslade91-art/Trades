import { scenarioById, type ScenarioCondition, type ScenarioDef } from "./content";
import { dayOf } from "./clock";
import { careerStageOf, cityOf, legacyOf, projectsOf } from "./state";
import type { GameState, ScenarioState } from "./types";

/**
 * Hard Winters (v1.36): scenario starts with honest terms.
 *
 * The v0.8 scenarios were owner starts with a cash/projects/rep
 * goal. Hard Winters adds five starting conditions beside the
 * existing modes — Deep Winter in Career and Founding variants,
 * In the Hole, One Truck Town, Second Generation — each with
 * its terms printed on the creation card, a goal tracked on the
 * Record tab, legacy banked once on completion, and a soft
 * failure: the goal lapses, the career continues underneath.
 *
 * Doctrine: scenarios are starting conditions, never starting
 * certifications or traits. Those are still bled for. The one
 * head start that looks like prestige — Second Generation's
 * legacy and retirement record — is the family name, and its
 * heirloom case starts explicitly empty.
 *
 * This module is progress derivation + the daily latch, like
 * magnate.ts/heirlooms.ts. The v0.8 scenarios resolve exactly
 * as before (same status words, same log lines, no legacy);
 * Hard Winters goals latch only on a real day roll.
 */

export interface ScenarioConditionProgress {
  kind: ScenarioCondition["kind"];
  label: string;
  labelFr: string;
  /** Raw current value (cash for cash/debtFree, counts else). */
  current: number;
  target: number;
  met: boolean;
  /** 0..1 toward the target, for the bar. */
  fraction: number;
}

export interface ScenarioProgress {
  def: ScenarioDef;
  status: ScenarioState["status"];
  /** Career day within the goal window, 1-based, capped. */
  day: number;
  days: number;
  daysLeft: number;
  conditions: ScenarioConditionProgress[];
  fraction: number;
  met: boolean;
}

/** Counters at creation, so relative goals measure this career. */
export function scenarioBaseline(state: GameState): NonNullable<ScenarioState["baseline"]> {
  return {
    cash: Math.round(state.cash),
    projects: state.projectsCompletedTotal ?? 0,
    gigs: (state.gigRecord?.gigs ?? 0) + (state.juggleStats?.serviceCompleted ?? 0),
    housesOccupied: state.subdivisionRecord?.housesOccupied ?? 0,
    population: Math.round(cityOf(state).population),
    legacy: legacyOf(state),
  };
}

function conditionProgress(
  state: GameState,
  sc: ScenarioState,
  cond: ScenarioCondition,
): ScenarioConditionProgress {
  const base = sc.baseline;
  let current = 0;
  let fraction = 0;
  switch (cond.kind) {
    case "cash":
      current = Math.round(state.cash);
      fraction = cond.target > 0 ? state.cash / cond.target : state.cash >= cond.target ? 1 : 0;
      break;
    case "projects":
      current = (state.projectsCompletedTotal ?? 0) - (base?.projects ?? 0);
      fraction = current / cond.target;
      break;
    case "reputation":
      current = state.reputation;
      fraction = current / cond.target;
      break;
    case "gigs":
      current =
        (state.gigRecord?.gigs ?? 0) +
        (state.juggleStats?.serviceCompleted ?? 0) -
        (base?.gigs ?? 0);
      fraction = current / cond.target;
      break;
    case "population":
      current = Math.round(cityOf(state).population);
      fraction = current / cond.target;
      break;
    case "houses":
      current = (state.subdivisionRecord?.housesOccupied ?? 0) - (base?.housesOccupied ?? 0);
      fraction = current / cond.target;
      break;
    case "legacy":
      current = legacyOf(state);
      fraction = current / cond.target;
      break;
    case "registered":
      current = careerStageOf(state) === "owner" ? 1 : 0;
      fraction = current;
      break;
    case "inheritedProject": {
      const p = sc.projectId
        ? projectsOf(state).find((x) => x.id === sc.projectId)
        : undefined;
      current = p?.completed ? 1 : 0;
      fraction = current;
      break;
    }
    case "debtFree": {
      current = Math.round(state.cash);
      const start = base?.cash ?? Math.min(0, state.cash);
      fraction =
        state.cash >= cond.target
          ? 1
          : start < cond.target
            ? (state.cash - start) / (cond.target - start)
            : 0;
      break;
    }
  }
  const met =
    cond.kind === "debtFree" || cond.kind === "cash"
      ? state.cash >= cond.target
      : current >= cond.target;
  return {
    kind: cond.kind,
    label: cond.label,
    labelFr: cond.labelFr,
    current,
    target: cond.target,
    met,
    fraction: Math.max(0, Math.min(1, fraction)),
  };
}

/** Goal progress for the Site/Record cards, or null in the sandbox. */
export function scenarioProgress(state: GameState): ScenarioProgress | null {
  const sc = state.scenario;
  if (!sc) return null;
  const def = scenarioById(sc.id);
  if (!def) return null;
  const primary: ScenarioCondition = {
    kind: def.goal.kind,
    target: def.goal.target,
    label: def.goalLabel,
    labelFr: def.goalLabelFr ?? def.goalLabel,
  };
  const conditions = [primary, ...(def.conditions ?? [])].map((c) =>
    conditionProgress(state, sc, c),
  );
  const elapsed = Math.max(0, dayOf(state.time) - sc.startedDay);
  return {
    def,
    status: sc.status,
    day: Math.min(def.goal.days, elapsed + 1),
    days: def.goal.days,
    daysLeft: Math.max(0, def.goal.days - elapsed),
    conditions,
    fraction: conditions.reduce((sum, c) => sum + c.fraction, 0) / conditions.length,
    met: conditions.every((c) => c.met),
  };
}

export interface ScenarioEvent {
  kind: "info" | "warn" | "money";
  title: string;
  body: string;
  /** Legacy to bank (Hard Winters completion, once). */
  legacy: number;
  /** History line to write, if any. */
  history?: string;
}

/**
 * One scenario day: complete on the goal, lapse on the deadline.
 * The v0.8 scenarios keep their original check cadence and log
 * lines. Hard Winters latch only on a real day roll (`rolledDay`)
 * — a goal finished on its last day is recognized the next
 * morning, and the deadline lapses the morning after it, so
 * "by day 75" means the whole of day 75 is yours to work.
 * Deterministic, no RNG; no scenario, no event, no state touched.
 */
export function dailyScenario(
  state: GameState,
  today: number,
  rolledDay: boolean,
): ScenarioEvent | null {
  const sc = state.scenario;
  if (!sc || sc.status !== "active") return null;
  const def = scenarioById(sc.id);
  if (!def) return null;
  if (def.hard && !rolledDay) return null;
  const progress = scenarioProgress(state);
  if (!progress) return null;
  if (progress.met) {
    sc.status = "won";
    if (!def.hard) {
      return {
        kind: "info",
        title: "Scenario complete",
        body: `${def.name}: ${def.goalLabel}`,
        legacy: 0,
      };
    }
    sc.resolvedDay = today;
    const legacy = sc.legacyAwarded ? 0 : (def.legacyReward ?? 0);
    sc.legacyAwarded = true;
    return {
      kind: "money",
      title: "Scenario complete",
      body: `${def.name}: ${def.goalLabel} — done on day ${Math.max(1, today - sc.startedDay)} of the goal window. The towns remember a start like that (+${legacy} legacy). The career continues underneath, open-ended now.`,
      legacy,
      history: `Completed the ${def.name} scenario — ${def.goalLabel.charAt(0).toLowerCase()}${def.goalLabel.slice(1)}`,
    };
  }
  const elapsed = today - sc.startedDay;
  // v1.52.2 QA: the morning roll into day startedDay+days is the
  // first moment past the window — the met check above already
  // recognized a last-day finish, so no extra day is granted.
  const pastDeadline = elapsed >= def.goal.days;
  if (pastDeadline) {
    sc.status = "lost";
    if (!def.hard) {
      return {
        kind: "warn",
        title: "Scenario failed",
        body: `${def.name} slipped away. The sandbox continues — no shame in it.`,
        legacy: 0,
      };
    }
    sc.resolvedDay = today;
    return {
      kind: "warn",
      title: "Scenario goal lapsed",
      body: `${def.name}: ${def.goalLabel} — the window closed. No penalty and no shame in it; the goal lapses and the career continues underneath, exactly as it was.`,
      legacy: 0,
      history: `The ${def.name} scenario goal lapsed — the career carried on`,
    };
  }
  return null;
}
