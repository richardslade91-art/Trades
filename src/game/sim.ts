import {
  COMMERCIAL_PAYMENT_DAYS,
  HOLDBACK_RATE,
  HOLDBACK_RELEASE_DAYS,
  MINUTES_PER_DAY,
  RESIDENTIAL_PAYMENT_DAYS,
  SHIFT_START_HOUR,
  SQFT_PER_BOARD,
  WASTE_FACTOR,
  GCS,
  LIVE_PROMPTS,
  RIVALS,
  SKILLS,
  TRAIT_ORIGIN_LINES,
  cardById,
  certById,
  courseById,
  personById,
  taskById,
  toolTierOf,
  traitById,
} from "./content";
import { dayOf, daysToMinutes, formatClock, hourOf, isShiftTime } from "./clock";
import {
  AGGREGATE_PILE_CAP,
  EXCESS_FILL_SALE,
  HAUL_GAS_PER_LOAD,
  HAUL_MINUTES_PER_LOAD,
  KEPT_FILL_LOADS,
  drawAggregate,
} from "./materials";
import { createRng, type Rng } from "./rng";
import { skillLevel, totalLevel } from "./skills";
import {
  CREDIT_DAILY_RATE,
  OFFICE_OVERHEAD_PER_DAY,
  SQFT_PER_LUMBER_BUNDLE,
  UNION_DUES_PER_WORKER_DAY,
  activeProjects,
  addHistory,
  addRisk,
  argmaxSignal,
  adjustGcRep,
  adjustOpinion,
  bodyOf,
  bumpSignal,
  careerStageOf,
  certExpired,
  certValid,
  cityForProject,
  cityOf,
  creditLimitFor,
  difficultyOf,
  economyOf,
  ensureDevelopments,
  ensureProjects,
  gigDockRate,
  gigPenaltyStageFor,
  gigScopeOf,
  grantCert,
  juggleStatsOf,
  isGigProject,
  juggleStrain,
  topUpGigBoard,
  topUpTenderBoard,
  workerLocationOf,
  wordOfMouthOf,
  gcRepOf,
  homeOf,
  homeXpMult,
  labourModelOf,
  legacyOf,
  peopleOf,
  personalOf,
  playerTraitMods,
  prestigeMult,
  projectsOf,
  riskOf,
  seasonOf,
  tierIndexOf,
  traitStageOf,
  truckFatigueMult,
  truckOf,
  truckRateMult,
  unlockCard,
  workerProject,
  workerTraitMods,
} from "./state";
import { isAvailable, isLead, supervisionReport, type SupervisionReport } from "./supervision";
import {
  ATTRIBUTE_LABELS,
  TASK_DEMANDS,
  breakAt,
  breakLoyaltyDelta,
  breakPaceMult,
  breakPolicyOf,
  decayAttributes,
  evaluateAchievements,
  fatigueRatePerHour,
  growAttributes,
  mismatchRiskMult,
  skillDemand,
  strainBodyFactor,
} from "./attributes";
import { runPolicies } from "./policies";
import { calendarOf, dailyPlan, offerChoice } from "./calendar";
import {
  CURE_DAYS,
  CURE_DAYS_WINTER,
  CURE_WINTER_COST_PER_DAY,
  DEFICIENCY_POOL,
  GROUND_EQUIPMENT_PER_DAY,
  GROUND_MATERIAL_PER_UNIT,
  GROUND_TASK_INFO,
  GROUND_TASK_OF,
  developerTerms,
  PUMPING_PER_DAY,
  groundBlocker,
  groundFit,
  isGroundLead,
  lotCrew,
  lotCuring,
  lotTaskDone,
  nextGroundTask,
  taskNeedsLead,
} from "./groundwork";
import { dailyTrade } from "./industry";
import {
  dailyMagnate,
  techBoardMult,
  techCommercialFramingMult,
  techDeficiencyMult,
  techFramingMult,
  techHvacMult,
  techLumberMult,
  techRoughInMult,
  techSurveyMult,
  techUndergroundMult,
} from "./magnate";
import {
  STREAK_GIFT_BOARDS,
  STREAK_MILESTONE_EVERY,
  checkTorch,
  dailyOf,
  ensureDaily,
  expireDaily,
  founderById,
} from "./founders";
import { dailySales, lotCarryPerDay } from "./sales";
import {
  dailyHeirlooms,
  heirloomFatigueMult,
  heirloomMentorXpMult,
  heirloomPaceMult,
  heirloomQualityMult,
  heirloomXpMult,
  wearHeirloom,
} from "./heirlooms";
import { recordSnapshot } from "./ledger";
import { dailyStory } from "./story";
import { dailyAegis, isFractured, salvagePriceMult } from "./aegis";
import { dailyScenario } from "./scenarios";
import { dailySupply, supplyPriceMult, supplyShortageMult } from "./supply";
import {
  EQUIPMENT_FOR_TASK,
  GRADES,
  PREMIUM_RESTOCK_PER_HOUR,
  PREMIUM_STOCK_CAP,
  SPEC_BONUS_RATE,
  SPEC_MIN_AVG,
  addToPile,
  consumePile,
  dailyFleetUpkeep,
  deficiencyGradeMult,
  dispatchEquipment,
  finishGradeBonus,
  finishGradeCeiling,
  floorMixAvg,
  gradeAvgOf,
  movePile,
  recordGradeUse,
  wasteGradeMult,
  workEquipment,
} from "./iron";
import {
  STAGE_UP_LEGACY,
  foundingStageOf,
  isFoundingStart,
  settlersPerDay,
  stageDef,
  stageIndex,
} from "./founding";
import type { CertId, EconomyPhase, GameState, GcId, GroundTaskId, InspectionFault, LivePrompt, LogEntry, Lot, Project, ReturnReport, SkillId, SubContract, SubPhase, TaskId, ToolTier, Worker } from "./types";

const STEP_MINUTES = 15;
const MAX_LOG = 60;
/** Chance of an incident per worker per hour of work, before multipliers. */
const BASE_INCIDENT_RATE = 0.0004;
/** Workplace-insurance premium (v1.1): dollars per covered worker per
 * 30 days at a clean record, scaled by the hidden risk score. */
const PREMIUM_BASE_PER_WORKER = 48;
/** Certs whose completion counts as safety training for risk purposes. */
const SAFETY_CERTS: CertId[] = ["awareness", "whmis", "firstAid", "workingAtHeights", "supervisor"];

export interface AdvanceSummary {
  minutes: number;
  cashDelta: number;
  sqftHung: number;
  sqftTaped: number;
  sqftFramed: number;
  incidents: number;
  /** The return report (v1.15), attached by offline catch-up only. */
  report?: ReturnReport;
}

export interface AdvanceOptions {
  /** Workers away on offline work (v1.15): excluded from online work,
   * wages and supervision for the whole advance. Absent = everyone home,
   * which is every online tick — byte-identical to pre-v1.15. */
  awayWorkerIds?: ReadonlySet<number>;
  /** True during offline catch-up (v1.16): attribute decay never
   * ticks in absence — use-it-or-lose-it reads worked days only,
   * and offline time must not rot a crew. */
  offline?: boolean;
}

export const projectHung = (p: Project): number => p.hungWalls + p.hungCeilings;

/**
 * Framing/inspection progress. Projects from pre-v0.5 saves have no framing
 * fields; they are grandfathered as fully framed and fully inspected so an
 * in-progress job is never sent backwards.
 */
export const framedOf = (p: Project): number => p.framed ?? p.totalSqFt;
/** Insulation progress. Pre-v0.10 saves have no insulation field; like
 * framing, they are grandfathered (already-framed counts as insulated). */
export const insulatedOf = (p: Project): number => p.insulated ?? framedOf(p);
export const inspectedFramedOf = (p: Project): number => p.inspectedFramed ?? framedOf(p);
export const inspectedHungOf = (p: Project): number => p.inspectedHung ?? projectHung(p);

/**
 * Excavation progress, in sq ft equivalents. Projects that don't dig
 * (residential, gigs, everything pre-v1.0) read as fully dug — the
 * framing gate below then costs them nothing.
 */
export const dugOf = (p: Project): number => p.dug ?? (p.requiresDig ? 0 : p.totalSqFt);

/** How the dirt fights back: digging rate multipliers by soil, before
 * the bedrock and water-table adjustments in the excavate branch. */
export const SOIL_DIG_MULT: Record<string, number> = { clay: 0.85, sand: 1.1, till: 0.95, silt: 1 };

export const projectCompletion = (p: Project): number => {
  // Partial-scope gigs (v1.13) complete against their own scope:
  // a tape-only service call is not 75% done before you arrive.
  if (p.gig) {
    const scope = gigScopeOf(p);
    const done =
      (scope.includes("framing") ? framedOf(p) : 0) +
      (scope.includes("insulation") ? insulatedOf(p) : 0) +
      (scope.includes("hang") ? projectHung(p) : 0) +
      (scope.includes("tape") ? p.taped : 0) +
      (scope.includes("hvac") ? (p.hvacDone ?? 0) : 0);
    return Math.min(1, done / (scope.length * p.totalSqFt));
  }
  return p.requiresDig
    ? Math.min(1, (dugOf(p) + framedOf(p) + insulatedOf(p) + projectHung(p) + p.taped) / (5 * p.totalSqFt))
    : Math.min(1, (framedOf(p) + insulatedOf(p) + projectHung(p) + p.taped) / (4 * p.totalSqFt));
};

/**
 * The next productive task on a gig, or null when the job is parked
 * (waiting on an inspection, or done). This is the dispatch view's
 * brain: interleaving works because a parked gig says so plainly.
 * It never suggests insulating over un-inspected framing.
 */
export function gigNextTask(p: Project): TaskId | null {
  const scope = gigScopeOf(p);
  const total = p.totalSqFt;
  if (p.inspectionFaults?.length) return "fixFaults";
  if (scope.includes("framing") && framedOf(p) < total - 0.001) return "frameWalls";
  if (
    scope.includes("insulation") &&
    insulatedOf(p) < Math.min(total, framedOf(p)) - 0.001 &&
    (!scope.includes("framing") || inspectedFramedOf(p) >= framedOf(p) - 0.001)
  )
    return "insulate";
  if (scope.includes("hang") && projectHung(p) < total - 0.001) {
    const cap = Math.min(
      scope.includes("framing") ? inspectedFramedOf(p) : total,
      scope.includes("insulation") ? insulatedOf(p) : total,
    );
    if (p.hungWalls < cap * (1 - p.ceilingShare) - 0.001) return "hangWalls";
    if (p.hungCeilings < cap * p.ceilingShare - 0.001) return "hangCeilings";
    // Board is parked on the close-in inspection; tape what passed.
    if (scope.includes("tape") && p.taped < inspectedHungOf(p) - 0.001) return "tape";
    return null;
  }
  if (scope.includes("tape") && p.taped < total - 0.001)
    return p.taped < inspectedHungOf(p) - 0.001 ? "tape" : null;
  if (scope.includes("hvac") && (p.hvacDone ?? 0) < total - 0.001) return "hvacCall";
  return null;
}

/**
 * Gord's ledger effect (v1.4): a yard rep who thinks well of you
 * (opinion ≥ 30) and is still working quietly shaves 3% off every
 * price. Once he's retired, the favour retires with him.
 */
const gordDiscount = (state: GameState): number => {
  const gord = peopleOf(state).gord;
  return gord && gord.company !== "Retired" && gord.opinion >= 30 ? 0.97 : 1;
};

/** Is a shortage of this kind biting right now? (v1.4) */
const shortageActive = (state: GameState, kind: "boards" | "lumber"): boolean =>
  state.shortage != null && state.shortage.kind === kind && dayOf(state.time) <= state.shortage.untilDay;

export const boardPrice = (state: GameState): number => {
  const scarcity = Math.max(0, (500 - state.supplier.stock) / 500);
  let price = state.supplier.basePrice * (1 + scarcity * 0.3);
  // Supplier markets (v1.4): a board shortage spikes the price 30%;
  // a tariff episode adds 15% on top. Gord's discount applies last.
  // v1.30: a built supply link mutes the shortage spike and eases
  // the base price. Both read exactly 1.30 / 1 unlinked.
  if (shortageActive(state, "boards")) price *= supplyShortageMult(state, "boards");
  if (state.tariffUntilDay !== undefined && dayOf(state.time) <= state.tariffUntilDay) price *= 1.15;
  // v1.22: a local board plant takes the freight out of the price.
  if (state.industry?.components?.boardPlant?.local) price *= 0.95;
  price *= supplyPriceMult(state, "boards");
  // Act II (v1.40): the salvage economy — scarcity pressure,
  // eased by salvage on hand. Exactly 1 before the Fracturing.
  price *= salvagePriceMult(state);
  return Math.round(price * gordDiscount(state) * 100) / 100;
};

export const lumberPrice = (state: GameState): number => {
  const stock = state.supplier.lumberStock ?? 300;
  const scarcity = Math.max(0, (300 - stock) / 300);
  let price = (state.supplier.lumberBasePrice ?? 60) * (1 + scarcity * 0.3);
  if (shortageActive(state, "lumber")) price *= supplyShortageMult(state, "lumber");
  // v1.22: a local lumber mill takes the freight out of the price.
  if (state.industry?.components?.lumberMill?.local) price *= 0.95;
  price *= supplyPriceMult(state, "lumber");
  price *= salvagePriceMult(state);
  return Math.round(price * gordDiscount(state) * 100) / 100;
};

export function addLog(state: GameState, entry: Omit<LogEntry, "time">): void {
  state.log.unshift({ time: state.time, ...entry });
  if (state.log.length > MAX_LOG) state.log.length = MAX_LOG;
}

/** Unlock a learning card and log it the first time it is earned. */
export function maybeUnlock(state: GameState, id: string): void {
  if (unlockCard(state, id)) {
    addLog(state, { kind: "info", title: "Learning card unlocked", body: cardById(id)?.title ?? id });
  }
}

/** Accumulate a lifetime counter for the Record tab. */
function bumpTotals(
  state: GameState,
  key: "framed" | "hung" | "taped" | "billed" | "incidents" | "level5",
  v: number,
): void {
  if (v === 0) return;
  if (!state.totals) state.totals = { framed: 0, hung: 0, taped: 0, billed: 0, incidents: 0 };
  state.totals[key] = (state.totals[key] ?? 0) + v;
}

/**
 * A solo gig worker answers to the homeowner, not a supervision chain:
 * no efficiency penalty, no supervision risk. The prologue player works
 * alone and shouldn't be punished for having no foreman — they ARE the
 * crew.
 */
const SOLO_REPORT: SupervisionReport = {
  leads: 1,
  capacity: 99,
  supervised: 0,
  efficiency: 1,
  riskMult: 1,
  apprentices: 0,
  apprenticeLimit: 99,
  apprenticeEfficiency: 1,
};

/** Advance the world by a number of game minutes. Mutates state. */
export function advance(state: GameState, minutes: number, options: AdvanceOptions = {}): AdvanceSummary {
  const rng = createRng(state.rngState || state.seed);
  const startCash = state.cash;
  const summary: AdvanceSummary = { minutes, cashDelta: 0, sqftHung: 0, sqftTaped: 0, sqftFramed: 0, incidents: 0 };
  let remaining = Math.max(0, minutes);
  while (remaining > 0) {
    const step = Math.min(STEP_MINUTES, remaining);
    stepWorld(state, step, rng, summary, options.awayWorkerIds, options.offline ?? false);
    state.time += step;
    remaining -= step;
  }
  state.rngState = rng.state();
  summary.cashDelta = state.cash - startCash;
  return summary;
}

