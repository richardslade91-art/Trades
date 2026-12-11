import { totalLevel } from "./skills";
import type { Rng } from "./rng";
import type {
  AegisState,
  BastionWork,
  Fortification,
  FortKind,
  GameState,
  IntrusionRecord,
  LogKind,
  MusterChoice,
  TraitId,
  Worker,
} from "./types";

/**
 * The Aegis Arc, Phase A: The Turn (v1.40).
 *
 * Act I is preparation without knowing. At rep 20 + legacy 60 + a
 * development sold — after the magnate title (legacy 40), before
 * the challenges and tech tree are done — Bev puts the question:
 * something is wrong with the sky. Face it, and the Fracturing
 * transforms the built world instead of wiping it: towns become
 * bastions, GCs become Councils with the same named people,
 * tenders become reconstruction contracts, the supplier becomes
 * a salvage economy, and every set trait resonates. Decline, and
 * the offer returns in 30 days, forever, at no cost. Act I
 * remains a complete game.
 *
 * Richard's rulings (2026-12-11, design doc §9): the Fracturing
 * is permanent per career — reversible would cut away Act III.
 * Deaths are possible in breaches, but never Bev, Brent, Dana or
 * Gord (they are not crew and never stand a muster; the name
 * guard below is belt and braces). Brent survives, and is worse.
 * The Rift is overcomable later into a natural hindrance — that
 * is Phase C / Act III, not this build.
 *
 * Fairness rule, stated plainly: nobody dies while the player is
 * away. An intrusion that resolves during offline catch-up
 * defaults to evacuation at half structural damage, with no
 * deaths and no injuries — the return report tells the story,
 * it does not ambush with a funeral. Online, an unanswered
 * muster defaults to holding the wall: the crew stands because
 * that is what crews do, and the forecast gave days of warning.
 *
 * Absent state = Act I exactly. The daily latch writes nothing
 * and draws no RNG until the trigger terms are met and the
 * offer is put; a save that never turns plays v1.39 byte for
 * byte. This module imports no sim/state, so hooks can read it
 * from anywhere without a cycle.
 *
 * Phase B: The Wound (v1.41). The Rift does not only knock; it
 * seeps. Creep spreads tile by tile across the isometric town,
 * driven by pressure and saturation, degrading the meters it
 * touches and shaving the Defense Rating. Against it, the
 * trades answer with trades: fortification works (wall, pylon
 * array, watchtower — tiers, condition, upkeep, breach damage)
 * and sealing works that push the creep back tile by tile at
 * real risk to the hands doing it. Sealing injuries follow the
 * fairness rule — online only, named, never fatal; deaths
 * remain intrusion-only, principals immune. Sealed tiles bank
 * toward the Sovereign threshold: tracked and shown, the
 * Act III gate named but not opened here. Richard's ruling
 * stands over all of it: the Fracturing stays accessible and
 * overcomable, and what is sealed becomes, in time, another
 * natural hindrance.
 */

export const AEGIS_REP = 20;
export const AEGIS_LEGACY = 60;
/** Deferral cadence: the offer returns no more often than this. */
export const AEGIS_DEFER_DAYS = 30;
/** Days between a Rift gathering and its breach — the warning. */
export const RIFT_WARNING_DAYS = 4;

/* ---------- Phase B: The Wound (v1.41) ---------- */

/** The isometric frame creep spreads across (townView 8 × 6). */
export const CREEP_COLS = 8;
export const CREEP_ROWS = 6;
/** Creep never takes the whole frame: the bastion heart holds. */
export const CREEP_CAP = 32;
/** Sealed tiles that mark the Sovereign threshold — the
 * Act III gate, tracked in Phase B, opened later. */
export const SOVEREIGN_SEAL_TARGET = 60;
/** Tiles one sealing work pushes back. */
export const SEAL_TILES_PER_WORK = 3;

export interface FortDef {
  label: string;
  labelFr: string;
  blurb: string;
  blurbFr: string;
  /** Defense Rating per tier at full condition. */
  defensePerTier: number;
  /** [cash, salvage, boards, crew-days] for tiers 1, 2, 3. */
  costs: [number, number, number, number][];
}

export const FORT_DEFS: Record<FortKind, FortDef> = {
  wall: {
    label: "Bastion wall",
    labelFr: "Mur du bastion",
    blurb: "+6 Defense per tier. The oldest answer there is.",
    blurbFr: "+6 de défense par palier. La plus vieille réponse qui soit.",
    defensePerTier: 6,
    costs: [
      [2500, 100, 800, 24],
      [6000, 250, 1600, 40],
      [12000, 500, 3000, 64],
    ],
  },
  pylon: {
    label: "Pylon array",
    labelFr: "Réseau de pylônes",
    blurb: "+4 Defense per tier; creep spreads ~22% slower per tier and the air calms.",
    blurbFr: "+4 de défense par palier; la corruption avance ~22 % moins vite par palier et l'air se calme.",
    defensePerTier: 4,
    costs: [
      [2200, 180, 300, 20],
      [5500, 400, 600, 36],
      [11000, 800, 1100, 56],
    ],
  },
  watch: {
    label: "Watchtower",
    labelFr: "Tour de guet",
    blurb: "+2 Defense per tier; each tier sees a gathering Rift one day sooner.",
    blurbFr: "+2 de défense par palier; chaque palier voit une Faille se rassembler un jour plus tôt.",
    defensePerTier: 2,
    costs: [
      [1600, 80, 400, 16],
      [3800, 180, 800, 28],
      [7500, 350, 1400, 44],
    ],
  },
};

/** [cash, salvage, boards, crew-days] for one sealing work. */
export const SEAL_COST: [number, number, number, number] = [700, 120, 200, 18];
/** Upkeep per fortification tier per day, both towns. */
export const FORT_UPKEEP_PER_TIER = 4;

