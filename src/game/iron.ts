import { dayOf } from "./clock";
import { tradeOf } from "./groundwork";
import type { Rng } from "./rng";
import { certValid } from "./state";
import type {
  EquipmentKind,
  EquipmentUnit,
  FleetState,
  GameState,
  GradePile,
  GradeUse,
  GroundTaskId,
  Lot,
  MaterialGrade,
  Worker,
} from "./types";

/**
 * Iron & Grades (v1.29): equipment ownership and material grades.
 *
 * Equipment ownership was Richard's "later" priority; material
 * grades come from the expanded design doc. Both are opt-in
 * layers over systems that already worked by renting and by
 * standard grade:
 *
 *  - Five machines can be bought instead of rented per shift-day
 *    on the lots (and read on commercial digs, ceiling work and
 *    stocking). Owned iron is capital: maintenance per worked
 *    day, upkeep per calendar day, condition that wears, a float
 *    fee and transit time between sites, an operator requirement
 *    (trade/stage or ticket), and breakdown risk that rises as
 *    condition falls. When the owned unit is busy, broken, in
 *    transit, or nobody present can run it, the rental fallback
 *    bills exactly as it always has. No fleet = v1.28 exactly:
 *    no dispatch, no rolls, no charges.
 *  - Board and lumber (and lot consumables — pipe, shingle,
 *    fixtures) come in economy / standard / premium. Grade moves
 *    price, waste, inspection and deficiency odds, the finish
 *    ceiling, premium-spec tender bonuses, and the sale price of
 *    a subdivision house. Standard is the historical default:
 *    grade piles are only stored once off-grade material first
 *    lands, and every grade multiplier reads exactly 1 at a
 *    standard average.
 *
 * Design calls (flagged in docs/balance.md): the five-machine
 * list; rental includes an operator (operated rental), owned
 * iron needs your own; premium is the scarce shelf at the yard
 * while economy/standard draw the common stock; premium spec is
 * an allowance bonus, not a hard spec — met, it pays; unmet, it
 * simply doesn't.
 */

/* ---------- Material grades ---------- */

export const GRADE_IDS: MaterialGrade[] = ["economy", "standard", "premium"];

export const GRADES: Record<
  MaterialGrade,
  {
    label: string;
    /** Weighted-average points: economy 0, standard 1, premium 2. */
    points: number;
    boardPriceMult: number;
    lumberPriceMult: number;
    /** Lot consumables (pipe/shingle/fixtures) price multiplier. */
    consumableMult: number;
    blurb: string;
  }
> = {
  economy: {
    label: "Economy",
    points: 0,
    boardPriceMult: 0.85,
    lumberPriceMult: 0.86,
    consumableMult: 0.86,
    blurb: "Cheaper by the sheet and bundle; more waste, rougher finish ceiling, longer deficiency lists.",
  },
  standard: {
    label: "Standard",
    points: 1,
    boardPriceMult: 1,
    lumberPriceMult: 1,
    consumableMult: 1,
    blurb: "The yard's bread and butter — what every job has always been built with.",
  },
  premium: {
    label: "Premium",
    points: 2,
    boardPriceMult: 1.6,
    lumberPriceMult: 1.65,
    consumableMult: 1.5,
    blurb: "Straighter, flatter, fewer culls; finish and sale prices notice, and premium-spec GCs pay for it.",
  },
};

export const gradeLabel = (g: MaterialGrade): string => GRADES[g].label;
export const gradePoints = (g: MaterialGrade): number => GRADES[g].points;

export const gradePriceMult = (grade: MaterialGrade, kind: "boards" | "lumber"): number =>
  kind === "boards" ? GRADES[grade].boardPriceMult : GRADES[grade].lumberPriceMult;

/** Premium shelf caps at the yard; restock is slower than the
 * common stock (sim.ts). Economy and standard draw common stock. */
export const PREMIUM_STOCK_CAP = { boards: 500, lumber: 80 };
export const PREMIUM_RESTOCK_PER_HOUR = { boards: 6, lumber: 1.5 };