function stepWorld(
  state: GameState,
  step: number,
  rng: Rng,
  summary: AdvanceSummary,
  away?: ReadonlySet<number>,
  offline = false,
): void {
  const isAway = (w: Worker): boolean => away?.has(w.id) ?? false;
  const hours = step / 60;
  const season = seasonOf(state);

  // Interest on the operating line of credit. Negative cash is a loan, so
  // it accrues every step — even overnight and between projects — with a
  // single reminder in the log per game day.
  if (state.cash < 0) {
    state.cash -= -state.cash * CREDIT_DAILY_RATE * (hours / 24);
    const today = dayOf(state.time);
    if (state.lastInterestDay !== today) {
      state.lastInterestDay = today;
      addLog(state, {
        kind: "warn",
        title: "Line of credit",
        body: `You're carrying a credit balance of $${Math.round(-state.cash).toLocaleString()}. Interest accrues at 0.15% per day.`,
      });
    }
  }

  // Union dues come off the top every day, project or not.
  if (labourModelOf(state) === "union") {
    state.cash -= state.workers.length * UNION_DUES_PER_WORKER_DAY * (hours / 24);
  }

  // Once a day: office overhead (once the firm rates an office) and the
  // bankruptcy check — end a day overrunning the credit line and the
  // firm collapses (see runBankruptcy).
  {
    const today = dayOf(state.time);
    if (state.lastOverheadDay !== today) {
      const rolledDay = state.lastOverheadDay !== undefined;
      state.lastOverheadDay = today;
      // The Ledger (v1.28): yesterday's day-end reading, taken
      // before today's charges land. Tracking only — reads cash,
      // billed, reputation, population, legacy; touches no RNG
      // and no sim input, so play is exactly v1.27.
      if (rolledDay) recordSnapshot(state, today - 1);
      if (tierIndexOf(state) >= 1) state.cash -= OFFICE_OVERHEAD_PER_DAY;
      // Iron & Grades (v1.29): owned machines bill insurance and
      // storage daily, worked or not. No fleet, no charge.
      if (rolledDay) dailyFleetUpkeep(state);
      if (state.cash < -creditLimitFor(state.reputation)) runBankruptcy(state);
      // Scenarios (v0.8; Hard Winters v1.36): the goal latch.
      // Old scenarios resolve as they always have; Hard Winters
      // complete or lapse only on a real day roll, banking
      // legacy and history once. No scenario, no event.
      {
        const ev = dailyScenario(state, today, rolledDay);
        if (ev) {
          if (ev.legacy > 0) state.legacyScore = legacyOf(state) + ev.legacy;
          if (ev.history) addHistory(state, { kind: "milestone", text: ev.history });
          addLog(state, { kind: ev.kind, title: ev.title, body: ev.body });
        }
      }
      driftLoyalty(state, rng);
      dailyBody(state, today, offline);
      dailyLiability(state, today, rng);
      dailyLife(state, today, rng);
      dailyWorld(state, today);
      checkTraitMilestones(state);
      ensureDevelopments(state);
      dailyDevelopments(state, today);
      // Subdivision carrying costs (v1.18, sharpened v1.21):
      // raw lots bill the fence; a Complete-but-unsold house bills
      // taxes, insurance and utilities — capital asleep with a
      // roof on it. Occupied homes carry nothing. Only on a real
      // day roll, only once land is owned. The sale gate (offers,
      // closings, move-ins) runs on the same roll.
      if (rolledDay && state.subdivision) {
        let carry = 0;
        for (const lot of state.subdivision.lots) {
          const perDay = lotCarryPerDay(lot);
          carry += perDay;
          lot.invested += perDay;
        }
        state.cash -= carry;
        state.subdivision.lastCarryDay = today;
        dailySales(state, today);
      }
      // Town trade settles overnight (v1.22): imports billed, exports
      // shipped, the firm's distribution share credited. No factory
      // and no farm, no trade — pre-industry play is untouched.
      if (rolledDay) dailyTrade(state);
      // The Supply Web (v1.30): link upkeep, food support, package
      // crews. No investment and no packages = no-op, exactly v1.29.
      if (rolledDay) {
        for (const ev of dailySupply(state, today)) addLog(state, ev);
      }
      // The founding fathers draft at dawn (v1.23): yesterday's
      // unfinished contract lapses with the player's share refunded
      // in full, the torch may pass, and a fresh contract waits on
      // the Bids tab. Drafting draws a derived stream only —
      // ignoring dailies leaves v1.22 untouched.
      if (rolledDay) {
        const lapsed = expireDaily(state);
        if (lapsed?.daily) {
          addLog(state, {
            kind: "info",
            title: "Founders' contract lapsed",
            body: `${lapsed.name} didn't finish by nightfall. ${founderById(lapsed.daily.founderId).name} shrugs — the town work will keep — and your $${lapsed.daily.playerPaid.toLocaleString()} share is returned in full. A daily invites, never punishes.`,
          });
        }
        if (checkTorch(state)) {
          for (const f of ["crowe", "venn", "thibault"] as const)
            adjustOpinion(state, f, 10, "Passed the torch — the town's funding is yours now");
          addHistory(state, {
            kind: "milestone",
            text: "The founding fathers passed the torch — funding the town's daily work is your place now",
          });
          addLog(state, {
            kind: "money",
            title: "The torch passes",
            body: "Crowe, Venn and Thibault have watched the town outgrow their purse. From tomorrow, the daily contract is drafted in their names but funded by you — the place they made room for, taken. Their names stay in the ledger; the town remembers who started it, and who carried it.",
          });
        }
        ensureDaily(state);
      }
      // The Founding (v1.24): settlers arrive overnight and the
      // settlement may climb a stage. Founding starts only — a
      // grandfathered town's population moves exactly as v1.23.
      if (rolledDay && isFoundingStart(state)) dailyFounding(state, today);
      dailySubs(state, today);
      // The Calendar (v1.25): yesterday's unhonoured pins slip to
      // today with the reason named. No pins, no-op.
      if (rolledDay) dailyPlan(state, today);
      // The Magnate (v1.27): recognition, research landings and
      // challenge banking on the day roll. Deterministic; a
      // pre-magnate career returns nothing and plays v1.26.
      if (rolledDay) {
        for (const ev of dailyMagnate(state, today)) {
          if (ev.legacy > 0) state.legacyScore = legacyOf(state) + ev.legacy;
          if (ev.history) addHistory(state, { kind: "milestone", text: ev.history });
          addLog(state, { kind: "info", title: ev.title, body: ev.body });
        }
      }
      // Heirlooms (v1.34): milestones put their named tools in
      // the display case on the day roll, retroactive for
      // veterans. Deterministic, no RNG; unequipped heirlooms
      // change nothing, so a career without them plays v1.33.
      if (rolledDay) {
        for (const ev of dailyHeirlooms(state, today)) {
          addHistory(state, { kind: "milestone", text: ev.history });
          addLog(state, { kind: "info", title: ev.title, body: ev.body });
        }
      }
      // Story Beats (v1.35): career thresholds queue their scenes
      // on the day roll, one presented at a time, never blocking
      // the clock online or offline. Deterministic, no RNG; a
      // pre-v1.35 career latches passed thresholds as seen.
      if (rolledDay) {
        for (const ev of dailyStory(state, today))
          addLog(state, { kind: "info", title: ev.title, body: ev.body });
      }
      // The Aegis Arc, Phase A (v1.40): the offer, the bastions,
      // the gathering Rifts. Pre-trigger this writes nothing and
      // draws no RNG — Act I plays v1.39 exactly. Offline is the
      // fairness switch: nobody dies while the player is away.
      if (rolledDay) {
        for (const ev of dailyAegis(state, today, rng, offline)) {
          if (ev.legacy) state.legacyScore = legacyOf(state) + ev.legacy;
          if (ev.history) addHistory(state, { kind: "milestone", text: ev.history });
          addLog(state, { kind: ev.kind, title: ev.title, body: ev.body });
        }
      }
      // The street posts overnight (v1.14): the owner service board
      // tops back up to what reputation and word of mouth earn.
      // Prologue board behaviour is Slice 1 exactly. Only
      // on a real day roll — the first step of a fresh save is not
      // a new morning.
      if (rolledDay && careerStageOf(state) === "owner") {
        topUpGigBoard(state, rng);
        // The plan room posts overnight too (v1.15): top back up to
        // board size, cards under consideration stay pinned, and at
        // least one card is always within reach — a tender drought
        // self-heals within a day.
        topUpTenderBoard(state);
      }
      // The town's grid and water system age a little every day;
      // building is what pushes back.
      const city = cityOf(state);
      city.power = Math.max(10, city.power - 0.2);
      city.water = Math.max(10, city.water - 0.2);
    }
  }

  // Delegation (v1.17): pre-made decisions execute in step with the
  // world, online and offline alike — after the boards top up, before
  // the crew loop, so an assignment made this step works this step.
  // Nothing enabled = unlock bookkeeping only, no RNG touched.
  runPolicies(state, away ?? new Set());

  // Deliveries arrive in the yard. Orders from old saves have no kind: boards.
  for (const o of state.orders.filter((o) => o.arrivesAt <= state.time)) {
    const gradeNote = o.grade && o.grade !== "standard" ? `${o.grade} ` : "";
    if (o.kind === "aggregate") {
      state.aggregateLoads = Math.min(
        AGGREGATE_PILE_CAP,
        (state.aggregateLoads ?? 0) + o.boards,
      );
      addLog(state, {
        kind: "info",
        title: "Delivery arrived",
        body: `${o.boards} loads of aggregate tipped on the pile (${state.aggregateLoads.toFixed(1)} of ${AGGREGATE_PILE_CAP} loads). Backfill and pours draw it before they bill.`,
      });
    } else if (o.kind === "lumber") {
      // Pile first (v1.52.2): ensureGradePiles snapshots current
      // totals as standard — after the scalar increment it would
      // count this delivery twice, once as standard, once as grade.
      addToPile(state, "lumber", "yard", o.grade ?? "standard", o.boards);
      state.lumberYard = (state.lumberYard ?? 0) + o.boards;
      addLog(state, {
        kind: "info",
        title: "Delivery arrived",
        body: `${o.boards} bundles of ${gradeNote}lumber dropped in the yard.`,
      });
    } else {
      addToPile(state, "boards", "yard", o.grade ?? "standard", o.boards);
      state.boardsYard += o.boards;
      addLog(state, { kind: "info", title: "Delivery arrived", body: `${o.boards} ${gradeNote}boards dropped in the yard.` });
    }
  }
  state.orders = state.orders.filter((o) => o.arrivesAt > state.time);

  // The supplier restocks slowly. The premium shelf (v1.29)
  // restocks slower still, once it exists. In Act II the yard
  // is a salvage exchange: stock is finite per cycle and the
  // restock runs at half pace (v1.40).
  const restock = isFractured(state) ? 15 : 30;
  state.supplier.stock = Math.min(2000, state.supplier.stock + restock * hours);
  state.supplier.lumberStock = Math.min(300, (state.supplier.lumberStock ?? 300) + restock * hours);
  if (state.supplier.premiumStock) {
    state.supplier.premiumStock.boards = Math.min(
      PREMIUM_STOCK_CAP.boards,
      state.supplier.premiumStock.boards + PREMIUM_RESTOCK_PER_HOUR.boards * hours,
    );
    state.supplier.premiumStock.lumber = Math.min(
      PREMIUM_STOCK_CAP.lumber,
      state.supplier.premiumStock.lumber + PREMIUM_RESTOCK_PER_HOUR.lumber * hours,
    );
  }

  // Payments come in when due.
  for (const r of state.receivables.filter((r) => r.dueAt <= state.time)) {
    state.cash += r.amount;
    addLog(state, { kind: "money", title: "Payment received", body: `${r.label}: $${Math.round(r.amount).toLocaleString()}` });
    // Commercial money teaches its own lessons: prompt payment when an
    // invoice lands, and holdback law when the holdback finally comes back.
    if (r.label.includes("progress invoice") || r.label.includes("holdback release")) maybeUnlock(state, "promptPay");
    if (r.label.includes("holdback release")) {
      maybeUnlock(state, "holdback");
      maybeUnlock(state, "lien");
    }
  }
  state.receivables = state.receivables.filter((r) => r.dueAt > state.time);

  // Back from training or injury.
  for (const w of state.workers) {
    if (w.trainingUntil !== undefined && w.trainingUntil <= state.time) {
      const cert = w.trainingCert;
      w.trainingUntil = undefined;
      w.trainingCert = undefined;
      if (cert) {
        grantCert(w, cert, state.time);
        addLog(state, { kind: "info", title: "Training complete", body: `${w.name} earned ${certById(cert).name}.` });
        w.record.push(`${formatClock(state.time)}: earned ${certById(cert).name}`);
        // Investing in people is remembered: trained workers are loyaler.
        if (!w.isPlayer) w.loyalty = Math.min(100, (w.loyalty ?? 70) + 8);
        // Training is the cheap end of the liability chain: safety
        // courses pull the hidden risk score down the most, any
        // completed training helps a little.
        addRisk(state, SAFETY_CERTS.includes(cert) ? -5 : -2);
        // The Red Seal (v1.8) is the career's loudest credential:
        // when the PLAYER earns it, the towns remember (+10 legacy,
        // once) and the permanent record says so. The endorsement
        // never expires, so the exam is never re-sat and this can
        // only fire once.
        if (cert === "redSeal" && w.isPlayer) {
          state.legacyScore = legacyOf(state) + 10;
          addHistory(state, { kind: "milestone", text: "Earned the Red Seal." });
        }
      }
    }
    if (w.injuredUntil !== undefined && w.injuredUntil <= state.time) {
      w.injuredUntil = undefined;
      addLog(state, { kind: "info", title: "Back on the crew", body: `${w.name} is cleared to work again.` });
    }
  }

  // Drives between sites end (v1.13 player; v1.14 every crew
  // member): arrive first, then the tools come out. Gas was paid
  // at departure. A destination that finished mid-drive is still
  // a driveway you pull into.
  for (const w of state.workers) {
    const t = w.travel ?? (w.isPlayer ? state.travel : null);
    if (!t || t.arrivesAt > state.time) continue;
    w.siteId = t.toProjectId;
    w.travel = null;
    if (w.isPlayer) {
      state.playerSiteId = t.toProjectId;
      state.travel = null;
    }
    const dest = projectsOf(state).find((p) => p.id === t.toProjectId);
    addLog(state, {
      kind: "info",
      title: "Arrived on site",
      body: dest ? `${w.name} pulled in at ${dest.name}.` : `${w.name} pulled in.`,
    });
  }

  // Gig promises tick (v1.13): due warnings, penalty escalation,
  // and — after a long, telegraphed slip — the client walks.
  processGigPromises(state, rng);

  // Booked inspections resolve when their time comes, before crews start.
  for (const ip of activeProjects(state)) {
    if (ip.inspectionDueAt !== undefined && ip.inspectionDueAt <= state.time) {
      resolveInspection(state, ip, rng);
    }
  }

  // Correction windows close (v1.7): faults still outstanding once
  // their deadline passes void the corrections — the phase fails the
  // old way and the usual rule books the re-inspection.
  for (const ip of activeProjects(state)) {
    if (ip.inspectionFaults?.length && ip.faultFixBy !== undefined && state.time > ip.faultFixBy) {
      applyInspectionFailure(state, ip, "Corrections not completed in time — re-inspection required.");
    }
  }

  const act = activeProjects(state);
  const player = state.workers.find((w) => w.isPlayer);
  const crewFatigueMult = player ? playerTraitMods(state).crewFatigueMult : 1;
  // The work/rest rhythm (v1.16): break beats inside the shift,
  // compliance by character, pace bought back by rest.
  const breakPolicy = breakPolicyOf(state);
  const minuteOfDay = state.time % MINUTES_PER_DAY;
  const onBreak = (w: Worker) => breakAt(w, breakPolicy, minuteOfDay);
  // Union training culture: field skills and safety both come 10% faster.
  const xpLabourMult = labourModelOf(state) === "union" ? 1.1 : 1;

  if (!isShiftTime(state.time)) {
    for (const w of state.workers) if (!isAway(w)) w.fatigue = Math.max(0, w.fatigue - 9 * hours);
    updateLiveShift(state, step, 0, rng);
    if (state.cash < 0) maybeUnlock(state, "creditCard");
    return;
  }

  // Town haul contract (v1.51, piece work): the truck runs loads
  // during shift hours, paid per load as each lands, gas per load.
  // Cash guard: a load never starts if its gas would breach the
  // credit floor — absence pauses the truck, never compounds debt.
  // No injuries on haul work, online or off.
  if (state.haulJob) {
    const job = state.haulJob;
    if (state.cash - HAUL_GAS_PER_LOAD >= -creditLimitFor(state.reputation)) {
      job.progressMinutes += step;
      while (job.progressMinutes >= HAUL_MINUTES_PER_LOAD && job.loadsDone < job.loadsTotal) {
        job.progressMinutes -= HAUL_MINUTES_PER_LOAD;
        job.loadsDone += 1;
        const late = dayOf(state.time) > job.deadlineDay;
        const pay = Math.round(job.payPerLoad * (late ? 0.9 : 1));
        state.cash += pay - HAUL_GAS_PER_LOAD;
        if (job.loadsDone >= job.loadsTotal) {
          addLog(state, {
            kind: "money",
            title: "Haul contract done",
            body: `${job.label}: ${job.loadsTotal} loads at $${job.payPerLoad}/load piece rate${late ? ", docked 10% for slipping the promise" : ""}. Paid per load, gas $${HAUL_GAS_PER_LOAD}/load.`,
          });
          state.haulJob = undefined;
          break;
        }
      }
    }
  }

  // Yard practice runs whether or not a contract does: a worker set to
  // it trains their weakest field skill (framing, hanging, taping) at
  // 6 XP per hour, wages as usual, and lighter fatigue than real work
  // (+2 per hour against +5 on site, v1.7).
  for (const w of state.workers) {
    if (isAway(w)) continue; // hired out (v1.15): not in the yard
    if (!isAvailable(w, state.time) || w.role === "pm" || w.task !== "practice") continue;
    if (w.travel || (w.isPlayer && state.travel)) continue; // hands on the wheel, not the tools
    state.cash -= w.wagePerHour * hours; // breaks are paid (v1.16)
    const practiceBreak = onBreak(w);
    if (practiceBreak) {
      w.fatigue = Math.max(0, w.fatigue - practiceBreak.recoveryPerHour * hours);
      continue;
    }
    const mods = workerTraitMods(state, w);
    const fieldSkills: SkillId[] = ["framing", "boardHanging", "taping"];
    let weakest: SkillId = fieldSkills[0];
    for (const s of fieldSkills) if (skillLevel(w, s) < skillLevel(w, weakest)) weakest = s;
    const practiceHomeMult = w.isPlayer ? homeXpMult(state) : 1;
    const pace = breakPaceMult(breakPolicy);
    w.xp[weakest] += 6 * hours * pace * mods.xpMult * xpLabourMult * practiceHomeMult;
    w.xp.safety += 1 * hours * pace * mods.xpMult * xpLabourMult * practiceHomeMult;
    // Practice fatigue is demand ÷ body at practice intensity (v1.16):
    // the old flat +2/h for an average body on the weakest trade.
    const practiceProfile = { ...skillDemand(weakest), intensity: 0.4 };
    w.fatigue = Math.min(
      100,
      w.fatigue +
        fatigueRatePerHour(w, practiceProfile, w.isPlayer ? bodyOf(state) : 0) *
          hours *
          (w.isPlayer ? truckFatigueMult(state) : crewFatigueMult),
    );
    growAttributes(w, practiceProfile, hours, dayOf(state.time), 0.5);
    // Character signal (v1.6): two or more hours of the player
    // personally practising in a day feeds Passionate, once a day.
    if (w.isPlayer) {
      const today = dayOf(state.time);
      if (!state.practiceDay || state.practiceDay.day !== today)
        state.practiceDay = { day: today, hours: 0, counted: false };
      state.practiceDay.hours += hours;
      if (state.practiceDay.hours >= 2 && !state.practiceDay.counted) {
        state.practiceDay.counted = true;
        bumpSignal(state, "passionate", 1);
      }
    }
  }

  // Groundwork (v1.18): crew assigned to subdivision lots work the
  // ordered checklist — survey, clear, excavate — whether or not a
  // contract is running. No subdivision / nobody assigned = this
  // loop touches nothing and draws no RNG: isolation by construction.
  if (state.subdivision) {
    processGroundwork(state, hours, season, breakPolicy, onBreak, crewFatigueMult, xpLabourMult, isAway, rng, summary);
  }

  if (act.length === 0) {
    // Nothing to run: the field crew isn't paid, but project managers are
    // salaried — their wages run through shifts regardless.
    for (const w of state.workers) {
      if (isAway(w)) continue;
      if (isAvailable(w, state.time) && w.role === "pm") state.cash -= w.wagePerHour * hours;
      if (w.task !== "practice" && !w.lotId)
        w.fatigue = Math.max(0, w.fatigue - (onBreak(w)?.recoveryPerHour ?? 9) * hours);
    }
    updateLiveShift(state, step, 0, rng);
    if (state.cash < 0) maybeUnlock(state, "creditCard");
    return;
  }

  // Prologue solo gigs have no supervision chain (SOLO_REPORT).
  // Owner service gigs run under the same supervision rules as
  // contracts (v1.14) — a crew is a crew, whichever board fed it.
  const reports = new Map(
    act
      .filter((p) => !(p.solo && careerStageOf(state) === "labourer"))
      .map((p) => [p.id, supervisionReport(state, p, away)]),
  );
  // Running a crew past its supervision or apprentice limits teaches a lesson.
  for (const r of reports.values()) {
    if (r.supervised > r.capacity || r.apprentices > r.apprenticeLimit) {
      maybeUnlock(state, "supervisionCard");
      break;
    }
  }

  const liveShift = state.liveShift ?? null;
  let liveProgress = 0;
  for (const w of state.workers) {
    if (isAway(w)) continue; // whoever goes isn't home (v1.15)
    if (!isAvailable(w, state.time)) continue;

    if (w.role === "pm") {
      // Salaried coordination: wages only — no task work, no XP.
      // Breaks still apply; coordination is focus work (v1.16).
      state.cash -= w.wagePerHour * hours;
      const pmBreak = onBreak(w);
      if (pmBreak) {
        w.fatigue = Math.max(0, w.fatigue - pmBreak.recoveryPerHour * hours);
      } else {
        w.fatigue = Math.max(0, w.fatigue - 4 * hours);
        growAttributes(w, skillDemand("supervision"), hours, dayOf(state.time), 0.3);
      }
      continue;
    }
    if (w.task === "practice") continue; // handled above
    if (w.lotId) continue; // groundwork crew handled above (v1.18)

    // Mid-drive (v1.14): wages run, tools don't. The hop was
    // quoted before anyone rolled; this is its price in time.
    if (w.travel || (w.isPlayer && state.travel)) {
      state.cash -= w.wagePerHour * hours;
      w.fatigue = Math.max(0, w.fatigue - 4 * hours);
      continue;
    }
    const p = workerProject(state, w);
    if (!p) continue;
    if (p.stopWorkUntil > state.time) {
      // Their site is shut down; the crew is sent home unpaid.
      w.fatigue = Math.max(0, w.fatigue - 4 * hours);
      continue;
    }

    const report =
      p.solo && careerStageOf(state) === "labourer" ? SOLO_REPORT : reports.get(p.id)!;
    // One body, one site (v1.13/v1.14): a worker only works the
    // gig they are physically standing on. Assigned-but-elsewhere
    // (stranded, or an old save) waits and rests — wages run, no
    // progress teleports across town. The site you stand on can
    // always be worked: that is the no-soft-lock discipline.
    const standingId = workerLocationOf(state, w).projectId;
    const standing = standingId ? projectsOf(state).find((x) => x.id === standingId) : undefined;
    if (
      (isGigProject(p) && standingId !== p.id) ||
      (!isGigProject(p) && standing !== undefined && isGigProject(standing) && standingId !== p.id)
    ) {
      state.cash -= w.wagePerHour * hours;
      w.fatigue = Math.max(0, w.fatigue - 9 * hours);
      continue;
    }
    const task = taskById(w.task);
    const lead = isLead(w, state.time);
    const mods = workerTraitMods(state, w);

    if (w.task === "idle") {
      w.fatigue = Math.max(0, w.fatigue - (onBreak(w)?.recoveryPerHour ?? 4) * hours);
      continue;
    }
    // Break beat (v1.16): tools down, wages run, fatigue recovers at
    // rest quality. Compliance already decided by character/policy.
    const breakNow = onBreak(w);
    if (breakNow) {
      state.cash -= w.wagePerHour * hours;
      w.fatigue = Math.max(0, w.fatigue - breakNow.recoveryPerHour * hours);
      continue;
    }
    if (lead) {
      w.xp.supervision += 4 * hours * mods.xpMult * (w.isPlayer ? homeXpMult(state) : 1);
      // Leading is focus work: the eye trains while it watches.
      growAttributes(w, skillDemand("supervision"), hours, dayOf(state.time), 0.4);
    }

    const fatigueMult = Math.max(0.6, 1 - w.fatigue / 250);
    const supEff = lead ? 1 : report.efficiency * (w.role === "apprentice" ? report.apprenticeEfficiency : 1);
    // Fixing inspection faults (v1.7) draws on the trade of the phase
    // the faults belong to: framing faults on framing, close-in
    // faults on board hanging.
    const effSkill: SkillId | null =
      w.task === "fixFaults" ? (p.faultKind === "closein" ? "boardHanging" : "framing") : task.skill;
    const level = effSkill ? skillLevel(w, effSkill) : 1;
    // A project manager coordinating this job lifts the whole crew's output.
    const pmBonus = state.workers.some(
      (x) => x.role === "pm" && !isAway(x) && isAvailable(x, state.time) && workerProject(state, x) === p,
    )
      ? 1.05
      : 1;
    // Good tools are good output: the kit multiplies every field task.
    const FIELD_TASKS = ["stockFloors", "frameWalls", "insulate", "hangWalls", "hangCeilings", "tape", "fixFaults", "hvacCall"];
    const toolMult = FIELD_TASKS.includes(w.task) ? toolTierOf(w.toolTier).mult : 1;
    // Live Shift (v1.2): on the focused project, the production talk
    // lifts rates, and a crew in flow (50+) lifts them further.
    const liveMult =
      liveShift && liveShift.projectId === p.id
        ? (liveShift.talkId === "production" ? 1.1 : 1) * (liveShift.flow >= 50 ? 1.25 : 1)
        : 1;
    // Trades Life (v1.3), player only: the truck lifts field pace
    // (or strands it while it's in the shop), and a worn body slows.
    const wear = w.isPlayer ? bodyOf(state) : 0;
    const wearMult = wear >= 80 ? 0.8 : wear >= 60 ? 0.9 : 1;
    const rate =
      task.baseRate * breakPaceMult(breakPolicy) * (1 + level * 0.02) * mods.rateMult * fatigueMult * supEff * pmBonus * toolMult * liveMult *
      prestigeMult(state) * heirloomPaceMult(state, w) *
      (w.isPlayer ? truckRateMult(state) * wearMult : 1);

    let did = 0;
    if (subBlocksTask(p, w.task)) {
      // Stood down (v1.9): a subcontractor holds this phase. No
      // progress and no material drawn — the did <= 0 path below
      // rests the worker exactly like any other blocked gate, and
      // the Site tab says why.
    } else if (w.task === "stockFloors" && !isGigProject(p)) {
      // A current forklift card speeds up stocking; a rain delay stops it cold.
      // Winter cold and spring mud slow every trip across the yard.
      const forkliftMult = certValid(w, "forklift", state.time) ? 1.3 : 1;
      const seasonMult = season === "Winter" ? 0.8 : season === "Spring" ? 0.9 : 1;
      const weatherBlocked = state.weatherUntil !== undefined && state.time < state.weatherUntil;
      // The hoist line blocks stocking the same way weather does (v1.3):
      // everyone on a big site waits for the same hoist.
      const hoistBlocked = state.hoistUntil !== undefined && state.time < state.hoistUntil;
      const stockBlocked = weatherBlocked || hoistBlocked;
      // Owned telehandler (v1.29): iron on the forks stocks half
      // again as fast, with a ticketed operator. No fleet, the
      // old pace exactly.
      const tele =
        stockBlocked || (state.boardsYard <= 0 && (state.lumberYard ?? 0) <= 0)
          ? null
          : dispatchEquipment(state, "telehandler", p.id, [w]);
      const teleMult = tele?.mode === "owned" ? 1.5 : 1;
      did = stockBlocked
        ? 0
        : Math.min(state.boardsYard, rate * p.quirk.stockMult * seasonMult * forkliftMult * teleMult * hours);
      state.boardsYard -= did;
      state.boardsFloor += did;
      movePile(state, "boards", did);
      // The same trip moves lumber, a few bundles at a time (no forklift bonus).
      const didLumber = stockBlocked
        ? 0
        : Math.min(state.lumberYard ?? 0, rate * 0.04 * p.quirk.stockMult * seasonMult * teleMult * hours);
      state.lumberYard = (state.lumberYard ?? 0) - didLumber;
      state.lumberFloor = (state.lumberFloor ?? 0) + didLumber;
      movePile(state, "lumber", didLumber);
      if (tele?.mode === "owned" && tele.unit && (did > 0 || didLumber > 0))
        workEquipment(state, tele.unit, hours, rng);
    } else if (w.task === "excavate" && !isGigProject(p)) {
      // Digging is priced in sq ft equivalents of footprint. The dirt
      // sets the pace: sand flies, clay fights, shallow rock and a high
      // water table both slow the machines down.
      const soilMult =
        (p.plot ? (SOIL_DIG_MULT[p.plot.soil] ?? 1) : 1) *
        (p.plot?.bedrock === "shallow" ? 0.7 : 1) *
        (p.plot?.water === "high" ? 0.85 : 1);
      // Owned excavator (v1.29): commercial digs never rented —
      // the GC's iron was in the price — so owned iron reads as
      // pace, not rent saved. No fleet, the old pace exactly.
      const digCrew = state.workers.filter((x) => workerProject(state, x) === p);
      const digEquip = dispatchEquipment(state, "excavator", p.id, digCrew);
      const before = dugOf(p);
      did = Math.max(0, Math.min(rate * soilMult * digEquip.rateMult * hours, p.totalSqFt - before));
      p.dug = before + did;
      if (digEquip.mode === "owned" && digEquip.unit && did > 0)
        workEquipment(state, digEquip.unit, hours, rng);
      if (did > 0 && before < p.totalSqFt && p.dug >= p.totalSqFt - 1e-6) {
        p.dug = p.totalSqFt;
        addLog(state, {
          kind: "info",
          title: "Excavation complete",
          body: `${p.name}: the hole is dug and the site is ready to frame.`,
        });
        // Excess soil has to go somewhere — clean sand fill is worth
        // money, and a demolished site's rubble sometimes hides salvage.
        if (p.plot?.soil === "sand" && state.keepExcessFill) {
          // Kept instead of sold (v1.51): clean excess lands on the
          // aggregate pile; whatever the cap refuses still sells.
          const room = Math.max(0, AGGREGATE_PILE_CAP - (state.aggregateLoads ?? 0));
          const kept = Math.min(KEPT_FILL_LOADS, room);
          state.aggregateLoads = (state.aggregateLoads ?? 0) + kept;
          const stats = (state.aggregateStats ??= { bought: 0, kept: 0, drawnLoads: 0, saved: 0 });
          stats.kept += kept;
          const overflowSale = Math.round((EXCESS_FILL_SALE * (KEPT_FILL_LOADS - kept)) / KEPT_FILL_LOADS);
          state.cash += overflowSale;
          addLog(state, {
            kind: "info",
            title: "Excess fill kept",
            body: `The clean sand came out easy and stayed: +${kept.toFixed(1)} loads on the aggregate pile${overflowSale > 0 ? `, the rest sold for $${overflowSale}` : ""}.`,
          });
        } else if (p.plot?.soil === "sand") {
          state.cash += 250;
          addLog(state, { kind: "money", title: "Excess fill sold", body: "The clean sand came out easy and sold as fill: +$250." });
        } else if (!state.pendingChoice) {
          // Any other dirt has to be disposed of, and disposal is a
          // decision: the licensed, manifested way costs money; the
          // empty lot across the road doesn't. (Skipped entirely if
          // another choice is already waiting on the player.)
          offerChoice(state, {
            id: "dumping",
            title: "Excess soil",
            body: `${p.name} has a hole's worth of excess soil. Proper disposal — manifest, licensed carrier, clean-fill site — costs $450. The empty lot across the road costs nothing.`,
            options: [
              { id: "proper", label: "Pay $450 — dispose of it properly" },
              { id: "dump", label: "Dump it in the lot — free" },
            ],
            projectId: p.id,
          });
        }
        if (p.plot?.pastUse === "demolished" && rng.chance(0.3)) {
          state.cash += 300;
          addLog(state, { kind: "money", title: "Salvage", body: "Buried scrap and reusable material from the old structure sold for $300." });
        }
      }
    } else if (w.task === "frameWalls") {
      // Framing eats lumber off the floor: one bundle per 100 sq ft.
      // On a solo gig the homeowner supplies material, so there's no cap.
      // A framer who can lay out well works faster and wastes less lumber.
      // On a dig site, framing also can't outrun the excavation —
      // dugOf reads as the full scope everywhere else, so this cap is
      // invisible to residential work.
      const layoutLvl = skillLevel(w, "layout");
      // Waste divides the cap (v1.52.2), as boards already did —
      // economy studs cull, so a bundle frames less than 100 sq ft
      // and the floor never goes negative.
      const wasteMult =
        (1 - Math.min(0.3, layoutLvl * 0.01)) *
        techLumberMult(state, p.kind === "commercial") *
        wasteGradeMult(floorMixAvg(state, "lumber"));
      const lumberLimit = p.solo ? Infinity : ((state.lumberFloor ?? 0) * SQFT_PER_LUMBER_BUNDLE) / wasteMult;
      // Panelized walls / mass timber / robotic layout (v1.27):
      // shop-built panels and projected layout points. All read 1
      // before the magnate stage.
      const techFrame =
        techFramingMult(state) *
        (p.kind === "commercial" ? techCommercialFramingMult(state) : 1);
      did = Math.max(
        0,
        Math.min(rate * techFrame * (1 + layoutLvl * 0.01) * hours, p.totalSqFt - framedOf(p), lumberLimit, dugOf(p) - framedOf(p)),
      );
      p.framed = framedOf(p) + did;
      if (!p.solo) {
        const bundlesUsed = (did / SQFT_PER_LUMBER_BUNDLE) * wasteMult;
        state.lumberFloor = (state.lumberFloor ?? 0) - bundlesUsed;
        if (state.gradePiles && did > 0) {
          const avg = consumePile(state, "lumber", bundlesUsed);
          p.gradeUse ??= {};
          recordGradeUse((p.gradeUse.lumber ??= { points: 0, weight: 0 }), avg, did);
        }
      }
      summary.sqftFramed += did;
      bumpTotals(state, "framed", did);
    } else if (w.task === "insulate") {
      // Batt insulation and vapour barrier go in after framing and before
      // board — no separate material stock is tracked for it (the scope
      // abstraction prices it into the estimate), so the only gate is
      // framed area that isn't insulated yet. An Energy Advisor ticket
      // (v1.4) works the cavity 25% faster.
      const advisorMult = certValid(w, "energyAdvisor", state.time) ? 1.25 : 1;
      did = Math.max(0, Math.min(rate * advisorMult * hours, framedOf(p) - insulatedOf(p)));
      p.insulated = insulatedOf(p) + did;
    } else if (w.task === "hangWalls" || w.task === "hangCeilings") {
      // Board can only hang on framing that exists, has passed inspection,
      // AND is insulated — drywall over an empty cavity is a callback.
      const isCeiling = w.task === "hangCeilings";
      const share = isCeiling ? p.ceilingShare : 1 - p.ceilingShare;
      const scope = p.totalSqFt * share;
      const cap = Math.min(scope, framedOf(p) * share, inspectedFramedOf(p) * share, insulatedOf(p) * share);
      const done = isCeiling ? p.hungCeilings : p.hungWalls;
      // Grade waste (v1.29): economy board breaks and culls,
      // premium cuts clean. Reads 1 at a standard floor mix.
      const gradeWaste = wasteGradeMult(floorMixAvg(state, "boards"));
      const boardsLimit = p.solo ? Infinity : (state.boardsFloor * SQFT_PER_BOARD) / (WASTE_FACTOR * gradeWaste);
      // Owned scaffold package (v1.29) lifts ceiling work.
      const scaffold = isCeiling
        ? dispatchEquipment(state, "scaffold", p.id, state.workers.filter((x) => workerProject(state, x) === p))
        : null;
      did = Math.max(
        0,
        Math.min(rate * techBoardMult(state) * (scaffold?.rateMult ?? 1) * hours, cap - done, boardsLimit),
      );
      if (scaffold?.mode === "owned" && scaffold.unit && did > 0)
        workEquipment(state, scaffold.unit, hours, rng);
      if (!p.solo) {
        const boardsUsed = (did / SQFT_PER_BOARD) * WASTE_FACTOR * gradeWaste;
        state.boardsFloor -= boardsUsed;
        if (state.gradePiles && did > 0) {
          const avg = consumePile(state, "boards", boardsUsed);
          p.gradeUse ??= {};
          recordGradeUse((p.gradeUse.board ??= { points: 0, weight: 0 }), avg, did);
        }
      }
      if (isCeiling) p.hungCeilings += did;
      else p.hungWalls += did;
      summary.sqftHung += did;
      bumpTotals(state, "hung", did);
    } else if (w.task === "tape") {
      // Taping waits for the close-in inspection: you can't finish board
      // the inspector hasn't approved yet. A Firestopping ticket
      // (v1.4) tapes 15% faster — rated assemblies are home turf.
      const fireMult = certValid(w, "firestopping", state.time) ? 1.15 : 1;
      did = Math.max(0, Math.min(rate * fireMult * hours, inspectedHungOf(p) - p.taped));
      p.taped += did;
      summary.sqftTaped += did;
      bumpTotals(state, "taped", did);
    } else if (w.task === "hvacCall") {
      // Furnace no-heat / AC no-cool (v1.26): diagnose, repair,
      // charge, test — scope units against the call. Only an HVAC
      // gig has this work in it; anywhere else the tools stay down.
      if (p.gig && gigScopeOf(p).includes("hvac")) {
        const advisorMult = certValid(w, "energyAdvisor", state.time) ? 1.1 : 1;
        did = Math.max(0, Math.min(rate * advisorMult * techHvacMult(state) * hours, p.totalSqFt - (p.hvacDone ?? 0)));
        p.hvacDone = (p.hvacDone ?? 0) + did;
      }
    } else if (w.task === "fixFaults") {
      // Correcting noted inspection faults (v1.7): work the list in
      // order, carrying any spare capacity to the next fault. A
      // covered-work fault is a tear-out — the insulation comes back
      // out, and that framing goes through inspection again in the
      // ordinary way. Finishing the last fault inside the window
      // earns the sign-off: no return visit.
      const faults = p.inspectionFaults ?? [];
      let capacity = rate * hours;
      while (capacity > 0 && faults.length > 0) {
        const f = faults[0];
        const work = Math.min(capacity, f.sqFt - (f.done ?? 0));
        f.done = (f.done ?? 0) + work;
        did += work;
        capacity -= work;
        if (f.done >= f.sqFt - 1e-6) {
          faults.shift();
          if (f.covered) p.insulated = Math.max(0, insulatedOf(p) - f.sqFt);
          if (faults.length === 0) signOffFaults(state, p);
        }
      }
    }

    if (liveShift && liveShift.projectId === p.id && did > 0) liveProgress += did;
    const xpHomeMult = w.isPlayer ? homeXpMult(state) : 1;
    // Heirlooms (v1.34): the laser level teaches its carrier;
    // Bev's trowel teaches the apprentices beside its carrier.
    // Both read 1 with an empty case.
    const xpHeirloomMult =
      heirloomXpMult(state, w) *
      heirloomMentorXpMult(
        state,
        w,
        state.workers.filter((x) => workerProject(state, x) === p).map((x) => x.id),
      );
    if (did > 0 && effSkill) w.xp[effSkill] += 10 * hours * mods.xpMult * xpLabourMult * xpHomeMult * xpHeirloomMult;
    // Digging a commercial hole teaches excavation too (v1.18) —
    // the operator skill deepens wherever the dirt moves.
    if (did > 0 && w.task === "excavate") w.xp.excavation += 10 * hours * mods.xpMult * xpLabourMult * xpHomeMult * xpHeirloomMult;
    w.xp.safety += 1 * hours * mods.xpMult * xpLabourMult * xpHomeMult * xpHeirloomMult;
    if (did > 0) wearHeirloom(state, w, hours);
    // Gig hours are apprenticeship hours: logged, and they count.
    if (p.solo && w.isPlayer && careerStageOf(state) === "labourer")
      state.apprenticeHours = (state.apprenticeHours ?? 0) + hours;
    // The daily gate reads this to write the day on the body, the
    // home front and the truck (v1.3).
    if (w.isPlayer && did > 0 && FIELD_TASKS.includes(w.task)) state.playerWorkedDay = dayOf(state.time);
    if (did <= 0) {
      // Blocked by a gate (v1.7): nothing inspected to hang, nothing
      // framed to insulate, no board on the floor. The worker is
      // effectively waiting on someone else's step, and waiting
      // rests like waiting — it no longer tires like working.
      w.fatigue = Math.max(0, w.fatigue - 9 * hours);
    } else {
      // Fatigue is personal now (v1.16): task demand ÷ the body
      // doing it, strain spending stamina/focus at the body's rate.
      const strainMult = isGigProject(p)
        ? 1 + 0.15 * juggleStrain(state).level * strainBodyFactor(state)
        : 1;
      w.fatigue = Math.min(
        100,
        w.fatigue +
          fatigueRatePerHour(w, TASK_DEMANDS[w.task], wear) *
            hours *
            (w.isPlayer ? truckFatigueMult(state) : crewFatigueMult) *
            strainMult *
            heirloomFatigueMult(state, w),
      );
      growAttributes(w, TASK_DEMANDS[w.task], hours, dayOf(state.time));
    }
    state.cash -= w.wagePerHour * hours;

    rollIncident(state, w, p, hours, lead ? 1 : report.riskMult, rng, summary);
    // A stop-work order halts only that worker's site (handled at the top
    // of the loop); other projects keep working.
  }

  maybeFireDailyEvent(state, rng);
  for (const p of [...activeProjects(state)]) checkBilling(state, p, rng);
  for (const p of activeProjects(state)) scheduleInspection(state, p);
  updateLiveShift(state, step, liveProgress, rng);

  // Ending a step in the red means the credit line is doing its job.
  if (state.cash < 0) maybeUnlock(state, "creditCard");
}