export type BastionTown = "halston" | "portsable";

export const creepOf = (state: GameState, town: BastionTown): number[] =>
  state.aegis?.creep?.[town] ?? [];

export const fortOf = (state: GameState, town: BastionTown): Fortification =>
  state.aegis?.fortifications?.[town] ?? {};

export const fortTier = (state: GameState, town: BastionTown, kind: FortKind): number =>
  fortOf(state, town)[kind] ?? 0;

export const fortCondition = (state: GameState, town: BastionTown): number =>
  fortOf(state, town).condition ?? 100;

/** Fortification Defense bonus, scaled by condition: a chewed
 * wall is a suggestion, a kept wall is a wall. */
export function fortDefense(state: GameState, town: BastionTown): number {
  const f = fortOf(state, town);
  const raw =
    (f.wall ?? 0) * FORT_DEFS.wall.defensePerTier +
    (f.pylon ?? 0) * FORT_DEFS.pylon.defensePerTier +
    (f.watch ?? 0) * FORT_DEFS.watch.defensePerTier;
  return Math.round(raw * (0.4 + 0.6 * (fortCondition(state, town) / 100)));
}

/** Expected creep spread, tiles per day, at today's pressure
 * and saturation — the legible forecast the panel prints. */
export function creepSpreadPerDay(state: GameState, town: BastionTown): number {
  if (!isFractured(state)) return 0;
  const aegis = state.aegis!;
  const base = 0.015 + (aegis.pressure ?? 40) / 2000 + (aegis.saturation ?? 35) / 2500;
  return base * Math.pow(0.78, fortTier(state, town, "pylon"));
}

export const workIn = (state: GameState, town: BastionTown): BastionWork | undefined =>
  state.aegis?.works?.find((w) => w.town === town);

/** The four principals. They never stand a muster and never die
 * in a breach (Richard's ruling). They are not workers, so this
 * is a guard on names, not a roster filter. */
export const PRINCIPALS = ["Bev", "Brent", "Dana", "Gord"] as const;

/** Trait → Resonant specialization (design doc §6.4). Phase A
 * ships the names; the mechanics land in Phase C. */
export const RESONANT: Record<TraitId, { id: string; label: string; labelFr: string }> = {
  safetyMinded: { id: "warden", label: "Warden", labelFr: "Gardien" },
  moneyMotivated: { id: "quartermaster", label: "Quartermaster", labelFr: "Intendant" },
  skillOriented: { id: "technoWeaver", label: "Techno-Weaver", labelFr: "Tisse-tech" },
  passionate: { id: "emberheart", label: "Emberheart", labelFr: "Cœur-de-braise" },
  bullHeaded: { id: "bulwark", label: "Bulwark", labelFr: "Rempart" },
  networker: { id: "tactician", label: "Tactician", labelFr: "Tacticien" },
  detailOriented: { id: "geomancer", label: "Geomancer", labelFr: "Géomancien" },
  oldSchool: { id: "anchor", label: "Anchor", labelFr: "Ancre" },
};

export const resonantOf = (w: Worker): { id: string; label: string; labelFr: string } | null =>
  w.resonant ? (Object.values(RESONANT).find((r) => r.id === w.resonant) ?? null) : null;

/** GCs re-read as Councils — same companies, same people. */
export const COUNCIL_NAMES: Record<string, string> = {
  harbourline: "Harbourline Bastion Council",
  mapleCity: "Maple City Reconstruction Council",
  trueNorth: "True North Continuity Council",
  cornerstone: "Cornerstone Shelter Council",
};

export const councilName = (gcId: string, fallback: string): string =>
  COUNCIL_NAMES[gcId] ?? fallback;

/** Reconstruction label pools: the same pipeline, re-read. */
export const RECON_RESIDENTIAL_LABELS = [
  "Shelter block refit", "Bastion housing repair", "Family quarters rebuild",
  "Roof-and-wall restoration", "Safe-room conversion", "Hearth block reconstruction",
];
export const RECON_COMMERCIAL_LABELS = [
  "Council depot fortification", "Salvage exchange build-out", "Shelter hall reinforcement",
  "Water plant hardening", "Clinic strongpoint refit", "Granary wall reconstruction",
  "Watch post and stores", "Bastion gate works",
];

export interface AegisEvent {
  kind: LogKind;
  title: string;
  body: string;
  legacy?: number;
  history?: string;
}

export const isFractured = (state: GameState): boolean =>
  state.aegis?.fracturedDay !== undefined;

export interface AegisTerm {
  label: string;
  current: number;
  target: number;
  met: boolean;
}

const developmentSold = (state: GameState): boolean =>
  (state.developments ?? []).some((d) => d.stage === "sold");

export function aegisTerms(state: GameState): AegisTerm[] {
  return [
    {
      label: "Headline reputation",
      current: state.reputation,
      target: AEGIS_REP,
      met: state.reputation >= AEGIS_REP,
    },
    {
      label: "Legacy",
      current: state.legacyScore ?? 0,
      target: AEGIS_LEGACY,
      met: (state.legacyScore ?? 0) >= AEGIS_LEGACY,
    },
    {
      label: "A development sold",
      current: developmentSold(state) ? 1 : 0,
      target: 1,
      met: developmentSold(state),
    },
  ];
}

export const aegisEligible = (state: GameState): boolean =>
  !isFractured(state) && aegisTerms(state).every((t) => t.met);

const cityOfTown = (state: GameState, town: "halston" | "portsable") =>
  town === "portsable" ? state.portCity : state.city;

export const integrityOf = (state: GameState, town: "halston" | "portsable"): number =>
  state.aegis?.integrity?.[town] ?? 80;

