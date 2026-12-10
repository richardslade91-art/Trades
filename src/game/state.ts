import { CERTS, FIRST_NAMES, GCS, RESIDENTIAL_PAYMENT_DAYS, ROLE_INFO, SCENARIO_BACKGROUNDS, SITE_NAMES, SITE_QUIRKS, backgroundById, certById, gcById, scenarioById, seasonOfDay, traitById, type TraitDef } from "./content";
import { createRng, type Rng } from "./rng";
import { blankXp, xpForLevel } from "./skills";
import { dayOf } from "./clock";
import type { BackgroundId, CertId, City, Development, Difficulty, Economy, EconomyPhase, GameState, GcId, GigArchetype, GigInfo, GigPhase, HistoryEntry, LedgerEntry, Margin, PersonalFinances, PersonState, Plot, Project, Role, Tender, TraitId, TraitStage, Truck, Worker } from "./types";

export const MATERIAL_COST_PER_SQFT = 1.5;
export const LABOUR_COST_PER_SQFT = 1.65;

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
  // Spending draws on the line: the constraint is cash − cost ≥ −limit,
  // the same math the bankruptcy check uses. (The earlier form added
  // creditAvailable to cash, double-counting the debt — once cash went
  // negative, the firm was wrongly refused purchases it still had
  // room for, starving sites mid-trough. Found by the v1.1 autopilot.)
  state.cash + creditLimitFor(state.reputation) >= cost;

/**
 * Per-GC reputation. state.reputation remains the headline number, so
 * everything keyed off it (credit limit, tender tiers elsewhere,
 * hiring) keeps working — but since v1.9 it is derived as the
 * midpoint of the mean and the best standing:
 * headline = round((mean + best) / 2). A builder who goes deep with
 * one GC (the focus path) climbs at a fair pace instead of being
 * dragged by the average; a spread builder is unchanged, because
 * mean == best when all four standings are equal. The headline can
 * never exceed the best standing nor fall below the mean. A GC with
 * no recorded standing reads as the global reputation, which is how
 * pre-v0.6 saves migrate; the headline is re-derived on load, so a
 * focused veteran's reputation may rise when an old save is first
 * opened under v1.9.
 */
export const gcRepOf = (state: GameState, id: GcId): number => state.gcRep?.[id] ?? state.reputation;

export const syncReputation = (state: GameState): void => {
  const vals = GCS.map((g) => gcRepOf(state, g.id));
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  const best = Math.max(...vals);
  state.reputation = Math.round((mean + best) / 2);
};