/* ---------- Groundwork processing (v1.18–v1.19) ---------- */

const GROUND_FAULTS: Record<GroundTaskId, string[]> = {
  survey: ["a corner pin sits 40 mm off the plan", "the benchmark doesn't close", "a grade stake was knocked and re-set by eye"],
  clear: ["stumps left proud of grade", "topsoil stockpile mixed with brush", "a protected tree was clipped by the mulcher"],
  excavate: ["the footing trench is 150 mm shallow at the back corner", "over-dig under the bearing line", "groundwater standing in the dig at inspection"],
  plumbing: ["the sewer run falls the wrong way at the last joint", "a cleanout buried without a cap", "the water line sits above frost depth at the street tie-in"],
  electrical: ["conduit crushed where the trench wall sloughed", "a splice buried that should never be buried", "the service conduit stubs up inside the footing line"],
  forming: ["a wall form is 25 mm out of plumb at the corner", "rebar chairs missing along the footing", "a form tie pattern the pour would blow out"],
  pouring: ["honeycombing along the bottom of the wall", "a cold joint where the second truck ran late", "anchor bolts set off the layout line"],
  backfill: ["backfill dumped against the wall before compaction lifts", "a grade that ponds water toward the foundation", "frost-susceptible fill against the footing drain"],
  framing: ["a bearing wall framed off the layout line", "joist hangers nailed with the wrong nails", "the stair opening framed 50 mm narrow"],
  roofing: ["flashing lapped the wrong way at the valley", "shingle exposure wandering off the gauge line", "underlay short at the eave — ice dam country"],
  roughPlumbing: ["the stack vent ties in below flood level", "a supply run pinched through a bored stud", "the tub drain falls the wrong way"],
  roughHvac: ["a duct run crushed where it crosses the joists", "return air pulled from a joist bay nobody sealed", "the trunk line sags off its hangers"],
  roughElectrical: ["a junction box buried behind the planned drywall line", "circuits unlabelled at the panel", "a cable run stapled through its jacket"],
  insulation: ["vapour barrier torn behind the tub — tear out and redo", "batts compressed around the wiring, R-value gone — tear out and redo", "the attic hatch left uninsulated — tear out and redo"],
  drywall: ["screw pattern short on the ceiling sheets", "a butt joint telegraphing through the tape", "corner bead set proud of the wall"],
  painting: ["lap marks flashing in the living room light", "primer skipped on the patched wall", "overspray on the cabinet faces"],
  cabinetry: ["the sink base out of level by 8 mm", "a filler strip scribed to the wrong wall", "drawer slides racked and binding"],
  appliances: ["the dishwasher drain looped below the flood rim", "the range receptacle wired without a ground", "the fridge line kinked behind the unit"],
  hvacSet: ["the furnace condensate trapped backwards", "refrigerant charge short — it ices on the test run", "the flue slope falls toward the unit"],
  finishing: ["trim mitres open at the entry", "a door slab planed into the hinge side", "hardware set at three different heights"],
  finalInspection: ["the inspector wants the attic hatch weatherstripped before sign-off"],
  deficiencies: ["a deficiency closed on paper, not in the house"],
};

/** What the crew is doing when someone gets hurt, per task. */
const GROUND_GERUNDS: Record<GroundTaskId, string> = {
  survey: "surveying",
  clear: "clearing",
  excavate: "digging",
  plumbing: "laying pipe in the trench",
  electrical: "pulling conduit",
  forming: "setting forms",
  pouring: "working the pour",
  backfill: "backfilling",
  framing: "framing the house",
  roofing: "roofing at pitch",
  roughPlumbing: "roughing in plumbing",
  roughHvac: "hanging duct",
  roughElectrical: "roughing in electrical",
  insulation: "insulating",
  drywall: "hanging and taping board",
  painting: "painting",
  cabinetry: "installing cabinets",
  appliances: "hooking up appliances",
  hvacSet: "setting the furnace",
  finishing: "finishing carpentry",
  finalInspection: "walking the final inspection",
  deficiencies: "closing deficiencies",
};

/**
 * Work the subdivision lots for one step. Order is law: only the
 * lot's next unverified task accrues — nothing is covered before
 * its inspection — and lead-gated tasks accrue only with a lead on
 * site (the player, or a journeyperson of the matching trade).
 * Completion triggers the verification check and either logs the
 * task into the house's biography or notes a fault and sends the
 * crew back for rework. Crew roll onto the next task when their
 * trade allows; specialists stand down rather than cross-train.
 * A poured foundation cures in real time: the lot waits, the crew
 * is free, and backfill cannot load the walls early.
 */
function processGroundwork(
  state: GameState,
  hours: number,
  season: string,
  breakPolicy: ReturnType<typeof breakPolicyOf>,
  onBreak: (w: Worker) => ReturnType<typeof breakAt>,
  crewFatigueMult: number,
  xpLabourMult: number,
  isAway: (w: Worker) => boolean,
  rng: Rng,
  summary: AdvanceSummary,
): void {
  const sub = state.subdivision!;
  for (const lot of sub.lots) {
    // Cure completion is logged the step it lands, crew or no crew.
    if (lot.cureUntil !== undefined && state.time >= lot.cureUntil) {
      lot.cureUntil = undefined;
      lot.log.push({
        task: "pouring",
        day: dayOf(state.time),
        workers: [],
        result: "Cured — foundation ready to backfill.",
      });
      addLog(state, {
        kind: "info",
        title: `Lot ${lot.number} cured`,
        body: `${sub.name}, Lot ${lot.number}: the foundation has cured and can take backfill. The walls waited; now they can be loaded.`,
      });
    }
    // Weather exposure (v1.20; v1.26 Roof & Air): an open frame
    // in winter is capital under a tarp. From framing started
    // until the ROOF is verified on, storms bill the lot —
    // sheathing swells, snow loads the deck, somebody pays for
    // tarping and drying. The roof is the defence now, which is
    // the order's own lesson: frame, then get it dried in.
    if (
      season === "Winter" &&
      lot.done.framing > 0 &&
      !lotTaskDone(lot, "roofing") &&
      rng.chance(0.004 * hours)
    ) {
      const damage = Math.round(250 + rng.next() * 450);
      state.cash -= damage;
      lot.invested += damage;
      lot.log.push({
        task: "framing",
        day: dayOf(state.time),
        workers: [],
        result: `Winter storm on the open frame — tarping, snow clearing and drying out: $${damage.toLocaleString()}.`,
        fault: true,
      });
      addLog(state, {
        kind: "warn",
        title: `Storm damage — Lot ${lot.number}`,
        body: `${sub.name}, Lot ${lot.number}: the house stood open to a winter storm. $${damage.toLocaleString()} in tarping and drying. Get the roof on and dried in.`,
      });
    }
    const task = nextGroundTask(lot);
    const crew = lotCrew(state, lot.id).filter(
      (w) => !isAway(w) && isAvailable(w, state.time) && w.role !== "pm" && !w.travel && !(w.isPlayer && state.travel),
    );
    if (!task) {
      // Slice 2 terminus: stand the crew down.
      for (const w of crew) { w.lotId = undefined; w.task = "idle"; }
      continue;
    }
    const info = GROUND_TASK_INFO[task];
    const taskDef = taskById(GROUND_TASK_OF[task]);
    const hasLead = !taskNeedsLead(task) || crew.some((w) => isGroundLead(w, task));
    const curing = task === "backfill" && lotCuring(lot, state.time);
    // Roofing weather window (v1.26): nobody shingles in the rain.
    // While precipitation holds the site (weatherUntil), the roof
    // crew tarps and waits — wages run, no units accrue, and the
    // panel says why. Pushing through is how leaks are born.
    const roofWeathered =
      task === "roofing" && state.weatherUntil !== undefined && state.time < state.weatherUntil;
    // Iron & Grades (v1.29): owned equipment dispatches to the
    // lot whose task needs it; busy/broken/in-transit/no-operator
    // falls back to the operated rental at the old rate. No fleet
    // owned, dispatch reads rent and nothing changes.
    const equipKind = EQUIPMENT_FOR_TASK[task];
    const equip =
      equipKind && crew.length > 0 && hasLead && !curing && !roofWeathered
        ? dispatchEquipment(state, equipKind, lot.id, crew)
        : null;
    let lotWorked = false;
    let unitsDone = 0;
    for (const w of crew) {
      // Keep the worker's task pointed at the lot's current step.
      w.task = taskDef.id;
      state.cash -= w.wagePerHour * hours; // breaks are paid
      lot.invested += w.wagePerHour * hours; // wages are house cost too (v1.21 accounting)
      const breakNow = onBreak(w);
      if (breakNow) {
        w.fatigue = Math.max(0, w.fatigue - breakNow.recoveryPerHour * hours);
        continue;
      }
      if (!hasLead || curing || roofWeathered) {
        // Mustered without a lead, or waiting on cure: waiting
        // rests, wages run, and the panel says why. No dirt moves
        // on an unsigned grade, and no fill loads green concrete.
        w.fatigue = Math.max(0, w.fatigue - 9 * hours);
        continue;
      }
      const mods = workerTraitMods(state, w);
      const fit = groundFit(w, task);
      const level = skillLevel(w, info.skill);
      const fatigueMult = Math.max(0.6, 1 - w.fatigue / 250);
      // The ground votes: soil and bedrock slow trenching as they
      // slowed the dig; a high water table slows underground work.
      const soilMult =
        task === "excavate" || task === "plumbing" || task === "electrical" || task === "backfill"
          ? (SOIL_DIG_MULT[lot.plot.soil] ?? 1) *
            (lot.plot.bedrock === "shallow" && task !== "backfill" ? 0.7 : 1) *
            (lot.plot.water === "high" && task !== "backfill" ? 0.85 : 1)
          : 1;
      // Winter slows the ground and the open frame; once the house
      // is insulated the work moves indoors and the season lets go.
      const seasonMult =
        season !== "Winter" || task === "survey" ? 1 :
        task === "framing" ? 0.85 :
        task === "roofing" ? 0.7 :
        task === "roughPlumbing" || task === "roughHvac" || task === "roughElectrical" ? 0.9 :
        task === "insulation" || task === "drywall" || task === "painting" ||
        task === "cabinetry" || task === "appliances" || task === "hvacSet" || task === "finishing" ||
        task === "finalInspection" || task === "deficiencies" ? 1 : 0.8;
      // Energy Advisor (v1.26): the ticket reads heat loss as a
      // system — mechanical rough-in and the set run 10% cleaner
      // in advisor hands, as insulation already did.
      const advisorMult =
        (task === "roughHvac" || task === "hvacSet") && certValid(w, "energyAdvisor", state.time) ? 1.1 : 1;
      // Tech tree (v1.27): each method lifts its own work and
      // nothing else. All read 1 before the magnate stage.
      const techMult =
        task === "survey" ? techSurveyMult(state) :
        task === "framing" ? techFramingMult(state) :
        task === "drywall" ? techBoardMult(state) :
        task === "roughPlumbing" || task === "roughElectrical" ? techRoughInMult(state) :
        task === "plumbing" || task === "electrical" ? techUndergroundMult(state) :
        task === "roughHvac" || task === "hvacSet" ? techHvacMult(state) :
        1;
      const rate =
        taskDef.baseRate * breakPaceMult(breakPolicy) * (1 + level * 0.02) * mods.rateMult *
        fit.rate * fatigueMult * soilMult * seasonMult * advisorMult * prestigeMult(state) * techMult *
        heirloomPaceMult(state, w) *
        (equip?.rateMult ?? 1);
      const remaining = Math.max(0, lot.required[task] - lot.done[task]);
      // Framing eats lumber bundles and drywall eats boards from
      // yard stock (v1.20) — the existing stockpile, not a second
      // one. No stock, no progress: the panel says why, and
      // standing orders (v1.17) can keep the yard ahead of it.
      const stockLimit =
        task === "framing"
          ? (((state.lumberYard ?? 0) + (state.lumberFloor ?? 0)) * SQFT_PER_LUMBER_BUNDLE) /
            (techLumberMult(state) * wasteGradeMult(floorMixAvg(state, "lumber")))
          : task === "drywall"
            ? ((state.boardsYard + state.boardsFloor) * SQFT_PER_BOARD) /
              (WASTE_FACTOR * wasteGradeMult(floorMixAvg(state, "boards")))
            : Infinity;
      const did = Math.min(rate * hours, remaining, stockLimit);
      if (did > 0 && task === "framing") {
        let bundles =
          (did / SQFT_PER_LUMBER_BUNDLE) * techLumberMult(state) *
          wasteGradeMult(floorMixAvg(state, "lumber"));
        lot.invested += bundles * 50; // yard stock at base price (v1.21 accounting)
        const bundlesTotal = bundles;
        const fromFloor = Math.min(state.lumberFloor ?? 0, bundles);
        state.lumberFloor = (state.lumberFloor ?? 0) - fromFloor;
        bundles -= fromFloor;
        state.lumberYard = Math.max(0, (state.lumberYard ?? 0) - bundles);
        if (state.gradePiles) {
          const avg = consumePile(state, "lumber", bundlesTotal);
          recordGradeUse((lot.gradeUse ??= { points: 0, weight: 0 }), avg, did);
        }
      }
      if (did > 0 && task === "drywall") {
        let boards =
          (did / SQFT_PER_BOARD) * WASTE_FACTOR * wasteGradeMult(floorMixAvg(state, "boards"));
        lot.invested += boards * 16; // yard stock at base price (v1.21 accounting)
        const boardsTotal = boards;
        const fromFloor = Math.min(state.boardsFloor, boards);
        state.boardsFloor -= fromFloor;
        boards -= fromFloor;
        state.boardsYard = Math.max(0, state.boardsYard - boards);
        if (state.gradePiles) {
          const avg = consumePile(state, "boards", boardsTotal);
          recordGradeUse((lot.gradeUse ??= { points: 0, weight: 0 }), avg, did);
        }
      }
      if (did > 0) {
        lot.done[task] += did;
        unitsDone += did;
        lotWorked = true;
        const xpHomeMult = w.isPlayer ? homeXpMult(state) : 1;
        const xpHeirloomMult =
          heirloomXpMult(state, w) *
          heirloomMentorXpMult(state, w, crew.map((x) => x.id));
        w.xp[info.skill] += 10 * hours * mods.xpMult * xpLabourMult * xpHomeMult * xpHeirloomMult;
        // Hang and tape is two skills on one task (v1.20).
        if (task === "drywall") w.xp.taping += 10 * hours * mods.xpMult * xpLabourMult * xpHomeMult * xpHeirloomMult;
        w.xp.safety += 1 * hours * mods.xpMult * xpLabourMult * xpHomeMult * xpHeirloomMult;
        wearHeirloom(state, w, hours);
        if (w.isPlayer) state.playerWorkedDay = dayOf(state.time);
        const wear = w.isPlayer ? bodyOf(state) : 0;
        w.fatigue = Math.min(
          100,
          w.fatigue +
            fatigueRatePerHour(w, TASK_DEMANDS[taskDef.id], wear) * hours * fit.fatigue *
              (w.isPlayer ? truckFatigueMult(state) : crewFatigueMult) *
              heirloomFatigueMult(state, w),
        );
        growAttributes(w, TASK_DEMANDS[taskDef.id], hours, dayOf(state.time));
        // Incident roll: groundwork is field work, with field risk.
        // Working at Heights (v1.26): roofing without a current
        // card — never held or expired — more than doubles the
        // incident risk, as expired ceilings always have. The
        // card is the fall plan; without it the roof is a gamble.
        const heightMult =
          task === "roofing" && !certValid(w, "workingAtHeights", state.time) ? 2.2 : 1;
        const risk =
          BASE_INCIDENT_RATE * taskDef.risk * mods.riskMult * heightMult *
          mismatchRiskMult(w, TASK_DEMANDS[taskDef.id], wear) *
          (w.fatigue > 70 ? 2 : 1) * hours;
        if (rng.chance(risk)) {
          summary.incidents += 1;
          const days = 1 + Math.floor(rng.next() * 3);
          w.injuredUntil = state.time + days * MINUTES_PER_DAY;
          addLog(state, {
            kind: "incident",
            title: "Incident on the lots",
            body: `${w.name} was hurt ${GROUND_GERUNDS[task]} on Lot ${lot.number} at ${sub.name} and is off ${days} day${days === 1 ? "" : "s"}. The lot waits; the person matters more.`,
          });
          addHistory(state, { kind: "incident", text: `${w.name} injured on groundwork at ${sub.name}, Lot ${lot.number}.` });
        }
      } else {
        w.fatigue = Math.max(0, w.fatigue - 9 * hours);
      }
    }
    // Build-needs sub (v1.21): a subcontractor on the next task
    // works it at a two-hand pace, draws daily against the fixed
    // price, and bears rework until verification passes. Framing
    // and drywall subs bring their own stock — no yard draw.
    if (lot.sub && lot.sub.task === task && !curing && !roofWeathered) {
      const remaining = Math.max(0, lot.required[task] - lot.done[task]);
      const subDid = Math.min(taskDef.baseRate * 1.7 * hours, remaining);
      if (subDid > 0) {
        lot.done[task] += subDid;
        unitsDone += subDid;
        lotWorked = true;
        const draw = Math.min(
          lot.sub.price - lot.sub.paid,
          (lot.sub.price / Math.max(1, lot.required[task])) * subDid,
        );
        if (draw > 0) {
          state.cash -= draw;
          lot.invested += draw;
          lot.sub.paid += draw;
        }
      }
    }
    // Equipment rental: per lot worked, not per hand. A wet trench
    // also rents the pump; winter cure rents blankets and heat.
    // Owned iron on the task (v1.29) bills maintenance instead of
    // rent, and the trench box's own pump covers the wet trench.
    if (lotWorked && equip?.mode === "owned" && equip.unit) {
      workEquipment(state, equip.unit, hours, rng, lot, GROUND_EQUIPMENT_PER_DAY[task]);
    } else if (lotWorked && GROUND_EQUIPMENT_PER_DAY[task] > 0) {
      const rent = (GROUND_EQUIPMENT_PER_DAY[task] / 8) * hours;
      state.cash -= rent;
      lot.invested += rent;
    }
    if (
      lotWorked && (task === "plumbing" || task === "electrical") && lot.plot.water === "high" &&
      equip?.mode !== "owned"
    ) {
      const pump = (PUMPING_PER_DAY / 8) * hours;
      state.cash -= pump;
      lot.invested += pump;
    }
    if (curing && season === "Winter") {
      const heat = (CURE_WINTER_COST_PER_DAY / 24) * hours;
      state.cash -= heat;
      lot.invested += heat;
    }
    // Materials are consumed as the work accrues: pipe in the
    // ground, conduit in the trench, concrete in the forms.
    // Lot consumable grade (v1.29) prices pipe/shingle/fixtures;
    // standard reads exactly the old bill.
    if (unitsDone > 0 && GROUND_MATERIAL_PER_UNIT[task] > 0) {
      const consumableGrade = lot.materialGrade ?? "standard";
      let materials =
        unitsDone * GROUND_MATERIAL_PER_UNIT[task] * GRADES[consumableGrade].consumableMult;
      // Aggregate pile (v1.51): backfill and pouring draw loads
      // before the consumable bill. Empty pile = the old bill,
      // to the cent.
      if (task === "backfill" || task === "pouring") {
        materials -= drawAggregate(state, task, materials);
      }
      state.cash -= materials;
      lot.invested += materials;
      if (consumableGrade !== "standard" || lot.gradeUse) {
        recordGradeUse(
          (lot.gradeUse ??= { points: 0, weight: 0 }),
          GRADES[consumableGrade].points,
          unitsDone,
        );
      }
    }
    // Verification: the task is worked out — check it before the
    // next task in order covers it.
    if (lot.done[task] >= lot.required[task] - 1e-6 && lot.check?.[task] !== "passed") {
      lot.done[task] = lot.required[task];
      const subFirm = lot.sub?.task === task ? lot.sub.firm : undefined;
      verifyGroundTask(state, lot, task, crew, season, rng);
      if (subFirm) {
        // The log names whose hands did it — sub included.
        const entry = lot.log[lot.log.length - 1];
        if (entry && entry.task === task && !entry.workers.includes(subFirm))
          entry.workers = [...entry.workers, subFirm];
        if ((lot.check?.[task] as string | undefined) === "passed") {
          // Settle the fixed price and stand the sub down; a fault
          // keeps them on the rework at their cost.
          const owing = Math.max(0, (lot.sub?.price ?? 0) - (lot.sub?.paid ?? 0));
          if (owing > 0) {
            state.cash -= owing;
            lot.invested += owing;
          }
          lot.sub = undefined;
        }
      }
    }
  }
}