export function premiumStockOf(state: GameState): { boards: number; lumber: number } {
  state.supplier.premiumStock ??= { ...PREMIUM_STOCK_CAP };
  return state.supplier.premiumStock;
}

/* Grade piles: stored only once off-grade material exists. */

const emptyPile = (): GradePile => ({ economy: 0, standard: 0, premium: 0 });

/** Create grade piles from current totals (all standard). Called
 * only when off-grade material is first ordered or delivered, so
 * a standard-only career never grows the field. */
export function ensureGradePiles(state: GameState): NonNullable<GameState["gradePiles"]> {
  if (!state.gradePiles) {
    state.gradePiles = {
      boards: {
        yard: { ...emptyPile(), standard: state.boardsYard },
        floor: { ...emptyPile(), standard: state.boardsFloor },
      },
      lumber: {
        yard: { ...emptyPile(), standard: state.lumberYard ?? 0 },
        floor: { ...emptyPile(), standard: state.lumberFloor ?? 0 },
      },
    };
  }
  return state.gradePiles;
}

export const pileTotal = (pile: GradePile): number =>
  pile.economy + pile.standard + pile.premium;

/** Weighted grade points of a pile; empty reads standard (1). */
export function pileAvg(pile: GradePile): number {
  const total = pileTotal(pile);
  if (total <= 1e-9) return 1;
  return (pile.premium * 2 + pile.standard) / total;
}

/** "60% premium · 40% standard" — the mix, legible at a glance. */
export function pileMixLabel(pile: GradePile): string {
  const total = pileTotal(pile);
  if (total <= 1e-9) return "empty";
  const parts = GRADE_IDS.filter((g) => pile[g] > total * 0.005).map(
    (g) => `${Math.round((pile[g] / total) * 100)}% ${g}`,
  );
  return parts.join(" · ") || "standard";
}

export function addToPile(
  state: GameState,
  kind: "boards" | "lumber",
  where: "yard" | "floor",
  grade: MaterialGrade,
  amount: number,
): void {
  if (amount <= 0) return;
  if (grade === "standard" && !state.gradePiles) return; // nothing to track yet
  ensureGradePiles(state)[kind][where][grade] += amount;
}

/** Move material yard→floor proportionally to the yard mix.
 * Returns the weighted grade points of what moved. */
export function movePile(
  state: GameState,
  kind: "boards" | "lumber",
  amount: number,
): number {
  if (!state.gradePiles || amount <= 0) return 1;
  const piles = state.gradePiles[kind];
  const total = pileTotal(piles.yard);
  if (total <= 1e-9) return 1;
  const moved = Math.min(amount, total);
  let points = 0;
  for (const g of GRADE_IDS) {
    const share = (piles.yard[g] / total) * moved;
    piles.yard[g] = Math.max(0, piles.yard[g] - share);
    piles.floor[g] += share;
    points += share * GRADES[g].points;
  }
  return moved > 0 ? points / moved : 1;
}

/** Consume material floor-first, then yard, proportionally within
 * each pile. Returns weighted grade points consumed. The caller
 * owns the scalar totals (boardsFloor etc.); this keeps the mix. */
export function consumePile(
  state: GameState,
  kind: "boards" | "lumber",
  amount: number,
): number {
  if (!state.gradePiles || amount <= 0) return 1;
  const piles = state.gradePiles[kind];
  let remaining = amount;
  let points = 0;
  let taken = 0;
  for (const where of ["floor", "yard"] as const) {
    if (remaining <= 1e-9) break;
    const pile = piles[where];
    const total = pileTotal(pile);
    if (total <= 1e-9) continue;
    const take = Math.min(remaining, total);
    for (const g of GRADE_IDS) {
      const share = (pile[g] / total) * take;
      pile[g] = Math.max(0, pile[g] - share);
      points += share * GRADES[g].points;
    }
    taken += take;
    remaining -= take;
  }
  return taken > 0 ? points / taken : 1;
}

