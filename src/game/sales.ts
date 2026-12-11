import { seasonOfDay, taskById } from "./content";
import { dayOf } from "./clock";
import { GROUND_TASK_INFO, GROUND_TASK_OF, LOT_CARRY_PER_DAY, nextGroundTask, subdivisionNeeds, subdivisionRecordOf } from "./groundwork";
import { createRng } from "./rng";
import { skillLevel } from "./skills";
import { addHistory, certValid, cityOf, economyOf, legacyOf, portCityOf, wordOfMouthOf } from "./state";
import { hasTech, techSaleMult } from "./magnate";
import { gradeAvgOf, saleGradeMult } from "./iron";
import { packageSaleMult } from "./supply";
import type { GameState, GroundTaskId, Lot } from "./types";

/**
 * Sellable & livable (v1.21, Full Build Slice 4).
 *
 * Richard's gate: a building is not sellable and not livable until
 * every task is complete and in order. Slices 1–3 built the road;
 * this slice opens the gate at the end of it. A Complete house can
 * be listed; buyers appear over days, scaled by town demand; the
 * build log prices the sale — a house finished clean, in order, by
 * named hands is worth more than one rushed through faults, and the
 * log is the proof either way. Sold is still not livable: closing
 * pays the balance, and the family moves in days later, feeding
 * population, housing and word of mouth — the demand loop, driven
 * by houses built from the survey pin up.
 *
 * Pricing is deliberate, NOT off WIP: v1.20's WIP read $64–70k
 * against ~$25k all-in cost. Asking is footprint-based (below) so
 * the margin rewards the era of work without printing money that
 * obsoletes tenders. All sale rolls draw from derived per-day
 * streams — listing a house never reshuffles inspections or tenders.
 */

/** Base asking rate per footprint sq ft. At the average 1,200 sq ft
 * footprint that is ~$36k against ~$29–33k all-in cost — a real margin
 * for a 17–22 day build with capital asleep, before closing costs
 * and carrying. Bot-tuned (docs/balance.md v1.21; v1.26 Roof & Air
 * added the roof and mechanicals to both sides of the ledger —
 * a house with a roof and a furnace is worth more than a shell). */
export const HOUSE_BASE_PER_SQFT = 30;
/** Complete-but-unsold carrying: taxes, insurance, utilities,
 * the lawn somebody has to cut. Capital asleep with a roof on it
 * bills like it. Sold-awaiting-closing carries at half (the
 * buyer's deposit is in hand); occupied carries nothing — it is
 * somebody's home now. */
export const COMPLETE_CARRY_PER_DAY = 22;
export const CLOSING_COST_RATE = 0.035;
export const CLOSING_LEGAL_FEE = 400;
export const DEPOSIT_RATE = 0.05;

const FAMILY_NAMES = [
  "MacDonald", "Tremblay", "O'Brien", "Kowalski", "Nguyen", "Smith",
  "Gagnon", "Patel", "Johnson", "Brown", "Roy", "Wilson", "Côté",
  "Murphy", "Singh", "Taylor", "Bouchard", "Campbell", "Fraser", "Reid",
];

const logLine = (state: GameState, kind: "info" | "money" | "warn", title: string, body: string): void => {
  state.log.unshift({ time: state.time, kind, title, body });
  if (state.log.length > 80) state.log.length = 80;
};

/** Build-log quality, 0–100: faults and deficiency count are the
 * story the log tells a buyer's inspector. Floods, leaks and storm
 * damage weigh extra — water is remembered. */
export function logQuality(lot: Lot): {
  score: number; faults: number; severe: number; deficiencies: number; clean: boolean;
} {
  const faultEntries = lot.log.filter((e) => e.fault);
  const severe = faultEntries.filter((e) =>
    /flood|soaked|storm|leak/i.test(e.result),
  ).length;
  const deficiencies = lot.deficiencies?.length ?? 0;
  const score = Math.max(
    40,
    Math.min(100, 100 - faultEntries.length * 6 - severe * 4 - deficiencies * 1.5),
  );
  return { score, faults: faultEntries.length, severe, deficiencies, clean: faultEntries.length === 0 };
}

const cityForSub = (state: GameState) =>
  state.subdivision?.town === "portsable" ? portCityOf(state) : cityOf(state);

/**
 * Asking price for a Complete house. Reads: footprint, drywall
 * finish level, build-log quality, town housing demand (a town
 * short on housing pays up), economy phase, and season (spring
 * sells houses; winter sits on them). Rounded to the nearest $250
 * like a real listing.
 */