function verifyGroundTask(
  state: GameState,
  lot: Lot,
  task: GroundTaskId,
  crew: Worker[],
  season: string,
  rng: Rng,
): void {
  const sub = state.subdivision!;
  const info = GROUND_TASK_INFO[task];
  const lead = crew.find((w) => isGroundLead(w, task)) ?? crew[0];
  const leadLevel = lead ? skillLevel(lead, info.skill) : 1;
  const groundPenalty =
    (lot.plot.bedrock === "shallow" ? 0.05 : 0) + (lot.plot.water === "high" ? 0.05 : 0);
  let passChance =
    task === "survey" ? 0.85 + leadLevel * 0.01 :
    task === "clear" ? 0.95 :
    task === "excavate" ? 0.8 + leadLevel * 0.01 - groundPenalty :
    task === "plumbing" ? 0.82 + leadLevel * 0.01 - groundPenalty :
    task === "electrical" ? 0.85 + leadLevel * 0.01 - groundPenalty / 2 :
    task === "forming" ? 0.85 + leadLevel * 0.01 :
    task === "pouring" ? 0.84 + leadLevel * 0.01 - (season === "Winter" ? 0.05 : 0) :
    task === "framing" ? 0.84 + leadLevel * 0.01 :
    task === "roofing" ? 0.86 + leadLevel * 0.01 - (season === "Winter" ? 0.04 : 0) :
    task === "roughPlumbing" ? 0.82 + leadLevel * 0.01 :
    task === "roughHvac" ? 0.84 + leadLevel * 0.01 + (crew.some((w) => certValid(w, "energyAdvisor", state.time)) ? 0.04 : 0) :
    task === "roughElectrical" ? 0.85 + leadLevel * 0.01 :
    task === "insulation" ? 0.88 + leadLevel * 0.01 :
    task === "drywall" ? 0.86 + leadLevel * 0.01 :
    task === "painting" ? 0.9 + leadLevel * 0.005 :
    task === "cabinetry" ? 0.88 + leadLevel * 0.01 :
    task === "appliances" ? 0.9 + leadLevel * 0.005 :
    task === "hvacSet" ? 0.88 + leadLevel * 0.01 + (crew.some((w) => certValid(w, "energyAdvisor", state.time)) ? 0.04 : 0) :
    task === "finishing" ? 0.88 + leadLevel * 0.01 :
    task === "finalInspection" ? 0.97 :
    task === "deficiencies" ? 0.95 :
    0.92; // backfill
  // Material grade (v1.29): premium work inspects cleaner,
  // economy work gives the inspector more to find. No grade
  // recorded, no modifier — the old odds exactly.
  if (lot.gradeUse) passChance += (gradeAvgOf(lot.gradeUse) - 1) * 0.03;
  passChance = Math.max(0.6, Math.min(0.98, passChance));
  const names = crew.map((w) => w.name);
  lot.check = { ...(lot.check ?? {}) };
  if (rng.chance(passChance)) {
    lot.check[task] = "passed";
    if (task === "survey") lot.plot.investigated = true;
    const result =
      task === "survey"
        ? `Pins set, grades staked — ${lot.plot.soil} soil${lot.plot.bedrock === "shallow" ? ", shallow bedrock" : ""}${lot.plot.water === "high" ? ", high water table" : ""}.`
        : task === "clear"
          ? "Cleared and stripped to grade."
          : task === "excavate"
            ? "Basement dug to depth and grade."
            : task === "plumbing"
              ? "Water and sewer in, pressure test held. Inspected before cover."
              : task === "electrical"
                ? "Conduit and underground wire in, inspected before cover."
                : task === "forming"
                  ? "Footings and wall forms true, rebar tied. Cleared to pour."
                  : task === "pouring"
                    ? `Foundation poured and finished. Curing ${season === "Winter" ? CURE_DAYS_WINTER : CURE_DAYS} days before backfill.`
                    : task === "backfill"
                      ? "Backfilled in lifts, graded away from the foundation."
                      : task === "framing"
                        ? "House framed, sheathed and braced. Framing inspection passed."
                        : task === "roofing"
                          ? "Sheathing, underlay, shingles and flashing on. Roof inspection passed — the house is dried in."
                        : task === "roughPlumbing"
                          ? "Stack, vents, supply and drain roughed in. Pressure held — inspected before cover."
                          : task === "roughElectrical"
                            ? "Panel set, circuits run, boxes in. Inspected before cover."
                            : task === "roughHvac"
                              ? "Duct hung, lines run, vents placed. Mechanical rough-in inspected before cover."
                            : task === "insulation"
                              ? "Insulated and vapour-sealed. Close-in inspection passed — the house is closed."
                              : task === "drywall"
                                ? "Board hung, taped and finished."
                                : task === "painting"
                                  ? "Primed and painted, cut lines clean."
                                  : task === "cabinetry"
                                    ? "Cabinets set level, doors and drawers true."
                                    : task === "appliances"
                                      ? "Appliances hooked up, tested and commissioned."
                                      : task === "hvacSet"
                                        ? "Furnace and AC set, charged and commissioned. Heat on, air moving — the house breathes."
                                      : task === "finishing"
                                        ? "Trim, doors and hardware in. The house reads finished."
                                        : task === "finalInspection"
                                          ? "Final inspection walked."
                                          : "Every deficiency closed and signed off.";
    // Drywall finish level (v1.20): the lead taper's hand sets the
    // spec — Level 2 honest, 3 with a seasoned taper, 4 with a
    // master. Level 5 stays Live Shift glass, not spec-house work.
    if (task === "drywall") {
      const taperLevel = lead ? skillLevel(lead, "taping") : 1;
      // Grade (v1.29): premium board lowers the taper bar a level
      // band; economy board caps the house at Level 3.
      const avg = gradeAvgOf(lot.gradeUse);
      const bar = avg >= 1.6 ? 2 : 0;
      lot.finishLevel = Math.min(
        finishGradeCeiling(avg),
        taperLevel >= 14 - bar ? 4 : taperLevel >= 8 - bar ? 3 : 2,
      );
    }
    lot.log.push({
      task,
      day: dayOf(state.time),
      workers: names,
      result: task === "drywall" ? `${result} Finish Level ${lot.finishLevel}.` : result,
    });
    // Final inspection (v1.20) writes the deficiency list: fewer
    // when the build log is clean and the QC eye is sharp, more
    // when faults piled up. Zero is possible and rare — then the
    // house completes on the spot.
    if (task === "finalInspection") {
      const faultCount = lot.log.filter((e) => e.fault).length;
      const qcLevel = lead ? skillLevel(lead, "qualityControl") : 1;
      const count = Math.max(
        0,
        Math.min(
          10,
          Math.round(
            (5 - qcLevel * 0.3 + faultCount * 0.5 + rng.int(-2, 2)) *
              techDeficiencyMult(state) *
              // Heirlooms (v1.34): quality tools on the lot crew
              // shorten the inspector's list.
              heirloomQualityMult(state, crew.map((w) => w.id)) *
              deficiencyGradeMult(gradeAvgOf(lot.gradeUse)),
          ),
        ),
      );
      const pool = [...DEFICIENCY_POOL];
      lot.deficiencies = [];
      for (let i = 0; i < count && pool.length > 0; i++) {
        lot.deficiencies.push(pool.splice(rng.int(0, pool.length - 1), 1)[0]);
      }
      lot.required.deficiencies = Math.max(1, count * 15);
      lot.done.deficiencies = 0;
      if (count === 0) {
        lot.check.deficiencies = "passed";
        lot.done.deficiencies = lot.required.deficiencies;
        lot.log.push({
          task: "deficiencies",
          day: dayOf(state.time),
          workers: names,
          result: "No deficiencies. The inspector signed and smiled, in that order.",
        });
      } else {
        lot.log.push({
          task: "finalInspection",
          day: dayOf(state.time),
          workers: names,
          result: `Deficiency list (${count}): ${lot.deficiencies.join("; ")}.`,
        });
      }
    }
    addLog(state, {
      kind: "info",
      title: `${info.checkLabel} passed — Lot ${lot.number}`,
      body: `${sub.name}, Lot ${lot.number}: ${result} Logged in the build book under ${names.join(", ") || "the crew"}.`,
    });
    if (task === "pouring") {
      // Cure time is real time. The crew stands down — green
      // concrete doesn't need an audience, and backfill waits.
      lot.cureUntil = state.time + (season === "Winter" ? CURE_DAYS_WINTER : CURE_DAYS) * MINUTES_PER_DAY;
      for (const w of lotCrew(state, lot.id)) {
        w.lotId = undefined;
        w.task = "idle";
      }
      return;
    }
    // Roll the crew onto the next task in order where their trade
    // allows; specialists stand down instead of cross-training.
    const next = nextGroundTask(lot);
    for (const w of lotCrew(state, lot.id)) {
      if (!next || groundBlocker(w, next)) {
        w.lotId = undefined;
        w.task = "idle";
      } else {
        w.task = GROUND_TASK_OF[next];
      }
    }
    if (!next) {
      // Slice 3 terminus (v1.20): every task in order, final
      // inspection walked, deficiencies closed. Complete —
      // awaiting sale; selling is Slice 4, and until then the
      // house is capital asleep with a roof on it.
      lot.completeDay = dayOf(state.time);
      addLog(state, {
        kind: "info",
        title: `Lot ${lot.number} complete — awaiting sale`,
        body: `${sub.name}, Lot ${lot.number} is built: surveyed to final inspection, every task in order, every name in the build log, Finish Level ${lot.finishLevel ?? 2}. Complete — awaiting sale.`,
      });
      addHistory(state, { kind: "milestone", text: `House complete on Lot ${lot.number} at ${sub.name} — awaiting sale.` });
    }
  } else if (task === "roofing" && rng.chance(0.35)) {
    // The leak (v1.26): flashing lapped wrong or a valley rushed
    // before weather — first rain finds it and the ceiling below
    // pays. Drying, tear-back and re-flash bill like water always
    // does, and the log keeps the story.
    const damage = Math.round(400 + lot.footprintSqFt * 0.4);
    state.cash -= damage;
    lot.invested += damage;
    const rework = Math.round(lot.required[task] * 0.2);
    lot.check[task] = "fault";
    lot.done[task] = Math.max(0, lot.required[task] - rework);
    lot.log.push({
      task,
      day: dayOf(state.time),
      workers: names,
      result: `Roof inspection failed — a leak at the flashing soaked the ceiling below. $${damage.toLocaleString()} in drying, tear-back and re-flashing.`,
      fault: true,
    });
    addLog(state, {
      kind: "warn",
      title: `Roof leak — Lot ${lot.number}`,
      body: `${sub.name}, Lot ${lot.number}: the roof leaked at inspection. $${damage.toLocaleString()} to dry out, tear back and re-flash. A roof is a promise made to the weather.`,
    });
    addHistory(state, { kind: "incident", text: `Roof leaked on Lot ${lot.number} at ${sub.name} ($${damage.toLocaleString()}).` });
  } else if (task === "roughPlumbing" && rng.chance(0.25)) {
    // Above ground the pressure test can still let go — a joint
    // weeping into the subfloor all weekend. Water bills indoors
    // too, and the log keeps the story.
    const damage = Math.round(350 + lot.footprintSqFt * 0.35);
    state.cash -= damage;
    lot.invested += damage;
    const rework = Math.round(lot.required[task] * 0.25);
    lot.check[task] = "fault";
    lot.done[task] = Math.max(0, lot.required[task] - rework);
    lot.log.push({
      task,
      day: dayOf(state.time),
      workers: names,
      result: `Pressure test failed — a joint let go and soaked the subfloor. $${damage.toLocaleString()} in drying, repair and re-test.`,
      fault: true,
    });
    addLog(state, {
      kind: "warn",
      title: `Rough-in leak — Lot ${lot.number}`,
      body: `${sub.name}, Lot ${lot.number}: the rough-in pressure test let go indoors. $${damage.toLocaleString()} to dry, repair and re-test. This is why nothing gets covered before inspection.`,
    });
    addHistory(state, { kind: "incident", text: `Rough-in plumbing leaked on Lot ${lot.number} at ${sub.name} ($${damage.toLocaleString()}).` });
  } else if (task === "plumbing" && rng.chance(0.4)) {
    // The flood: a pressure test that lets go fills the trench and
    // undermines bedding. Water damage bills like the real thing —
    // pumping, re-bedding, re-test — and the log keeps the story.
    const damage = Math.round(500 + lot.footprintSqFt * 0.5);
    state.cash -= damage;
    lot.invested += damage;
    const rework = Math.round(lot.required[task] * 0.3);
    lot.check[task] = "fault";
    lot.done[task] = Math.max(0, lot.required[task] - rework);
    lot.log.push({
      task,
      day: dayOf(state.time),
      workers: names,
      result: `Pressure test failed — a joint let go and flooded the trench. $${damage.toLocaleString()} in pumping, re-bedding and re-test.`,
      fault: true,
    });
    addLog(state, {
      kind: "warn",
      title: `Trench flooded — Lot ${lot.number}`,
      body: `${sub.name}, Lot ${lot.number}: the pressure test let go and the trench filled. $${damage.toLocaleString()} to pump out, re-bed and re-test. This is why nothing gets covered before inspection.`,
    });
    addHistory(state, { kind: "incident", text: `Underground plumbing flooded the trench on Lot ${lot.number} at ${sub.name} ($${damage.toLocaleString()}).` });
  } else {
    const fault = rng.pick(GROUND_FAULTS[task]);
    // Covered work (v1.7's lesson, v1.20's close-in): an insulation
    // fault is a tear-out — a quarter of the task comes back out
    // before the board can cover it.
    const rework = Math.round(lot.required[task] * (task === "insulation" ? 0.25 : 0.15));
    lot.check[task] = "fault";
    lot.done[task] = Math.max(0, lot.required[task] - rework);
    lot.log.push({ task, day: dayOf(state.time), workers: names, result: `${info.checkLabel} fault: ${fault}. Rework ordered.`, fault: true });
    addLog(state, {
      kind: "warn",
      title: `${info.checkLabel} fault — Lot ${lot.number}`,
      body: `${sub.name}, Lot ${lot.number}: ${fault}. The crew goes back and makes it right before the next task in order.`,
    });
  }
}

/**
 * Apply a Live Shift prompt's outcome (v1.2). Shared by the player's
 * answer (resolveLivePrompt in actions.ts) and the sim's timeout
 * path, which applies the template's default option. Returns a short
 * summary line. Does NOT clear the prompt — callers own the prompt
 * lifecycle (clearing, rescheduling, the timeout's flow penalty).
 */
export function applyLivePromptOutcome(state: GameState, prompt: LivePrompt, optionId: string, rng: Rng): string {
  const live = state.liveShift;
  if (!live) return "";
  const p = projectsOf(state).find((x) => x.id === live.projectId) ?? null;
  const flow = (delta: number): void => {
    live.flow = Math.min(100, Math.max(0, live.flow + delta));
    live.flowPeak = Math.max(live.flowPeak, live.flow);
  };

  switch (prompt.id) {
    case "delivery": {
      if (optionId === "inspect") {
        if (rng.chance(0.3)) {
          state.cash += 120;
          addLog(state, {
            kind: "money",
            title: "Short load caught",
            body: "The count at the gate came up short against the slip. Supplier credit: $120.",
          });
          return "Short load caught at the gate — supplier credit $120.";
        }
        flow(3);
        return "Load's clean. Ten minutes well spent.";
      }
      flow(5);
      return "Signed. The day keeps moving.";
    }
    case "walkthrough": {
      if (optionId === "tidy") {
        flow(-5);
        if (p) adjustGcRep(state, p.gcId, 1);
        return `Tidy floor, impressed super.${p?.gcName ? ` Reputation with ${p.gcName} +1.` : " Reputation +1."}`;
      }
      if (p && rng.chance(0.5)) {
        adjustGcRep(state, p.gcId, 1);
        return `The super watched the pace and nodded.${p.gcName ? ` Reputation with ${p.gcName} +1.` : " Reputation +1."}`;
      }
      return "The super walked through. No news is good news.";
    }
    case "overtime": {
      if (optionId === "approve") {
        state.cash -= 120;
        flow(12);
        return "Overtime approved. The crew leans in.";
      }
      flow(-6);
      return "Quitting time stands.";
    }
    case "weather": {
      if (optionId === "stock") {
        const moved = Math.min(state.boardsYard, 20);
        if (moved > 0) {
          state.boardsYard -= moved;
          state.boardsFloor += moved;
          return `${Math.floor(moved)} boards under cover before the sky opened.`;
        }
        flow(4);
        return "Nothing left in the yard to save — the crew hustles anyway.";
      }
      if (rng.chance(0.3)) {
        state.weatherUntil = state.time + 2 * 60;
        addLog(state, {
          kind: "warn",
          title: "Weather delay",
          body: "It didn't blow over. Stocking is shut down for two hours while it passes.",
          realWorld:
            "Weather delays are a fact of site life: wet board is ruined board, so material stays under cover until the weather passes.",
        });
        return "It didn't blow over. Stocking is shut down for two hours.";
      }
      return "It blew over. This time.";
    }
    case "question": {
      const hand = p
        ? (state.workers.find((w) => !w.isPlayer && w.role === "apprentice" && workerProject(state, w) === p) ??
          state.workers.find((w) => !w.isPlayer && workerProject(state, w) === p))
        : undefined;
      if (optionId === "teach") {
        if (hand) {
          const fieldSkills: SkillId[] = ["framing", "boardHanging", "taping"];
          let weakest: SkillId = fieldSkills[0];
          for (const s of fieldSkills) if (skillLevel(hand, s) < skillLevel(hand, weakest)) weakest = s;
          hand.xp[weakest] += 30;
        }
        flow(4);
        return "Answered properly. It'll be done right the first time now.";
      }
      if (hand) hand.loyalty = Math.max(0, (hand.loyalty ?? 70) - 3);
      return "Brushed off. The question comes back later, as a mistake or as a silence.";
    }
    case "coffee": {
      if (optionId === "buy") {
        state.cash -= 25;
        flow(8);
        if (p) {
          for (const w of state.workers) {
            if (workerProject(state, w) === p) w.fatigue = Math.max(0, w.fatigue - 10);
          }
        }
        return "Coffee round bought. Shoulders drop an inch all down the line.";
      }
      return "No coffee. The day is the day.";
    }
  }
  return "";
}

/**
 * Per-step Live Shift bookkeeping (v1.2), called from every exit path
 * of stepWorld: flow gains while the focused crew makes progress,
 * prompt expiry (default outcome + flow penalty), prompt generation
 * (templates cycle, at most one per ~hour, six per shift, and only
 * after the toolbox talk), and objective scoring against the
 * snapshot. The "safe" objective is scored in endLiveShift; the
 * "inspect" objective is latched in resolveInspection.
 */
function updateLiveShift(state: GameState, stepMinutes: number, progressSqFt: number, rng: Rng): void {
  const live = state.liveShift;
  if (!live) return;
  const p = projectsOf(state).find((x) => x.id === live.projectId);
  if (!p) {
    // The project is gone (terminated mid-shift): the stream stops.
    live.prompt = null;
    return;
  }

  if (progressSqFt > 0) {
    live.flow = Math.min(100, live.flow + stepMinutes * 0.12);
    live.flowPeak = Math.max(live.flowPeak, live.flow);
  }

  if (live.prompt && state.time > live.prompt.expiresAt) {
    const template = LIVE_PROMPTS.find((t) => t.id === live.prompt!.id);
    applyLivePromptOutcome(state, live.prompt, template?.defaultOption ?? live.prompt.options[0]?.id ?? "", rng);
    live.flow = Math.max(0, live.flow - 10);
    live.prompt = null;
    live.nextPromptAt = state.time + 60;
  }

  if (live.talkId && !live.prompt && live.promptCount < LIVE_PROMPTS.length && state.time >= live.nextPromptAt) {
    const template = LIVE_PROMPTS[live.promptCount % LIVE_PROMPTS.length];
    live.prompt = {
      id: template.id,
      title: template.title,
      body: template.body,
      options: template.options.map((o) => ({ ...o })),
      expiresAt: state.time + 45,
    };
    live.promptCount++;
  }

  for (const o of live.objectives) {
    if (o.done) continue;
    if (o.kind === "frame" && framedOf(p) - live.snapshot.framed >= o.target) o.done = true;
    else if (o.kind === "tape" && p.taped - live.snapshot.taped >= o.target) o.done = true;
    else if (o.kind === "flow" && live.flowPeak >= o.target) o.done = true;
    else if (o.kind === "progress" && projectCompletion(p) - live.snapshot.completion >= o.target) o.done = true;
  }
}

/**
 * Once a day, owner stage only (v1.1): the liability machinery.
 * Insurance premiums every 30 days, hidden-risk decay (faster inside a
 * recovery program), expired-cert risk creep, discovery rolls for past
 * integrity choices, the recovery program's clean close, and the
 * "Watched" telegraph when scrutiny crosses into audit territory.
 */
function dailyLiability(state: GameState, today: number, rng: Rng): void {
  if (careerStageOf(state) !== "owner") return;

  // Workplace insurance premium, every 30 days. The rate follows the
  // record: the hidden risk score drives the experience-rating factor.
  if (today % 30 === 0 && state.lastPremiumDay !== today) {
    state.lastPremiumDay = today;
    const covered = state.workers.filter((w) => !w.isPlayer && w.role !== "pm" && w.wagePerHour > 0);
    if (covered.length > 0) {
      const risk = riskOf(state);
      const premium = Math.round(covered.length * PREMIUM_BASE_PER_WORKER * (1 + risk / 60));
      state.cash -= premium;
      addLog(state, {
        kind: "money",
        title: "Workplace insurance premium",
        body: `The Board billed $${premium.toLocaleString()} for ${covered.length} covered workers this month.${
          risk < 20
            ? " Your clean record earned the low rate."
            : risk > 50
              ? " Your claims record is driving the rate up."
              : " The rate follows your claims record."
        }`,
        realWorld:
          "WSIB premiums in Ontario are experience-rated: an employer's own injury and claims history moves its rate, in some cases for years.",
      });
    }
  }

  // An expired card held by anyone on an active site creeps the score
  // up, a point a day — the paperwork is part of the risk.
  const act = activeProjects(state);
  if (
    act.length > 0 &&
    state.workers.some((w) => {
      const p = workerProject(state, w);
      return (
        p !== null &&
        act.includes(p) &&
        (Object.keys(w.certs) as CertId[]).some((c) => certExpired(w, c, state.time))
      );
    })
  ) {
    addRisk(state, 1);
  }

  // Decay: a day with no incident yesterday eases the score. Inside a
  // recovery program the audits and retraining work faster.
  const inRecovery = state.recoveryUntil !== undefined && state.time < state.recoveryUntil;
  const incidentYesterday = state.lastIncidentTime > 0 && dayOf(state.lastIncidentTime) === today - 1;
  if (inRecovery) addRisk(state, -1.5);
  else if (!incidentYesterday) addRisk(state, -0.5);

  // Discovery rolls for past choices. A paid bribe can surface for 20
  // days; dumped soil for 15. The odds are the lesson: both are bad
  // bets, and when they land, the record is permanent.
  if (state.bribeRiskDay !== undefined) {
    const age = today - state.bribeRiskDay;
    if (age > 20) {
      state.bribeRiskDay = undefined;
    } else if (age >= 1 && rng.chance(0.2)) {
      state.bribeRiskDay = undefined;
      state.cash -= 2000;
      const gc = rng.pick(GCS);
      adjustGcRep(state, gc.id, -3);
      addHistory(state, {
        kind: "incident",
        fault: "self",
        text: "Bribery uncovered — a $300 'facilitation' payment was traced back to the company",
      });
      addLog(state, {
        kind: "incident",
        title: "Bribery uncovered",
        body: `The $300 "facilitation" payment came out in an internal review. Fine: $2,000, and word reached ${gc.name}. Reputation -3.`,
        realWorld:
          "Bribery in procurement can mean criminal charges, contract termination and debarment. The short queue is never worth it.",
      });
    }
  }
  if (state.dumpRiskDay !== undefined) {
    const age = today - state.dumpRiskDay;
    if (age > 15) {
      state.dumpRiskDay = undefined;
      state.dumpProjectId = undefined;
    } else if (age >= 1 && rng.chance(0.3)) {
      const name = projectsOf(state).find((x) => x.id === state.dumpProjectId)?.name ?? "a recent project";
      state.dumpRiskDay = undefined;
      state.dumpProjectId = undefined;
      state.cash -= 1800;
      addHistory(state, { kind: "incident", fault: "self", text: `Illegal dumping traced back to ${name}` });
      addLog(state, {
        kind: "incident",
        title: "Illegal dumping",
        body: `Hauling records and a neighbour's camera tied the dumped soil to ${name}. Fine: $1,800, plus cleanup — and it stays on the record.`,
        realWorld:
          "Ontario's excess-soil rules track where excavated soil goes. Illegal dumping brings fines and cleanup orders, and hauling records are how it gets traced.",
      });
    }
  }

  // The recovery program concludes: a clean run closes the file and
  // earns real ground back.
  if (state.recoveryUntil !== undefined && state.time >= state.recoveryUntil) {
    const clean = !state.recoveryInjury;
    state.recoveryUntil = undefined;
    state.recoveryInjury = undefined;
    if (clean) {
      addRisk(state, -15);
      maybeUnlock(state, "liability");
      addLog(state, {
        kind: "info",
        title: "File closed",
        body: "The recovery program is complete: audits passed, retraining done, no new injuries. The Ministry closes the file, and the GCs hear about that too.",
      });
    }
  }

  // Telegraph: scrutiny crossing 40 is felt before it is understood.
  const risk = riskOf(state);
  if (risk >= 40 && (state.riskBand ?? 0) < 40) {
    state.riskBand = 40;
    addLog(state, {
      kind: "warn",
      title: "Watched",
      body: "The GC's safety officer has been walking your sites more often lately.",
    });
  } else if (risk < 40) {
    state.riskBand = 0;
  }
}

/* ---------- Education, markets & ledgers daily machinery (v1.4) ---------- */

const NPC_MOVE_DESTINATIONS: Record<string, string[]> = {
  brent: ["Atlas Drywall", "ProBoard Interiors", "Harbourline"],
  dana: ["True North", "Maple City", "Cornerstone"],
  gord: ["Rival Supply Co.", "Retired"],
};

/**
 * People move (v1.4): after day 60, each movable person has a
 * 0.6%/day chance of changing companies, at most once per 120
 * days. They take their opinion of you with them — and when Gord
 * retires, his prices and his warnings retire too. Exported so
 * tests can drive it directly. Returns true if anyone moved.
 */
export function tryNpcMove(state: GameState, rng: Rng): boolean {
  const today = dayOf(state.time);
  if (today <= 60) return false;
  const people = peopleOf(state);
  let moved = false;
  for (const who of Object.keys(NPC_MOVE_DESTINATIONS)) {
    const person = people[who];
    if (!person) continue;
    if (person.movedDay !== undefined && today - person.movedDay < 120) continue;
    const destinations = NPC_MOVE_DESTINATIONS[who].filter((c) => c !== person.company);
    if (destinations.length === 0) continue;
    if (!rng.chance(0.006)) continue;
    const company = rng.pick(destinations);
    person.company = company;
    person.movedDay = today;
    adjustOpinion(state, who, 0, `Moved to ${company}`);
    const name = personById(who)?.name ?? who;
    addLog(state, {
      kind: "info",
      title: `${name} has moved to ${company}`,
      body:
        who === "gord" && company === "Retired"
          ? "Gord has retired from the yard. The new rep will learn your name eventually — but Gord's quiet warnings and friendly prices retired with him."
          : `${name} has moved to ${company}. Whatever they think of you, they take it with them — people remember, and so do their new employers.`,
    });
    moved = true;
  }
  return moved;
}