/** Grade average of what's on the floor (1 = standard / untracked). */
export function floorMixAvg(state: GameState, kind: "boards" | "lumber"): number {
  if (!state.gradePiles) return 1;
  return pileAvg(state.gradePiles[kind].floor);
}

export function recordGradeUse(use: GradeUse, avgPoints: number, weight: number): void {
  if (weight <= 0) return;
  use.points += avgPoints * weight;
  use.weight += weight;
}

export const gradeAvgOf = (use?: GradeUse): number =>
  use && use.weight > 0 ? use.points / use.weight : 1;

export const gradeAvgLabel = (avg: number): string =>
  avg >= 1.6 ? "premium" : avg >= 1.25 ? "premium-leaning" : avg > 0.75 ? "standard" : avg > 0.4 ? "economy-leaning" : "economy";

/** Waste multiplier from grade average: economy culls and offcuts
 * (+25% at pure economy), premium cuts clean (−20% at pure
 * premium). Exactly 1 at standard. */
export const wasteGradeMult = (avg: number): number =>
  avg <= 1 ? 1 + (1 - avg) * 0.25 : 1 - (avg - 1) * 0.2;

/** Deficiency-chance multiplier: economy board writes longer
 * lists, premium shorter. Exactly 1 at standard. */
export const deficiencyGradeMult = (avg: number): number =>
  avg <= 1 ? 1 + (1 - avg) * 0.35 : 1 - (avg - 1) * 0.3;

/** Sale-price multiplier for a subdivision house by the grade
 * that went into it. Exactly 1 at standard. */
export const saleGradeMult = (avg: number): number =>
  avg <= 1 ? 1 - (1 - avg) * 0.08 : 1 + (avg - 1) * 0.04;

/** Finish-roll nudge and ceiling: economy board will not take a
 * Level 4+ finish no matter the hand; premium helps the roll. */
export const finishGradeBonus = (avg: number): number =>
  avg >= 1.6 ? 0.5 : avg < 0.6 ? -0.5 : 0;
export const finishGradeCeiling = (avg: number): number => (avg < 0.6 ? 3 : 5);

/** Premium-spec tender bonus: paid at completion when the board
 * that went up averages premium (≥1.6 points). */
export const SPEC_BONUS_RATE = 0.08;
export const SPEC_MIN_AVG = 1.6;

/* ---------- Equipment fleet ---------- */

export interface EquipmentDef {
  label: string;
  buyPrice: number;
  /** Representative rental per shift-day (the headline task). */
  headlineRentPerDay: number;
  /** Maintenance charged per worked shift-day. */
  maintPerDay: number;
  /** Insurance/storage per calendar day, worked or not. */
  upkeepPerDay: number;
  /** Float fee to move between sites, and transit hours. */
  transportFee: number;
  transitHours: number;
  /** Work-rate multiplier when the owned unit is on the task:
   * on site, set up, familiar iron. */
  rateBonus: number;
  /** Condition points worn per worked hour. */
  wearPerHour: number;
  operatorLabel: string;
  blurb: string;
}