export function askingPriceFor(state: GameState, lot: Lot): number {
  const finishMult = lot.finishLevel === 4 ? 1.08 : lot.finishLevel === 3 ? 1.04 : 1;
  const q = logQuality(lot);
  const qualityMult = 0.92 + (q.score / 100) * 0.11 + (q.clean ? 0.02 : 0);
  const city = cityForSub(state);
  const housingMult = Math.max(0.9, Math.min(1.12, 1 + (55 - city.housing) * 0.004));
  const phase = economyOf(state).phase;
  const economyMult = phase === "boom" ? 1.08 : phase === "growth" ? 1.04 : phase === "slowdown" ? 0.93 : 1;
  const season = seasonOfDay(dayOf(state.time));
  const seasonMult = season === "Spring" ? 1.03 : season === "Summer" ? 1.02 : season === "Winter" ? 0.96 : 1;
  // Radiant heat and a posted energy score (v1.27) price into the
  // listing; an Energy Advisor on staff makes the score credible
  // enough to pay a point more. Reads 1 before the magnate stage.
  const advisorSynergy =
    hasTech(state, "renewables") &&
    state.workers.some((w) => certValid(w, "energyAdvisor", state.time))
      ? 1.01
      : 1;
  // Material grade (v1.29): buyers' inspectors read the house —
  // premium through the walls prices up, economy prices down.
  // Exactly 1 at a standard average.
  const gradeMult = saleGradeMult(gradeAvgOf(lot.gradeUse));
  // Masonry/glazing packages (v1.30): brick and glass price from
  // the street. Exactly 1 with none installed.
  const packageMult = packageSaleMult(lot);
  const raw =
    lot.footprintSqFt * HOUSE_BASE_PER_SQFT * finishMult * qualityMult * housingMult * economyMult * seasonMult *
    techSaleMult(state) * advisorSynergy * gradeMult * packageMult;
  return Math.round(raw / 250) * 250;
}

/** What this lot bills per day just for existing (v1.21 sharpening). */
export function lotCarryPerDay(lot: Lot): number {
  if (lot.sale?.occupiedDay !== undefined || lot.sale?.closedDay !== undefined) return 0;
  if (lot.sale?.soldDay !== undefined) return Math.round(COMPLETE_CARRY_PER_DAY / 2);
  if (!nextGroundTask(lot)) return COMPLETE_CARRY_PER_DAY;
  return LOT_CARRY_PER_DAY;
}