/**
 * Once a day (v1.4): the world layer — people moving, Bev's
 * mentoring, night school, the COR audit, supplier shortages,
 * and rivals poaching the crew you trained. It draws from its
 * own per-day rng, seeded off the game seed, so the new systems
 * never perturb the main simulation stream the established
 * balance (and its tests) were tuned against.
 */
function dailyWorld(state: GameState, today: number): void {
  const rng = createRng((state.seed ^ (today * 2654435761)) >>> 0);
  tryNpcMove(state, rng);

  // Bev's mentoring: once a month, a Bev who thinks highly of you
  // (≥ 50) passes what she knows to your least-seasoned hand —
  // +25 XP to their weakest field skill.
  if (today % 30 === 0 && (peopleOf(state).bev?.opinion ?? 0) >= 50) {
    const fieldSkills: SkillId[] = ["framing", "boardHanging", "taping", "insulation"];
    let target: Worker | undefined;
    let targetSkill: SkillId = "framing";
    let lowest = Infinity;
    for (const w of state.workers) {
      if (w.isPlayer) continue;
      let weakest: SkillId = fieldSkills[0];
      for (const s of fieldSkills) if (skillLevel(w, s) < skillLevel(w, weakest)) weakest = s;
      if (skillLevel(w, weakest) < lowest) {
        lowest = skillLevel(w, weakest);
        target = w;
        targetSkill = weakest;
      }
    }
    if (target) {
      target.xp[targetSkill] += 25;
      const label = SKILLS.find((s) => s.id === targetSkill)?.label ?? targetSkill;
      addLog(state, {
        kind: "info",
        title: "Bev's advice",
        body: `Bev spent an evening with ${target.name}, walking through ${label.toLowerCase()} the way thirty years teaches it. It stuck: +25 XP.`,
      });
    }
  }

  // Night school: an evening at a time, and the evenings add up
  // on the body (+0.2 wear a day) before they pay out in skill.
  if (state.course) {
    state.bodyWear = Math.min(100, bodyOf(state) + 0.2);
    state.course.daysLeft -= 1;
    if (state.course.daysLeft <= 0) {
      const course = courseById(state.course.id);
      const player = state.workers.find((w) => w.isPlayer);
      state.course = null;
      if (course && player) {
        for (const [skill, xp] of Object.entries(course.grants)) {
          player.xp[skill as SkillId] += xp ?? 0;
        }
        if (!state.courseRepeats) state.courseRepeats = {};
        state.courseRepeats[course.id] = (state.courseRepeats[course.id] ?? 0) + 1;
        addHistory(state, { kind: "milestone", text: `Completed night school: ${course.name}` });
        addLog(state, {
          kind: "info",
          title: "Course complete",
          body: `${course.name} is done — evenings well spent. The certificate goes in the file, and the skill goes to work.`,
        });
      }
    }
  }

  // The COR audit concludes.
  if (state.corAudit) {
    state.corAudit.daysLeft -= 1;
    if (state.corAudit.daysLeft <= 0) {
      state.corAudit = null;
      state.corCertified = true;
      addHistory(state, { kind: "milestone", text: "COR certified — the big GCs take your calls now" });
      addLog(state, {
        kind: "info",
        title: "COR certified",
        body: "The audit is passed and the certificate is issued. COR certified — the big GCs take your calls now, and their largest tenders are open to your bids.",
        realWorld:
          "COR (Certificate of Recognition) is an audit-based certification of a firm's health and safety management system. Many large buyers in Ontario require it before a contractor can bid their work.",
      });
    }
  }

  // Supplier shortages: rumoured days ahead, biting for two
  // weeks when they land, lifting when the trucks roll again.
  if (!state.shortagePlan && !state.shortage && rng.chance(0.01)) {
    const kind: "boards" | "lumber" = rng.chance(0.5) ? "boards" : "lumber";
    state.shortagePlan = { kind, startDay: today + 3 };
    const gord = peopleOf(state).gord;
    if (gord && gord.company !== "Retired" && gord.opinion >= 30) {
      addLog(state, {
        kind: "warn",
        title: "A word from the yard",
        body: `Gord, quiet: word is a ${kind} shortage is coming in a few days — stock up while the shelves are full.`,
      });
    }
  }
  if (state.shortagePlan && today >= state.shortagePlan.startDay) {
    const kind = state.shortagePlan.kind;
    state.shortagePlan = null;
    state.shortage = { kind, untilDay: today + 14 };
    if (kind === "boards") state.supplier.stock = Math.floor(state.supplier.stock * 0.25);
    else state.supplier.lumberStock = Math.floor((state.supplier.lumberStock ?? 300) * 0.25);
    addLog(state, {
      kind: "warn",
      title: `${kind === "boards" ? "Board" : "Lumber"} shortage`,
      body: `The ${kind} shortage is here: the supplier's shelves are nearly bare and prices are up 30% until it passes. What's in your yard is what you have.`,
      realWorld:
        "Material shortages allocate by relationship and by luck: suppliers ration scarce stock to their steady customers first — one more reason the yard rep's opinion is a business asset.",
    });
  }
  if (state.shortage && today > state.shortage.untilDay) {
    const kind = state.shortage.kind;
    state.shortage = null;
    addLog(state, {
      kind: "info",
      title: "Shortage eased",
      body: `The ${kind} shortage has eased — trucks are rolling and prices are back to normal.`,
    });
  }

  // Poaching: rivals come for the people you trained. A certified
  // hand with one foot out the door (loyalty < 45) is exactly who
  // they call. 45-day cooldown between attempts.
  if (
    careerStageOf(state) === "owner" &&
    !state.pendingChoice &&
    (state.lastPoachDay === undefined || today - state.lastPoachDay >= 45)
  ) {
    const fieldSkills: SkillId[] = ["framing", "boardHanging", "taping", "insulation"];
    const target = state.workers.find(
      (w) =>
        !w.isPlayer &&
        (w.loyalty ?? 70) < 45 &&
        (w.trainingUntil === undefined || w.trainingUntil <= state.time) &&
        fieldSkills.some((s) => skillLevel(w, s) >= 8),
    );
    if (target && rng.chance(0.08)) {
      state.lastPoachDay = today;
      const rival = rng.pick(RIVALS);
      offerChoice(state, {
        id: "poach",
        title: "A headhunter calls",
        body: `${rival.name} has made ${target.name} an offer — more money, a shorter drive, and your training walking out the door with them. Matching it costs you 20% more on their wage, forever. Letting them go costs you the hand.`,
        options: [
          { id: "match", label: "Match the offer (+20% wage)" },
          { id: "letgo", label: "Let them go" },
        ],
        workerId: target.id,
        refName: rival.name,
      });
    }
  }
}

/* ---------- Trades Life daily machinery (v1.3) ---------- */

/** Monthly owner draw (company → personal), in dollars. Tuned to
 * $3,200 in the v1.3 autopilot: at $3,800 the draw stacked on the
 * commercial payment lag and pushed median troughs ~$7k deeper than
 * the v1.2 baseline bot; $3,200 keeps the personal economy intact
 * (standard life still nets +$1,200/mo) with materially less drag. */
const BUDGET_DRAW = 3200;
/** Rent and food in the monthly personal budget. */
const BUDGET_RENT = 1100;
const BUDGET_FOOD = 550;
/** Lifestyle line of the monthly budget, by tier. */
const LIFESTYLE_EXTRA: Record<string, number> = { lean: 0, standard: 350, creep: 1100 };
/** Monthly truck upkeep, charged while a truck is owned. */
const TRUCK_UPKEEP = 60;

const moneyStr = (n: number): string =>
  `${n < 0 ? "-" : ""}$${Math.abs(Math.round(n)).toLocaleString()}`;

const round2 = (n: number): number => Math.round(n * 100) / 100;

const ECONOMY_ROTATION: EconomyPhase[] = ["steady", "growth", "boom", "steady", "slowdown"];
const ECONOMY_NOTES: Record<EconomyPhase, string> = {
  growth: "Starts are up and the plan room is busy. More work is coming than last quarter, and it shows.",
  boom: "Everyone is building at once. Tenders flood in, every bid is a knife fight, and material costs climb.",
  slowdown: "Work is thinning out. Owners get picky, prices soften, and the phone rings less — but the bids you do place land more often.",
  steady: "Nothing dramatic. The market breathes out and settles back to normal.",
};

/**
 * Once a day (v1.3): the person inside the career. Yesterday's field
 * work is written on the body (+0.55 wear), the home front (−1.6) and
 * the truck (−0.17 condition); a day off the tools pays all three
 * back (−2 wear, +5 home). Then, owner stage only: the monthly
 * budget, warranty callbacks coming due, the economy's slow turn,
 * and the union world's daily weather.
 */
function dailyLife(state: GameState, today: number, rng: Rng): void {
  // --- The person (both stages: the prologue has a body too) ---
  const worked = state.playerWorkedDay === today - 1;
  if (worked) {
    state.bodyWear = Math.min(100, bodyOf(state) + 0.55);
    state.homeBalance = Math.max(0, homeOf(state) - 1.6);
    const truck = truckOf(state);
    if (truck.tier > 0) truck.condition = Math.max(0, truck.condition - 0.17);
  } else {
    state.bodyWear = Math.max(0, bodyOf(state) - 2);
    state.homeBalance = Math.min(100, homeOf(state) + 5);
  }

  // A neglected truck eventually strands you: below 35 condition,
  // a 4% daily chance it spends two days in the shop.
  const truck = truckOf(state);
  const truckDown = state.truckDownUntil !== undefined && state.truckDownUntil > state.time;
  if (truck.tier > 0 && truck.condition < 35 && !truckDown && rng.chance(0.04)) {
    state.truckDownUntil = state.time + daysToMinutes(2);
    addLog(state, {
      kind: "warn",
      title: "Truck broke down",
      body: "The truck gave up on the way in — it's in the shop for two days. You're borrowing rides and working at ×0.8 until it's back. Maintenance was the cheaper option.",
    });
  }

  if (careerStageOf(state) !== "owner") return;

  // --- Monthly budget: the company pays the person, the person pays
  // the month. The draw leaves the company even into the red — it's a
  // draw, and the bankruptcy rules stay exactly as they were. ---
  const personal = personalOf(state);
  if (today % 30 === 0 && personal.lastBudgetDay !== today) {
    personal.lastBudgetDay = today;
    state.cash -= BUDGET_DRAW;
    personal.cash += BUDGET_DRAW;
    const lifestyleExtra = LIFESTYLE_EXTRA[personal.lifestyle] ?? 350;
    const truckUpkeep = truck.tier > 0 ? TRUCK_UPKEEP : 0;
    const expenses = BUDGET_RENT + BUDGET_FOOD + lifestyleExtra + truckUpkeep;
    personal.cash -= expenses;
    let stress = "";
    if (personal.cash < 0) {
      state.bodyWear = Math.min(100, bodyOf(state) + 6);
      const interest = Math.round(-personal.cash * 0.02);
      personal.cash -= interest;
      stress = ` The personal account is overdrawn — $${interest.toLocaleString()} in interest, and money stress wears on you (+6 body wear).`;
    }
    state.lastBudgetNote = `Day ${today}: drew ${moneyStr(BUDGET_DRAW)} · bills ${moneyStr(expenses)} · personal balance ${moneyStr(personal.cash)}`;
    addLog(state, {
      kind: "money",
      title: "Paycheque & bills",
      body: `Payday: a ${moneyStr(BUDGET_DRAW)} draw from ${state.companyName}. Bills came to ${moneyStr(expenses)} (rent $1,100 · food $550 · lifestyle ${moneyStr(lifestyleExtra)}${truckUpkeep ? " · truck $60" : ""}). Personal balance: ${moneyStr(personal.cash)}.${stress}`,
      realWorld:
        "Owners pay themselves a draw, not a wage — and blurring personal and company money is how both end up in trouble. Separate accounts are the first thing every bookkeeper insists on.",
    });
    if (homeOf(state) <= 30) {
      addLog(state, {
        kind: "warn",
        title: "Home front",
        body: "Things are tense at home. The hours are noticed, and so is everything they cost. Nobody there is asking for more money — they're asking for some of you back.",
      });
    }
    // Lifestyle creep: success enlarges the life by default, unless
    // the player has bolted it down with the lean lock.
    if (!personal.leanLock) {
      if (state.reputation >= 16 && personal.lifestyle === "standard") {
        personal.lifestyle = "creep";
        addLog(state, {
          kind: "warn",
          title: "Lifestyle creep",
          body: "Success has a flavour and you've acquired it: the standard life quietly became a larger one, and it bills $1,100 a month now. The Life tab can set it back — or lock in Lean so it can't creep again.",
        });
      } else if (state.reputation >= 8 && personal.lifestyle === "lean") {
        personal.lifestyle = "standard";
        addLog(state, {
          kind: "info",
          title: "A little more room",
          body: "Business is steady enough that the lean life loosened into a standard one. Nothing had locked it in, so nothing held it.",
        });
      }
    }
  }

  // --- Warranty callbacks coming due. A due callback fires as a
  // choice at 40% a day (retrying while another choice waits), and
  // expires quietly 30 days past due. ---
  if (state.callbacks) {
    for (const cb of state.callbacks) {
      if (cb.fired) continue;
      if (today > cb.dueDay + 30) {
        cb.fired = true;
        continue;
      }
      if (today >= cb.dueDay && !state.pendingChoice && rng.chance(0.4)) {
        cb.fired = true;
        offerChoice(state, {
          id: "callback",
          title: "Warranty callback",
          body: `A year on, the call comes in: nail pops and a cracked seam at ${cb.name}. It's inside the warranty window, and the GC remembers whose board it is. Fixing it costs $260 and an afternoon.`,
          options: [
            { id: "fix", label: "Fix it — $260" },
            { id: "refuse", label: "Refuse — not our problem" },
          ],
          gcId: cb.gcId,
          refName: cb.name,
        });
      }
    }
  }

  // --- The economy turns, slowly: a new phase every ~150 days,
  // walking a fixed rotation. Supplier prices move with the turn. ---
  const eco = economyOf(state);
  if (today - eco.sinceDay > 150) {
    eco.turns = (eco.turns ?? 0) + 1;
    eco.phase = ECONOMY_ROTATION[eco.turns % ECONOMY_ROTATION.length];
    eco.sinceDay = today;
    const sp = state.supplier;
    const lumberBase = sp.lumberBasePrice ?? 50;
    const clampBoard = (n: number): number => Math.min(22, Math.max(12, n));
    const clampLumber = (n: number): number => Math.min(66, Math.max(38, n));
    if (eco.phase === "boom") {
      sp.basePrice = clampBoard(round2(sp.basePrice * 1.1));
      sp.lumberBasePrice = clampLumber(round2(lumberBase * 1.1));
    } else if (eco.phase === "slowdown") {
      sp.basePrice = clampBoard(round2(sp.basePrice * 0.92));
      sp.lumberBasePrice = clampLumber(round2(lumberBase * 0.92));
    } else if (eco.phase === "growth") {
      sp.basePrice = clampBoard(round2(sp.basePrice * 1.03));
      sp.lumberBasePrice = clampLumber(round2(lumberBase * 1.03));
    } else {
      // Steady: prices drift back toward their long-run anchors.
      sp.basePrice = clampBoard(round2(sp.basePrice + Math.sign(16 - sp.basePrice) * Math.min(0.5, Math.abs(16 - sp.basePrice))));
      sp.lumberBasePrice = clampLumber(round2(lumberBase + Math.sign(50 - lumberBase) * Math.min(1.5, Math.abs(50 - lumberBase))));
    }
    addLog(state, {
      kind: "info",
      title: `The economy turns: ${eco.phase}`,
      body: ECONOMY_NOTES[eco.phase],
    });
    // Tariffs (v1.4): a boom strains supply chains, and 40% of
    // the time the border answers with a tariff episode —
    // imported board costs 15% more for a month.
    if (eco.phase === "boom" && rng.chance(0.4)) {
      state.tariffUntilDay = today + 30;
      addLog(state, {
        kind: "warn",
        title: "Tariffs",
        body: "A tariff on imported board just landed: board prices are up 15% for the next 30 days. The yard calls it politics; the estimate calls it a cost.",
        realWorld:
          "Tariffs on building materials flow straight into bid prices — which is why contracts signed before an episode carry escalation clauses, and why estimators watch trade policy.",
      });
    }
  }

  // --- The union world ---
  if (labourModelOf(state) === "union") {
    // A new collective agreement lands roughly once a contract
    // cycle: wages up 3% across the crew, 90-day cooldown.
    if (
      (state.lastAgreementDay === undefined || today - state.lastAgreementDay >= 90) &&
      rng.chance(0.03)
    ) {
      state.lastAgreementDay = today;
      for (const w of state.workers) {
        if (!w.isPlayer) w.wagePerHour = round2(w.wagePerHour * 1.03);
      }
      addLog(state, {
        kind: "info",
        title: "New collective agreement",
        body: "The new collective agreement is ratified: wages up 3% across the crew, dues unchanged. The hall calls it a fair round; the spreadsheet calls it Tuesday.",
      });
    }
  } else if (
    !state.organizingDone &&
    today > 30 &&
    state.workers.filter((w) => !w.isPlayer).length >= 3 &&
    !state.pendingChoice &&
    rng.chance(0.03)
  ) {
    // The one-shot organizing drive. One shot, whatever happens.
    state.organizingDone = true;
    offerChoice(state, {
      id: "organizing",
      title: "An organizing drive",
      body: "Cards are circulating on your sites. Your crew has been talking to an organizer — polite, prepared, and not going away. How you answer will be remembered either way.",
      options: [
        { id: "recognize", label: "Recognize the union voluntarily" },
        { id: "resist", label: "Resist the drive" },
      ],
    });
  }
}

/**
 * The firm collapses: contracts terminated, materials seized, most of
 * the crew laid off. The owner restarts on a $1,500 fresh-start loan,
 * with every GC who lost a contract holding it against them.
 */
function runBankruptcy(state: GameState): void {
  // GCs hold terminated contracts against you; service clients burn
  // word of mouth instead (v1.14) — never GC standing by proxy.
  for (const p of activeProjects(state)) {
    if (isGigProject(p)) state.wordOfMouth = Math.max(0, wordOfMouthOf(state) - 10);
    else adjustGcRep(state, p.gcId, -3);
  }
  ensureProjects(state).length = 0;
  state.project = null;
  state.receivables = [];
  state.orders = [];
  state.boardsYard = Math.floor(state.boardsYard * 0.25);
  state.boardsFloor = 0;
  state.lumberYard = Math.floor((state.lumberYard ?? 0) * 0.25);
  state.lumberFloor = 0;
  // Grade piles quarter with the stock they describe (v1.29);
  // owned iron is seized by the trustee — capital is what a
  // bankruptcy takes first.
  if (state.gradePiles) {
    for (const kind of ["boards", "lumber"] as const) {
      for (const g of ["economy", "standard", "premium"] as const) {
        state.gradePiles[kind].yard[g] *= 0.25;
        state.gradePiles[kind].floor[g] = 0;
      }
    }
  }
  if (state.fleet) state.fleet.units = [];
  // Keep the player and the two most experienced hands. On a tie the
  // project managers go first — salary is the first thing a trustee cuts.
  const player = state.workers.find((w) => w.isPlayer);
  const others = state.workers
    .filter((w) => !w.isPlayer)
    .sort(
      (a, b) =>
        totalLevel(a) - totalLevel(b) || (a.role === "pm" ? -1 : b.role === "pm" ? 1 : 0),
    );
  const keep = others.slice(-2);
  const laidOff = others.filter((w) => !keep.includes(w));
  state.workers = player ? [player, ...keep] : keep;
  for (const w of state.workers) {
    w.projectId = undefined;
    w.siteId = null;
    w.travel = null;
    w.task = "idle";
  }
  state.travel = null;
  state.playerSiteId = null;
  state.liveShift = null;
  // On Apprentice difficulty the fresh-start loan is bigger: bankruptcy
  // there can't wipe the owner's restart stake entirely.
  const restartCash = difficultyOf(state).bankruptcyCash;
  state.cash = restartCash;
  state.bankruptcies = (state.bankruptcies ?? 0) + 1;
  // The crew's records tell the second story: it wasn't their mistake.
  for (const w of laidOff) {
    addHistory(state, { kind: "bankruptcy", fault: "employer", text: `${w.name} lost their job when the company folded` });
  }
  addHistory(state, { kind: "bankruptcy", fault: "company", text: "The company folded. Skills and credentials carry on." });
  maybeUnlock(state, "bankruptcyCard");
  addLog(state, {
    kind: "incident",
    title: "Bankruptcy",
    body: `The line of credit ran dry. Contracts were terminated, materials seized, and most of the crew laid off. A $${restartCash.toLocaleString()} fresh-start loan keeps the doors open.`,
    realWorld:
      "When a contractor assigns into bankruptcy in Ontario, GCs can terminate contracts and bonding companies step in. Rebuilding starts with reputation.",
  });
}

/** 07:00 at or after the given time: inspections resolve at shift start. */
function nextShiftStart(time: number): number {
  const dayStart = Math.floor(time / MINUTES_PER_DAY) * MINUTES_PER_DAY;
  const candidate = dayStart + SHIFT_START_HOUR * 60;
  return time >= candidate ? candidate + MINUTES_PER_DAY : candidate;
}

const INSPECTION_REAL_WORLD =
  "Ontario Building Code inspections must pass before work is covered up. Failed inspections mean opening the work back up and booking again.";

/**
 * Book the next inspection once a phase crosses 60% of scope, and again
 * whenever further uninspected work exists past that threshold. At most
 * one is booked at a time; after a failure the same rule naturally
 * rebooks once the rework is redone.
 */
/**
 * When the inspector comes. Small scopes — homeowner gigs and anything under
 * 1,200 sq ft — get a same-day visit (about 3 hours out): two next-day gates
 * would otherwise triple the length of a tiny job. Big scopes book for the
 * next shift start, like a city inspection queue.
 */
function inspectionDue(state: GameState, p: Project, scope: number): number {
  if (p.solo || scope < 1200) return state.time + 180;
  return nextShiftStart(state.time);
}

function scheduleInspection(state: GameState, p: Project): void {
  if (p.completed || p.inspectionDueAt !== undefined) return;
  // While corrections are outstanding the phase's outcome is
  // undecided — no new inspection is booked until the faults are
  // signed off or the window lapses (v1.7).
  if (p.inspectionFaults?.length) return;
  const total = p.totalSqFt;

  // Book whenever uninspected work exists past the 60% threshold.
  // An earlier rule only rebooked below 60% inspected or at exact full
  // scope (the 1e-6 epsilon in checkBilling) — but framing that stalls
  // a hair under full scope (a lumber delivery short, a crew pulled
  // away) with 60%+ already inspected fell into the gap: no rebook,
  // hanging capped at the inspected area forever — a soft-lock that
  // leaves the job at 89% while wages keep running. Found by the v1.1
  // autopilot; the close-in gate had the identical gap.
  const scope = gigScopeOf(p);
  const framed = framedOf(p);
  const inspFramed = inspectedFramedOf(p);
  if (scope.includes("framing") && inspFramed < framed && framed >= 0.6 * total) {
    p.inspectionKind = "framing";
    p.inspectionDueAt = inspectionDue(state, p, framed);
    return;
  }

  const hung = projectHung(p);
  const inspHung = inspectedHungOf(p);
  if (scope.includes("hang") && inspHung < hung && hung >= 0.6 * total) {
    p.inspectionKind = "closein";
    p.inspectionDueAt = inspectionDue(state, p, hung);
  }
}

/**
 * The chance a booked inspection passes, before the roll. Grows with
 * the player's Quality control and the crew's best trade skill — and,
 * on Harbourline work, with Dana's opinion (v1.4): a superintendent
 * who trusts you (≥ 40) and is still at Harbourline gives your work
 * the benefit of the doubt, +0.03. Exported for tests.
 */
export function inspectionPassChance(state: GameState, p: Project, kind: "framing" | "closein"): number {
  const player = state.workers.find((w) => w.isPlayer);
  const qc = player ? skillLevel(player, "qualityControl") : 0;
  const skillBonus = state.workers.reduce(
    (max, w) => Math.max(max, skillLevel(w, kind === "framing" ? "framing" : "boardHanging")),
    0,
  );
  let chance = 0.7 + 0.01 * qc + 0.01 * skillBonus;
  // Material grade (v1.29): straight premium lumber and flat
  // premium board inspect cleaner; economy gives the inspector
  // more to find. Untracked grade reads standard, odds unchanged.
  const gradeUse = kind === "framing" ? p.gradeUse?.lumber : p.gradeUse?.board;
  if (gradeUse) chance += (gradeAvgOf(gradeUse) - 1) * 0.02;
  // Strain dulls the eye (v1.13), at the body's rate (v1.16):
  // double-booked work inspects worse, worse still on a thin body.
  if (p.solo) chance -= 0.02 * juggleStrain(state).level * strainBodyFactor(state);
  const dana = peopleOf(state).dana;
  if (p.gcId === "harbourline" && dana && dana.company === "Harbourline" && dana.opinion >= 40) {
    chance += 0.03;
  }
  return Math.min(0.95, Math.max(0.5, chance));
}

/** What inspectors actually write up, by phase (v1.7). The labels
 * are the note on the correction sheet, in the trade's own terms. */
export const FRAMING_FAULT_LABELS: readonly string[] = [
  "Missing blocking at the rim joists",
  "Overdriven nails in the shear panels",
  "Fire-separation gap at the corridor wall",
  "Strapping out of plumb in two suites",
  "Header bearing short at the stair opening",
  "Missing draft-stop in the bulkhead",
];

export const CLOSEIN_FAULT_LABELS: readonly string[] = [
  "Vapour barrier torn at the outlets",
  "Insulation voids behind the tub surround",
  "Screws missed the studs along the hall",
  "Fire caulking missing at the pipe penetrations",
  "Ceiling board sagging on the long span",
  "No backing for the grab-bar blocking",
];

/** Clear a project's pending-correction bookkeeping. */
function clearFaults(p: Project): void {
  p.inspectionFaults = undefined;
  p.faultKind = undefined;
  p.faultAttempted = undefined;
  p.faultBase = undefined;
  p.faultCovered = undefined;
  p.faultFixBy = undefined;
}

