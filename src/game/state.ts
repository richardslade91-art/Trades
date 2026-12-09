import { CERTS, FIRST_NAMES, GCS, RESIDENTIAL_PAYMENT_DAYS, ROLE_INFO, SITE_NAMES, SITE_QUIRKS, certById, gcById } from "./content";
import { createRng, type Rng } from "./rng";
import { blankXp, xpForLevel } from "./skills";
import { dayOf } from "./clock";
import type { CertId, GameState, GcId, Margin, Project, Role, Tender, TraitId, Worker } from "./types";

export const MATERIAL_COST_PER_SQFT = 1.4;
export const LABOUR_COST_PER_SQFT = 1.5;

/** One bundle of framing lumber covers this much wall area. */
export const SQFT_PER_LUMBER_BUNDLE = 100;
export const LUMBER_BASE_PRICE = 50;

export const MARGINS: Record<Margin, { label: string; markup: number; winChance: number }> = {
  tight: { label: "Tight (5%)", markup: 0.05, winChance: 0.78 },
  fair: { label: "Fair (15%)", markup: 0.15, winChance: 0.63 },
  rich: { label: "Rich (32%)", markup: 0.32, winChance: 0.28 },
};

export const estimateCost = (sqft: number): number =>
  Math.round(sqft * (MATERIAL_COST_PER_SQFT + LABOUR_COST_PER_SQFT));

/**
 * The operating line of credit. There is no separate loan balance: debt is
 * simply negative cash, and the limit is derived from reputation, so old
 * saves pick the facility up unchanged.
 */
export const CREDIT_DAILY_RATE = 0.0015;
export const creditLimitFor = (reputation: number): number => Math.min(40000, 4000 + reputation * 3000);
export const creditUsed = (state: GameState): number => Math.max(0, -state.cash);
export const creditAvailable = (state: GameState): number =>
  Math.max(0, creditLimitFor(state.reputation) - creditUsed(state));
export const canAfford = (state: GameState, cost: number): boolean =>
  state.cash + creditAvailable(state) >= cost;

/**
 * Per-GC reputation. state.reputation remains the headline number — it is
 * the (rounded) average of the four GC standings, so everything keyed off
 * it (credit limit, tender tiers elsewhere, hiring) keeps working. A GC
 * with no recorded standing reads as the global reputation, which is how
 * pre-v0.6 saves migrate.
 */
export const gcRepOf = (state: GameState, id: GcId): number => state.gcRep?.[id] ?? state.reputation;

export const syncReputation = (state: GameState): void => {
  const vals = GCS.map((g) => gcRepOf(state, g.id));
  state.reputation = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
};

export const adjustGcRep = (state: GameState, id: GcId | undefined, delta: number): void => {
  if (id === undefined) {
    state.reputation = Math.max(0, state.reputation + delta);
    return;
  }
  if (!state.gcRep) {
    // First per-GC adjustment on a legacy state: seed every GC from the
    // current global standing so the derived average doesn't crater.
    state.gcRep = {};
    for (const g of GCS) state.gcRep[g.id] = state.reputation;
  }
  const cur = gcRepOf(state, id);
  state.gcRep[id] = Math.max(0, cur + delta);
  syncReputation(state);
};

/** Union labour costs more and trains better; open shop is the baseline. */
export const UNION_WAGE_MULT = 1.25;
export const UNION_DUES_PER_WORKER_DAY = 2;
export const labourModelOf = (state: GameState): "open" | "union" => state.labourModel ?? "open";

export interface NewGameOptions {
  playerName: string;
  companyName: string;
  trait: TraitId;
  seed?: number;
}

/** Valid if the cert exists and its expiry day is still ahead. */
export const certValid = (w: Worker, cert: CertId, time: number): boolean => {
  const exp = w.certs[cert];
  return exp !== undefined && exp > dayOf(time);
};

export const certExpired = (w: Worker, cert: CertId, time: number): boolean => {
  const exp = w.certs[cert];
  return exp !== undefined && exp <= dayOf(time);
};