export const adjustGcRep = (state: GameState, id: GcId | undefined, delta: number): void => {
  if (id === undefined) {
    // A headline-only adjustment (v1.9 reconciliation): once per-GC
    // standings exist, the headline is derived, so a bare mutation
    // would be silently erased by the next per-GC sync. Apply the
    // delta to every standing instead — the derived headline then
    // moves by exactly the delta (subject to the zero floor).
    // With no standings recorded yet, mutate the headline directly,
    // as before.
    if (!state.gcRep) {
      state.reputation = Math.max(0, state.reputation + delta);
      return;
    }
    for (const g of GCS) state.gcRep[g.id] = Math.max(0, gcRepOf(state, g.id) + delta);
    syncReputation(state);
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

/**
 * Combined trait modifiers. The primary trait applies at full strength;
 * the minor trait bends every multiplier halfway toward its own value
 * and adds its flat bonuses at half. With no minor, this is exactly the
 * primary trait — so pre-v0.9 behaviour is unchanged.
 */
export interface TraitMods {
  xpMult: number;
  rateMult: number;
  riskMult: number;
  crewFatigueMult: number;
  bidBonus: number;
  marginBonus: number;
}

export function traitModsFor(primary?: TraitId, minor?: TraitId): TraitMods {
  const p = primary ? traitById(primary) : undefined;
  const m = minor ? traitById(minor) : undefined;
  const mult = (f: (t: TraitDef) => number): number => {
    const pv = p ? f(p) : 1;
    return m ? pv * (1 + (f(m) - 1) * 0.5) : pv;
  };
  return {
    xpMult: mult((t) => t.xpMult),
    rateMult: mult((t) => t.rateMult),
    riskMult: mult((t) => t.riskMult),
    crewFatigueMult: mult((t) => t.crewFatigueMult),
    bidBonus: (p?.bidBonus ?? 0) + (m?.bidBonus ?? 0) * 0.5,
    marginBonus: (p?.marginBonus ?? 0) + (m?.marginBonus ?? 0) * 0.5,
  };
}

/** Character-development stage (v1.6). Pre-v1.6 saves carry no
 * stage: their creation-picked traits stand, so they read "set". */
export const traitStageOf = (s: GameState): TraitStage => s.traitStage ?? "set";

/**
 * The mods the player actually works under, by development stage:
 * - "developing": the background trait only, at MINOR (half) strength
 *   — the character is still just leaning that way;
 * - "primary": the set primary trait at full strength, no minor yet;
 * - "set": primary + minor, the classic blend.
 * An explicit-trait start (tests, retirement) is born "set", so its
 * behaviour is exactly the pre-v1.6 blend.
 */
export function playerTraitMods(state: GameState): TraitMods {
  const player = state.workers.find((w) => w.isPlayer);
  const primary = state.playerTrait ?? player?.trait;
  const stage = traitStageOf(state);
  if (stage === "developing") return traitModsFor(undefined, primary);
  if (stage === "primary") return traitModsFor(primary, undefined);
  return traitModsFor(primary, state.playerTraitMinor);
}

/** The mods a worker actually works under: hired hands use their own
 * trait at full strength; the player uses the staged build above. */
export const workerTraitMods = (state: GameState, w: Worker): TraitMods =>
  w.isPlayer ? playerTraitMods(state) : traitModsFor(w.trait);

/* ---------- Trait signals (v1.6) ---------- */

/** The background's signal seed: the head start a lean gets before
 * play starts speaking for itself. Also the tie-break anchor. */
export const BACKGROUND_SIGNAL_SEED = 4;

/**
 * Record play speaking: `n` points toward `trait` for whichever
 * trait sets next. Signals only accumulate while a trait is still
 * developing (stage !== "set"); a finished character doesn't drift
 * on this track (the older driftCheck system is separate).
 */
export function bumpSignal(state: GameState, trait: TraitId, n: number): void {
  if (traitStageOf(state) === "set") return;
  const signals = (state.traitSignals ??= {});
  signals[trait] = (signals[trait] ?? 0) + n;
}

/**
 * The trait the signals currently favour. Ties go to the background
 * trait — where you came from is the default story. `exclude` skips
 * a trait entirely (the secondary never repeats the primary).
 * Returns undefined when nothing has been signalled.
 */
export function argmaxSignal(state: GameState, exclude?: TraitId): TraitId | undefined {
  const signals = state.traitSignals ?? {};
  let best: TraitId | undefined;
  let bestVal = 0;
  for (const [id, v] of Object.entries(signals)) {
    const trait = id as TraitId;
    if (trait === exclude || v <= 0) continue;
    if (v > bestVal || (v === bestVal && state.background && trait === backgroundById(state.background).trait)) {
      best = trait;
      bestVal = v;
    }
  }
  return best;
}

/** The trait the character is visibly leaning toward right now —
 * what the character sheet shows while a trait is developing. */
export const leaningTrait = (state: GameState): TraitId | undefined =>
  argmaxSignal(state, traitStageOf(state) === "primary" ? (state.playerTrait ?? undefined) : undefined);

/** Career stage accessor: anything but an explicit prologue is an owner. */
export const careerStageOf = (s: GameState): "labourer" | "owner" => s.careerStage ?? "owner";

/**
 * The hidden liability risk score (v1.1), 0 to 100, lazy-initialized so
 * pre-v1.1 saves read as a clean 0. It is never shown as a number: the
 * player feels it through insurance premiums, GC scrutiny, audits and
 * — at the top of the scale — a Ministry investigation.
 */
export const riskOf = (s: GameState): number =>
  Math.min(100, Math.max(0, s.riskScore ?? 0));

/** Move the risk score, clamped to 0..100. Returns the new value. */
export function addRisk(s: GameState, delta: number): number {
  s.riskScore = Math.min(100, Math.max(0, riskOf(s) + delta));
  return s.riskScore;
}

/* ---------- People & ledgers (v1.4) ---------- */

const defaultPeople = (): Record<string, PersonState> => ({
  bev: { company: "Interiors Plus", opinion: 25 },
  brent: { company: "QuickHang Bros", opinion: -5 },
  dana: { company: "Harbourline", opinion: 5 },
  gord: { company: "Supplier", opinion: 10 },
});

/**
 * The named people of the world, lazy-created so pre-v1.4 saves
 * grow the layer on first touch. Opinions start where the story
 * spine puts them: Bev warm, Brent cool, Dana neutral, Gord mild.
 */
export const peopleOf = (s: GameState): Record<string, PersonState> => (s.people ??= defaultPeople());

/** The remembered moments behind the opinions, by person id. */
export const ledgerOf = (s: GameState): Record<string, LedgerEntry[]> => (s.ledger ??= {});

/**
 * Move a person's opinion of you, clamped to −100..100, and write
 * the moment into their ledger (capped at the 10 most recent).
 * Returns the new opinion.
 */
export function adjustOpinion(s: GameState, who: string, delta: number, reason: string): number {
  const people = peopleOf(s);
  const person = people[who];
  if (!person) return 0;
  person.opinion = Math.min(100, Math.max(-100, person.opinion + delta));
  const ledger = ledgerOf(s);
  const entries = (ledger[who] ??= []);
  entries.push({ day: dayOf(s.time), delta, reason });
  if (entries.length > 10) entries.splice(0, entries.length - 10);
  return person.opinion;
}

/** Append a line to the permanent work record. */
export function addHistory(state: GameState, entry: Omit<HistoryEntry, "day">): void {
  if (!state.history) state.history = [];
  state.history.push({ day: dayOf(state.time), ...entry });
  if (state.history.length > 300) state.history.splice(0, state.history.length - 300);
}

/* ---------- Trades Life accessors (v1.3) ---------- */

/**
 * The player's personal finances, lazy-created so pre-v1.3 saves pick
 * the layer up untouched. Only meaningful in the owner stage: the
 * prologue runs on a single wallet (state.cash) and the budget never
 * runs there. Starts with $800 and a standard life.
 */
export const personalOf = (s: GameState): PersonalFinances =>
  (s.personal ??= { cash: 800, lifestyle: "standard", leanLock: false, lastBudgetDay: 0 });

/** The player's truck, lazy-created: no truck, sound condition. */
export const truckOf = (s: GameState): Truck => (s.truck ??= { tier: 0, condition: 100 });

/** Body wear, 0..100. */
export const bodyOf = (s: GameState): number =>
  Math.min(100, Math.max(0, s.bodyWear ?? 0));

/** Home balance, 0..100; a fresh career starts supported at 70. */
export const homeOf = (s: GameState): number =>
  Math.min(100, Math.max(0, s.homeBalance ?? 70));

/** The economy cycle, lazy-created in the opening steady phase. */
export const economyOf = (s: GameState): Economy =>
  (s.economy ??= { phase: "steady", sinceDay: 0 });

/**
 * Learning speed from the home front: a supported home (>= 65) teaches
 * at ×1.05; a strained one (<= 30) drags learning to ×0.92. Applied
 * only to the player's own XP awards.
 */
export const homeXpMult = (s: GameState): number => {
  const h = homeOf(s);
  return h >= 65 ? 1.05 : h <= 30 ? 0.92 : 1;
};

/**
 * The player's field-rate multiplier from the truck: a reliable truck
 * (tier 2+) is worth ×1.05; a truck in the shop costs ×0.8 until it
 * comes back. Player only.
 */
export const truckRateMult = (s: GameState): number => {
  if (s.truckDownUntil !== undefined && s.truckDownUntil > s.time) return 0.8;
  return truckOf(s).tier >= 2 ? 1.05 : 1;
};

/**
 * The player's fatigue-gain multiplier from the commute: any truck at
 * all softens it (×0.85); no truck grinds (×1.08). Player only.
 */
export const truckFatigueMult = (s: GameState): number =>
  truckOf(s).tier >= 1 ? 0.85 : 1.08;

/** Bid win-chance delta from the economy phase (applied inside
 * winChance, so the bids tab and the bid roll agree). */
export const economyWinDelta = (s: GameState): number => {
  const phase: EconomyPhase = economyOf(s).phase;
  return phase === "boom" ? -0.05 : phase === "slowdown" ? 0.08 : phase === "growth" ? 0.02 : 0;
};

/** Prologue pacing: hours logged and savings needed to register a business. */
export const REGISTER_HOURS = 40;
export const REGISTER_CASH = 1200;
/** Completed gigs a scout wants to see before the first interview. */
export const INTERVIEW_GIGS = 3;

/** Unlock a learning card. Returns true only the first time. */
export function unlockCard(state: GameState, id: string): boolean {
  if (!state.unlockedCards) state.unlockedCards = [];
  if (state.unlockedCards.includes(id)) return false;
  state.unlockedCards.push(id);
  return true;
}

/** Union labour costs more and trains better; open shop is the baseline. */
export const UNION_WAGE_MULT = 1.25;
export const UNION_DUES_PER_WORKER_DAY = 2;
export const labourModelOf = (state: GameState): "open" | "union" => state.labourModel ?? "open";

/**
 * The live project list. `state.projects` is the source of truth; the
 * legacy `state.project` field is only read here, as a fallback for
 * states that predate the list (deserialize migrates saves properly).
 */
export const projectsOf = (s: GameState): Project[] => s.projects ?? (s.project ? [s.project] : []);

export const activeProjects = (s: GameState): Project[] => projectsOf(s).filter((p) => !p.completed);

/** Ensure the mutable list exists (migrating the legacy field) and return it. */
export function ensureProjects(s: GameState): Project[] {
  if (!s.projects) s.projects = s.project ? [s.project] : [];
  for (const p of s.projects) {
    if (!p.id) p.id = `p${(s.projectCounter = (s.projectCounter ?? 0) + 1)}`;
  }
  return s.projects;
}

/** The project a worker is working on: their assignment, or the first active job. */
export const workerProject = (s: GameState, w: Worker): Project | null => {
  const act = activeProjects(s);
  return act.find((p) => p.id === w.projectId) ?? act[0] ?? null;
};

/**
 * Management tiers. Reputation grows the firm: more project slots, an
 * office (and its overhead), and eventually the right to run work like
 * a general contractor. Each project manager adds a slot, up to +2.
 */
export interface TierDef {
  name: string;
  minRep: number;
  slots: number;
}

export const TIERS: TierDef[] = [
  { name: "Owner-operator", minRep: 0, slots: 1 },
  { name: "Small contractor", minRep: 5, slots: 2 },
  { name: "Established contractor", minRep: 12, slots: 3 },
  { name: "General contractor", minRep: 20, slots: 4 },
];

export const tierOf = (s: GameState): TierDef => {
  let tier = TIERS[0];
  for (const t of TIERS) if (s.reputation >= t.minRep) tier = t;
  return tier;
};

export const tierIndexOf = (s: GameState): number => TIERS.indexOf(tierOf(s));

export const maxProjects = (s: GameState): number =>
  tierOf(s).slots + Math.min(2, s.workers.filter((w) => w.role === "pm").length);

/** Daily office rent/admin once the firm has an office (tier 2+). */
export const OFFICE_OVERHEAD_PER_DAY = 25;

/**
 * Difficulty, chosen at creation. Apprentice softens the trade's sharp
 * edges (fewer incidents, patient payers, a bankruptcy that can't touch
 * your restart stake); Red Seal leans everything the other way — the
 * margins are thinner, the terms stricter, and the record is forever.
 */
export interface DifficultyDef {
  /** Multiplier on incident risk. */
  incidentMult: number;
  /** Days added to every payment's due date (negative pays sooner). */
  payGraceDays: number;
  /** Flat adjustment to every bid's win chance. */
  winChanceDelta: number;
  /** Cash the firm restarts with after a bankruptcy. */
  bankruptcyCash: number;
}

export const DIFFICULTIES: Record<Difficulty, DifficultyDef> = {
  apprentice: { incidentMult: 0.6, payGraceDays: 5, winChanceDelta: 0, bankruptcyCash: 2500 },
  journeyperson: { incidentMult: 1, payGraceDays: 0, winChanceDelta: 0, bankruptcyCash: 1500 },
  redseal: { incidentMult: 1.3, payGraceDays: -3, winChanceDelta: -0.05, bankruptcyCash: 1500 },
};

export const difficultyOf = (s: GameState): DifficultyDef => DIFFICULTIES[s.difficulty ?? "journeyperson"];

export interface NewGameOptions {
  playerName: string;
  companyName: string;
  /** Explicit primary trait for a formed character (retirement,
   * tests): a start that passes one is born fully "set", with the
   * classic primary + minor blend from day one. Regular creation
   * passes a background instead and develops its traits in play. */
  trait?: TraitId;
  /** Minor trait at half strength. Absent means no minor trait. */
  traitMinor?: TraitId;
  /** How the player got into the trades (v1.6): seeds the
   * developing lean, its signal head start and one small bonus.
   * Ignored when `trait` is given; defaults per scenario, else
   * "shop". */
  background?: BackgroundId;
  seed?: number;
  /** Scenario id to start in, or undefined for the open-ended sandbox. */
  scenarioId?: string;
  /** Start in the career prologue: a lone labourer with $400, working
   * gigs toward an interview, a sponsor and business registration. */
  careerStart?: boolean;
  /** Difficulty mode. Absent means journeyperson (standard). */
  difficulty?: Difficulty;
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

/**
 * The certification rank a worker has actually earned (v1.8).
 * Certifications are bled for, never picked: the rank is derived
 * from the cards currently held, and an expired trade certificate
 * doesn't count — the rank falls back until the card is current
 * again. Time is a parameter because validity is judged against
 * the game clock (the same certValid helper the sim uses).
 */
export const certificationRank = (w: Worker, time: number): "Apprentice" | "Journeyperson" | "Red Seal" =>
  certValid(w, "redSeal", time) ? "Red Seal" : certValid(w, "tradeCert", time) ? "Journeyperson" : "Apprentice";

export function grantCert(w: Worker, cert: CertId, time: number): void {
  const def = certById(cert);
  w.certs[cert] = def.validityDays === Infinity ? Infinity : dayOf(time) + def.validityDays;
}

export function makeWorker(
  id: number,
  name: string,
  role: Role,
  trait: TraitId,
  opts: { isPlayer?: boolean; time?: number; loyalty?: number } = {},
): Worker {
  const info = ROLE_INFO[role];
  const xp = blankXp(1);
  const lvl = info.baseLevel;
  xp.framing = xpForLevel(role === "labourer" ? 1 : Math.max(1, lvl - 2));
  xp.layout = xpForLevel(role === "labourer" ? 1 : Math.max(1, lvl - 2));
  xp.boardHanging = xpForLevel(role === "labourer" ? 1 : lvl);
  xp.taping = xpForLevel(role === "labourer" ? 1 : Math.max(1, lvl - 3));
  xp.insulation = xpForLevel(role === "labourer" ? 1 : Math.max(1, lvl - 3));
  xp.negotiation = xpForLevel(role === "foreman" || role === "pm" ? Math.max(1, lvl - 2) : 1);
  xp.logistics = xpForLevel(Math.max(1, Math.round(lvl / 2)));
  xp.safety = xpForLevel(Math.max(1, Math.round(lvl / 2)));
  xp.supervision = xpForLevel(role === "foreman" || role === "pm" ? 12 : role === "journeyperson" ? 5 : 1);
  const w: Worker = {
    id,
    name,
    isPlayer: opts.isPlayer ?? false,
    role,
    trait,
    // Loyalty starts in the 55–84 band. Callers with an rng (hiring) pass
    // an explicit roll; otherwise a stable hash of the worker keeps the
    // value deterministic without threading rng through every call site.
    loyalty: opts.loyalty ?? 55 + ((id * 37 + name.length * 13) % 30),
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

/* ---------- Plots & the city (v1.0) ---------- */

/**
 * Roll the ground under a job. Deterministic from the rng stream, so a
 * seed always digs the same dirt. Distributions lean boring — most
 * plots are unremarkable — with a long tail of trouble: a former gas
 * station (8%), shallow bedrock (20%), a high water table (25%).
 */
export function generatePlot(rng: Rng, kind: "residential" | "commercial"): Plot {
  const slopeRoll = rng.next();
  // House lots sit in treed subdivisions more often than commercial pads.
  const trees = rng.next() < (kind === "residential" ? 0.25 : 0.35) ? 0 : rng.int(1, 14);
  const soilRoll = rng.next();
  const bedrockRoll = rng.next();
  const useRoll = rng.next();
  const pastUse: Plot["pastUse"] =
    useRoll < 0.08 ? "gasStation" : useRoll < 0.45 ? "greenfield" : useRoll < 0.75 ? "farmland" : "demolished";
  return {
    seed: Math.floor(rng.next() * 2 ** 31),
    slope: slopeRoll < 0.5 ? "flat" : slopeRoll < 0.8 ? "gentle" : "steep",
    trees,
    protectedTrees: trees > 0 && rng.chance(0.3) ? rng.int(1, Math.min(3, trees)) : 0,
    soil: soilRoll < 0.3 ? "clay" : soilRoll < 0.55 ? "sand" : soilRoll < 0.8 ? "till" : "silt",
    bedrock: bedrockRoll < 0.2 ? "shallow" : bedrockRoll < 0.55 ? "deep" : "none",
    water: rng.chance(0.25) ? "high" : "low",
    pastUse,
    servicesRisk: rng.chance(pastUse === "demolished" || pastUse === "gasStation" ? 0.45 : 0.15),
    investigated: false,
  };
}

/**
 * What the ground does to the price. Difficult dirt costs more to build
 * on whether or not anyone has looked at it — an uninvestigated plot
 * carries the same factor, priced blind. That's the gamble.
 */
export const plotCostFactor = (plot: Plot | undefined): number => {
  if (!plot) return 1;
  return (
    1 +
    (plot.slope === "steep" ? 0.06 : plot.slope === "gentle" ? 0.02 : 0) +
    (plot.bedrock === "shallow" ? 0.05 : 0) +
    (plot.water === "high" ? 0.04 : 0) +
    (plot.pastUse === "gasStation" ? 0.07 : plot.pastUse === "demolished" ? 0.03 : 0) +
    plot.protectedTrees * 0.01
  );
};

const defaultCity = (): City => ({
  name: "New Halston",
  population: 900,
  housing: 55,
  jobs: 50,
  power: 60,
  water: 60,
  buildings: [],
});

/** The city, created lazily so pre-v1.0 saves grow one on first touch. */
export const cityOf = (s: GameState): City => (s.city ??= defaultCity());

/* ---------- Towns (v1.5) ---------- */

/** Commercial work in Port Sable smells of salt water: the harbour
 * economy puts its own kind of mid-size work out to tender. */
export const PORT_LABELS = [
  "Cannery offices",
  "Harbour warehouse refit",
  "Fish plant upgrade",
  "Marina lodge",
  "Ferry terminal rooms",
];

/** The town the firm is working out of. Absent means Halston —
 * every pre-v1.5 save stays exactly where it was. */
export const townOf = (s: GameState): "halston" | "portsable" => s.activeTown ?? "halston";

/** Port Sable, created lazily: a smaller harbour town, wet ground
 * and steady work, an hour down the coast from Halston. */
export const portCityOf = (s: GameState): City =>
  (s.portCity ??= {
    name: "Port Sable",
    population: 620,
    housing: 48,
    jobs: 42,
    power: 55,
    water: 70,
    buildings: [],
    amenities: [],
  });

/** The city of the town you're working out of: needs, buildings
 * and amenities all read from here. */
export const activeCity = (s: GameState): City => (townOf(s) === "portsable" ? portCityOf(s) : cityOf(s));

/** The city a project belongs to — completions move the meters of
 * the town the job was in, not the town you happen to be visiting. */
export const cityForProject = (s: GameState, p: Project): City =>
  p.town === "portsable" ? portCityOf(s) : cityOf(s);

/* ---------- Legacy & prestige (v1.5) ---------- */

/** Legacy score: what the towns remember. Never decreases. */
export const legacyOf = (s: GameState): number => s.legacyScore ?? 0;

/**
 * The retirement dividend: +2% crew output per retirement, capped
 * at +10%. Exactly 1.0 for a first career, so unretired games —
 * including every old save — play identically.
 */
export const prestigeMult = (s: GameState): number =>
  1 + Math.min(0.1, 0.02 * (s.prestige?.retirements ?? 0));

export function generateTenders(state: GameState, rng: Rng, count = 3): Tender[] {
  const town = townOf(state);
  // Commercial labels follow the town: Port Sable's harbour economy
  // offers its own mid-size work; Halston's pools are unchanged.
  const midLabel = (): string => rng.pick(town === "portsable" ? PORT_LABELS : MID_COMMERCIAL_LABELS);
  const bigLabel = (): string => rng.pick(town === "portsable" ? PORT_LABELS : BIG_COMMERCIAL_LABELS);
  // Winter thins the plan room: fewer owners put work out in the slow season.
  if (seasonOfDay(dayOf(state.time)) === "Winter") count = Math.max(2, Math.floor(count * 0.75));
  // The economy moves the plan room too (v1.3): a boom floods it, a
  // slowdown starves it. Steady and growth leave the count alone.
  const phase = economyOf(state).phase;
  if (phase === "boom") count += 1;
  else if (phase === "slowdown") count = Math.max(2, count - 1);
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
      label = bigLabel();
    };
    const mid = (): void => {
      kind = "commercial";
      sqft = rng.int(45, 95) * 100;
      label = midLabel();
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
        label = midLabel();
      }
    } else {
      // Mixed builders follow the classic ladder.
      if (rep >= 8 && roll > 0.55) big();
      else if (rep >= 3 && roll > 0.3) mid();
    }
    // The city's needs steer the plan room: whichever of housing or
    // jobs is lagging pulls tenders toward its kind of work. The GC
    // offering the tender (and its tier gates above) doesn't change —
    // only the shape of the job does.
    const city = activeCity(state);
    if (city.housing <= city.jobs) {
      if (rng.chance(0.5)) {
        kind = "residential";
        sqft = rng.int(8, 26) * 100;
        label = rng.pick(RESIDENTIAL_LABELS);
      }
    } else if (rng.chance(0.4)) {
      kind = "commercial";
      sqft = rng.int(45, 95) * 100;
      label = midLabel();
    }
    // Every tender sits on a plot of ground, and the estimate prices
    // that ground in (see plotCostFactor) — investigated or not.
    const plot = generatePlot(rng, kind);
    // Brent of QuickHang sets the tone of the rival field (v1.4):
    // a Brent who hates you has the whole field bidding meaner,
    // and a friendly one eases the pressure off.
    let pressure = round2(rng.next() * 0.15);
    const brentOpinion = peopleOf(state).brent?.opinion ?? -5;
    if (brentOpinion <= -40) pressure = Math.min(0.18, round2(pressure + 0.03));
    else if (brentOpinion >= 20) pressure = Math.max(0, round2(pressure - 0.03));
    tenders.push({
      id: state.nextId++,
      name: `${label}, ${rng.pick(SITE_NAMES)}`,
      kind,
      totalSqFt: sqft,
      ceilingShare: kind === "residential" ? round2(0.25 + rng.next() * 0.2) : round2(0.25 + rng.next() * 0.15),
      estimatedCost: Math.round(estimateCost(sqft) * plotCostFactor(plot)),
      quirk: rng.pick(SITE_QUIRKS),
      plot,
      town,
      gcId: gc.id,
      gcName: gc.name,
      rivalPressure: pressure,
      // The COR-gated GCs (v1.4) only put their biggest work out
      // to certified firms.
      requiresCor:
        kind === "commercial" && sqft >= 15000 && (gc.id === "trueNorth" || gc.id === "harbourline")
          ? true
          : undefined,
    });
  }
  return tenders;
}

/* ---------- The Juggle, Slice 1 (v1.13): partial-scope gigs ---------- */

/** How many gigs the prologue player can hold at once. The third
 * slot belongs to the owner-stage service board (Slice 2). */
export const MAX_HELD_GIGS = 2;

export interface GigArchetypeDef {
  label: string;
  scope: GigPhase[];
  urgency: GigInfo["urgency"];
  /** Inclusive sq ft range, rolled in 50s. */
  sqFt: [number, number];
  ceilingShare: [number, number];
  promiseDays: number;
  /** Pay = callout + perSqFt × sq ft, jittered ±10%. Tuned so the
   * cash per worked hour sits near the old full-scope gig (~$110/h)
   * while each archetype pays for its own shape of day: the repair's
   * emergency premium, the service call's callout, the reno's length. */
  callout: number;
  perSqFt: number;
  labels: string[];
}

export const GIG_ARCHETYPES: Record<GigArchetype, GigArchetypeDef> = {
  repair: {
    label: "Repair",
    scope: ["framing", "hang", "tape"],
    urgency: "emergency",
    sqFt: [100, 300],
    ceilingShare: [0, 0.2],
    promiseDays: 1,
    callout: 220,
    perSqFt: 2.7,
    labels: ["Tree-through-window repair", "Storm-damaged wall repair", "Garage wall repair", "Burst-pipe wall repair"],
  },
  service: {
    label: "Service call",
    scope: ["tape"],
    urgency: "rush",
    sqFt: [150, 400],
    ceilingShare: [0, 0.25],
    promiseDays: 2,
    callout: 120,
    perSqFt: 0.75,
    labels: ["Drywall patch & tape", "Ceiling crack tape-out", "Patch after plumbing access", "Nail-pop touch-up run"],
  },
  board: {
    label: "Board job",
    scope: ["hang", "tape"],
    urgency: "standard",
    sqFt: [300, 700],
    ceilingShare: [0.15, 0.4],
    promiseDays: 3,
    callout: 100,
    perSqFt: 1.75,
    labels: ["Basement board hang", "Suite partition hang", "Shop partition board-up", "Garage board hang"],
  },
  reno: {
    label: "Reno",
    scope: ["insulation", "hang", "tape"],
    urgency: "standard",
    sqFt: [300, 650],
    ceilingShare: [0.15, 0.4],
    promiseDays: 4,
    callout: 100,
    perSqFt: 2.45,
    labels: ["Bathroom reno boardwork", "Kitchen reno walls", "Bedroom reno finish", "Basement reno walls"],
  },
};

export const GIG_ARCHETYPE_LABELS: Record<GigArchetype, string> = {
  repair: "Repair",
  service: "Service call",
  board: "Board job",
  reno: "Reno",
};

export const GIG_PHASE_LABELS: Record<GigPhase, string> = {
  framing: "Framing",
  insulation: "Insulation",
  hang: "Drywall hang",
  tape: "Drywall tape",
};

/** The phases a gig touches. Legacy (pre-v1.13) gigs and owner
 * projects read as the full built pipeline. */
export const gigScopeOf = (x: { gig?: GigInfo }): GigPhase[] =>
  x.gig?.scope ?? ["framing", "insulation", "hang", "tape"];

/** Cash on completion before any lateness dock. */
export const gigPayOf = (t: Tender): number => t.gig?.pay ?? Math.round(t.estimatedCost * 1.15);

/** Homeowner word of mouth, 0..100. Absent reads as a neutral 50. */
export const wordOfMouthOf = (s: GameState): number =>
  Math.min(100, Math.max(0, s.wordOfMouth ?? 50));

/** Lifetime Juggle counters, lazy-created for old saves. */
export const juggleStatsOf = (s: GameState): NonNullable<GameState["juggleStats"]> =>
  (s.juggleStats ??= { gasSpent: 0, trips: 0, penaltyStages: 0, walkOffs: 0, dockedPay: 0 });

export interface TownPoint {
  x: number;
  y: number;
  label: string;
}

/** Where the player physically is: home (0,0), or the site they last
 * drove to — including a finished gig's driveway, which is exactly
 * where the next hop starts. Pre-v1.13 saves have no playerSiteId:
 * an active solo gig reads as "you are standing on it". */
export function playerLocationOf(state: GameState): TownPoint & { projectId: string | null } {
  const siteId =
    state.playerSiteId !== undefined
      ? state.playerSiteId
      : careerStageOf(state) === "labourer"
        ? (activeProjects(state).find((p) => p.solo)?.id ?? null)
        : null;
  const site = siteId ? projectsOf(state).find((p) => p.id === siteId) : undefined;
  if (site?.gig) return { x: site.gig.x, y: site.gig.y, label: site.name, projectId: site.id };
  if (site) return { x: 0, y: 0, label: site.name, projectId: site.id };
  return { x: 0, y: 0, label: "Home", projectId: null };
}

export interface TravelQuote {
  distanceKm: number;
  minutes: number;
  gas: number;
}

/**
 * Distance-based travel (locked ruling 3): a hop across town is
 * 15–45 game-minutes and $4–$18 of gas, shown before committing.
 * The town plane is small on purpose — distance is a decision,
 * not a commute simulator.
 */
export function travelQuote(from: { x: number; y: number }, to: { x: number; y: number }): TravelQuote {
  const distanceKm = Math.hypot(to.x - from.x, to.y - from.y);
  if (distanceKm < 0.05) return { distanceKm: 0, minutes: 0, gas: 0 };
  return {
    distanceKm: round2(distanceKm),
    minutes: Math.max(15, Math.min(45, Math.round(12 + distanceKm * 3))),
    gas: Math.max(4, Math.min(18, Math.round(3 + distanceKm * 0.9))),
  };
}

/** Penalty stage a held gig is in today, from its promise day:
 * 1 the day after the promise, 2 three days after, and the client
 * walks six days after (handled in sim.ts). */
export const gigPenaltyStageFor = (state: GameState, p: Project): 0 | 1 | 2 => {
  const promiseDay = p.gig?.promiseDay;
  if (promiseDay === undefined) return 0;
  const overdue = dayOf(state.time) - promiseDay;
  return overdue >= 3 ? 2 : overdue >= 1 ? 1 : 0;
};

/** Share of pay docked at each penalty stage. */
export const gigDockRate = (stage: 0 | 1 | 2): number => (stage === 2 ? 0.25 : stage === 1 ? 0.1 : 0);

export interface JuggleStrain {
  level: 0 | 1 | 2;
  label: string;
  reason: string;
}

/**
 * Strain (the minimal hook attributes will plug into later):
 * holding two gigs whose promises collide squeezes the body.
 * Level 1 tightens fatigue; level 2 — anything overdue, or both
 * promises landing today/tomorrow — also dulls inspection luck
 * and finish quality. One gig, or two with slack, is no strain.
 */
export function juggleStrain(state: GameState): JuggleStrain {
  const held = activeProjects(state).filter((p) => p.solo && p.gig?.promiseDay !== undefined);
  if (held.length < 2) return { level: 0, label: "Steady", reason: "One promise at a time is a manageable day." };
  const today = dayOf(state.time);
  const promises = held.map((p) => p.gig!.promiseDay!).sort((a, b) => a - b);
  if (promises[0] < today)
    return { level: 2, label: "Overwhelmed", reason: "A promise is already overdue while another job waits — fatigue climbs faster and work gets sloppier." };
  if (promises[1] <= today + 1)
    return { level: 2, label: "Overwhelmed", reason: "Both promises land today or tomorrow — double-booked. Fatigue climbs faster and work gets sloppier." };
  if (promises[1] - promises[0] <= 1 || promises[0] <= today + 1)
    return { level: 1, label: "Strained", reason: "Two promises are crowding each other — fatigue climbs faster until one is kept." };
  return { level: 0, label: "Steady", reason: "Two gigs held, with slack between the promises." };
}

/**
 * The freelance gig board of the career prologue (v1.13): three
 * different days of work, not three sizes of the same job. Each
 * card is a partial scope with its own promise, pay shape and place
 * in town. Gigs ride in `state.tenders` so the list, ids and save
 * format are shared with the owner game's plan room. `exclude`
 * keeps a topped-up board from doubling an archetype already posted.
 */
export function generateGigs(
  state: GameState,
  rng: Rng,
  count = 3,
  exclude: GigArchetype[] = [],
): Tender[] {
  const pool = (Object.keys(GIG_ARCHETYPES) as GigArchetype[]).filter((a) => !exclude.includes(a));
  // Shuffle the archetype deck so the board's mix turns over.
  for (let i = pool.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const gigs: Tender[] = [];
  for (let i = 0; i < count; i++) {
    const archetype = pool.length ? pool[i % pool.length] : "board";
    const def = GIG_ARCHETYPES[archetype];
    const sqft = rng.int(def.sqFt[0] / 50, def.sqFt[1] / 50) * 50;
    const label = rng.pick(def.labels);
    const shop = label.startsWith("Shop");
    const pay = Math.round((def.callout + def.perSqFt * sqft) * (0.9 + rng.next() * 0.2));
    // A place in town: 2–8.5 km from home at a random bearing.
    const bearing = rng.next() * Math.PI * 2;
    const dist = 2 + rng.next() * 6.5;
    const gig: GigInfo = {
      archetype,
      scope: [...def.scope],
      client: shop ? "Shop owner" : "Homeowner",
      clientKind: shop ? "shop" : "homeowner",
      urgency: def.urgency,
      x: round2(Math.cos(bearing) * dist),
      y: round2(Math.sin(bearing) * dist),
      pay,
      promiseDays: def.promiseDays,
    };
    gigs.push({
      id: state.nextId++,
      name: `${label}, ${rng.pick(SITE_NAMES)}`,
      kind: "residential",
      totalSqFt: sqft,
      ceilingShare: round2(def.ceilingShare[0] + rng.next() * (def.ceilingShare[1] - def.ceilingShare[0])),
      estimatedCost: pay,
      quirk: SITE_QUIRKS[0],
      gcId: "cornerstone",
      gcName: gig.client,
      rivalPressure: 0,
      gig,
    });
  }
  return gigs;
}

export function projectFromTender(state: GameState, t: Tender, contractValue: number): Project {
  // Excavation gates only mid/big commercial new-builds. Residential
  // renos and additions sit on existing foundations — no new hole, no
  // new waiting gate (v1.0 design constraint from playtest feedback).
  const requiresDig = t.kind !== "residential" && t.totalSqFt >= 4500;
  return {
    id: `p${(state.projectCounter = (state.projectCounter ?? 0) + 1)}`,
    startedAt: state.time,
    name: t.name,
    kind: t.kind,
    totalSqFt: t.totalSqFt,
    ceilingShare: t.ceilingShare,
    plot: t.plot ? { ...t.plot } : undefined,
    requiresDig,
    dug: requiresDig ? 0 : undefined,
    hungWalls: 0,
    hungCeilings: 0,
    taped: 0,
    framed: 0,
    insulated: 0,
    inspectedFramed: 0,
    inspectedHung: 0,
    inspectionsFailed: 0,
    gcId: t.gcId,
    gcName: t.gcName,
    town: t.town ?? townOf(state),
    rivalPressure: t.rivalPressure,
    payDelta: t.gcId ? (gcById(t.gcId)?.payDelta ?? 0) : 0,
    gig: t.gig ? { ...t.gig, scope: [...t.gig.scope] } : undefined,
    contractValue: Math.round(contractValue),
    billedTenths: 0,
    stopWorkUntil: 0,
    quirk: t.quirk,
    completed: false,
    incidents: 0,
  };
}

/** The background's one small starting bonus (v1.6). Applied after
 * the start's cash position is final, so it stacks honestly on the
 * prologue's $400, the owner's $6,000 or a scenario's stake. */
function applyBackgroundBonus(state: GameState): void {
  if (!state.background) return;
  const player = state.workers.find((w) => w.isPlayer);
  switch (state.background) {
    case "family":
      adjustOpinion(state, "bev", 10, "Family in the business");
      break;
    case "money":
      state.cash += 300;
      break;
    case "shop":
      if (player) player.xp.framing += 20;
      break;
    case "second":
      if (player) player.xp.estimating += 20;
      break;
  }
}

export function newGame(opts: NewGameOptions): GameState {
  const seed = opts.seed ?? Math.floor(Math.random() * 2 ** 31);
  const rng = createRng(seed);
  const time = 6 * 60 + 30; // Day 1, 06:30
  const career = opts.careerStart ?? false;
  // Character build (v1.6): an explicit trait means a formed
  // character, born "set". Otherwise the background seeds the lean —
  // its trait runs at half strength while the real primary develops
  // from how the player actually plays (signals in sim.ts).
  const formed = opts.trait !== undefined;
  const background: BackgroundId | undefined = formed
    ? undefined
    : (opts.background ?? (opts.scenarioId ? SCENARIO_BACKGROUNDS[opts.scenarioId] : undefined) ?? "shop");
  const playerTrait: TraitId = opts.trait ?? backgroundById(background as BackgroundId).trait;
  // The prologue player is green: an apprentice's skills and no crew.
  // The owner start is the established foreman of the pre-v0.9 game.
  const player = makeWorker(1, opts.playerName || "You", career ? "apprentice" : "foreman", playerTrait, {
    isPlayer: true,
    time,
  });
  if (!career) {
    player.xp.framing = xpForLevel(10);
    player.xp.layout = xpForLevel(6);
    player.xp.boardHanging = xpForLevel(12);
    player.xp.taping = xpForLevel(8);
    player.xp.supervision = xpForLevel(6);
    player.xp.estimating = xpForLevel(5);
    player.xp.bidding = xpForLevel(3);
    player.xp.negotiation = xpForLevel(4);
  }

  const state: GameState = {
    version: 1,
    seed,
    rngState: 0,
    time,
    cash: 6000,
    reputation: 0,
    difficulty: opts.difficulty ?? "journeyperson",
    companyName: opts.companyName || "Your Drywall Co.",
    city: defaultCity(),
    workers: [player],
    project: null,
    projects: [],
    projectCounter: 0,
    bankruptcies: 0,
    playerTrait,
    playerTraitMinor: formed ? opts.traitMinor : undefined,
    background,
    traitStage: formed ? "set" : "developing",
    traitSignals: formed ? {} : { [playerTrait]: BACKGROUND_SIGNAL_SEED },
    tenders: [],
    boardsYard: career ? 0 : 30,
    boardsFloor: career ? 0 : 10,
    lumberYard: career ? 0 : 6,
    lumberFloor: career ? 0 : 2,
    orders: [],
    supplier: { stock: 2000, basePrice: 16, leadHours: 8, lumberStock: 300, lumberBasePrice: LUMBER_BASE_PRICE },
    receivables: [],
    log: [],
    nextId: 10,
    lastIncidentTime: 0,
    lastSavedReal: Date.now(),
  };

  if (career) {
    // The labourer opening: $400, no company, no crew. Work gigs, get
    // graded, get scouted, register — the owner game starts after that.
    state.careerStage = "labourer";
    state.cash = 400;
    state.gigRecord = { gigs: 0, quality: 0, speed: 0, safety: 0, waste: 0 };
    state.apprenticeHours = 0;
    state.interview = null;
    state.history = [];
    state.playerSiteId = null;
    state.travel = null;
    state.wordOfMouth = 50;
    state.juggleStats = { gasSpent: 0, trips: 0, penaltyStages: 0, walkOffs: 0, dockedPay: 0 };
    addHistory(state, { kind: "milestone", text: "Started out with $400, a tool belt and something to prove." });
    state.tenders = generateGigs(state, rng, 3);
    state.rngState = rng.state();
    state.log.push({
      time,
      kind: "info",
      title: "Cheque to cheque",
      body: "No company, no crew — just you and a gig board. Hold two gigs at once, drive site to site around the inspections, keep your promises, and the scouts will notice.",
    });
    applyBackgroundBonus(state);
    return state;
  }
  state.careerStage = "owner";

  const apprentice = makeWorker(2, rng.pick(FIRST_NAMES.slice(0, 10)), "apprentice", "passionate", { time });
  // The trap from the design doc: an apprentice whose Working at Heights card expires early on.
  apprentice.certs.workingAtHeights = 6;
  const labourer = makeWorker(3, rng.pick(FIRST_NAMES.slice(10)), "labourer", "bullHeaded", { time });
  state.workers.push(apprentice, labourer);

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
  const starterProject = projectFromTender(state, starter, starter.estimatedCost * 1.15);
  state.projects = [starterProject];

  // Scenario starts override the sandbox's opening position: cash, standing
  // with every GC, and sometimes the labour model from day one.
  const scenario = opts.scenarioId ? scenarioById(opts.scenarioId) : undefined;
  state.scenario = null;
  if (scenario) {
    state.cash = scenario.startCash;
    state.reputation = scenario.startRep;
    state.gcRep = {
      harbourline: scenario.startRep,
      mapleCity: scenario.startRep,
      trueNorth: scenario.startRep,
      cornerstone: scenario.startRep,
    };
    if (scenario.labourModel) {
      state.labourModel = scenario.labourModel;
      if (scenario.labourModel === "union") {
        // Union wages from day one, matching setLabourModel's rescale.
        for (const w of state.workers) {
          if (!w.isPlayer) w.wagePerHour = round2(w.wagePerHour * UNION_WAGE_MULT);
        }
      }
    }
    state.scenario = { id: scenario.id, startedDay: dayOf(time), status: "active" };
  }
  applyBackgroundBonus(state);
  player.task = "frameWalls";
  apprentice.task = "frameWalls";
  labourer.task = "stockFloors";
  state.tenders = generateTenders(state, rng);
  state.rngState = rng.state();
  const starterPayDays = Math.max(1, RESIDENTIAL_PAYMENT_DAYS + (starterProject.payDelta ?? 0));
  state.log.push({
    time,
    kind: "info",
    title: "First job awarded",
    body: `${starterProject.name}: ${starter.totalSqFt.toLocaleString()} sq ft at $${starterProject.contractValue.toLocaleString()}. ${starter.gcName} pays ${starterPayDays} days after completion, with no holdback.`,
  });
  return state;
}

export const allCertIds = (): CertId[] => CERTS.map((c) => c.id);

/* ---------- Developments (v1.5) ---------- */

const DEV_CONCEPTS = ["Townhomes", "Mixed-use block", "Seniors residence", "Retail plaza"];

/**
 * Keep three land options on the table for a General Contractor
 * (rep 20+): parcels in the active town, priced for this game's
 * economy — land at $1.80–2.60 per buildable sq ft. Called from
 * the sim's daily gate; a no-op below rep 20, while a development
 * is out for bids or under construction, or once three parcels
 * are already waiting.
 */
export function ensureDevelopments(state: GameState): void {
  if (state.reputation < 20) return;
  const devs = (state.developments ??= []);
  if (devs.some((d) => d.stage === "bidding" || d.stage === "building")) return;
  const landOptions = devs.filter((d) => d.stage === "land").length;
  if (landOptions >= 3) return;
  const rng = createRng(state.rngState || state.seed);
  for (let i = landOptions; i < 3; i++) {
    const sqft = rng.int(60, 240) * 100; // 6,000–24,000 buildable sq ft
    const concept = rng.pick(DEV_CONCEPTS);
    const dev: Development = {
      id: state.nextId++,
      name: `${rng.pick(SITE_NAMES)} ${concept}`,
      town: townOf(state),
      landCost: Math.round(sqft * (1.8 + rng.next() * 0.8)),
      buildSqFt: sqft,
      kind: concept,
      stage: "land",
      progress: 0,
      daysElapsed: 0,
    };
    devs.push(dev);
  }
  state.rngState = rng.state();
}