/**
 * The last fault is fixed inside the window: the inspector accepts
 * the corrections and signs the phase off — no return visit. The
 * sign-off approves the visible area that was at stake on top of
 * what had already passed; covered area is never signed off this
 * way (it was torn out, and re-inspects in the ordinary way).
 */
function signOffFaults(state: GameState, p: Project): void {
  const kind = p.faultKind ?? "framing";
  const label = kind === "framing" ? "Framing" : "Close-in";
  const target = (p.faultBase ?? 0) + (p.faultAttempted ?? 0);
  if (kind === "framing") {
    p.inspectedFramed = Math.min(framedOf(p), Math.max(inspectedFramedOf(p), target));
  } else {
    p.inspectedHung = Math.min(projectHung(p), Math.max(inspectedHungOf(p), target));
  }
  clearFaults(p);
  // Live Shift (v1.2): a signed-off inspection on the focused
  // project latches the "inspect" objective, same as a clean pass.
  const live = state.liveShift;
  if (live && live.projectId === p.id) {
    const objective = live.objectives.find((o) => o.kind === "inspect");
    if (objective) objective.done = true;
  }
  addLog(state, {
    kind: "info",
    title: `${label} corrections accepted`,
    body: "Corrections accepted — inspection signed off, no return visit needed.",
  });
}

/**
 * The old fail outcome, applied when a major fault is noted or the
 * correction window lapses (v1.7): the failure counts, 6% of the
 * area at stake goes back as rework, and covered work is opened
 * up — the insulation over un-inspected framing comes back out.
 */
function applyInspectionFailure(state: GameState, p: Project, reason: string): void {
  const kind = p.faultKind ?? "framing";
  const label = kind === "framing" ? "Framing" : "Close-in";
  const atStake = (p.faultAttempted ?? 0) + (p.faultCovered ?? 0);
  p.inspectionsFailed = (p.inspectionsFailed ?? 0) + 1;
  const rework = Math.round(atStake * 0.06);
  if (kind === "framing") {
    p.framed = Math.max(0, framedOf(p) - rework);
    if ((p.faultCovered ?? 0) > 0) p.insulated = Math.max(0, insulatedOf(p) - (p.faultCovered ?? 0));
  } else {
    p.hungWalls = Math.max(0, p.hungWalls - rework * (1 - p.ceilingShare));
    p.hungCeilings = Math.max(0, p.hungCeilings - rework * p.ceilingShare);
  }
  clearFaults(p);
  addLog(state, {
    kind: "warn",
    title: `${label} inspection failed`,
    body: `${reason} ${rework.toLocaleString()} sq ft must be redone before re-inspection.`,
    realWorld: INSPECTION_REAL_WORLD,
  });
}

/**
 * The inspector walks the phase as it stands (v1.7). Pass chance
 * grows with the player's Quality control and the crew's best trade
 * skill. He can only pass what he can see: insulation placed over
 * un-inspected framing is covered work and is noted as a fault of
 * its own, whatever the visible work rolls. A failed walk-through
 * no longer fails the phase on the spot — he notes 1–3 specific
 * faults, and minor faults fixed within two days are signed off
 * without a return visit. A major fault, or a window left to
 * lapse, lands the old outcome: failure, rework, re-inspection.
 */
function resolveInspection(state: GameState, p: Project, rng: Rng): void {
  const kind = p.inspectionKind ?? "framing";
  const attempted = kind === "framing" ? framedOf(p) : projectHung(p);
  p.inspectionDueAt = undefined;
  p.inspectionKind = undefined;

  const passChance = inspectionPassChance(state, p, kind);
  const label = kind === "framing" ? "Framing" : "Close-in";
  maybeUnlock(state, "inspectionCard");

  const base = kind === "framing" ? inspectedFramedOf(p) : inspectedHungOf(p);
  // Covered work: insulation beyond the inspected line, up to the
  // framed line. A token amount (25 sq ft or less) is beneath an
  // inspector's notice; beyond that he notes it, pass or fail.
  const coveredRaw =
    kind === "framing" && gigScopeOf(p).includes("insulation")
      ? Math.max(0, Math.min(insulatedOf(p), framedOf(p)) - base)
      : 0;
  const covered = coveredRaw > 25 ? coveredRaw : 0;
  const visible = attempted - covered;

  const passed = rng.chance(passChance);

  if (passed) {
    // The visible work is approved on the spot; only the covered
    // area (if any) stays outstanding, as a fault to open up.
    if (kind === "framing") p.inspectedFramed = Math.max(base, visible);
    else p.inspectedHung = Math.max(base, visible);
    // Live Shift (v1.2): a passed inspection on the focused project
    // latches the "inspect" objective.
    const live = state.liveShift;
    if (live && live.projectId === p.id) {
      const objective = live.objectives.find((o) => o.kind === "inspect");
      if (objective) objective.done = true;
    }
    if (!covered) {
      addLog(state, {
        kind: "info",
        title: `${label} inspection passed`,
        body: `${Math.round(attempted).toLocaleString()} sq ft approved. Work can proceed.`,
      });
      return;
    }
  }

  const faults: InspectionFault[] = [];
  if (!passed) {
    const pool = [...(kind === "framing" ? FRAMING_FAULT_LABELS : CLOSEIN_FAULT_LABELS)];
    const count = rng.int(1, 3);
    // Roughly seven walk-throughs in ten note minor faults only;
    // the rest include exactly one major.
    const majorAt = rng.chance(0.7) ? -1 : rng.int(0, count - 1);
    for (let i = 0; i < count; i++) {
      const faultLabel = pool.splice(rng.int(0, pool.length - 1), 1)[0];
      faults.push({
        label: faultLabel,
        severity: i === majorAt ? "major" : "minor",
        sqFt: Math.max(1, Math.round(visible * (0.03 + rng.next() * 0.05))),
      });
    }
  }
  if (covered) {
    faults.push({
      label: `Covered work — ${Math.round(covered).toLocaleString()} sq ft insulated before sign-off`,
      severity: "minor",
      sqFt: Math.round(covered),
      covered: true,
    });
  }

  p.inspectionFaults = faults;
  p.faultKind = kind;
  p.faultAttempted = Math.max(0, visible - base);
  p.faultBase = base;
  p.faultCovered = covered;
  p.faultFixBy = state.time + daysToMinutes(2);

  const major = faults.find((f) => f.severity === "major");
  if (major) {
    applyInspectionFailure(state, p, `Major fault noted: ${major.label}.`);
    return;
  }

  addLog(state, {
    kind: "warn",
    title: `${label} inspection — corrections noted`,
    body:
      faults
        .map((f) => `${f.label} (${Math.round(f.sqFt).toLocaleString()} sq ft)`)
        .join("; ") +
      ". Fix them within two days and the inspector signs off — no re-inspection.",
    realWorld: INSPECTION_REAL_WORLD,
  });
}

/** At most one random site event per game day, on the first live project. */
function maybeFireDailyEvent(state: GameState, rng: Rng): void {
  // The prologue is homeowner work: no GC walkthroughs or site inspectors
  // wandering a bathroom reno. Events start with the owner game.
  if (careerStageOf(state) === "labourer") return;
  // While an integrity choice waits, no new daily events are generated
  // (the choice was the day's event). The sim never blocks on it.
  if (state.pendingChoice) return;
  // GC-site events need a GC site (v1.14): a service-only day is a
  // quiet day, and no homeowner walkthrough mints GC reputation.
  const p = activeProjects(state).find((x) => !isGigProject(x));
  if (!p) return;
  if (hourOf(state.time) < 9) return;
  const today = dayOf(state.time);
  if (state.lastEventDay === today) return;
  state.lastEventDay = today;
  if (!rng.chance(0.4)) return;

  // Sabotage (v1.1): a hard-chased job in mid-flight can be hit —
  // schedule and property damage only, never people, never the same
  // project twice, and the evidence is always there. Effective rate
  // ≈ 0.02/day (5% of the days an event fires at all).
  const target = activeProjects(state).find((x) => {
    if (x.solo || x.sabotaged || (x.rivalPressure ?? 0) < 0.1) return false;
    const c = projectCompletion(x);
    return c >= 0.2 && c <= 0.8;
  });
  if (target && rng.chance(0.05)) {
    const rival = rng.pick(RIVALS);
    target.sabotaged = true;
    target.stopWorkUntil = Math.max(target.stopWorkUntil, state.time + daysToMinutes(1));
    state.cash -= 350;
    adjustGcRep(state, target.gcId, 1);
    addHistory(state, {
      kind: "incident",
      text: `Sabotage at ${target.name} — a ${rival.name} van was caught on the site camera`,
    });
    addLog(state, {
      kind: "incident",
      title: "Sabotage",
      body: `Overnight at ${target.name}: a delivery was cut loose and materials damaged — $350 and a day lost. The site camera caught a ${rival.name} van leaving. You showed ${target.gcName ?? "the GC"} the footage and handled it straight. Reputation +1.`,
      realWorld:
        "Site sabotage is a property crime; camera evidence and a paper trail are what turn suspicion into charges — and into a GC's trust.",
    });
    return;
  }

  // Integrity choices (v1.1): occasionally the day's event is a
  // decision instead of a happening. Low weight, and never generated
  // while another choice is already waiting.
  const inspectionPending = activeProjects(state).some((x) => x.inspectionDueAt !== undefined);
  if ((inspectionPending || riskOf(state) > 30) && rng.chance(0.1)) {
    offerChoice(state, {
      id: "bribe",
      title: "A quiet word",
      body: "The clerk at the inspections desk lowers his voice: for $300, your re-inspection could move to the front of the queue. Nobody would know. Probably.",
      options: [
        { id: "refuse", label: "Refuse — we wait our turn" },
        { id: "pay", label: "Pay the $300" },
      ],
    });
    return;
  }
  const candidate = activeProjects(state).find((x) => !x.solo);
  if (candidate && rng.chance(0.1)) {
    offerChoice(state, {
      id: "shortcut",
      title: "The undocumented shortcut",
      body: `Your project manager suggests skipping the vapour-barrier photo documentation on ${candidate.name}. Nobody ever asks for the photos, he says, and it saves $600 in time.`,
      options: [
        { id: "refuse", label: "Refuse — document everything" },
        { id: "accept", label: "Accept — save the $600" },
      ],
      projectId: candidate.id,
    });
    return;
  }

  const completion = projectCompletion(p);
  const pool: (() => void)[] = [];

  // Inspector: an expired card on ceiling work costs a fine; a clean site earns respect.
  pool.push(() => {
    const offender = state.workers.find(
      (w) =>
        isAvailable(w, state.time) &&
        w.task === "hangCeilings" &&
        certExpired(w, "workingAtHeights", state.time),
    );
    if (offender) {
      state.cash -= 400;
      addLog(state, {
        kind: "warn",
        title: "Inspector visit",
        body: `The inspector caught ${offender.name} hanging ceilings on an expired Working at Heights card. $400 fine.`,
        realWorld: certById("workingAtHeights").realWorld,
      });
    } else {
      adjustGcRep(state, p.gcId, 1);
      addLog(state, {
        kind: "info",
        title: "Inspector visit",
        body: `The inspector walked the site and left happy. ${p.gcName ? `Reputation with ${p.gcName} +1.` : "Reputation +1."}`,
      });
    }
  });

  if (state.cash > 300) {
    pool.push(() => {
      state.cash -= 60;
      for (const w of state.workers) w.fatigue = Math.max(0, w.fatigue - 25);
      addLog(state, {
        kind: "info",
        title: "Crew lunch",
        body: "You sprang for lunch. The crew comes back fresher.",
      });
    });
  }

  if (completion < 0.8) {
    pool.push(() => {
      // A negotiator documents the extra work and gets paid for all of it.
      const player = state.workers.find((w) => w.isPlayer);
      const negLvl = player ? skillLevel(player, "negotiation") : 1;
      const valuePct = 8 + negLvl * 0.5;
      p.totalSqFt = Math.round(p.totalSqFt * 1.05);
      p.contractValue = Math.round(p.contractValue * (1 + valuePct / 100));
      addLog(state, {
        kind: "money",
        title: "Change order",
        body: `The GC added scope: +5% more board, +${Math.round(valuePct)}% on the contract value.`,
      });
    });
  }

  // Unforeseen conditions: an uninvestigated dig site keeps its secrets
  // until the bucket finds them. Bad ground you didn't price costs you;
  // a documented risk the tender allowed for becomes a paid change
  // order. Investigated plots never fire this — that's the point of
  // the boreholes.
  const risky = activeProjects(state).find((x) => x.requiresDig && x.plot && !x.plot.investigated);
  if (risky?.plot) {
    const plot = risky.plot;
    pool.push(() => {
      if (plot.bedrock === "shallow" || plot.water === "high" || plot.servicesRisk) {
        state.cash -= 900;
        const found =
          plot.bedrock === "shallow"
            ? "bedrock two feet down"
            : plot.water === "high"
              ? "groundwater pouring into the excavation"
              : "an unmarked service line across the dig";
        addLog(state, {
          kind: "warn",
          title: "Unforeseen conditions",
          body: `${risky.name}: the excavator found ${found}. Nobody had drilled, so nobody had priced it — the $900 fix comes out of your margin.`,
          realWorld:
            "Unforeseen ground conditions are the classic change-order fight: the tender documents decide who pays. A geotechnical report before bidding is how a sub prices the risk instead of eating it.",
        });
      } else {
        risky.contractValue = Math.round(risky.contractValue * 1.06);
        addLog(state, {
          kind: "money",
          title: "Unforeseen conditions",
          body: `${risky.name}: a surprise in the ground — old footings — became a paid change order (+6% contract value). The risk was documented in the tender.`,
          realWorld:
            "When ground risk is identified and documented in the tender, surprises become change orders the owner pays for. Undocumented risk is the sub's problem.",
        });
      }
    });
  }

  if (state.supplier.stock > 100) {
    pool.push(() => {
      state.boardsYard += 15;
      addLog(state, {
        kind: "info",
        title: "Supplier clearout",
        body: "Your supplier dropped 15 free boards in the yard on a clearout.",
      });
    });
  }

  if (p.quirk.stockMult >= 0.9) {
    pool.push(() => {
      // Precipitation until the start of the next game day: rain in the
      // warm months, a snow day in winter — either way, no stocking.
      state.weatherUntil = dayOf(state.time) * MINUTES_PER_DAY;
      if (seasonOf(state) === "Winter") {
        addLog(state, {
          kind: "warn",
          title: "Snow day",
          body: "Snow has the site shut down and the yard buried. No stocking for the rest of the day.",
          realWorld:
            "Weather delays are a fact of site life: wet board is ruined board, so material stays under cover until the weather passes.",
        });
      } else {
        addLog(state, {
          kind: "warn",
          title: "Rain delay",
          body: "Rain has the yard a mess. No stocking for the rest of the day.",
          realWorld:
            "Weather delays are a fact of site life: wet board is ruined board, so material stays under cover until the rain stops.",
        });
      }
    });
  }

  if (completion > 0.25) {
    pool.push(() => {
      if (p.incidents === 0) {
        adjustGcRep(state, p.gcId, 1);
        addLog(state, {
          kind: "info",
          title: "GC walkthrough",
          body: `The GC's super walked the job and liked what he saw. ${p.gcName ? `Reputation with ${p.gcName} +1.` : "Reputation +1."}`,
        });
      } else {
        addLog(state, {
          kind: "info",
          title: "GC walkthrough",
          body: "The GC's super walked the job. No news is good news.",
        });
      }
    });
  }

  // Tools live a hard life: they wear out, and the good ones walk away.
  const tiered = state.workers.filter((w) => (w.toolTier ?? 0) >= 1);
  if (tiered.length) {
    pool.push(() => {
      const w = rng.pick(tiered);
      w.toolTier = ((w.toolTier ?? 1) - 1) as ToolTier;
      addLog(state, {
        kind: "warn",
        title: "Tool breakdown",
        body: `${w.name}'s kit gave up mid-job — a drill burned out and the backup was worse. They're back to ${toolTierOf(w.toolTier).name.toLowerCase()} until it's replaced.`,
        realWorld: "Tool downtime is a real productivity cost: crews budget for replacement and keep critical tools duplicated.",
      });
    });
  }
  const premium = state.workers.filter((w) => (w.toolTier ?? 0) === 2);
  if (premium.length) {
    pool.push(() => {
      const w = rng.pick(premium);
      w.toolTier = 1;
      addLog(state, {
        kind: "warn",
        title: "Tool theft",
        body: `${w.name}'s premium kit was lifted from the site overnight. The lockup gets a new chain, and the loss goes on the record.`,
        realWorld: "Tool theft is one of the most common site crimes; engraving, tracking and locked storage are the standard defences.",
      });
    });
  }

  // Site realities (v1.3): the hoist line, other trades' damage, and
  // RFIs — the daily friction of a shared site. Factored into exported
  // helpers so tests can invoke them directly.
  const commercial = activeProjects(state).find((x) => x.kind === "commercial");
  if (commercial) {
    pool.push(() => applyHoistLine(state, commercial));
  }
  const dmgTarget = activeProjects(state).find(
    (x) => !x.solo && projectHung(x) > 200 && projectHung(x) - x.taped > 40,
  );
  if (dmgTarget) {
    pool.push(() => {
      applyOtherTradeDamage(state, dmgTarget);
    });
  }
  const rfiTarget = activeProjects(state).find((x) => !x.solo);
  if (rfiTarget) {
    pool.push(() => applyRfi(state, rfiTarget));
  }

  const event = pool[Math.floor(rng.next() * pool.length)];
  event();
}

/**
 * The hoist line (v1.3): on a commercial site, every trade needs the
 * same hoist. Stocking waits for two hours (see stockBlocked in the
 * worker loop). Factored out for tests.
 */
export function applyHoistLine(state: GameState, p: Project): void {
  state.hoistUntil = state.time + 2 * 60;
  addLog(state, {
    kind: "info",
    title: "Hoist line",
    body: `Every trade on ${p.name} needs the same hoist this morning, and the line is long. Your material waits its turn — no stocking for a couple of hours.`,
    realWorld:
      "On multi-storey sites the hoist is a shared bottleneck: trades book windows, and a missed window can idle a crew for hours.",
  });
}

/**
 * Other-trade damage (v1.3): someone cuts through 120 sq ft of your
 * finished board. A player with negotiation level 6+ documents it and
 * backcharges the electrical sub instead (+$180). Factored out for
 * tests. Returns which branch fired.
 */
export function applyOtherTradeDamage(state: GameState, p: Project): "damaged" | "backcharged" {
  const player = state.workers.find((w) => w.isPlayer);
  const negLvl = player ? skillLevel(player, "negotiation") : 1;
  if (negLvl >= 6) {
    state.cash += 180;
    addHistory(state, {
      kind: "milestone",
      text: `Backcharged the electrical sub $180 for damage at ${p.name} — the paperwork was airtight`,
    });
    addLog(state, {
      kind: "money",
      title: "Damage billed back",
      body: `The electrical sub's saw found your finished wall at ${p.name} — but your photos and paperwork were airtight. $180 backcharged to their contract.`,
    });
    return "backcharged";
  }
  const totalHung = projectHung(p);
  const cut = Math.min(120, Math.max(0, totalHung - p.taped));
  if (cut > 0 && totalHung > 0) {
    p.hungWalls = Math.max(0, p.hungWalls - cut * (p.hungWalls / totalHung));
    p.hungCeilings = Math.max(0, p.hungCeilings - cut * (p.hungCeilings / totalHung));
    if (p.inspectedHung !== undefined) {
      p.inspectedHung = Math.max(p.taped, Math.min(p.inspectedHung, projectHung(p)));
    }
  }
  addHistory(state, {
    kind: "incident",
    fault: "employer",
    text: `Another trade cut through finished board at ${p.name}`,
  });
  addLog(state, {
    kind: "warn",
    title: "Other trade's damage",
    body: `Someone — the smart money is on the electricians — cut through ${Math.round(cut)} sq ft of finished board at ${p.name} chasing a missed box. The argument over who pays starts now.`,
    realWorld:
      "Damage by other trades is settled by backcharge — if you can prove it. Photos before cover-up are the standard evidence, which is why documentation discipline matters.",
  });
  return "damaged";
}

/**
 * An RFI (v1.3): a drawing conflict pauses the project for four hours
 * and teaches supervision (+20 XP). The third RFI on a job, answered
 * clean, is noticed by the GC (+1 rep). Factored out for tests.
 */
export function applyRfi(state: GameState, p: Project): void {
  p.stopWorkUntil = Math.max(p.stopWorkUntil, state.time + 4 * 60);
  const player = state.workers.find((w) => w.isPlayer);
  if (player) player.xp.supervision += 20;
  p.rfiCount = (p.rfiCount ?? 0) + 1;
  if (p.rfiCount === 3) {
    adjustGcRep(state, p.gcId, 1);
    addLog(state, {
      kind: "info",
      title: "Paperwork noticed",
      body: `Three RFIs on ${p.name} — each one documented, dated, and answered clean. "Your paperwork is solid," the super tells you. ${p.gcName ? `Reputation with ${p.gcName} +1.` : "Reputation +1."}`,
      realWorld:
        "GCs remember which subs make their paperwork easy. Clean RFI trails win tie-breakers on the next tender list.",
    });
  } else {
    addLog(state, {
      kind: "info",
      title: "RFI — drawing unclear",
      body: `A detail at ${p.name} doesn't match the drawings. Work pauses for four hours while the RFI goes in — guessing wrong would cost more. (RFI ${p.rfiCount} on this job.)`,
      realWorld:
        "An RFI (request for information) is how a sub gets a drawing conflict resolved in writing. Working from a guess instead can mean tearing out finished work at your own cost.",
    });
  }
}

/**
 * Defining moments change people. A bull-headed hand who gets hurt may
 * come back safety-minded; a money-chaser burned by a deficiency list
 * may start caring about the work itself. Factored out of the trigger
 * points so tests can invoke it directly. When no rng is passed, one is
 * drawn from (and written back to) the state's stream.
 */
export function driftCheck(
  state: GameState,
  w: Worker,
  trigger: "incident" | "deficiency",
  rngArg?: Rng,
): void {
  if (w.isPlayer) return;
  const rng = rngArg ?? createRng(state.rngState || state.seed);
  const finish = (): void => {
    if (!rngArg) state.rngState = rng.state();
  };
  if (trigger === "incident" && w.trait === "bullHeaded" && rng.chance(0.5)) {
    w.trait = "safetyMinded";
    addHistory(state, { kind: "milestone", text: `${w.name} has been different since the incident — safety-minded now` });
    addLog(state, {
      kind: "info",
      title: "A change of heart",
      body: `${w.name} has been different since the incident. (Trait: Safety-minded)`,
    });
  } else if (trigger === "deficiency" && w.trait === "moneyMotivated" && rng.chance(0.25)) {
    w.trait = "skillOriented";
    addHistory(state, { kind: "milestone", text: `${w.name} started sweating the details after a deficiency list — skill-oriented now` });
    addLog(state, {
      kind: "info",
      title: "A change of heart",
      body: `${w.name} took the deficiency list personally — in the good way. (Trait: Skill-oriented)`,
    });
  }
  finish();
}

/* ---------- Character milestones (v1.6) ---------- */

/**
 * Milestone 1: the primary trait sets. The winner is whatever the
 * signals favour (ties to the background); a player who never
 * started any training by now also hears the Old school call (+4 —
 * enough to win ties against the background seed, not to swamp a
 * real signal). Signals reset: the secondary develops from later
 * play only. Called on business registration (career path) and from
 * the daily gate at day 30 (owner path).
 */
export function setPrimaryTrait(state: GameState): void {
  if (traitStageOf(state) !== "developing") return;
  if (!state.trainedEver) bumpSignal(state, "oldSchool", 4);
  const winner = argmaxSignal(state) ?? state.playerTrait;
  if (!winner) return;
  state.playerTrait = winner;
  const player = state.workers.find((w) => w.isPlayer);
  if (player) player.trait = winner;
  state.traitStage = "primary";
  state.traitSetDay = dayOf(state.time);
  state.traitSignals = {};
  addHistory(state, { kind: "milestone", text: `The work made you ${traitById(winner).label.toLowerCase()}` });
  addLog(state, {
    kind: "info",
    title: "The work is making you into someone",
    body: `${TRAIT_ORIGIN_LINES[winner]} (Primary trait: ${traitById(winner).label} — set by how you've played.)`,
  });
}

/**
 * Milestone 2: the secondary trait sets, from the signals gathered
 * since the primary — never a repeat of the primary. If nothing was
 * ever signalled the character simply stays single-traited; the
 * stage still advances to "set".
 */
export function setSecondaryTrait(state: GameState): void {
  if (traitStageOf(state) !== "primary") return;
  const winner = argmaxSignal(state, state.playerTrait ?? undefined);
  state.traitStage = "set";
  state.traitSignals = {};
  if (!winner) return;
  state.playerTraitMinor = winner;
  addHistory(state, { kind: "milestone", text: `Rounded out: ${traitById(winner).label.toLowerCase()} on top of it` });
  addLog(state, {
    kind: "info",
    title: "Experience is rounding you out",
    body: `${TRAIT_ORIGIN_LINES[winner]} (Secondary trait: ${traitById(winner).label} — developed in play.)`,
  });
}

/**
 * Daily-gate milestone pacing (v1.6): an owner-start's primary sets
 * at day 30 (the career path sets it at registration instead); the
 * secondary sets once reputation reaches 8 with 30 days of
 * post-primary play behind it — or at day 160, whichever comes
 * first, so a quiet career still completes its build.
 */
export function checkTraitMilestones(state: GameState): void {
  const stage = traitStageOf(state);
  const today = dayOf(state.time);
  if (stage === "developing") {
    if (careerStageOf(state) === "owner" && today >= 30) setPrimaryTrait(state);
  } else if (stage === "primary") {
    const sincePrimary = today - (state.traitSetDay ?? today);
    if ((state.reputation >= 8 && sincePrimary >= 30) || today >= 160) setSecondaryTrait(state);
  }
}

/**
 * The full incident-risk multiplier for a worker right now: task,
 * supervision, traits, difficulty, labour model, season, cert state,
 * fatigue and safety skill — and, during a post-investigation recovery
 * program, the ×0.6 of watched, audited work. Exported for tests.
 */