const ROLE_WEIGHT: Record<Worker["role"], number> = {
  labourer: 0,
  apprentice: 0.5,
  journeyperson: 1.5,
  foreman: 2.5,
  pm: 2,
};

/**
 * Defense Rating: what the built world is worth when it has to
 * stand. Buildings and amenities are strongpoints (the arena you
 * funded is where people shelter), occupied houses are hearths
 * that hold, the crew's bodies and mastery count, a stocked yard
 * is preparation, and integrity is the wall as it stands today.
 * Every term is capped, so no single grind carries a bastion.
 */
export function defenseRating(state: GameState, town: "halston" | "portsable"): number {
  const city = cityOfTown(state, town);
  const buildings = Math.min(30, (city?.buildings.length ?? 0) * 3);
  const amenities = Math.min(18, (city?.amenities?.length ?? 0) * 6);
  const houses =
    state.subdivision?.town === town
      ? Math.min(16, (state.subdivisionRecord?.housesOccupied ?? 0) * 2)
      : 0;
  let crew = 0;
  for (const w of state.workers) {
    if (w.injuredUntil !== undefined && w.injuredUntil > state.time) continue;
    const attrs = w.attrs
      ? (w.attrs.strength + w.attrs.dexterity + w.attrs.stamina + w.attrs.focus) / 4
      : 10;
    crew += 2 + ROLE_WEIGHT[w.role] + totalLevel(w) / 60 + attrs / 8;
  }
  crew = Math.min(45, crew);
  const stock = Math.min(10, (state.boardsYard + (state.lumberYard ?? 0) * 8) / 300);
  // Phase B: fortifications stand on top of the built world;
  // creep eats the ground under it (capped — the heart holds).
  const fort = fortDefense(state, town);
  const creepDrag = Math.min(10, creepOf(state, town).length * 0.35);
  return Math.round(
    18 + buildings + amenities + houses + crew + stock + integrityOf(state, town) / 10 + fort - creepDrag,
  );
}

/** Salvage-economy price pressure: scarcity bites, salvage on
 * hand eases it. Exactly 1 in Act I. */
export function salvagePriceMult(state: GameState): number {
  if (!isFractured(state)) return 1;
  return 1.18 - Math.min(0.16, (state.aegis?.salvage ?? 0) / 4000);
}

/** Edge tiles the wound opens on, in order — the Rift takes
 * the outskirts first, never the heart. Deterministic. */
const CREEP_SEED_ORDER = [
  0, 7, 40, 47, 3, 24, 31, 44, 8, 15, 32, 39, 1, 6, 41, 46,
  16, 23, 25, 30, 2, 5, 42, 45, 9, 14, 33, 38, 17, 22, 26, 29,
];

const creepNeighbours = (tile: number): number[] => {
  const col = tile % CREEP_COLS;
  const row = Math.floor(tile / CREEP_COLS);
  const out: number[] = [];
  if (col > 0) out.push(tile - 1);
  if (col < CREEP_COLS - 1) out.push(tile + 1);
  if (row > 0) out.push(tile - CREEP_COLS);
  if (row < CREEP_ROWS - 1) out.push(tile + CREEP_COLS);
  return out;
};

/** Grow creep by n tiles: each new tile touches ground already
 * taken (or seeds at the edge when the town is clean). Returns
 * how many tiles actually fell. */
function growCreep(state: GameState, town: BastionTown, n: number, rng: Rng): number {
  const aegis = state.aegis!;
  aegis.creep ??= {};
  const tiles = (aegis.creep[town] ??= []);
  let grown = 0;
  for (let i = 0; i < n && tiles.length < CREEP_CAP; i++) {
    const taken = new Set(tiles);
    const frontier = new Set<number>();
    for (const t of tiles)
      for (const nb of creepNeighbours(t)) if (!taken.has(nb)) frontier.add(nb);
    const options = frontier.size
      ? [...frontier]
      : CREEP_SEED_ORDER.filter((t) => !taken.has(t));
    if (!options.length) break;
    tiles.push(options[rng.int(0, options.length - 1)]);
    grown++;
  }
  return grown;
}

/** A fractured save from Phase A grows its wound on the first
 * Phase B day roll: seeded from the breaches already weathered,
 * stated in the log, never silent. Fresh Fracturings seed in
 * fracture() itself. */
function ensureWound(state: GameState, rng: Rng): AegisEvent[] {
  const aegis = state.aegis!;
  if (aegis.creep !== undefined) return [];
  aegis.creep = {};
  aegis.fortifications ??= {};
  aegis.works ??= [];
  aegis.sealedTiles ??= 0;
  aegis.sealWorks ??= 0;
  const seed = Math.min(10, 3 + (aegis.breaches ?? 0));
  for (const town of ["halston", "portsable"] as const)
    if (cityOfTown(state, town)) growCreep(state, town, seed, rng);
  return [
    {
      kind: "warn",
      title: "The wound shows itself",
      body: "The breaches were never the whole of it. Violet creep has been seeping in from the outskirts between intrusions — a tile here, a street there — degrading housing, jobs and the grid where it stands, and shaving the Defense Rating. It can be slowed with pylons, held with walls, and pushed back by sealing works, tile by tile. The City tab shows the map as it is.",
    },
  ];
}

export interface BastionWorkResult {
  ok: boolean;
  reason?: string;
  message?: string;
}

const handsAvailable = (state: GameState): number =>
  Math.max(
    1,
    Math.min(
      6,
      state.workers.filter(
        (w) => w.injuredUntil === undefined || w.injuredUntil <= state.time,
      ).length,
    ),
  );