const lotSeed = (lot: Lot): number => {
  let h = 0;
  for (const ch of lot.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
};

/**
 * The daily sale gate: offers arrive (or don't), offers expire,
 * closings land, families move in. Derived per-day stream per lot,
 * like dailyDevelopments — the housing market never perturbs the
 * main sim. Called from the sim's daily rollover.
 */
export function dailySales(state: GameState, today: number): void {
  const sub = state.subdivision;
  if (!sub) return;
  const city = cityForSub(state);
  const player = state.workers.find((w) => w.isPlayer);
  const negotiation = player ? skillLevel(player, "negotiation") : 1;
  for (const lot of sub.lots) {
    const sale = lot.sale;
    if (!sale) continue;
    const rng = createRng((state.seed ^ (today * 40503) ^ lotSeed(lot) ^ 0x5a1e) >>> 0);

    // Occupancy: the livable gate. The family moves in, the town
    // grows by a household, and the street starts talking.
    if (sale.closedDay !== undefined && sale.occupiedDay === undefined && today >= sale.closedDay + 3) {
      sale.occupiedDay = today;
      sale.familySize = 2 + Math.floor(rng.next() * 4); // 2–5
      city.population += sale.familySize;
      city.housing = Math.min(100, city.housing + 1.5);
      state.wordOfMouth = Math.min(100, wordOfMouthOf(state) + 2);
      state.legacyScore = legacyOf(state) + 3;
      subdivisionRecordOf(state).housesOccupied += 1;
      city.buildings.push({
        name: `${sale.family ?? "A family"} house — Lot ${lot.number}, ${sub.name}`,
        kind: "residential",
        sqFt: lot.footprintSqFt * 2,
        day: today,
      });
      if (city.buildings.length > 60) city.buildings.splice(0, city.buildings.length - 60);
      lot.log.push({
        task: "deficiencies",
        day: today,
        workers: [],
        result: `The ${sale.family ?? "new"} family moved in — ${sale.familySize} people, one house built in order from the survey pin.`,
      });
      addHistory(state, {
        kind: "milestone",
        text: `The ${sale.family ?? "new"} family moved into Lot ${lot.number} at ${sub.name}.`,
      });
      logLine(
        state, "info", `Moved in — Lot ${lot.number}`,
        `The ${sale.family ?? "new"} family is in at ${sub.name}, Lot ${lot.number}. Population +, word travels, and the street you built has lights in the windows.`,
      );
      continue;
    }

    // Closing: balance lands, title changes hands, costs come off.
    if (sale.soldDay !== undefined && sale.closedDay === undefined && sale.closingDay !== undefined && today >= sale.closingDay) {
      sale.closedDay = today;
      const price = sale.salePrice ?? sale.askingPrice;
      const closingCosts = Math.round(price * CLOSING_COST_RATE) + CLOSING_LEGAL_FEE;
      const balance = price - Math.round(price * DEPOSIT_RATE) - closingCosts;
      state.cash += balance;
      state.legacyScore = legacyOf(state) + 2;
      const rec = subdivisionRecordOf(state);
      rec.housesSold += 1;
      rec.qualitySum += logQuality(lot).score;
      const landShare = sub.landCost / Math.max(1, sub.lots.length);
      rec.profit += price - closingCosts - landShare - lot.invested;
      addHistory(state, {
        kind: "milestone",
        text: `House sold and closed: Lot ${lot.number} at ${sub.name} for $${price.toLocaleString()}.`,
      });
      logLine(
        state, "money", `Closed — Lot ${lot.number}`,
        `${sub.name}, Lot ${lot.number} closed at $${price.toLocaleString()}. Balance $${balance.toLocaleString()} landed after the deposit and $${closingCosts.toLocaleString()} in closing costs. The ${sale.family ?? "buyer"} family moves in within days.`,
      );
      continue;
    }

    if (sale.soldDay !== undefined) continue; // firm sale, waiting on closing

    // A live offer expires if the player sits on it.
    if (sale.offer && today > sale.offer.expiresDay) {
      logLine(
        state, "warn", `Offer expired — Lot ${lot.number}`,
        `The ${sale.offer.family} family's $${sale.offer.amount.toLocaleString()} offer on Lot ${lot.number} expired unanswered. The house carries on; buyers walk.`,
      );
      sale.offer = undefined;
      continue;
    }
    if (sale.offer) continue;

    // Buyer traffic: demand-scaled. A town short on housing, a good
    // name, and a growing economy bring feet through the door; a
    // stale listing slowly sharpens interest as word spreads.
    const phase = economyOf(state).phase;
    const daysListed = today - sale.listedDay;
    let chance =
      0.11 +
      (55 - city.housing) * 0.006 +
      wordOfMouthOf(state) * 0.001 +
      (phase === "boom" ? 0.08 : phase === "growth" ? 0.04 : phase === "slowdown" ? -0.06 : 0) +
      Math.min(0.15, Math.max(0, daysListed - 14) * 0.01);
    chance = Math.max(0.04, Math.min(0.5, chance));
    if (!rng.chance(chance)) continue;
    const family = rng.pick(FAMILY_NAMES);
    const offerMult = Math.min(1.02, 0.93 + rng.next() * 0.07 + negotiation * 0.003);
    const amount = Math.round((sale.askingPrice * offerMult) / 100) * 100;
    sale.offer = { amount, family, day: today, expiresDay: today + 5 };
    logLine(
      state, "money", `Offer — Lot ${lot.number}`,
      `The ${family} family offers $${amount.toLocaleString()} on Lot ${lot.number} at ${sub.name} (asking $${sale.askingPrice.toLocaleString()}). The offer stands until day ${today + 5}; the house carries $${COMPLETE_CARRY_PER_DAY}/day meanwhile.`,
    );
  }
}

/* ---------- Build-needs lane (gig ordering by demand) ---------- */

/** Sub labour rate per remaining work unit, by task. Materials and
 * equipment still bill as the work accrues (the lot buys its own,
 * as since v1.19); framing/drywall subs bring their own stock.
 * Priced above crew wages — you are buying back your crew's days. */
export const BUILD_NEED_SUB_RATE: Record<GroundTaskId, number> = {
  survey: 6, clear: 8, excavate: 3, plumbing: 9, electrical: 8,
  forming: 6, pouring: 7, backfill: 5, framing: 2.2, roofing: 3.2,
  roughPlumbing: 10, roughHvac: 11, roughElectrical: 10, insulation: 1.6,
  drywall: 2.4, painting: 1.5, cabinetry: 22, appliances: 90, hvacSet: 110,
  finishing: 6, finalInspection: 8, deficiencies: 12,
};

export interface BuildNeed {
  lotId: string;
  lotNumber: number;
  task: GroundTaskId;
  label: string;
  remaining: number;
  subPrice: number;
  subDays: number;
  subbed: boolean;
  crewHere: number;
}

/**
 * What the subdivision needs next, as postings (v1.21): bounded to
 * the first three lots still building, so the lane orders work by
 * demand without flooding the boards. Each posting can be taken by
 * your crew or subbed out at a fixed price.
 */
export function buildNeeds(state: GameState): BuildNeed[] {
  return subdivisionNeeds(state)
    .slice(0, 3)
    .map((need) => {
      const lot = state.subdivision!.lots.find((l) => l.id === need.lotId)!;
      const remaining = Math.max(0, lot.required[need.task] - lot.done[need.task]);
      const ratePerHour = taskById(GROUND_TASK_OF[need.task]).baseRate;
      return {
        lotId: need.lotId,
        lotNumber: need.lotNumber,
        task: need.task,
        label: GROUND_TASK_INFO[need.task].label,
        remaining: Math.round(remaining),
        subPrice: Math.round(remaining * BUILD_NEED_SUB_RATE[need.task]),
        subDays: Math.max(1, Math.ceil(remaining / (ratePerHour * 8 * 1.7))),
        subbed: lot.sub?.task === need.task,
        crewHere: state.workers.filter((w) => w.lotId === need.lotId).length,
      };
    });
}