export function grantCert(w: Worker, cert: CertId, time: number): void {
  const def = certById(cert);
  w.certs[cert] = def.validityDays === Infinity ? Infinity : dayOf(time) + def.validityDays;
}

export function makeWorker(
  id: number,
  name: string,
  role: Role,
  trait: TraitId,
  opts: { isPlayer?: boolean; time?: number } = {},
): Worker {
  const info = ROLE_INFO[role];
  const xp = blankXp(1);
  const lvl = info.baseLevel;
  xp.framing = xpForLevel(role === "labourer" ? 1 : Math.max(1, lvl - 2));
  xp.boardHanging = xpForLevel(role === "labourer" ? 1 : lvl);
  xp.taping = xpForLevel(role === "labourer" ? 1 : Math.max(1, lvl - 3));
  xp.logistics = xpForLevel(Math.max(1, Math.round(lvl / 2)));
  xp.safety = xpForLevel(Math.max(1, Math.round(lvl / 2)));
  xp.supervision = xpForLevel(role === "foreman" ? 12 : role === "journeyperson" ? 5 : 1);
  const w: Worker = {
    id,
    name,
    isPlayer: opts.isPlayer ?? false,
    role,
    trait,
    xp,
    fatigue: 0,
    certs: {},
    task: "idle",
    wagePerHour: opts.isPlayer ? 0 : info.wage,
    record: [],
  };
  const time = opts.time ?? 0;
  grantCert(w, "awareness", time);
  grantCert(w, "whmis", time);
  if (role !== "labourer") grantCert(w, "workingAtHeights", time);
  if (role === "journeyperson" || role === "foreman") grantCert(w, "tradeCert", time);
  if (role === "foreman") grantCert(w, "supervisor", time);
  return w;
}

const RESIDENTIAL_LABELS = ["Basement finish", "Garage conversion", "Home addition", "Duplex conversion", "Cottage build"];
const MID_COMMERCIAL_LABELS = [
  "Townhouse block",
  "Retail unit fit-out",
  "Restaurant build-out",
  "Clinic rooms",
  "Office floor reno",
  "School portables",
];
const BIG_COMMERCIAL_LABELS = [
  "Mid-rise floor package",
  "Hotel floor package",
  "Warehouse offices",
  "Arena dressing rooms",
  "Long-term care wing",
];

const round2 = (n: number): number => Math.round(n * 100) / 100;

export function generateTenders(state: GameState, rng: Rng, count = 3): Tender[] {
  const tenders: Tender[] = [];
  for (let i = 0; i < count; i++) {
    // Every tender comes from a GC, and the size of the work it offers is
    // gated by your standing with that GC — not your global reputation.
    const gc = rng.pick(GCS);
    const rep = gcRepOf(state, gc.id);
    const roll = rng.next();
    let kind: Tender["kind"] = "residential";
    let sqft = rng.int(8, 26) * 100;
    let label = rng.pick(RESIDENTIAL_LABELS);
    const big = (): void => {
      kind = "commercial";
      sqft = rng.int(15, 42) * 1000;
      label = rng.pick(BIG_COMMERCIAL_LABELS);
    };
    const mid = (): void => {
      kind = "commercial";
      sqft = rng.int(45, 95) * 100;
      label = rng.pick(MID_COMMERCIAL_LABELS);
    };
    if (gc.specialty === "residential") {
      // A home builder stays with houses; a strong standing earns the odd
      // small commercial package.
      if (rep >= 8 && roll > 0.55) mid();
    } else if (gc.specialty === "commercial") {
      if (rep >= 8 && roll > 0.55) big();
      else if (rep >= 3) mid();
      else {
        // Even a new sub gets small commercial scraps from a commercial GC.
        kind = "commercial";
        sqft = rng.int(30, 60) * 100;
        label = rng.pick(MID_COMMERCIAL_LABELS);
      }
    } else {
      // Mixed builders follow the classic ladder.
      if (rep >= 8 && roll > 0.55) big();
      else if (rep >= 3 && roll > 0.3) mid();
    }
    tenders.push({
      id: state.nextId++,
      name: `${label}, ${rng.pick(SITE_NAMES)}`,
      kind,
      totalSqFt: sqft,
      ceilingShare: kind === "residential" ? round2(0.25 + rng.next() * 0.2) : round2(0.25 + rng.next() * 0.15),
      estimatedCost: estimateCost(sqft),
      quirk: rng.pick(SITE_QUIRKS),
      gcId: gc.id,
      gcName: gc.name,
    });
  }
  return tenders;
}