function payWork(
  state: GameState,
  cost: [number, number, number, number],
  creditFloor: number,
): string | null {
  const [cash, salvage, boards] = cost;
  if (state.cash - cash < creditFloor)
    return `Not enough cash or credit ($${cash.toLocaleString()} needed).`;
  if ((state.aegis?.salvage ?? 0) < salvage)
    return `Not enough salvage on hand (${salvage} units needed — repel intrusions or let the exchange work).`;
  if (state.boardsYard < boards)
    return `Not enough boards in the yard (${boards.toLocaleString()} needed).`;
  state.cash -= cash;
  state.aegis!.salvage = (state.aegis!.salvage ?? 0) - salvage;
  state.boardsYard -= boards;
  return null;
}

/** Begin a fortification tier. Paid up front — cash (credit
 * allowed, like iron), salvage, boards — then advanced daily
 * by the hands available. One work per town. */
export function beginFortification(
  state: GameState,
  town: BastionTown,
  kind: FortKind,
  today: number,
  creditFloor: number,
): BastionWorkResult {
  if (!isFractured(state)) return { ok: false, reason: "The sky is still whole." };
  if (!cityOfTown(state, town)) return { ok: false, reason: "No bastion there." };
  if (workIn(state, town))
    return { ok: false, reason: "A bastion work is already under way there — one at a time, done properly." };
  const tier = fortTier(state, town, kind);
  if (tier >= 3) return { ok: false, reason: `The ${FORT_DEFS[kind].label.toLowerCase()} stands at its third tier. There is no fourth.` };
  const cost = FORT_DEFS[kind].costs[tier];
  const short = payWork(state, cost, creditFloor);
  if (short) return { ok: false, reason: short };
  state.aegis!.works = [
    ...(state.aegis!.works ?? []),
    { town, kind, tier: tier + 1, progress: 0, required: cost[3], startedDay: today },
  ];
  return {
    ok: true,
    message: `${FORT_DEFS[kind].label}, tier ${tier + 1}, is under way — ${cost[3]} crew-days of work, paid in cash, salvage and boards.`,
  };
}

/** Begin a sealing work: push the creep back up to
 * SEAL_TILES_PER_WORK tiles, most recent first. The hands work
 * at the Rift's edge; injury is possible, death is not —
 * deaths remain intrusion-only. */
export function beginSealing(
  state: GameState,
  town: BastionTown,
  today: number,
  creditFloor: number,
): BastionWorkResult {
  if (!isFractured(state)) return { ok: false, reason: "The sky is still whole." };
  if (!cityOfTown(state, town)) return { ok: false, reason: "No bastion there." };
  if (workIn(state, town))
    return { ok: false, reason: "A bastion work is already under way there — one at a time, done properly." };
  if (creepOf(state, town).length === 0)
    return { ok: false, reason: "No creep stands there to seal. The ground is clean — for now." };
  const short = payWork(state, SEAL_COST, creditFloor);
  if (short) return { ok: false, reason: short };
  state.aegis!.works = [
    ...(state.aegis!.works ?? []),
    { town, kind: "seal", progress: 0, required: SEAL_COST[3], startedDay: today },
  ];
  return {
    ok: true,
    message: `Sealing work begins at the creep's edge — ${SEAL_COST[3]} crew-days to push back up to ${SEAL_TILES_PER_WORK} tiles. The hands know the risk; nobody works the edge alone.`,
  };
}

/** Repair a town's fortifications to full condition. Cash and
 * salvage, priced by the chewing taken. */
export function repairFortifications(
  state: GameState,
  town: BastionTown,
  creditFloor: number,
): BastionWorkResult {
  if (!isFractured(state)) return { ok: false, reason: "The sky is still whole." };
  const f = fortOf(state, town);
  if (!((f.wall ?? 0) + (f.pylon ?? 0) + (f.watch ?? 0)))
    return { ok: false, reason: "Nothing fortified there to repair." };
  const condition = fortCondition(state, town);
  if (condition >= 100) return { ok: false, reason: "The fortifications stand whole." };
  const missing = 100 - condition;
  const cash = Math.round(missing * 12);
  const salvage = Math.round(missing);
  if (state.cash - cash < creditFloor)
    return { ok: false, reason: `Not enough cash or credit ($${cash.toLocaleString()} needed).` };
  if ((state.aegis?.salvage ?? 0) < salvage)
    return { ok: false, reason: `Not enough salvage on hand (${salvage} units needed).` };
  state.cash -= cash;
  state.aegis!.salvage = (state.aegis!.salvage ?? 0) - salvage;
  state.aegis!.fortifications ??= {};
  state.aegis!.fortifications[town] = { ...f, condition: 100 };
  return {
    ok: true,
    message: `Fortifications made whole — $${cash.toLocaleString()} and ${salvage} salvage units of patching, shoring and re-hanging.`,
  };
}

/**
 * The Fracturing itself. Transforms, never wipes: crew, traits,
 * skills, certs, ledgers, buildings, cash, legacy and heirlooms
 * persist. What is lost is telegraphed in the returned events:
 * a bounded population/housing shock, 30% of yard stock, and
 * one in-progress contract written off. Permanent per career.
 */