export const EQUIPMENT: Record<EquipmentKind, EquipmentDef> = {
  excavator: {
    label: "Excavator",
    buyPrice: 9900,
    headlineRentPerDay: 180,
    maintPerDay: 30,
    upkeepPerDay: 6,
    transportFee: 90,
    transitHours: 3,
    rateBonus: 1.1,
    wearPerHour: 0.14,
    operatorLabel: "a journeyperson operator (or you)",
    blurb: "Digs basements, clears lots, backfills. The subdivision's workhorse.",
  },
  pumpTruck: {
    label: "Concrete pump truck",
    buyPrice: 5700,
    headlineRentPerDay: 220,
    maintPerDay: 34,
    upkeepPerDay: 5,
    transportFee: 75,
    transitHours: 2,
    rateBonus: 1.08,
    wearPerHour: 0.16,
    operatorLabel: "a journeyperson concrete hand (or you)",
    blurb: "Places foundation concrete where the truck can't reach.",
  },
  trenchBox: {
    label: "Trench box & pump",
    buyPrice: 2500,
    headlineRentPerDay: 90,
    maintPerDay: 8,
    upkeepPerDay: 2,
    transportFee: 40,
    transitHours: 2,
    rateBonus: 1.05,
    wearPerHour: 0.08,
    operatorLabel: "a journeyperson plumber or electrician on the lot (or you)",
    blurb: "Shoring and dewatering for underground work — the wet-trench pump rides along.",
  },
  scaffold: {
    label: "Scaffold & lift package",
    buyPrice: 2800,
    headlineRentPerDay: 60,
    maintPerDay: 10,
    upkeepPerDay: 2,
    transportFee: 45,
    transitHours: 2,
    rateBonus: 1.08,
    wearPerHour: 0.07,
    operatorLabel: "a hand with a current Working at Heights or EWP card (or you)",
    blurb: "Frames, roofs, boards and paints at height without renting the package weekly.",
  },
  telehandler: {
    label: "Telehandler",
    buyPrice: 2900,
    headlineRentPerDay: 40,
    maintPerDay: 9,
    upkeepPerDay: 3,
    transportFee: 60,
    transitHours: 2,
    rateBonus: 1.08,
    wearPerHour: 0.12,
    operatorLabel: "a hand with a current forklift card (or you)",
    blurb: "Stocks floors half again as fast and hoists the back-end trades' material. Rent alone pays it back slowly — the pace is the point.",
  },
};

export const EQUIPMENT_KINDS: EquipmentKind[] = [
  "excavator", "pumpTruck", "trenchBox", "scaffold", "telehandler",
];

/** Which owned machine covers each lot task's rental. Forming
 * (formwork) and the inspection walks stay rental/none — forms
 * are consumable carpentry, not iron. */
export const EQUIPMENT_FOR_TASK: Partial<Record<GroundTaskId, EquipmentKind>> = {
  clear: "excavator",
  excavate: "excavator",
  backfill: "excavator",
  plumbing: "trenchBox",
  electrical: "trenchBox",
  pouring: "pumpTruck",
  framing: "scaffold",
  roofing: "scaffold",
  insulation: "scaffold",
  drywall: "scaffold",
  painting: "scaffold",
  roughPlumbing: "telehandler",
  roughHvac: "telehandler",
  roughElectrical: "telehandler",
  cabinetry: "telehandler",
  appliances: "telehandler",
  hvacSet: "telehandler",
  finishing: "telehandler",
};

/** Worked shift-days for buying to beat renting at the headline
 * rate, after maintenance and upkeep. The honest number, shown
 * before committing. */
export function breakevenDays(kind: EquipmentKind): number {
  const d = EQUIPMENT[kind];
  const saved = d.headlineRentPerDay - d.maintPerDay - d.upkeepPerDay;
  return saved > 0 ? Math.ceil(d.buyPrice / saved) : Infinity;
}

export const fleetOf = (state: GameState): FleetState | undefined => state.fleet;
export const unitsOf = (state: GameState, kind: EquipmentKind): EquipmentUnit[] =>
  (state.fleet?.units ?? []).filter((u) => u.kind === kind);

export const conditionLabel = (c: number): string =>
  c >= 75 ? "sound" : c >= 50 ? "fair" : c >= 30 ? "worn" : "rough — service it";

export const serviceCost = (unit: EquipmentUnit): number =>
  Math.round(120 + (100 - unit.condition) * (EQUIPMENT[unit.kind].buyPrice / 400));

export const sellValue = (unit: EquipmentUnit): number =>
  Math.round(EQUIPMENT[unit.kind].buyPrice * 0.55 * (0.4 + 0.6 * (unit.condition / 100)));

const isJpStage = (w: Worker): boolean => w.role === "journeyperson" || w.role === "foreman";

/** Can somebody present run this machine? The owner always can —
 * it's their iron and their licence on the line. Rentals are
 * operated rentals; owned iron needs your own operator. */
