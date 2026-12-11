import { skillLevel } from "./skills";
import { activeProjects, certValid, isGigProject, labourModelOf, workerLocationOf, workerProject } from "./state";
import type { GameState, Project, Worker } from "./types";

/** Apprentices each journeyperson or foreman can supervise, open shop.
 * Union shops run a wider ratio (3) — see supervisionReport. */
export const APPRENTICE_RATIO = 2;
export const UNION_APPRENTICE_RATIO = 3;

export const isAvailable = (w: Worker, time: number): boolean =>
  !(w.trainingUntil !== undefined && w.trainingUntil > time) &&
  !(w.injuredUntil !== undefined && w.injuredUntil > time) &&
  !(w.chargedUntil !== undefined && w.chargedUntil > time) &&
  // Beyond the Gate (v1.42): off-site entirely until they return.
  !(w.expeditionUntil !== undefined && w.expeditionUntil > time);

/** A lead is a foreman, or the player once they hold supervisor training. */
export const isLead = (w: Worker, time: number): boolean =>
  w.role === "foreman" || (w.isPlayer && certValid(w, "supervisor", time));

/** People one lead can run: 4, plus 1 for every 5 Supervision levels. */
export const leadCapacity = (w: Worker): number => 4 + Math.floor(skillLevel(w, "supervision") / 5);

export interface SupervisionReport {
  leads: number;
  capacity: number;
  supervised: number;
  /** Output multiplier for everyone who isn't a lead. */
  efficiency: number;
  /** Incident risk multiplier for everyone who isn't a lead. */
  riskMult: number;
  apprentices: number;
  apprenticeLimit: number;
  /** Extra multiplier for apprentices over the ratio. */
  apprenticeEfficiency: number;
}

/**
 * There's no cap on headcount. What limits a crew is whether someone
 * qualified is running it. Over the cap, output and safety both drop.
 *
 * With a project given, the report covers only the crew assigned to that
 * project — and a project manager assigned to it counts as a lead.
 * Without one, it covers the first active project (or everyone, when no
 * project is running), matching the pre-v0.7 single-project behaviour.
 */
export function supervisionReport(
  state: GameState,
  project?: Project,
  awayWorkerIds?: ReadonlySet<number>,
): SupervisionReport {
  const act = activeProjects(state);
  const target = project ?? act[0];
  const crew = target ? state.workers.filter((w) => workerProject(state, w) === target) : state.workers;
  // Present means present (v1.14): a hand mid-drive, or assigned to
  // a gig they're not standing on, supervises and is supervised by
  // nobody until they arrive.
  const present = crew.filter(
    (w) =>
      !(awayWorkerIds?.has(w.id) ?? false) &&
      isAvailable(w, state.time) &&
      !w.travel &&
      !(target && isGigProject(target) && workerLocationOf(state, w).projectId !== target.id),
  );
  const isReportLead = (w: Worker): boolean => isLead(w, state.time) || w.role === "pm";
  const leads = present.filter(isReportLead);
  const supervised = present.filter((w) => !isReportLead(w) && w.task !== "idle");
  // A service crew runs itself (v1.14): partial scopes are one or
  // two hands with a work order, not a site needing a lead chain.
  // The floor covers two; a third hand on a gig needs a real lead.
  const capacity = Math.max(
    leads.reduce((sum, w) => sum + leadCapacity(w), 0),
    target && isGigProject(target) ? 2 : 0,
  );

  let efficiency = 1;
  let riskMult = 1;
  if (supervised.length > capacity) {
    efficiency = capacity === 0 ? 0.4 : Math.max(0.4, capacity / supervised.length);
    riskMult = capacity === 0 ? 3 : 1 + ((supervised.length - capacity) / capacity) * 2;
  }

  const apprentices = supervised.filter((w) => w.role === "apprentice").length;
  const mentorCrew = present.filter((w) => w.role === "journeyperson" || w.role === "foreman");
  const ratio = labourModelOf(state) === "union" ? UNION_APPRENTICE_RATIO : APPRENTICE_RATIO;
  // A Red Seal mentor (v1.8) carries one more apprentice than the
  // ratio allows — the endorsement is proof they can teach at that
  // load. In a union shop that's 4 per Red Seal mentor (3 + 1).
  const apprenticeLimit = Math.max(
    mentorCrew.reduce(
      (sum, w) => sum + ratio + (certValid(w, "redSeal", state.time) ? 1 : 0),
      0,
    ),
    target && isGigProject(target) ? 1 : 0,
  );
  const apprenticeEfficiency =
    apprentices > apprenticeLimit ? Math.max(0.5, apprenticeLimit / Math.max(1, apprentices)) : 1;

  return {
    leads: leads.length,
    capacity,
    supervised: supervised.length,
    efficiency,
    riskMult,
    apprentices,
    apprenticeLimit,
    apprenticeEfficiency,
  };
}