export function projectFromTender(t: Tender, contractValue: number): Project {
  return {
    name: t.name,
    kind: t.kind,
    totalSqFt: t.totalSqFt,
    ceilingShare: t.ceilingShare,
    hungWalls: 0,
    hungCeilings: 0,
    taped: 0,
    framed: 0,
    inspectedFramed: 0,
    inspectedHung: 0,
    inspectionsFailed: 0,
    gcId: t.gcId,
    gcName: t.gcName,
    payDelta: t.gcId ? (gcById(t.gcId)?.payDelta ?? 0) : 0,
    contractValue: Math.round(contractValue),
    billedTenths: 0,
    stopWorkUntil: 0,
    quirk: t.quirk,
    completed: false,
    incidents: 0,
  };
}

export function newGame(opts: NewGameOptions): GameState {
  const seed = opts.seed ?? Math.floor(Math.random() * 2 ** 31);
  const rng = createRng(seed);
  const time = 6 * 60 + 30; // Day 1, 06:30
  const player = makeWorker(1, opts.playerName || "You", "foreman", opts.trait, { isPlayer: true, time });
  player.xp.framing = xpForLevel(10);
  player.xp.boardHanging = xpForLevel(12);
  player.xp.taping = xpForLevel(8);
  player.xp.supervision = xpForLevel(6);
  player.xp.estimating = xpForLevel(5);
  player.xp.bidding = xpForLevel(3);

  const apprentice = makeWorker(2, rng.pick(FIRST_NAMES.slice(0, 10)), "apprentice", "passionate", { time });
  // The trap from the design doc: an apprentice whose Working at Heights card expires early on.
  apprentice.certs.workingAtHeights = 6;
  const labourer = makeWorker(3, rng.pick(FIRST_NAMES.slice(10)), "labourer", "bullHeaded", { time });

  const state: GameState = {
    version: 1,
    seed,
    rngState: 0,
    time,
    cash: 6000,
    reputation: 0,
    companyName: opts.companyName || "Your Drywall Co.",
    workers: [player, apprentice, labourer],
    project: null,
    tenders: [],
    boardsYard: 30,
    boardsFloor: 10,
    lumberYard: 6,
    lumberFloor: 2,
    orders: [],
    supplier: { stock: 2000, basePrice: 16, leadHours: 8, lumberStock: 300, lumberBasePrice: LUMBER_BASE_PRICE },
    receivables: [],
    log: [],
    nextId: 10,
    lastIncidentTime: 0,
    lastSavedReal: Date.now(),
  };

  const starter: Tender = {
    id: state.nextId++,
    name: "Basement finish, Riverside",
    kind: "residential",
    totalSqFt: 2400,
    ceilingShare: 0.35,
    estimatedCost: estimateCost(2400),
    quirk: SITE_QUIRKS[0],
    gcId: "cornerstone",
    gcName: gcById("cornerstone").name,
  };
  state.project = projectFromTender(starter, starter.estimatedCost * 1.15);
  player.task = "frameWalls";
  apprentice.task = "frameWalls";
  labourer.task = "stockFloors";
  state.tenders = generateTenders(state, rng);
  state.rngState = rng.state();
  const starterPayDays = Math.max(1, RESIDENTIAL_PAYMENT_DAYS + (state.project.payDelta ?? 0));
  state.log.push({
    time,
    kind: "info",
    title: "First job awarded",
    body: `${state.project.name}: ${starter.totalSqFt.toLocaleString()} sq ft at $${state.project.contractValue.toLocaleString()}. ${starter.gcName} pays ${starterPayDays} days after completion, with no holdback.`,
  });
  return state;
}

export const allCertIds = (): CertId[] => CERTS.map((c) => c.id);