export function operatorPresent(state: GameState, kind: EquipmentKind, crew: Worker[]): boolean {
  if (crew.some((w) => w.isPlayer)) return true;
  switch (kind) {
    case "excavator":
      return crew.some((w) => isJpStage(w) && tradeOf(w) === "excavation");
    case "pumpTruck":
      return crew.some((w) => isJpStage(w) && tradeOf(w) === "concrete");
    case "trenchBox":
      return crew.some(
        (w) => isJpStage(w) && (tradeOf(w) === "plumbing" || tradeOf(w) === "electrical"),
      );
    case "scaffold":
      return crew.some(
        (w) => certValid(w, "workingAtHeights", state.time) || certValid(w, "ewp", state.time),
      );
    case "telehandler":
      return crew.some((w) => certValid(w, "forklift", state.time));
  }
}

const fleetLog = (state: GameState, kind: "info" | "warn" | "money", title: string, body: string): void => {
  state.log.unshift({ time: state.time, kind, title, body });
  if (state.log.length > 60) state.log.length = 60;
};

export interface EquipDispatch {
  mode: "owned" | "rent";
  unit?: EquipmentUnit;
  rateMult: number;
  /** Why the rental fallback is billing, when owned iron exists. */
  note?: string;
}

/**
 * Put owned iron on a site, or fall back to the rental. Called
 * when work is about to accrue; idempotent within a step. Moving
 * a unit charges the float fee once and puts it in transit —
 * rent bills until it lands. A unit claimed by one site this
 * step is simply elsewhere for the next site, which then rents
 * or floats it over: one machine, one place.
 */
export function dispatchEquipment(
  state: GameState,
  kind: EquipmentKind,
  siteId: string,
  crew: Worker[],
): EquipDispatch {
  const units = unitsOf(state, kind);
  if (!units.length) return { mode: "rent", rateMult: 1 };
  const def = EQUIPMENT[kind];
  const runnable = (u: EquipmentUnit): boolean =>
    (u.downUntil === undefined || state.time >= u.downUntil) &&
    (u.transitUntil === undefined || state.time >= u.transitUntil);
  const here = units.find((u) => u.site === siteId && runnable(u));
  if (here) {
    if (!operatorPresent(state, kind, crew))
      return { mode: "rent", rateMult: 1, note: `Your ${def.label.toLowerCase()} stands here, but nobody present can run it — it needs ${def.operatorLabel}. Operated rental bills instead.` };
    return { mode: "owned", unit: here, rateMult: def.rateBonus };
  }
  const inTransitHere = units.find((u) => u.site === siteId);
  if (inTransitHere) {
    const down = inTransitHere.downUntil !== undefined && state.time < inTransitHere.downUntil;
    return {
      mode: "rent",
      rateMult: 1,
      note: down
        ? `Your ${def.label.toLowerCase()} is down until day ${dayOf(inTransitHere.downUntil!)} — rental covers.`
        : `Your ${def.label.toLowerCase()} is on the float — rental covers until it lands.`,
    };
  }
  // Busy iron stays: a unit that worked another site within the
  // last day is claimed there — this site rents rather than
  // stealing the machine mid-job and paying floats both ways.
  const busy = (u: EquipmentUnit): boolean =>
    u.site !== "yard" && u.lastWearAt !== undefined && state.time - u.lastWearAt < 1440;
  const elsewhere = units.find((u) => runnable(u) && !busy(u));
  if (!elsewhere) {
    const claimed = units.some((u) => runnable(u) && busy(u));
    return {
      mode: "rent",
      rateMult: 1,
      note: claimed
        ? `Your ${def.label.toLowerCase()} is busy on another site — rental covers here.`
        : `Your ${def.label.toLowerCase()} is down — rental covers.`,
    };
  }
  if (!operatorPresent(state, kind, crew))
    return { mode: "rent", rateMult: 1, note: `Nobody present can run your ${def.label.toLowerCase()} — it needs ${def.operatorLabel}. Operated rental bills instead.` };
  // Float it over: fee now, rent until it lands.
  state.cash -= def.transportFee;
  const stats = fleetStats(state);
  stats.transportPaid += def.transportFee;
  elsewhere.site = siteId;
  elsewhere.transitUntil = state.time + def.transitHours * 60;
  fleetLog(
    state, "info", `${def.label} on the float`,
    `Your ${def.label.toLowerCase()} is floated to the site — $${def.transportFee} transport, ~${def.transitHours} h on the road. Rental covers until it lands.`,
  );
  return { mode: "rent", rateMult: 1, note: `Your ${def.label.toLowerCase()} is on the float (~${def.transitHours} h) — rental covers until it lands.` };
}

