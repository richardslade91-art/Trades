import { CERTS, FIRST_NAMES, ROLE_INFO, SITE_NAMES, SITE_QUIRKS, certById } from "./content";
import { createRng, type Rng } from "./rng";
import { blankXp, xpForLevel } from "./skills";
import { dayOf } from "./clock";
import type { CertId, GameState, Margin, Project, Role, Tender, TraitId, Worker } from "./types";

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
    const roll = rng.next();
    let kind: Tender["kind"] = "residential";
    let sqft = rng.int(8, 26) * 100;
    let label = rng.pick(RESIDENTIAL_LABELS);
    if (state.reputation >= 8 && roll > 0.55) {
      kind = "commercial";
      sqft = rng.int(15, 42) * 1000;
      label = rng.pick(BIG_COMMERCIAL_LABELS);
    } else if (state.reputation >= 3 && roll > 0.3) {
      kind = "commercial";
      sqft = rng.int(45, 95) * 100;
      label = rng.pick(MID_COMMERCIAL_LABELS);
    }
    tenders.push({
      id: state.nextId++,
      name: `${label}, ${rng.pick(SITE_NAMES)}`,
      kind,
      totalSqFt: sqft,
      ceilingShare: kind === "residential" ? round2(0.25 + rng.next() * 0.2) : round2(0.25 + rng.next() * 0.15),
      estimatedCost: estimateCost(sqft),
      quirk: rng.pick(SITE_QUIRKS),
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
  };
  state.project = projectFromTender(starter, starter.estimatedCost * 1.15);
  player.task = "frameWalls";
  apprentice.task = "frameWalls";
  labourer.task = "stockFloors";
  state.tenders = generateTenders(state, rng);
  state.rngState = rng.state();
  state.log.push({
    time,
    kind: "info",
    title: "First job awarded",
    body: `${state.project.name}: ${starter.totalSqFt.toLocaleString()} sq ft at $${state.project.contractValue.toLocaleString()}. Residential work is paid ${3} days after completion, with no holdback.`,
  });
  return state;
}

export const allCertIds = (): CertId[] => CERTS.map((c) => c.id);