export function incidentMult(state: GameState, w: Worker, supervisionRisk: number): number {
  const task = taskById(w.task);
  let mult = task.risk * supervisionRisk * workerTraitMods(state, w).riskMult;
  // Difficulty sets the weather of the whole career.
  mult *= difficultyOf(state).incidentMult;
  // Union safety culture: toolbox talks and enforced breaks cut risk.
  if (labourModelOf(state) === "union") mult *= 0.85;
  // Seasons bite: winter footing and ice, summer heat.
  const season = seasonOf(state);
  if (season === "Winter") mult *= 1.15;
  else if (season === "Summer") mult *= 1.1;
  if (task.requiresCert && certExpired(w, task.requiresCert, state.time)) mult *= 20;
  // A current EWP card makes ceiling work off a lift meaningfully safer.
  if (w.task === "hangCeilings" && certValid(w, "ewp", state.time)) mult *= 0.7;
  if (w.fatigue > 70) mult *= 2;
  // Mismatch (v1.16): the wrong body on the task is a hazard, the
  // right body is protection. Never a hard block — the body votes.
  mult *= mismatchRiskMult(w, TASK_DEMANDS[w.task], w.isPlayer ? bodyOf(state) : 0);
  mult *= 1 - Math.min(0.5, skillLevel(w, "safety") * 0.01);
  // Recovery program: retraining and supervision audits make the same
  // work measurably safer while it runs.
  if (state.recoveryUntil !== undefined && state.time < state.recoveryUntil) mult *= 0.6;
  // Live Shift safety talk (v1.2): hazards named out loud at the
  // trailer door are hazards reduced — on the focused project only.
  const live = state.liveShift;
  if (live && live.talkId === "safety" && workerProject(state, w)?.id === live.projectId) mult *= 0.65;
  // A wrecked body is its own hazard (v1.3): at wear 80+ the player's
  // injury risk climbs by a third.
  if (w.isPlayer && bodyOf(state) >= 80) mult *= 1.3;
  return mult;
}

function rollIncident(
  state: GameState,
  w: Worker,
  p: Project,
  hours: number,
  supervisionRisk: number,
  rng: Rng,
  summary: AdvanceSummary,
): void {
  const task = taskById(w.task);
  const mult = incidentMult(state, w, supervisionRisk);
  if (!rng.chance(BASE_INCIDENT_RATE * mult * hours)) return;

  summary.incidents++;
  p.incidents++;
  // Live Shift (v1.2): an incident on the focused project breaks the
  // crew's flow hard.
  const live = state.liveShift;
  if (live && live.projectId === p.id) live.flow = Math.max(0, live.flow - 25);
  bumpTotals(state, "incidents", 1);
  state.lastIncidentTime = state.time;
  maybeUnlock(state, "incidentCard");
  maybeUnlock(state, "wsib");
  const expired = task.requiresCert && certExpired(w, task.requiresCert, state.time);
  // Being hurt at work is remembered — by the record and by the worker.
  if (!w.isPlayer) w.loyalty = Math.max(0, (w.loyalty ?? 70) - 10);
  addHistory(state, {
    kind: "incident",
    // The fault story matters: an expired card of your own is your own
    // mistake; anything else is the company's working conditions.
    fault: expired ? "self" : "company",
    text: `${w.name} was injured during ${task.label.toLowerCase()}`,
  });
  // A service-site injury bills like service work (v1.14) and burns
  // word of mouth; a GC site keeps the GC backcharge and standing hit.
  const backcharge = isGigProject(p)
    ? Math.max(300, Math.round(p.contractValue * 0.1))
    : Math.max(1500, Math.round(p.contractValue * 0.05));
  state.cash -= backcharge;
  if (p.daily) {
    // Hurt on the founders' work: the founder who drafted it hears
    // first, and their regard carries it — not the street's.
    adjustOpinion(state, p.daily.founderId, -3, "A worker was hurt on the founders' contract");
  } else if (isGigProject(p)) state.wordOfMouth = Math.max(0, wordOfMouthOf(state) - 6);
  else adjustGcRep(state, p.gcId, -2);
  p.stopWorkUntil = state.time + daysToMinutes(2);
  w.injuredUntil = state.time + daysToMinutes(10);
  w.task = "idle";
  const cause = expired
    ? `${w.name}'s ${certById(task.requiresCert!).name} card had expired.`
    : w.fatigue > 70
      ? `${w.name} was exhausted.`
      : "A slip on a busy floor.";
  w.record.push(`${formatClock(state.time)}: injured during ${task.label.toLowerCase()}`);
  addLog(state, {
    kind: "incident",
    title: `Incident: ${w.name} hurt during ${task.label.toLowerCase()}`,
    body: `${cause} Stop-work order for 2 days. ${p.daily ? `Town costs $${backcharge.toLocaleString()}. The founders' regard cools.` : isGigProject(p) ? `Client costs $${backcharge.toLocaleString()}. Word of mouth -6.` : `GC backcharge $${backcharge.toLocaleString()}. ${p.gcName ? `Reputation with ${p.gcName} -2.` : "Reputation -2."}`}`,
    realWorld: expired ? certById(task.requiresCert!).realWorld : certById("awareness").realWorld,
  });

  // The liability chain (v1.1): every injury moves the hidden risk
  // score — the injury itself, and the stop-work order that follows
  // it. What happens next depends on where the score stood.
  const prevRisk = riskOf(state);
  addRisk(state, 10); // the injury
  addRisk(state, 6); // the stop-work order
  // Character signals (v1.6): an injury, and the stop-work order
  // that follows it, push a developing character safety-minded.
  bumpSignal(state, "safetyMinded", 3);
  bumpSignal(state, "safetyMinded", 2);
  // Dana's ledger (v1.4): an injury on a Harbourline site is
  // remembered by its superintendent personally.
  if (p.gcId === "harbourline" && peopleOf(state).dana?.company === "Harbourline") {
    adjustOpinion(state, "dana", -6, "An injury on her site");
  }
  if (state.recoveryUntil !== undefined && state.time < state.recoveryUntil) {
    state.recoveryInjury = true;
  }
  const investigationCooldownOk =
    state.lastInvestigationDay === undefined || dayOf(state.time) - state.lastInvestigationDay >= 60;
  if (riskOf(state) >= 65 && investigationCooldownOk) {
    runInvestigation(state, p, w);
  } else if (prevRisk < 40 && riskOf(state) >= 40) {
    // Crossing into audit territory: the GC's safety officer comes.
    state.cash -= 400;
    if (!isGigProject(p)) adjustGcRep(state, p.gcId, -1);
    addLog(state, {
      kind: "warn",
      title: "Safety audit",
      body: `After the incident, ${p.gcName ?? "the GC"}'s safety officer audited ${p.name}. Corrective actions cost $400. ${p.gcName ? `Reputation with ${p.gcName} -1.` : "Reputation -1."}`,
      realWorld:
        "GCs audit sub-trade safety programs because, as constructors, they share legal exposure for what happens on their sites.",
    });
  }

  // Getting hurt is exactly the kind of moment that changes a person.
  driftCheck(state, w, "incident", rng);
}

/**
 * The top of the liability chain (v1.1): a Ministry investigation.
 * The site stops, fines and legal costs land, the site lead is charged
 * personally, and the GC — wearing constructor exposure — either
 * absorbs the hit to their standing or terminates the contract. The
 * firm then enters a 14-day recovery program, and the risk score
 * resets to the post-investigation point (45).
 */
function runInvestigation(state: GameState, p: Project, injured: Worker): void {
  state.lastInvestigationDay = dayOf(state.time);
  p.stopWorkUntil = state.time + daysToMinutes(2);
  state.cash -= 1500;

  // The site lead answers for the site: a hired foreman assigned to
  // this project, else the player themselves.
  const player = state.workers.find((x) => x.isPlayer);
  const lead =
    state.workers.find((x) => !x.isPlayer && x.role === "foreman" && workerProject(state, x) === p) ??
    player;
  state.cash -= 800; // legal costs, whoever leads
  if (lead && !lead.isPlayer) {
    lead.chargedUntil = state.time + daysToMinutes(3);
    lead.record.push(`${formatClock(state.time)}: charged after the Ministry investigation at ${p.name}`);
  }
  const leadName = lead ? (lead.isPlayer ? `${lead.name} (${state.companyName})` : lead.name) : state.companyName;

  addHistory(state, {
    kind: "incident",
    fault: "company",
    text: `Ministry investigation at ${p.name} after ${injured.name}'s injury — ${lead?.name ?? "the site lead"} charged`,
  });
  maybeUnlock(state, "liability");
  addLog(state, {
    kind: "incident",
    title: "Ministry investigation",
    body: `After ${injured.name}'s injury, Ministry inspectors descended on ${p.name}. Orders were written and the site is stopped for 2 days. ${leadName}, the site supervisor, was charged. Fine $1,500; legal costs $800.`,
    realWorld:
      "Under Ontario's Occupational Health and Safety Act, constructors and supervisors carry personal legal duties for site safety. A serious incident can mean stop-work orders, fines, and charges against the supervisor personally — not just the company.",
  });

  // Constructor exposure: the GC wears part of it too. If their
  // standing collapses under the hit, they terminate instead.
  adjustGcRep(state, p.gcId, -3);
  if (p.gcId !== undefined && gcRepOf(state, p.gcId) < 1) {
    state.receivables = state.receivables.map((r) =>
      r.label.startsWith(p.name) ? { ...r, amount: Math.round(r.amount / 2) } : r,
    );
    const list = ensureProjects(state);
    const idx = list.indexOf(p);
    if (idx >= 0) list.splice(idx, 1);
    for (const w of state.workers) {
      if (w.projectId === p.id) {
        w.projectId = undefined;
        w.task = "idle";
      }
    }
    addHistory(state, {
      kind: "incident",
      fault: "company",
      text: `${p.gcName ?? "The GC"} terminated the contract for ${p.name} after the Ministry investigation`,
    });
    addLog(state, {
      kind: "incident",
      title: "Contract terminated",
      body: `${p.gcName ?? "The GC"} terminated the contract for ${p.name}. As constructor, the investigation lands on their desk too — and their confidence is gone. Outstanding receivables for the job were cut in half.`,
    });
  }

  // Recovery program: two weeks of audits, retraining and watched
  // work — incidents get rarer and the score decays faster inside it.
  state.recoveryUntil = state.time + daysToMinutes(14);
  state.recoveryInjury = false;
  state.riskScore = 45;
}

/**
 * Word travels: word of good work reaches beyond the GC involved —
 * every OTHER GC's standing rises by 1 as well. Global reputation is
 * the mean of the four standings, so a spread event grows it by
 * roughly the full point instead of a quarter of one. Legacy projects
 * with no recorded GC spread nothing.
 */
const spreadWord = (state: GameState, id: GcId | undefined): void => {
  if (id === undefined) return;
  for (const g of GCS) {
    if (g.id !== id) adjustGcRep(state, g.id, 1);
  }
};

function checkBilling(state: GameState, p: Project, rng: Rng): void {
  if (p.completed) return;
  const completion = projectCompletion(p);

  if (p.kind === "commercial") {
    const tenths = Math.floor(completion * 10 + 1e-9);
    if (tenths > p.billedTenths) {
      const gross = p.contractValue * 0.1 * (tenths - p.billedTenths);
      p.billedTenths = tenths;
      bumpTotals(state, "billed", gross);
      // Each GC pays on its own schedule around the standard terms, and
      // difficulty shifts every payer's clock by the same grace.
      const payDays = Math.max(14, COMMERCIAL_PAYMENT_DAYS + (p.payDelta ?? 0) + difficultyOf(state).payGraceDays);
      state.receivables.push({
        label: `${p.name} progress invoice (${tenths * 10}%)`,
        amount: gross * (1 - HOLDBACK_RATE),
        dueAt: state.time + daysToMinutes(payDays),
      });
      addLog(state, {
        kind: "money",
        title: "Invoice sent",
        body: `$${Math.round(gross).toLocaleString()} billed. 10% holdback kept back; the rest is due in ${payDays} days.`,
        realWorld: "Ontario's Construction Act requires 10% holdback on each payment, released after the work is substantially done.",
      });
    }
  }

  // Epsilon, like the billing tenths above: float dust on the scope caps can
  // otherwise leave completion a hair under 1 forever and soft-lock the job.
  if (completion >= 1 - 1e-6) {
    if (p.solo) {
      completeGig(state, p, rng);
      return;
    }
    p.completed = true;
    state.projectsCompletedTotal = (state.projectsCompletedTotal ?? 0) + 1;
    // Every finished building leaves a mark on the career (v1.5).
    state.legacyScore = legacyOf(state) + 1;
    // A finished building changes the town: homes house people, workplaces
    // employ them, and both draw on the grid and the water system. The
    // building also takes its place on the city map for good. The town
    // that changes is the town the job was in (v1.5).
    {
      const city = cityForProject(state, p);
      if (p.kind === "residential") {
        city.housing = Math.min(100, city.housing + 4);
        city.population += Math.round(p.totalSqFt / 300);
      } else {
        city.jobs = Math.min(100, city.jobs + 4);
        city.population += Math.round(p.totalSqFt / 600);
        if (p.totalSqFt >= 4500) {
          city.power = Math.max(10, city.power - 2);
          city.water = Math.max(10, city.water - 2);
        }
      }
      city.buildings.push({ name: p.name, kind: p.kind, sqFt: p.totalSqFt, day: dayOf(state.time) });
      if (city.buildings.length > 60) city.buildings.splice(0, city.buildings.length - 60);
    }
    maybeUnlock(state, "firstPunch");
    // The GC's deficiency list: callback repairs cost money unless someone
    // on the crew has a sharp eye for quality control.
    const qcLevel = state.workers.reduce((max, w) => Math.max(max, skillLevel(w, "qualityControl")), 0);
    const baseDeficiencyChance = Math.min(0.3, Math.max(0.03, 0.3 - 0.02 * qcLevel));
    // A project where documentation was skipped (v1.1 shortcut choice)
    // gets found out at walk-through time twice as often.
    let deficiencyChance =
      (p.shortcut ? Math.min(0.6, baseDeficiencyChance * 2) : baseDeficiencyChance) *
      techDeficiencyMult(state) *
      // Heirlooms (v1.34): the Red Seal hammer and the clean-book
      // bob, carried by anyone on this job, shorten the list.
      heirloomQualityMult(
        state,
        state.workers.filter((w) => workerProject(state, w) === p).map((w) => w.id),
      ) *
      // Grade (v1.29): economy board writes longer lists.
      deficiencyGradeMult(gradeAvgOf(p.gradeUse?.board));
    // A quality toolbox talk (v1.2 Live Shift) halves this job's
    // deficiency chance — once. The flag is consumed here.
    if (p.liveQuality) {
      deficiencyChance *= 0.5;
      p.liveQuality = false;
    }
    // A Firestopping ticket on the crew (v1.4) shortens the list
    // on big commercial work — rated assemblies done right the
    // first time leave less for the walk-through to find.
    if (
      p.requiresDig &&
      state.workers.some((w) => workerProject(state, w) === p && certValid(w, "firestopping", state.time))
    ) {
      deficiencyChance = Math.max(0.01, deficiencyChance - 0.05);
    }
    let deficiencyCharged = false;
    if (rng.chance(deficiencyChance)) {
      deficiencyCharged = true;
      const backcharge = Math.round(p.contractValue * 0.03);
      state.cash -= backcharge;
      addLog(state, {
        kind: "warn",
        title: "Deficiency list",
        body: `The GC's deficiency list on ${p.name} cost $${backcharge.toLocaleString()} in callback repairs before the job could close out.`,
        realWorld:
          "Before holdback is released, the GC walks the job and issues a deficiency list. Every item has to be fixed at the sub's cost, which is why catching problems early with your own quality checks is cheaper.",
      });
      // Paying for your own mistakes is a teacher too.
      for (const w of state.workers) {
        if (workerProject(state, w) === p) driftCheck(state, w, "deficiency", rng);
      }
    }
    // Every finished job is graded on the industry's finish scale, 0–5.
    // A sharp QC eye and a clean safety record pull it up; a deficiency
    // list drags it down. Level 5 is the rarest result in the trade —
    // and since v1.2 it is hands-on only: the raw roll can reach 5,
    // but a job nobody worked by hand (Live Shift mini-game) caps at
    // Level 4. Glass-smooth is a thing hands do, not a thing dice do.
    const boardAvg = gradeAvgOf(p.gradeUse?.board);
    const rawFinishLevel = Math.max(
      0,
      Math.min(
        // Economy board caps the finish at Level 3 (v1.29) — the
        // sheet itself won't take glass, whatever the hand.
        finishGradeCeiling(boardAvg),
        Math.round(
          2 + qcLevel * 0.08 + (p.incidents === 0 ? 1 : 0) - (deficiencyCharged ? 1.5 : 0) +
            finishGradeBonus(boardAvg) + (rng.next() - 0.5),
        ),
      ),
    );
    const finishLevel = rawFinishLevel === 5 && !p.handsOn ? 4 : rawFinishLevel;
    // Premium spec (v1.29): the allowance pays when the board
    // that went up averages premium. Unmet, it simply doesn't —
    // an allowance, not a hard spec.
    if (p.specGrade === "premium") {
      if (boardAvg >= SPEC_MIN_AVG) {
        const bonus = Math.round(p.contractValue * SPEC_BONUS_RATE);
        state.receivables.push({
          label: `${p.name} premium-spec bonus`,
          amount: bonus,
          dueAt: state.time + daysToMinutes(Math.max(1, RESIDENTIAL_PAYMENT_DAYS + (p.payDelta ?? 0))),
        });
        adjustGcRep(state, p.gcId, 1);
        addLog(state, {
          kind: "money",
          title: "Premium spec met",
          body: `${p.name} was boarded to the premium spec — the GC's allowance pays $${bonus.toLocaleString()} on top of the contract, and the finish was noticed.`,
        });
      } else {
        addLog(state, {
          kind: "info",
          title: "Premium spec not met",
          body: `${p.name} carried a premium-board allowance; the board that went up averaged below premium, so the allowance stays with the GC. The contract itself pays in full.`,
        });
      }
    }
    p.finishLevel = finishLevel;
    // Character signal (v1.6): fine work, cleanly closed out, is
    // the detail-oriented teacher.
    if (finishLevel >= 4 && !deficiencyCharged) bumpSignal(state, "detailOriented", 2);
    if (finishLevel === 5) bumpTotals(state, "level5", 1);
    const grace = difficultyOf(state).payGraceDays;
    if (p.kind === "residential") {
      bumpTotals(state, "billed", p.contractValue);
      state.receivables.push({
        label: `${p.name} final payment`,
        amount: p.contractValue,
        dueAt: state.time + daysToMinutes(Math.max(1, RESIDENTIAL_PAYMENT_DAYS + (p.payDelta ?? 0) + grace)),
      });
    } else {
      state.receivables.push({
        label: `${p.name} holdback release`,
        amount: p.contractValue * HOLDBACK_RATE,
        dueAt: state.time + daysToMinutes(Math.max(1, HOLDBACK_RELEASE_DAYS + grace)),
      });
    }
    // v0.10 pacing knob: a clean BIG commercial completion (15,000+ sq ft)
    // carries +3 — the road to reputation 20 runs through big clean work.
    const bigCommercial = p.kind === "commercial" && p.totalSqFt >= 15000;
    const repGain = p.incidents === 0 ? (bigCommercial ? 3 : 2) : 1;
    adjustGcRep(state, p.gcId, repGain);
    // Word travels: a finished job is talked about beyond the GC who
    // hired you (see spreadWord). Legacy projects with no recorded GC
    // keep the old single-adjustment behaviour above.
    spreadWord(state, p.gcId);
    // Dana's ledger (v1.4): a clean Harbourline job lands with the
    // superintendent personally — more if she's still there to see
    // it, a little if word has to reach her at her new company.
    if (p.gcId === "harbourline") {
      const dana = peopleOf(state).dana;
      if (dana && dana.company === "Harbourline") {
        adjustOpinion(state, "dana", 4, "Ran a clean job for Harbourline");
      } else {
        adjustOpinion(state, "dana", 1, "A clean Harbourline job, heard second-hand");
      }
    }
    for (const w of state.workers) {
      if (workerProject(state, w) !== p) continue;
      w.task = "idle";
      w.record.push(`${formatClock(state.time)}: completed ${p.name}`);
    }
    addHistory(state, { kind: "milestone", text: `Completed ${p.name} for ${p.gcName ?? "an independent GC"} — Level ${finishLevel} finish` });
    addLog(state, {
      kind: "info",
      title: "Project complete",
      body: `${p.name} is done. Finish: Level ${finishLevel}${finishLevel === 5 ? " — glass-smooth, done by hand" : ""}. ${p.gcName ? `Reputation with ${p.gcName} +${repGain}.` : `Reputation +${repGain}.`} Pick your next tender from the Bids tab.`,
    });
    // A genuinely fine finish sometimes pays in more than money: the
    // quality roll is one of the game's five loot sources.
    if (finishLevel >= 4 && rng.chance(0.35)) {
      const player = state.workers.find((w) => w.isPlayer);
      const loot: ("salvage" | "tools" | "reputation")[] = ["salvage", "reputation"];
      if (player && (player.toolTier ?? 0) < 2) loot.push("tools");
      const roll = rng.pick(loot);
      // The heirloom is the top of the quality table, and like Level
      // 5 itself (v1.2) it belongs to hands-on work: without hands-on,
      // an heirloom roll pays out as goodwill instead.
      const finalRoll = roll === "tools" && !p.handsOn ? "reputation" : roll;
      if (finalRoll === "tools" && player) {
        player.toolTier = 2;
        addLog(state, {
          kind: "info",
          title: "Heirloom tools",
          body: `The GC's retiring foreman pressed his premium kit into ${player.name}'s hands: "Take care of them and they'll take care of you." (Premium kit equipped)`,
        });
      } else if (roll === "salvage") {
        state.cash += 400;
        addLog(state, {
          kind: "info",
          title: "Quality bonus",
          body: "Salvage sold: the clean offcuts and surplus from a tidy job fetched $400.",
        });
      } else {
        adjustGcRep(state, p.gcId, 1);
        addLog(state, {
          kind: "info",
          title: "Quality bonus",
          body: `${p.gcName ?? "The GC"} noticed the finish. Reputation +1 on top of the completion gain.`,
        });
      }
    }
    // Warranty callbacks (v1.3): most finished jobs leave a fuse
    // burning. 45–90 days out, there is a good chance the nail pops
    // find you — see the daily gate in dailyLife.
    if (rng.chance(0.55)) {
      if (!state.callbacks) state.callbacks = [];
      state.callbacks.push({
        name: p.name,
        gcId: p.gcId,
        dueDay: dayOf(state.time) + 45 + rng.int(0, 45),
        fired: false,
      });
      if (state.callbacks.length > 12) {
        state.callbacks.splice(0, state.callbacks.length - 12);
      }
    }
    // Completion tops the plan room up (v1.15) instead of clearing
    // the board: cards under consideration stay pinned.
    topUpTenderBoard(state);
  }
}

/**
 * Grade a finished gig on the four measures every tradesperson is
 * judged on. Quality leans on the player's QC eye and taping hand;
 * speed compares calendar time against a brisk solo par (250 sq ft of
 * total scope per day); safety is binary in a homeowner's eyes; waste
 * is judged by how much rework the inspections forced.
 */
function gradeFor(state: GameState, p: Project, rng: Rng): { quality: number; speed: number; safety: number; waste: number } {
  const clamp100 = (n: number): number => Math.round(Math.max(0, Math.min(100, n)));
  const player = state.workers.find((w) => w.isPlayer);
  // Owner stage: the crew that ran the job sets its quality eye —
  // best QC and taping hands among those assigned (v1.14).
  const crew = state.workers.filter((w) => w.projectId === p.id);
  const eye = crew.length ? crew : player ? [player] : [];
  const qc = eye.length ? Math.max(...eye.map((w) => skillLevel(w, "qualityControl"))) : 1;
  const taping = eye.length ? Math.max(...eye.map((w) => skillLevel(w, "taping"))) : 1;
  const stage = p.gig?.penaltyStage ?? 0;
  const quality = clamp100(
    70 + (rng.next() * 2 - 1) * 10 + (qc - 3) + (taping - 5) - stage * 5 - 3 * juggleStrain(state).level * strainBodyFactor(state),
  );
  const daysTaken = Math.max(0.25, (state.time - (p.startedAt ?? state.time)) / MINUTES_PER_DAY);
  // Par scales with the scope actually sold (v1.13): a tape-only
  // service call is judged against a service call's day, not a build's.
  const parDays = Math.max(0.35, (p.totalSqFt * gigScopeOf(p).length) / 1000);
  const speed = clamp100(100 - (daysTaken / parDays - 0.5) * 60);
  const safety = p.incidents === 0 ? 95 : 45;
  const waste = clamp100(85 + (rng.next() * 2 - 1) * 5 - (p.inspectionsFailed ?? 0) * 20);
  return { quality, speed, safety, waste };
}

/**
 * Gig promises (v1.13): the calendar has teeth, but they are shown
 * before they bite. Due-today warns; one day late docks 10% of pay;
 * three days late docks 25% and word travels; six days late the
 * client walks — no pay, word of mouth burned, the record says so.
 * No deposit changes hands in Slice 1, so there is none to forfeit.
 */
function processGigPromises(state: GameState, rng: Rng): void {
  // Shared across stages (v1.14): a promise is a promise, freelance
  // or firm — including gigs carried through registration.
  const today = dayOf(state.time);
  for (const p of [...activeProjects(state)]) {
    // Founders' dailies carry no promise penalties (v1.23) — they
    // expire at day end with a refund, handled on the daily roll.
    // The first structure (v1.24) likewise: the founders staked the
    // town on it; they do not dock or walk on their own first building.
    if (!p.solo || !p.gig || p.gig.promiseDay === undefined || p.daily || p.firstStructure) continue;
    const overdue = today - p.gig.promiseDay;
    if (overdue === 0 && !p.gig.promiseWarned) {
      p.gig.promiseWarned = true;
      addLog(state, {
        kind: "warn",
        title: "Promise due today",
        body: `${p.name} was promised by end of today (day ${p.gig.promiseDay}). Finish it, or the dock starts tomorrow: 10% of pay, then 25% and word travels, then the client walks on day ${p.gig.promiseDay + 6}.`,
      });
    }
    const stage = gigPenaltyStageFor(state, p);
    while ((p.gig.penaltyStage ?? 0) < stage) {
      const next = ((p.gig.penaltyStage ?? 0) + 1) as 1 | 2;
      p.gig.penaltyStage = next;
      juggleStatsOf(state).penaltyStages++;
      if (next === 2) state.wordOfMouth = Math.max(0, wordOfMouthOf(state) - 5);
      addLog(state, {
        kind: "warn",
        title: next === 1 ? "Promise slipped — pay docked" : "Promise badly slipped",
        body:
          next === 1
            ? `${p.name} is a day past its promise. The client docks 10% of the pay. Two more days and it is 25%, with word travelling.`
            : `${p.name} is three days past its promise. Pay is docked 25% and word of mouth takes the hit. The client walks on day ${p.gig.promiseDay + 6} if it still isn't done.`,
      });
    }
    if (overdue >= 6) {
      p.completed = true;
      p.gigWalkedOff = true;
      juggleStatsOf(state).walkOffs++;
      state.wordOfMouth = Math.max(0, wordOfMouthOf(state) - 10);
      for (const w of state.workers) if (w.projectId === p.id) w.task = "idle";
      addHistory(state, {
        kind: "milestone",
        text: `Client walked: ${p.name} — promise missed by six days, no pay`,
        fault: "self",
      });
      addLog(state, {
        kind: "warn",
        title: "The client walked",
        body: `${p.name}: six days past the promise, the ${p.gig.client.toLowerCase()} hired someone else. No pay for the work done, and the street hears about it. Buffer is not laziness.`,
      });
      topUpGigBoard(state, rng);
    }
  }
}