export function fleetStats(state: GameState): NonNullable<FleetState["stats"]> {
  state.fleet ??= { units: [] };
  state.fleet.stats ??= { rentSaved: 0, maintenancePaid: 0, transportPaid: 0, breakdowns: 0, workedDays: 0 };
  return state.fleet.stats;
}

/**
 * A worked step on owned iron: wear, maintenance, condition
 * warnings, breakdown roll. Charged once per unit per step
 * however many hands the task had. Only ever called when owned
 * equipment actually worked — a renting career rolls nothing.
 */
export function workEquipment(
  state: GameState,
  unit: EquipmentUnit,
  hours: number,
  rng: Rng,
  lot?: Lot,
  rentSavedPerDay = 0,
): void {
  if (hours <= 0 || unit.lastWearAt === state.time) return;
  unit.lastWearAt = state.time;
  const def = EQUIPMENT[unit.kind];
  unit.hoursWorked += hours;
  unit.condition = Math.max(0, unit.condition - def.wearPerHour * hours);
  const maint = (def.maintPerDay / 8) * hours;
  state.cash -= maint;
  if (lot) lot.invested += maint;
  const stats = fleetStats(state);
  stats.maintenancePaid += maint;
  stats.workedDays += hours / 8;
  if (rentSavedPerDay > 0) stats.rentSaved += (rentSavedPerDay / 8) * hours;
  // Condition warnings, once per threshold until serviced.
  for (const threshold of [40, 20]) {
    if (unit.condition < threshold && (unit.warnedAt === undefined || unit.warnedAt > threshold)) {
      unit.warnedAt = threshold;
      fleetLog(
        state, "warn", `${def.label} condition ${Math.round(unit.condition)}%`,
        `Your ${def.label.toLowerCase()} is ${conditionLabel(unit.condition)}. Breakdown risk climbs as condition falls — a service on the City tab puts it right before it puts you down.`,
      );
    }
  }
  // Breakdown: negligible on sound iron, a real gamble on rough.
  const perHour =
    unit.condition >= 60 ? 0.0003 :
    unit.condition >= 40 ? 0.002 :
    unit.condition >= 20 ? 0.006 : 0.012;
  if (rng.chance(perHour * hours)) {
    const days = 2 + Math.floor(rng.next() * 3);
    const repair = Math.round(def.buyPrice * 0.035 * (1.6 - unit.condition / 100));
    unit.downUntil = state.time + days * 1440;
    unit.condition = Math.max(5, unit.condition - 12);
    state.cash -= repair;
    if (lot) lot.invested += repair;
    stats.breakdowns += 1;
    fleetLog(
      state, "warn", `${def.label} broke down`,
      `Your ${def.label.toLowerCase()} quit on site — $${repair.toLocaleString()} in repairs and ${days} days down. Rental covers meanwhile. Condition is the cheapest insurance there is.`,
    );
  }
}

/** Daily upkeep (insurance, storage) for every owned unit.
 * Returns the amount charged; zero fleet, zero charge. */
export function dailyFleetUpkeep(state: GameState): number {
  if (!state.fleet?.units.length) return 0;
  const upkeep = state.fleet.units.reduce((s, u) => s + EQUIPMENT[u.kind].upkeepPerDay, 0);
  state.cash -= upkeep;
  return upkeep;
}