export function fracture(state: GameState, today: number): AegisEvent[] {
  const events: AegisEvent[] = [];
  const aegis: AegisState = (state.aegis ??= {});
  aegis.fracturedDay = today;
  aegis.saturation = 35;
  aegis.pressure = 40;
  aegis.salvage = aegis.salvage ?? 0;
  aegis.nextRiftDay = today + 10;
  aegis.forecast = null;
  aegis.history = aegis.history ?? [];
  aegis.memorial = aegis.memorial ?? [];
  aegis.repelled = aegis.repelled ?? 0;
  aegis.breaches = aegis.breaches ?? 0;
  // Phase B: the wound opens with the sky — creep on the
  // outskirts of each town from the first day, deterministic.
  aegis.creep = aegis.creep ?? {};
  aegis.fortifications = aegis.fortifications ?? {};
  aegis.works = aegis.works ?? [];
  aegis.sealedTiles = aegis.sealedTiles ?? 0;
  aegis.sealWorks = aegis.sealWorks ?? 0;
  for (const town of ["halston", "portsable"] as const)
    if (cityOfTown(state, town) && !aegis.creep[town]?.length)
      aegis.creep[town] = CREEP_SEED_ORDER.slice(0, 3);

  // Resonance awakening: every set trait takes its Act II name.
  for (const w of state.workers) w.resonant = RESONANT[w.trait].id;

  // The towns transform. Integrity is earned from what stands:
  // buildings and funded amenities are strongpoints now.
  aegis.integrity = {};
  const shocks: string[] = [];
  for (const town of ["halston", "portsable"] as const) {
    const city = cityOfTown(state, town);
    if (!city) continue;
    aegis.integrity[town] = Math.min(
      92,
      68 + city.buildings.length * 2 + (city.amenities?.length ?? 0) * 4,
    );
    const popBefore = Math.round(city.population);
    city.population = Math.round(city.population * 0.92);
    city.housing = Math.max(5, city.housing - 6);
    city.jobs = Math.max(5, city.jobs - 8);
    city.power = Math.max(10, city.power - 10);
    city.water = Math.max(10, city.water - 10);
    shocks.push(
      `${city.name}: ${popBefore.toLocaleString()} souls read as ${Math.round(city.population).toLocaleString()} at the first count — some fled, some are simply unaccounted for, and the housing and grid took the rest of the blow.`,
    );
  }

  // Yard stock burns, floods, or walks away in the confusion.
  const boardsLost = Math.floor(state.boardsYard * 0.3);
  const lumberLost = Math.floor((state.lumberYard ?? 0) * 0.3);
  state.boardsYard -= boardsLost;
  state.lumberYard = (state.lumberYard ?? 0) - lumberLost;

  // One in-progress contract is written off — the site is inside
  // the first Rift's shadow and nobody is going back for it.
  const projects = state.projects ?? (state.project ? [state.project] : []);
  const lost = projects.find((p) => !p.completed && !p.gig);
  let lostLine = "No contract was standing in the shadow; the loss, this time, was only material.";
  if (lost) {
    lost.completed = true;
    for (const w of state.workers) {
      if (w.projectId === lost.id) {
        w.projectId = undefined;
        w.task = "idle";
      }
    }
    lostLine = `${lost.name} is written off — the site sits in the first Rift's shadow and the Council will not send anyone back for it. The work that stood there stands unfinished.`;
  }
  // The plan room empties; the Councils re-post reconstruction
  // work tomorrow. Service postings (people still need heat)
  // stay on the board.
  state.tenders = state.tenders.filter((t) => t.gig);

  events.push({
    kind: "incident",
    title: "The sky breaks",
    body: `Bev finds you before the sirens finish. "Look up," she says, and there is nothing in thirty years of taping that answers what is opening over the water tower. The Fracturing is not an event that ends; it is a condition that begins. ${shocks.join(" ")}`,
    legacy: 5,
    history: "The Fracturing — the sky broke over the bastions, and the built world became the defence",
  });
  events.push({
    kind: "warn",
    title: "What the first day cost",
    body: `${boardsLost.toLocaleString()} boards and ${lumberLost.toLocaleString()} lumber bundles are gone from the yard — burned, soaked, or carried off. ${lostLine} Gord's yard is a salvage exchange now, and stock is finite in a way it never was.`,
  });
  events.push({
    kind: "info",
    title: "The same people, re-read",
    body: "Dana runs Harbourline's bastion works. Gord weighs salvage and pretends not to be frightened. Bev coordinates the shelter crews and has already started a list. Brent of QuickHang survived, and is worse — some things even the apocalypse can't fix. The GCs sit as Councils now; the tenders they post are reconstruction and fortification, scarcity-priced. Your crew woke up Resonant: the traits they earned have names in the new world, and the work is the same work, for higher stakes.",
  });
  return events;
}

function scheduleForecast(state: GameState, today: number, rng: Rng): AegisEvent {
  const aegis = state.aegis!;
  const daysIn = today - (aegis.fracturedDay ?? today);
  const tier = 1 + Math.floor(daysIn / 45) + Math.floor((aegis.breaches ?? 0) / 3);
  const town: "halston" | "portsable" =
    state.portCity && rng.chance(0.3) ? "portsable" : (state.activeTown ?? "halston");
  // Tuned by bot (v1.40): a prepared bastion (defense ~80)
  // repels early tiers more often than not; the Rift outgrows
  // complacency, not preparation.
  const strength = Math.round(62 + tier * 9 + daysIn * 0.1 + rng.int(0, 14));
  // Phase B: watchtowers see it sooner — a day per tier.
  const warning = RIFT_WARNING_DAYS + fortTier(state, town, "watch");
  aegis.forecast = { town, tier, strength, breachDay: today + warning };
  const city = cityOfTown(state, town);
  return {
    kind: "warn",
    title: "A Rift is gathering",
    body: `The air over ${city?.name ?? town} has gone the colour of a bruise. Tier ${tier}, strength about ${strength}, breach in ${warning} days${warning > RIFT_WARNING_DAYS ? " — the watchtower earned its keep" : ""}. Defense Rating stands at ${defenseRating(state, town)}. Stock the yard, finish what's standing, and decide how the crew meets it — preparation is the strategy.`,
  };
}