/**
 * A gig closes the way freelance work really closes: cash in hand, no
 * holdback, no receivables — and a grade that follows you. The visible
 * record is what the scouts judge at interview time. Late work pays
 * docked (v1.13); kept promises feed word of mouth, and every finished
 * gig nudges the town — repairs keep housing sound, renos lift it,
 * shop work feeds jobs. Small next to a building, but it is the
 * city's maintenance metabolism.
 */
/**
 * A founders' daily closes (v1.23): the founders pay their share,
 * the town meter the work served nudges up, the drafting founder's
 * regard warms, and the streak counts. Every seventh consecutive
 * day is marked — legacy, regard, and boards for the yard. Once
 * the player funds the majority, each completion is philanthropy
 * and legacy notices. No GC standing, no gig record, no service
 * stats: this lane is the town's, not the market's.
 */
/**
 * The founding town overnight (v1.24): settlers follow the work,
 * and a stage climbed is a moment — history, legacy, and the
 * founders' regard. Founding starts only; grandfathered careers
 * derive a stage for display and never hear this clock tick.
 */
function dailyFounding(state: GameState, today: number): void {
  const town = (state.foundingTown ??= { stageSeen: "field", settlersArrived: 0 });
  const city = cityOf(state);
  const settlers = settlersPerDay(state);
  city.population += settlers;
  town.settlersArrived += settlers;
  const stage = foundingStageOf(state);
  if (stageIndex(stage) <= stageIndex(town.stageSeen)) return;
  town.stageSeen = stage;
  const def = stageDef(stage);
  const legacyGain = STAGE_UP_LEGACY[stage];
  if (legacyGain > 0) state.legacyScore = legacyOf(state) + legacyGain;
  for (const f of ["crowe", "venn", "thibault"] as const)
    adjustOpinion(state, f, 4, `The town became a ${def.name} under your hands`);
  addHistory(state, {
    kind: "milestone",
    text: `New Halston became a ${def.name} (population ${Math.round(city.population).toLocaleString()}, day ${today})`,
  });
  const unlock =
    stage === "village"
      ? " The street starts posting service work — the service board is open."
      : stage === "town"
        ? " GCs have found the road in — the plan room is open, and Port Sable is a trip you can make."
        : stage === "city"
          ? " Districts now, and a skyline with your build logs in it."
          : stage === "metropolis"
            ? " From one basement or one frame to this. The town remembers who started it."
            : " First houses occupied, a road with a name — a place, not just a claim.";
  addLog(state, {
    kind: "info",
    title: `New Halston is a ${def.name}`,
    body: `${def.blurb} Population ${Math.round(city.population).toLocaleString()}.${unlock}${legacyGain ? ` Legacy +${legacyGain}.` : ""}`,
  });
}

function completeDaily(state: GameState, p: Project): void {
  const info = p.daily!;
  const founder = founderById(info.founderId);
  const daily = dailyOf(state);
  const today = dayOf(state.time);
  p.completed = true;
  const founderPays = p.contractValue;
  state.cash += founderPays;
  daily.founderFunded += founderPays;
  daily.playerFunded += info.playerPaid;
  daily.completed++;
  daily.streak = daily.lastCompletedDay === today - 1 ? daily.streak + 1 : 1;
  daily.bestStreak = Math.max(daily.bestStreak, daily.streak);
  daily.lastCompletedDay = today;
  const milestone = daily.streak % STREAK_MILESTONE_EVERY === 0;
  const city = cityForProject(state, p);
  city[info.meter] = Math.min(100, city[info.meter] + info.meterGain);
  // Founding work houses people (v1.24): a finished daily is a
  // family deciding the town is real enough to move to.
  if (isFoundingStart(state)) city.population += 3;
  state.wordOfMouth = Math.min(100, wordOfMouthOf(state) + 2);
  adjustOpinion(state, info.founderId, 3, `Finished the founders' contract: ${p.name}`);
  let legacyGain = info.founderShare <= 0.5 ? 1 : 0;
  if (milestone) {
    // Weekly marks earn regard and boards; legacy only at the
    // 28-day marks — a streak must not farm what buildings earn.
    if (daily.streak % (STREAK_MILESTONE_EVERY * 4) === 0) legacyGain += 1;
    state.boardsYard += STREAK_GIFT_BOARDS;
    adjustOpinion(state, info.founderId, 4, `${daily.streak} days running on the founders' contracts`);
  }
  if (legacyGain > 0) state.legacyScore = legacyOf(state) + legacyGain;
  bumpTotals(state, "billed", founderPays);
  for (const w of state.workers) {
    if (workerProject(state, w) !== p) continue;
    w.task = "idle";
    w.record.push(`${formatClock(state.time)}: completed founders' contract ${p.name}`);
  }
  addHistory(state, {
    kind: "milestone",
    text: `Founders' contract complete: ${p.name} — funded ${Math.round(info.founderShare * 100)}% by the founders, streak ${daily.streak}`,
  });
  addLog(state, {
    kind: "money",
    title: "Founders' contract complete",
    body: `${p.name}: ${founder.name} pays $${founderPays.toLocaleString()}${info.playerPaid ? ` against your $${info.playerPaid.toLocaleString()} share` : ""}. The town's ${info.meter} steadies (+${info.meterGain}). Streak: ${daily.streak} day${daily.streak === 1 ? "" : "s"}.${milestone ? ` ${daily.streak} days running — the founders mark it: ${STREAK_GIFT_BOARDS} boards for the yard, with their thanks${daily.streak % (STREAK_MILESTONE_EVERY * 4) === 0 ? ", and legacy +1" : ""}.` : ""}${info.founderShare <= 0.5 ? " You fund this town now, and it knows it." : ""}`,
  });
}

function completeGig(state: GameState, p: Project, rng: Rng): void {
  if (p.daily) {
    completeDaily(state, p);
    return;
  }
  p.completed = true;
  // Prologue gigs are the career record (scouts, legacy). Owner
  // service work is cash and name (v1.14): it must not farm legacy,
  // building counters, or GC standing — it tracks in juggle stats.
  const owner = careerStageOf(state) === "owner";
  if (!owner) {
    state.projectsCompletedTotal = (state.projectsCompletedTotal ?? 0) + 1;
    state.legacyScore = legacyOf(state) + 1;
  }
  const stage = p.gig?.penaltyStage ?? 0;
  const docked = Math.round(p.contractValue * gigDockRate(stage));
  const payout = p.contractValue - docked;
  if (docked > 0) juggleStatsOf(state).dockedPay += docked;
  state.cash += payout;
  if (owner) {
    const stats = juggleStatsOf(state);
    stats.serviceIncome = (stats.serviceIncome ?? 0) + payout;
    stats.serviceCompleted = (stats.serviceCompleted ?? 0) + 1;
  }
  bumpTotals(state, "billed", payout);
  maybeUnlock(state, "firstPunch");
  const g = gradeFor(state, p, rng);
  if (!state.gigRecord) state.gigRecord = { gigs: 0, quality: 0, speed: 0, safety: 0, waste: 0 };
  state.gigRecord.gigs++;
  state.gigRecord.quality += g.quality;
  state.gigRecord.speed += g.speed;
  state.gigRecord.safety += g.safety;
  state.gigRecord.waste += g.waste;
  // Word of mouth and the town (v1.13).
  const arch = p.gig?.archetype;
  if (stage === 0) state.wordOfMouth = Math.min(100, wordOfMouthOf(state) + (arch === "repair" ? 3 : 2));
  // Buffer is not laziness (v1.25): a promise planned with at
  // least a day of slack on the calendar and kept earns a whisper
  // more word of mouth. Small, deliberate, un-farmable — the pin
  // must predate the promise by a day and the promise must hold.
  let bufferNote = "";
  if (stage === 0 && p.gig?.promiseDay !== undefined && state.calendar?.pins.length) {
    const buffered = state.calendar.pins.some(
      (pin) =>
        !pin.auto &&
        pin.kind === "project" &&
        pin.projectId === p.id &&
        pin.day <= p.gig!.promiseDay! - 1 &&
        pin.createdDay <= p.gig!.promiseDay! - 1,
    );
    if (buffered) {
      state.wordOfMouth = Math.min(100, wordOfMouthOf(state) + 1);
      calendarOf(state).stats!.buffered += 1;
      bufferNote = " Planned with buffer and kept — word travels (+1).";
    }
  }
  if (state.calendar?.pins.length)
    state.calendar.pins = state.calendar.pins.filter((pin) => pin.projectId !== p.id);
  const city = cityForProject(state, p);
  if (p.gig?.clientKind === "shop") city.jobs = Math.min(100, city.jobs + 0.3);
  else
    city.housing = Math.min(
      100,
      city.housing + (arch === "reno" ? 0.6 : arch === "repair" ? 0.4 : arch === "board" ? 0.3 : 0.2),
    );
  if (isFoundingStart(state)) {
    // Founding work houses people (v1.24), and the first structure
    // is the town's first building — logged, occupied, remembered.
    city.population += 2;
    if (p.firstStructure) {
      const town = (state.foundingTown ??= { stageSeen: "field", settlersArrived: 0 });
      town.firstStructureDay = dayOf(state.time);
      city.population += 14;
      city.housing = Math.min(100, city.housing + 4);
      city.buildings.push({ name: p.name, kind: "residential", sqFt: p.totalSqFt, day: dayOf(state.time) });
      state.legacyScore = legacyOf(state) + 3;
      for (const f of ["crowe", "venn", "thibault"] as const)
        adjustOpinion(state, f, 5, "Raised the town's first structure");
      const player = state.workers.find((w) => w.isPlayer);
      if (player && state.founding === "basement") player.xp.excavation += 30;
      addHistory(state, {
        kind: "milestone",
        text: `The town's first structure stands: ${p.name} — your hands in its log`,
      });
    }
  }
  for (const w of state.workers) {
    if (workerProject(state, w) !== p) continue;
    w.task = "idle";
    w.record.push(`${formatClock(state.time)}: completed gig ${p.name}`);
  }
  addHistory(state, {
    kind: "milestone",
    text: `Gig complete: ${p.name} — quality ${g.quality}, speed ${g.speed}, safety ${g.safety}, waste ${g.waste}${docked ? `, $${docked.toLocaleString()} docked for lateness` : ""}`,
  });
  addLog(state, {
    kind: "money",
    title: owner ? "Service job complete" : "Gig complete",
    body: `${p.name}: $${payout.toLocaleString()} cash on the spot${docked ? ` ($${docked.toLocaleString()} docked — the promise slipped)` : ""}. Grades — quality ${g.quality}, speed ${g.speed}, safety ${g.safety}, waste ${g.waste}.${stage === 0 ? " Word of mouth +." : ""}${bufferNote}`,
  });
  topUpGigBoard(state, rng);
}

/**
 * Developments under construction (v1.5): the builder bills a
 * draw every day — progress or not, the meter runs — and the
 * building goes up at the promised pace except on the days the
 * builder's reliability says it doesn't. At the top-out the
 * building sells at the town's going rate, moved by the economy.
 * Delay and sale rolls draw from their own per-day stream, like
 * dailyWorld, so the developer stage never perturbs the main sim.
 */
function dailyDevelopments(state: GameState, today: number): void {
  const devs = state.developments ?? [];
  for (const dev of devs) {
    if (dev.stage !== "building" || dev.chosenBid === undefined) continue;
    const bid = dev.bids?.[dev.chosenBid];
    if (!bid) continue;
    const rng = createRng((state.seed ^ (today * 40503) ^ 0x9e3779b9 ^ dev.id) >>> 0);
    dev.daysElapsed += 1;
    // The draw is billed every day, stalled or not.
    state.cash -= bid.price / bid.days;
    if (rng.next() < (1 - bid.reliability) * 0.06) continue; // stalled day
    dev.progress += dev.buildSqFt / bid.days;
    if (dev.progress < dev.buildSqFt) continue;
    dev.progress = dev.buildSqFt;
    dev.stage = "sold";
    const phase = economyOf(state).phase;
    const economyFactor = phase === "boom" ? 1.12 : phase === "growth" ? 1.05 : phase === "slowdown" ? 0.9 : 1;
    // Subdivision track record (v1.21) seasons the exit: a builder
    // who sold clean houses gets a better price for the next one.
    dev.salePrice = Math.round(dev.buildSqFt * (6.2 + rng.next() * 1.2) * economyFactor * developerTerms(state).saleMult);
    dev.profit = dev.salePrice - dev.landCost - bid.price;
    state.cash += dev.salePrice;
    state.legacyScore = legacyOf(state) + (dev.profit > 0 ? 5 : 1);
    if (dev.profit > 0) adjustGcRep(state, undefined, 1);
    addHistory(state, {
      kind: "milestone",
      text: `Development sold: ${dev.name} (${dev.profit >= 0 ? "+" : "−"}$${Math.abs(dev.profit).toLocaleString()})`,
    });
    addLog(state, {
      kind: "money",
      title: "Development sold",
      body: `${dev.name} sold for $${dev.salePrice.toLocaleString()} — land $${dev.landCost.toLocaleString()}, build $${bid.price.toLocaleString()}, profit ${dev.profit >= 0 ? "+" : "−"}$${Math.abs(dev.profit).toLocaleString()}. ${dev.profit > 0 ? "The GCs hear about a developer who closes. Reputation +1." : "A lesson bought and paid for: the bid you choose is the profit you keep."}`,
    });
  }
}

/** The subcontractor currently holding a phase on this project (v1.9). */
export const activeSub = (p: Project, phase: SubPhase): SubContract | undefined =>
  (p.subs ?? []).find((s) => s.state === "active" && s.phase === phase);

/**
 * Crew field tasks a sub stands down (v1.9): while a sub is active on
 * a phase, the crew makes no progress on it — the phase belongs to
 * the sub. A whole-contract sub stands down every phase task (the
 * crew can still stock and fix inspection faults; the sub's own
 * material and corrections are the sub's affair until sign-off).
 */
export const subBlocksTask = (p: Project, task: TaskId): boolean => {
  if (activeSub(p, "whole"))
    return ["excavate", "frameWalls", "insulate", "hangWalls", "hangCeilings", "tape"].includes(task);
  switch (task) {
    case "frameWalls":
      return activeSub(p, "framing") !== undefined;
    case "hangWalls":
    case "hangCeilings":
      return activeSub(p, "hang") !== undefined;
    case "tape":
      return activeSub(p, "taping") !== undefined;
    default:
      return false;
  }
};

/** Apply a day of a sub's work to the project counters, honouring the
 * same physical caps the crew works under (framing needs the dig,
 * hanging needs insulation, taping needs passed close-in). A
 * whole-contract sub fills the phases in sequence, spilling into the
 * next phase when one tops out. Returns the sq ft applied. */
function applySubProgress(p: Project, sub: SubContract, amount: number): number {
  const total = p.totalSqFt;
  const hangSome = (amt: number): number => {
    const room = Math.max(0, Math.min(total - projectHung(p), insulatedOf(p) - projectHung(p)));
    const add = Math.min(amt, room);
    if (add <= 0) return 0;
    const wallsRoom = Math.max(0, total * (1 - p.ceilingShare) - p.hungWalls);
    const ceilRoom = Math.max(0, total * p.ceilingShare - p.hungCeilings);
    const roomSum = wallsRoom + ceilRoom;
    let addWalls = roomSum > 0 ? Math.min((add * wallsRoom) / roomSum, wallsRoom) : add;
    const addCeil = Math.min(add - addWalls, ceilRoom);
    addWalls = Math.min(add - addCeil, wallsRoom); // hand back any ceiling overflow
    p.hungWalls += addWalls;
    p.hungCeilings += addCeil;
    return addWalls + addCeil;
  };
  const frameSome = (amt: number): number => {
    const add = Math.min(amt, Math.max(0, Math.min(total, dugOf(p)) - framedOf(p)));
    if (add > 0) p.framed = framedOf(p) + add;
    return Math.max(0, add);
  };
  const tapeSome = (amt: number): number => {
    const add = Math.min(amt, Math.max(0, inspectedHungOf(p) - p.taped));
    if (add > 0) p.taped += add;
    return Math.max(0, add);
  };
  switch (sub.phase) {
    case "framing":
      return frameSome(amount);
    case "hang":
      return hangSome(amount);
    case "taping":
      return tapeSome(amount);
    case "whole": {
      let left = amount;
      let applied = 0;
      if (p.requiresDig) {
        const add = Math.min(left, total - dugOf(p));
        if (add > 0) {
          p.dug = dugOf(p) + add;
          left -= add;
          applied += add;
        }
      }
      if (left > 0) {
        const add = frameSome(left);
        left -= add;
        applied += add;
      }
      if (left > 0) {
        const add = Math.min(left, Math.max(0, framedOf(p) - insulatedOf(p)));
        if (add > 0) {
          p.insulated = insulatedOf(p) + add;
          left -= add;
          applied += add;
        }
      }
      if (left > 0) {
        const add = hangSome(left);
        left -= add;
        applied += add;
      }
      if (left > 0) applied += tapeSome(left);
      return applied;
    }
  }
}

/** Reopen finished area as rework after sloppy sub work, walking the
 * phases backwards and keeping the physical invariants (nothing
 * downstream may exceed the work still standing in front of it). */
function reopenSubRework(p: Project, phase: SubPhase, amount: number): void {
  let left = amount;
  if (phase === "taping" || phase === "whole") {
    const cut = Math.min(left, p.taped);
    p.taped -= cut;
    left -= cut;
  }
  if (left > 0 && (phase === "hang" || phase === "whole")) {
    const cutCeil = Math.min(left, p.hungCeilings);
    p.hungCeilings -= cutCeil;
    left -= cutCeil;
    const cutWalls = Math.min(left, p.hungWalls);
    p.hungWalls -= cutWalls;
    left -= cutWalls;
    if (p.inspectedHung !== undefined) p.inspectedHung = Math.min(p.inspectedHung, projectHung(p));
    p.taped = Math.min(p.taped, projectHung(p));
  }
  if (left > 0 && phase === "whole") {
    const cut = Math.min(left, Math.max(0, insulatedOf(p) - projectHung(p)));
    if (cut > 0) {
      p.insulated = insulatedOf(p) - cut;
      left -= cut;
    }
  }
  if (left > 0 && (phase === "framing" || phase === "whole")) {
    const floor = Math.max(projectHung(p), insulatedOf(p));
    const cut = Math.min(left, Math.max(0, framedOf(p) - floor));
    if (cut > 0) p.framed = framedOf(p) - cut;
    if (p.inspectedFramed !== undefined) p.inspectedFramed = Math.min(p.inspectedFramed, framedOf(p));
  }
  if (left > 0 && phase === "whole" && p.requiresDig) {
    const cut = Math.min(left, Math.max(0, dugOf(p) - framedOf(p)));
    if (cut > 0) p.dug = dugOf(p) - cut;
  }
}

/** A sub's phase is complete: snap the counters to the signed scope,
 * then roll the firm's reliability for workmanship. */
function finishSub(state: GameState, p: Project, sub: SubContract, rng: Rng): void {
  const total = p.totalSqFt;
  if (sub.phase === "framing" || sub.phase === "whole") p.framed = total;
  if (sub.phase === "whole") {
    if (p.requiresDig) p.dug = total;
    p.insulated = total;
  }
  if (sub.phase === "hang" || sub.phase === "whole") {
    p.hungWalls = total * (1 - p.ceilingShare);
    p.hungCeilings = total * p.ceilingShare;
  }
  if (sub.phase === "taping" || sub.phase === "whole") p.taped = total;
  const phaseName =
    sub.phase === "whole" ? "the whole contract" : sub.phase === "hang" ? "the board hanging" : sub.phase;
  if (rng.chance(sub.reliability)) {
    sub.state = "done";
    addLog(state, {
      kind: "info",
      title: "Sub finished clean",
      body: `${sub.firm} finished ${phaseName} on ${p.name} — clean work, signed off.`,
    });
    return;
  }
  sub.state = "sloppy-done";
  const rework = Math.round(0.05 * (sub.phase === "whole" ? total : sub.areaSqFt));
  reopenSubRework(p, sub.phase, rework);
  let repNote = "";
  if (p.gcId) {
    const delta = sub.phase === "whole" ? -2 : -1;
    adjustGcRep(state, p.gcId, delta);
    repNote = ` Your name is on the contract — standing with ${p.gcName ?? "the GC"} ${delta}.`;
  }
  addLog(state, {
    kind: "warn",
    title: "Sloppy sub work",
    body: `${sub.firm}'s ${phaseName} on ${p.name} didn't pass your walk-through: ${rework.toLocaleString()} sq ft to redo.${repNote}`,
  });
}

/**
 * Subcontracted work (v1.9) runs on the same daily cadence as
 * developments: a draw every day — stalled or not, the meter runs,
 * clamped so total draws never exceed the signed price — and
 * progress at the promised pace except on stall days. All rolls
 * draw from a per-day stream in the dailyWorld/dailyDevelopments
 * family, so the core sim stream is never perturbed. A cheap firm
 * can walk off mid-job: the draws paid are gone and the remaining
 * area comes back to the crew. Inspections of subbed work use the
 * normal booking/resolution with the crew pass formula — it stands
 * for your own QC pass over the sub's work before the inspector
 * arrives; the sub's workmanship itself is rolled at completion
 * (see finishSub).
 */
export function dailySubs(state: GameState, today: number): void {
  for (const p of activeProjects(state)) {
    for (const sub of p.subs ?? []) {
      if (sub.state !== "active") continue;
      const rng = createRng((state.seed ^ (today * 2654435761) ^ (sub.id * 40503)) >>> 0);
      const draw = Math.min(sub.priceTotal / sub.days, sub.priceTotal - sub.paidSoFar);
      if (draw > 0) {
        state.cash -= draw;
        sub.paidSoFar += draw;
      }
      // Walk-off: only the cheap firms (reliability < 0.65), and
      // only once they're far enough in to leave a real hole.
      if (sub.reliability < 0.65 && sub.doneSqFt > 0.4 * sub.areaSqFt && rng.chance(0.015)) {
        sub.state = "walked";
        const pct = Math.round((sub.doneSqFt / sub.areaSqFt) * 100);
        addHistory(state, {
          kind: "incident",
          fault: "company",
          text: `${sub.firm} walked off ${p.name} at ${pct}% — $${Math.round(sub.paidSoFar).toLocaleString()} in draws gone`,
        });
        addLog(state, {
          kind: "warn",
          title: "Sub walked off the job",
          body: `${sub.firm} walked off ${p.name} with the work ${pct}% done. The $${Math.round(sub.paidSoFar).toLocaleString()} in draws already paid is gone; the remaining area is your crew's problem again.`,
        });
        continue;
      }
      if (rng.chance((1 - sub.reliability) * 0.08)) continue; // stalled day
      sub.doneSqFt += applySubProgress(p, sub, sub.areaSqFt / sub.days);
      if (sub.doneSqFt >= sub.areaSqFt - 1e-6) finishSub(state, p, sub, rng);
    }
  }
}

/** Log any achievements the state has newly earned (v1.16 rider).
 * Evaluation is retroactive; the log is the toast. */
export function logAchievements(state: GameState): void {
  for (const def of evaluateAchievements(state)) {
    addLog(state, { kind: "info", title: `Achievement: ${def.name}`, body: def.blurb });
    addHistory(state, { kind: "milestone", text: `Achievement earned: ${def.name}` });
  }
}

/**
 * The daily body gate (v1.16): yesterday's unused attributes ebb
 * toward baseline — worked days only, and never during offline
 * catch-up, because absence must not rot a crew. A band slipping
 * is logged: the legible warning. Achievements settle here too.
 */
function dailyBody(state: GameState, today: number, offline: boolean): void {
  if (!offline) {
    for (const w of state.workers) {
      for (const slip of decayAttributes(w, today - 1)) {
        addLog(state, {
          kind: "warn",
          title: `${w.name}'s ${ATTRIBUTE_LABELS[slip.attr].toLowerCase()} is slipping`,
          body: `${slip.from} to ${slip.to}. If you don't use it, you lose it — rotate ${w.isPlayer ? "yourself" : w.name} onto work that asks for it, or let the specialization stand.`,
        });
      }
    }
  }
  logAchievements(state);
}

/**
 * Once a day, loyalty drifts: a firm that's paying its way keeps its
 * people (up to a contented 90); a firm in real distress — past half
 * its credit line — wears them down. Merely running negative is the
 * normal progress-billing lag of commercial work, and crews know it:
 * loyalty holds steady there. Anyone at rock bottom may walk — 20%
 * per day — and the record says why. How people are treated is
 * remembered.
 */
function driftLoyalty(state: GameState, rng: Rng): void {
  for (const w of [...state.workers]) {
    if (w.isPlayer) continue;
    if (w.loyalty === undefined) w.loyalty = 70;
    if (state.cash > 0) w.loyalty = Math.min(90, w.loyalty + 1);
    else if (state.cash < -0.5 * creditLimitFor(state.reputation))
      w.loyalty = Math.max(0, w.loyalty - 2);
    // Break policy bills or pleases daily (v1.16): strict is the
    // agreement kept, push is remembered — doubly under a union.
    w.loyalty = Math.max(
      0,
      Math.min(100, w.loyalty + breakLoyaltyDelta(w, breakPolicyOf(state), labourModelOf(state) === "union")),
    );
    if (w.loyalty <= 15 && rng.chance(0.2)) {
      state.workers = state.workers.filter((x) => x !== w);
      addHistory(state, { kind: "quit", fault: "company", text: `${w.name} quit — loyalty ran out` });
      addLog(state, {
        kind: "warn",
        title: `${w.name} quit`,
        body: "Loyalty ran out. How people are treated is remembered.",
      });
    }
  }
}
