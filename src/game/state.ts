import { CERTS, FIRST_NAMES, ROLE_INFO, SITE_NAMES, SITE_QUIRKS, certById } from "./content";
import { createRng, type Rng } from "./rng";
import { blankXp, xpForLevel } from "./skills";
import { dayOf } from "./clock";
import type { CertId, GameState, Margin, Project, Role, Tender, TraitId, Worker } from "./types";

export const MATERIAL_COST_PER_SQFT = 0.7;
export const LABOUR_COST_PER_SQFT = 1.15;

export const MARGINS: Record<Margin, { label: string; markup: number; winChance: number }> = {
  tight: { label: "Tight (5%)", markup: 0.05, winChance: 0.8 },
  fair: { label: "Fair (15%)", markup: 0.15, winChance: 0.55 },
  rich: { label: "Rich (30%)", markup: 0.3, winChance: 0.3 },
};

export const estimateCost = (sqft: number): number =>
  Math.round(sqft * (MATERIAL_COST_PER_SQFT + LABOUR_COST_PER_SQFT));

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

export function generateTenders(state: GameState, rng: Rng, count = 3): Tender[] {
  const tenders: Tender[] = [];
  for (let i = 0; i < count; i++) {
    const roll = rng.next();
    let kind: Tender["kind"] = "residential";
    let sqft = rng.int(8, 24) * 100;
    let label = "Basement finish";
    if (state.reputation >= 8 && roll > 0.55) {
      kind = "commercial";
      sqft = rng.int(15, 40) * 1000;
      label = "Mid-rise floor package";
    } else if (state.reputation >= 3 && roll > 0.3) {
      kind = "commercial";
      sqft = rng.int(50, 90) * 100;
      label = "Townhouse block";
    }
    tenders.push({
      id: state.nextId++,
      name: `${label}, ${rng.pick(SITE_NAMES)}`,
      kind,
      totalSqFt: sqft,
      ceilingShare: kind === "residential" ? 0.35 : 0.3,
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
    orders: [],
    supplier: { stock: 800, basePrice: 16, leadHours: 24 },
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
  player.task = "hangWalls";
  apprentice.task = "tape";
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