function resolveIntrusion(
  state: GameState,
  today: number,
  rng: Rng,
  offline: boolean,
): AegisEvent[] {
  const aegis = state.aegis!;
  const f = aegis.forecast!;
  const events: AegisEvent[] = [];
  const town = f.town;
  const city = cityOfTown(state, town);
  const townName = city?.name ?? town;
  const defense = defenseRating(state, town);
  // Fairness: absence defaults to evacuation. Presence without an
  // answer defaults to holding — the warning was days long.
  const muster: MusterChoice = f.muster ?? (offline ? "evacuate" : "hold");
  const jitter = 0.9 + rng.next() * 0.2;
  const stanceMult = muster === "overload" ? 1.18 : muster === "evacuate" ? 0.55 : 1;
  const effective = defense * stanceMult;
  const repelled = effective >= f.strength * jitter;
  const shortfall = Math.max(0, 1 - effective / Math.max(1, f.strength));

  let damage = 0;
  let salvage = 0;
  const injured: string[] = [];
  const deaths: string[] = [];
  let outcome: IntrusionRecord["outcome"];

  if (repelled) {
    outcome = "repelled";
    damage = Math.round(1 + rng.next() * 2 + (muster === "overload" ? 4 : 0));
    salvage = Math.round(240 + f.tier * 90 + rng.int(0, 120));
    aegis.repelled = (aegis.repelled ?? 0) + 1;
    aegis.pressure = Math.max(5, (aegis.pressure ?? 40) - 8);
  } else if (muster === "evacuate") {
    outcome = "evacuated";
    damage = Math.round((8 + shortfall * 10) * (offline ? 0.5 : 1));
    salvage = Math.round(60 + f.tier * 25);
    aegis.breaches = (aegis.breaches ?? 0) + 1;
    aegis.pressure = Math.min(100, (aegis.pressure ?? 40) + 5);
  } else {
    outcome = "breach";
    damage = Math.round(6 + shortfall * 16 + (muster === "overload" ? 4 : 0));
    salvage = Math.round(90 + f.tier * 35);
    aegis.breaches = (aegis.breaches ?? 0) + 1;
    aegis.pressure = Math.min(100, (aegis.pressure ?? 40) + 7);
  }

  aegis.integrity = aegis.integrity ?? {};
  aegis.integrity[town] = Math.max(5, integrityOf(state, town) - damage);
  aegis.salvage = (aegis.salvage ?? 0) + salvage;
  // Phase B: breaches feed the wound and chew the works. A
  // repelled Rift takes no ground; an evacuated one takes a
  // tile; a breach through a held wall takes two.
  const fort = fortOf(state, town);
  if ((fort.wall ?? 0) + (fort.pylon ?? 0) + (fort.watch ?? 0) > 0) {
    aegis.fortifications ??= {};
    aegis.fortifications[town] = {
      ...fort,
      condition: Math.max(10, fortCondition(state, town) - damage * (outcome === "repelled" ? 0.5 : 0.9)),
    };
  }
  const creepGain = outcome === "breach" ? 1 : outcome === "evacuated" ? 1 : 0;
  const creepGrown = creepGain ? growCreep(state, town, creepGain, rng) : 0;
  if (city && outcome !== "repelled") {
    city.housing = Math.max(5, city.housing - Math.round(damage / 2));
    city.jobs = Math.max(5, city.jobs - Math.round(damage / 3));
    city.power = Math.max(10, city.power - Math.round(damage / 2));
    city.water = Math.max(10, city.water - Math.round(damage / 3));
  }
  // Repair bills land in cash; bounded, never a death spiral.
  const bill = outcome === "repelled" ? 0 : Math.min(4000, 350 * f.tier + damage * 60);
  if (bill > 0) state.cash -= bill;

  // Casualties. Only a breach, only those who stood, only
  // online, never the player, never the four principals.
  if (outcome === "breach" && !offline) {
    const deathP = Math.min(0.18, 0.035 + shortfall * 0.28) * (muster === "overload" ? 1.5 : 1);
    const injuryP = Math.min(0.45, 0.16 + shortfall * 0.4);
    const dead: Worker[] = [];
    for (const w of state.workers) {
      if (w.injuredUntil !== undefined && w.injuredUntil > state.time) continue;
      if (w.isPlayer) {
        if (rng.chance(injuryP * 0.7)) {
          w.injuredUntil = state.time + rng.int(5, 12) * 1440;
          injured.push(w.name);
        }
        continue;
      }
      if ((PRINCIPALS as readonly string[]).includes(w.name)) continue;
      if (rng.chance(deathP)) dead.push(w);
      else if (rng.chance(injuryP)) {
        w.injuredUntil = state.time + rng.int(6, 16) * 1440;
        injured.push(w.name);
      }
    }
    for (const w of dead) {
      deaths.push(w.name);
      aegis.memorial = aegis.memorial ?? [];
      aegis.memorial.push({
        name: w.name,
        day: today,
        town: townName,
        note: `${resonantOf(w)?.label ?? "Crew"} — stood the wall at ${townName} on day ${today} and did not come down from it.`,
      });
      // Their heirloom, if they carried one, comes back to the
      // case. Tools outlive hands; that is the point of them.
      if (state.heirlooms) {
        for (const rec of Object.values(state.heirlooms)) {
          if (rec && rec.workerId === w.id) rec.workerId = null;
        }
      }
    }
    if (dead.length) {
      const deadIds = new Set(dead.map((w) => w.id));
      state.workers = state.workers.filter((w) => !deadIds.has(w.id));
    }
  }

  const record: IntrusionRecord = {
    day: today,
    town,
    tier: f.tier,
    outcome,
    defense,
    strength: f.strength,
    damage,
    salvage,
    injured,
    deaths,
    offline: offline || undefined,
  };
  aegis.history = [...(aegis.history ?? []), record].slice(-30);
  aegis.forecast = null;
  aegis.nextRiftDay = today + rng.int(16, 28);

  if (outcome === "repelled") {
    events.push({
      kind: "money",
      title: `Breach repelled at ${townName}`,
      body: `Tier ${f.tier} Rift, strength ${f.strength}, met a Defense Rating of ${defense}${muster === "overload" ? " with the pylons burning bright" : ""} and broke on it. Integrity −${damage}. Salvage crews recovered ${salvage} units from the field. The bastion holds, and the town knows whose walls held.`,
      legacy: 2,
    });
  } else if (outcome === "evacuated") {
    events.push({
      kind: "warn",
      title: `The outer works at ${townName} were given up`,
      body: `${offline ? "While you were away, the crew" : "The crew"} evacuated ahead of the tier ${f.tier} breach (strength ${f.strength} against Defense ${defense}). Nobody stood, nobody was hurt — and the Rift took its payment in structure instead: integrity −${damage}${bill ? `, repairs $${bill.toLocaleString()}` : ""}. ${salvage} salvage units were pulled from the edge of it.${creepGrown ? ` The creep took ${creepGrown} more tile${creepGrown === 1 ? "" : "s"} of the outskirts while the works stood empty.` : ""}`,
    });
  } else {
    events.push({
      kind: "incident",
      title: `Breach at ${townName}`,
      body: `The tier ${f.tier} Rift (strength ${f.strength}) came through a Defense Rating of ${defense}. Integrity −${damage}${bill ? `, emergency repairs $${bill.toLocaleString()}` : ""}. ${injured.length ? `Hurt: ${injured.join(", ")} — named, treated, and off the crew until cleared. ` : ""}${deaths.length ? "" : "Everyone who stood came down from the wall. This time."}${creepGrown ? ` Violet creep stands on ${creepGrown} more tile${creepGrown === 1 ? "" : "s"} than it did yesterday.` : ""}`,
      legacy: deaths.length ? 0 : 1,
    });
    for (const name of deaths) {
      events.push({
        kind: "incident",
        title: name,
        body: `${name} did not come down from the wall at ${townName}. There is no version of this that is a mechanic first. The crew carried ${name} in, the town said the name out loud, and the memorial on the Record tab carries it now — permanently, across every career that follows.`,
        history: `${name} died holding the wall at ${townName} (day ${today})`,
      });
    }
  }
  return events;
}

/**
 * The daily latch. Pre-trigger: nothing written, no RNG drawn,
 * unless the terms are met and the offer is due. Post-trigger:
 * bastion drift, Rift scheduling, the muster question, and
 * breach resolution. `offline` is the fairness switch.
 */
export function dailyAegis(
  state: GameState,
  today: number,
  rng: Rng,
  offline: boolean,
): AegisEvent[] {
  const events: AegisEvent[] = [];
  if (!isFractured(state)) {
    if (
      aegisEligible(state) &&
      !state.pendingChoice &&
      today >= (state.aegis?.deferUntilDay ?? 0) &&
      state.aegis?.offeredDay !== today
    ) {
      state.aegis = { ...(state.aegis ?? {}), offeredDay: today };
      state.pendingChoice = {
        id: "aegisTurn",
        title: "Something's wrong with the sky",
        body: "Bev doesn't knock. \"You've built enough of this town that people look at you when they're scared,\" she says. \"So look up, and tell me what you see.\" The sky over the water tower is wrong in a way that has no trade name yet. Facing it changes the world permanently for this career — towns become bastions, the work becomes reconstruction and defence, and there is no road back to the calm. Not yet costs nothing: the question will return in 30 days, and Act I remains a complete life.",
        options: [
          { id: "face", label: "Face it — whatever is coming, we build against it" },
          { id: "defer", label: "Not yet — the calm is worth keeping a while longer" },
        ],
      };
      events.push({
        kind: "warn",
        title: "Something's wrong with the sky",
        body: "Bev is waiting on the Site tab. The question she is asking does not expire, and neither does the calm — until you answer it the other way.",
      });
    }
    return events;
  }

  const aegis = state.aegis!;
  // Phase B: a Phase A save grows its wound here, stated once.
  events.push(...ensureWound(state, rng));
  // Bastion drift: reconstruction is daily work, saturation
  // creeps, salvage gets used. Pylon arrays calm the air;
  // creep on the ground pushes back against all of it.
  aegis.integrity = aegis.integrity ?? {};
  let pylonTiers = 0;
  let upkeep = 0;
  for (const town of ["halston", "portsable"] as const) {
    const city = cityOfTown(state, town);
    if (!city) continue;
    const creep = creepOf(state, town).length;
    aegis.integrity[town] = Math.max(
      5,
      Math.min(100, integrityOf(state, town) + 0.6 - creep * 0.01),
    );
    // Creep degrades what it stands on: shelter, work, grid.
    if (creep > 0) {
      city.housing = Math.max(5, city.housing - creep * 0.0015);
      city.jobs = Math.max(5, city.jobs - creep * 0.0015);
      city.power = Math.max(10, city.power - creep * 0.001);
      city.water = Math.max(10, city.water - creep * 0.001);
    }
    const f = fortOf(state, town);
    pylonTiers += f.pylon ?? 0;
    upkeep += ((f.wall ?? 0) + (f.pylon ?? 0) + (f.watch ?? 0)) * FORT_UPKEEP_PER_TIER;
  }
  if (upkeep > 0) state.cash -= upkeep;
  aegis.saturation = Math.min(
    100,
    Math.max(0, (aegis.saturation ?? 35) + 0.06 - Math.min(3, pylonTiers) * 0.025),
  );
  const totalCreep =
    creepOf(state, "halston").length + creepOf(state, "portsable").length;
  aegis.pressure = Math.min(
    100,
    Math.max(5, (aegis.pressure ?? 40) + 0.05 + totalCreep * 0.002),
  );
  aegis.salvage = Math.max(0, Math.floor((aegis.salvage ?? 0) * 0.99));

  // Bastion works advance by the hands available. Sealing is
  // worked at the Rift's edge: injury possible, online only,
  // named, never fatal, principals never on the edge crew.
  if (aegis.works?.length) {
    const hands = handsAvailable(state);
    const remaining: BastionWork[] = [];
    for (const work of aegis.works) {
      work.progress += hands;
      const city = cityOfTown(state, work.town);
      const townName = city?.name ?? work.town;
      if (work.kind === "seal" && !offline) {
        for (const w of state.workers) {
          if (w.isPlayer) continue;
          if ((PRINCIPALS as readonly string[]).includes(w.name)) continue;
          if (w.injuredUntil !== undefined && w.injuredUntil > state.time) continue;
          if (rng.chance(0.006)) {
            w.injuredUntil = state.time + rng.int(4, 10) * 1440;
            events.push({
              kind: "incident",
              title: `${w.name} hurt at the creep's edge`,
              body: `Sealing work is done where the ground is wrong, and today it took ${w.name} — hurt, named, treated, and off the crew until cleared. Nobody dies sealing; the edge is dangerous, not hungry. The work goes on with the hands that remain.`,
            });
          }
        }
      }
      if (work.progress < work.required) {
        remaining.push(work);
        continue;
      }
      if (work.kind === "seal") {
        const tiles = creepOf(state, work.town);
        const removed = Math.min(SEAL_TILES_PER_WORK, tiles.length);
        tiles.splice(tiles.length - removed, removed);
        aegis.sealedTiles = (aegis.sealedTiles ?? 0) + removed;
        aegis.sealWorks = (aegis.sealWorks ?? 0) + 1;
        aegis.pressure = Math.max(5, (aegis.pressure ?? 40) - 2);
        events.push({
          kind: "money",
          title: `Ground taken back at ${townName}`,
          body: `The sealing crew comes in at dusk with ${removed} tile${removed === 1 ? "" : "s"} of ${townName} clean again — pylon-set, shored, and walked twice. Sealed lifetime: ${aegis.sealedTiles} of the Sovereign ${SOVEREIGN_SEAL_TARGET}. The Rift is still a reality; it is also, tile by tile, a hindrance being managed.`,
          legacy: 2,
          history: `Sealed ${removed} creep tiles at ${townName} (${aegis.sealedTiles}/${SOVEREIGN_SEAL_TARGET} toward the Sovereign sealing)`,
        });
      } else {
        aegis.fortifications ??= {};
        const f = fortOf(state, work.town);
        aegis.fortifications[work.town] = {
          ...f,
          [work.kind]: work.tier ?? (f[work.kind] ?? 0) + 1,
          condition: f.condition ?? 100,
        };
        events.push({
          kind: "money",
          title: `${FORT_DEFS[work.kind].label} stands at ${townName}`,
          body: `Tier ${work.tier} complete — ${FORT_DEFS[work.kind].blurb} Defense Rating at ${townName} now reads ${defenseRating(state, work.town)}. Upkeep $${FORT_UPKEEP_PER_TIER * (work.tier ?? 1)}/day for this work alone; fortifications are a payroll, not a purchase.`,
          legacy: 1,
          history: `Built ${FORT_DEFS[work.kind].label.toLowerCase()} tier ${work.tier} at ${townName}`,
        });
      }
    }
    aegis.works = remaining;
  }

  // Creep spread: pressure and saturation drive it, pylons
  // slow it. A clean town under a hard sky can be re-seeded —
  // the Fracturing stays a possible reality until Act III
  // demotes it to weather.
  for (const town of ["halston", "portsable"] as const) {
    if (!cityOfTown(state, town)) continue;
    const tiles = creepOf(state, town);
    if (tiles.length === 0) {
      if ((aegis.pressure ?? 40) > 60 && rng.chance(0.03)) {
        growCreep(state, town, 1, rng);
        events.push({
          kind: "warn",
          title: "Creep returns",
          body: `A violet tile stands again on the outskirts of ${cityOfTown(state, town)?.name ?? town}. Sealed ground is not immune ground while the sky is broken — it is ground somebody has to keep.`,
        });
      }
      continue;
    }
    if (tiles.length >= CREEP_CAP) continue;
    const expected = creepSpreadPerDay(state, town);
    const whole = Math.floor(expected);
    const n = whole + (rng.chance(expected - whole) ? 1 : 0);
    if (n > 0) growCreep(state, town, n, rng);
  }

  if (aegis.forecast) {
    const f = aegis.forecast;
    if (today >= f.breachDay) {
      events.push(...resolveIntrusion(state, today, rng, offline));
    } else if (!f.musterAsked && !f.muster && !offline && !state.pendingChoice && f.breachDay - today <= 2) {
      f.musterAsked = true;
      const city = cityOfTown(state, f.town);
      state.pendingChoice = {
        id: "aegisMuster",
        title: `Muster at ${city?.name ?? f.town}`,
        body: `The tier ${f.tier} Rift breaches in ${f.breachDay - today} day${f.breachDay - today === 1 ? "" : "s"}: strength about ${f.strength} against a Defense Rating of ${defenseRating(state, f.town)}. How does the crew meet it? Holding risks named people. Evacuating risks the structure instead. Overloading the pylons burns integrity for strength, and the risk rises with the light.`,
        options: [
          { id: "hold", label: "Hold the wall — everyone stands" },
          { id: "evacuate", label: "Evacuate the outer works — nobody stands" },
          { id: "overload", label: "Overload the pylons — burn bright, pay in integrity" },
        ],
      };
      events.push({
        kind: "warn",
        title: "The muster question",
        body: `Bev has the crew list and a pencil. How ${city?.name ?? f.town} meets the breach is decided on the Site tab.`,
      });
    }
  } else if (today >= (aegis.nextRiftDay ?? Number.POSITIVE_INFINITY)) {
    events.push(scheduleForecast(state, today, rng));
  }
  return events;
}
