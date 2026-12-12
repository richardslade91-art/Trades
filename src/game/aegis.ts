import { totalLevel } from "./skills";
import { offerChoice } from "./calendar";
import type { Rng } from "./rng";
import type {
  AegisState,
  AnchorZoneId,
  BastionWork,
  Expedition,
  ExoticId,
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
 *
 * Phase C: The Deep (v1.42). The Gate opens both ways. Crew go
 * through it on expeditions — the Act II analogue of training:
 * off-site, time passes, stakes stated before dispatch — and
 * come back carrying the exotic materials no yard sells:
 * Void-Chitin, Aether-Quartz, Riftglass, Bloomsteel. Those
 * materials raise a fourth fortification tier, deepen sealing,
 * and upgrade Resonant tools. The specializations named in
 * Phase A gain mechanics, grown through Act II work with no
 * hard cap and diminishing returns. And when the Sovereign
 * ledger completes, the Binding is armed: accept, and the
 * rifts demote to a natural hindrance — weather, not
 * apocalypse (Richard's ruling) — while deferring costs
 * nothing and returns in 30 days. Deaths stay where Richard
 * put them: possible, named, never Bev, Brent, Dana or Gord,
 * never the player, and never while the player is away — an
 * expedition that returns during offline catch-up comes home
 * hurt at worst, at reduced yield.
 *
 * Act III: The Binding (v1.43). The magnate path reopens
 * transformed — exotic-fed research and Binding-era challenges
 * in magnate.ts — and the defence grid goes interstellar: the
 * Anchor Station, a four-zone large process (keel, ring,
 * habitat, dock) raised zone by zone with cash, salvage,
 * boards and exotics, advanced by available hands online and
 * offline alike, paying the bastions back in salvage, charter
 * income, housing and people. The calm is mature, not empty:
 * anchor drift rises in the joined system and resonance
 * storms discharge it — forecast days ahead, bounded damage,
 * never deaths, half stakes while the player is away. Rifts
 * remain weather, exactly as Richard ruled; storms are the
 * new danger rising inside the calm, hindrance-grade by
 * construction. Everything here is gated on the Binding:
 * an Act I or Act II career draws no RNG and writes nothing
 * for any of it.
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
  /** [cash, salvage, boards, crew-days] for tiers 1–4. The
   * fourth tier (v1.42) also consumes exotic material. */
  costs: [number, number, number, number][];
  /** Exotic consumed by the fourth tier, and how much. */
  tier4Exotic: [ExoticId, number];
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
      [20000, 900, 4500, 88],
    ],
    tier4Exotic: ["voidChitin", 6],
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
      [18000, 1300, 1700, 80],
    ],
    tier4Exotic: ["aetherQuartz", 6],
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
      [13000, 600, 2100, 64],
    ],
    tier4Exotic: ["riftglass", 4],
  },
};

/** [cash, salvage, boards, crew-days] for one sealing work. */
export const SEAL_COST: [number, number, number, number] = [700, 120, 200, 18];

/** Crew-days a sealing work actually requires (v1.52.2 QA): the
 * panel and the sim read the same number — Bloomsteel roots
 * faster, Geomancers shorten any sealing. */
export function sealRequired(state: GameState, bloomsteel: boolean): number {
  return Math.max(
    8,
    Math.round(SEAL_COST[3] * (bloomsteel ? 0.8 : 1) * (1 - Math.min(0.25, specPower(state, "geomancer") * 0.06))),
  );
}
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
  // Phase C: Geomancers read the ground and slow the seep;
  // after the Binding the Rift is weather, and weather is slower.
  const geomancer = 1 - Math.min(0.3, specPower(state, "geomancer") * 0.08);
  const bound = aegis.bindingDay !== undefined ? 0.5 : 1;
  return base * Math.pow(0.78, fortTier(state, town, "pylon")) * geomancer * bound;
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

/* ---------- Phase C: The Deep (v1.42) ---------- */

export interface ExoticDef {
  label: string;
  labelFr: string;
  blurb: string;
  blurbFr: string;
}

/** The strange roof over the material-grades ladder (§6.5).
 * Expedition- and salvage-only; never for sale. */
export const EXOTICS: Record<ExoticId, ExoticDef> = {
  voidChitin: {
    label: "Void-Chitin",
    labelFr: "Chitine du Vide",
    blurb: "Fortification grade. The wall's fourth tier is faced with it.",
    blurbFr: "Grade fortification. Le quatrième palier du mur en est revêtu.",
  },
  aetherQuartz: {
    label: "Aether-Quartz",
    labelFr: "Quartz d'éther",
    blurb: "Pylon and energy systems. The array's fourth tier hums with it.",
    blurbFr: "Systèmes de pylônes et d'énergie. Le quatrième palier du réseau en bourdonne.",
  },
  riftglass: {
    label: "Riftglass",
    labelFr: "Verre de Faille",
    blurb: "Optics and sensors. The watchtower's fourth tier sees through it.",
    blurbFr: "Optique et capteurs. Le quatrième palier de la tour voit à travers.",
  },
  bloomsteel: {
    label: "Bloomsteel",
    labelFr: "Acier-fleur",
    blurb: "Living structural material. Sealing works set with it take five tiles.",
    blurbFr: "Matériau structural vivant. Les scellements qui en posent prennent cinq tuiles.",
  },
};

export const exoticOf = (state: GameState, id: ExoticId): number =>
  state.aegis?.exotics?.[id] ?? 0;

function addExotic(state: GameState, id: ExoticId, n: number): void {
  const aegis = state.aegis!;
  aegis.exotics ??= {};
  aegis.exotics[id] = Math.max(0, (aegis.exotics[id] ?? 0) + n);
}

/** Resonance strength of one worker: no hard cap (Richard's
 * doctrine), diminishing — the first shifts in the dark teach
 * the most. Tool upgrades (below) add flat strength. */
export const resonanceStrength = (w: Worker): number =>
  1 - Math.exp(-(w.resonantXp ?? 0) / 120);

export const toolLevelOf = (state: GameState, w: Worker): number =>
  state.aegis?.resonantTools?.[String(w.id)] ?? 0;

/** Aggregate strength of a specialization among hands present
 * and able — the bounded input every spec effect reads. */
export function specPower(state: GameState, specId: string): number {
  if (!isFractured(state)) return 0;
  let power = 0;
  for (const w of state.workers) {
    if (w.resonant !== specId) continue;
    if (w.injuredUntil !== undefined && w.injuredUntil > state.time) continue;
    if (w.expeditionUntil !== undefined && w.expeditionUntil > state.time) continue;
    power += 0.4 + resonanceStrength(w) + toolLevelOf(state, w) * 0.25;
  }
  return power;
}

/** Grow Resonance through Act II work. Only the Fractured
 * grow; Act I writes nothing. */
function gainResonance(state: GameState, workers: Worker[], xp: number): void {
  if (!isFractured(state)) return;
  for (const w of workers) w.resonantXp = (w.resonantXp ?? 0) + xp;
}

const presentCrew = (state: GameState): Worker[] =>
  state.workers.filter(
    (w) =>
      !(w.injuredUntil !== undefined && w.injuredUntil > state.time) &&
      !(w.expeditionUntil !== undefined && w.expeditionUntil > state.time),
  );

export interface ExpeditionDef {
  label: string;
  labelFr: string;
  days: number;
  /** [cash, salvage] provisions, paid at dispatch. */
  cost: [number, number];
  /** Per-hand risks, stated before dispatch. Death only online,
   * only on return, never principals, never the player. */
  injuryP: number;
  deathP: number;
  blurb: string;
  blurbFr: string;
}

export const EXPEDITIONS: Record<1 | 2 | 3, ExpeditionDef> = {
  1: {
    label: "The Shallows",
    labelFr: "Les Hauts-fonds",
    days: 3,
    cost: [600, 60],
    injuryP: 0.08,
    deathP: 0,
    blurb: "Three days past the Gate. Exotics in ones and twos; hurt is possible, dying is not.",
    blurbFr: "Trois jours au-delà de la Porte. Des exotiques à l'unité; on peut y être blessé, pas y mourir.",
  },
  2: {
    label: "The Deep",
    labelFr: "Les Profondeurs",
    days: 5,
    cost: [1400, 140],
    injuryP: 0.16,
    deathP: 0.02,
    blurb: "Five days. Real yields, real risk — named people, stated plainly before anyone steps through.",
    blurbFr: "Cinq jours. De vrais rendements, un vrai risque — des gens nommés, dit franchement avant le départ.",
  },
  3: {
    label: "The Abyss",
    labelFr: "L'Abîme",
    days: 8,
    cost: [2800, 260],
    injuryP: 0.26,
    deathP: 0.05,
    blurb: "Eight days where the Rift is thickest. The richest hauls in the game, priced accordingly.",
    blurbFr: "Huit jours là où la Faille est la plus épaisse. Les plus riches récoltes du jeu, au prix qui va avec.",
  },
};

export const expeditionsOf = (state: GameState): Expedition[] =>
  state.aegis?.expeditions ?? [];

/** Hands eligible to step through: able, present, not already
 * beyond the Gate. The player may go — and never dies there. */
export const expeditionEligible = (state: GameState): Worker[] =>
  presentCrew(state).filter((w) => w.role !== "pm");

/**
 * Dispatch a Gate Expedition. Crew defaults to the three
 * strongest eligible hands (Resonance first); explicit ids are
 * honoured when given. Provisions paid up front; the risk was
 * printed on the button before anyone stepped through.
 */
/** The hands a dispatch would send by default (v1.52.2 QA): named
 * on the card before anyone steps through — risk is personal. */
export const expeditionCrew = (state: GameState): Worker[] =>
  [...expeditionEligible(state)]
    .sort(
      (a, b) =>
        resonanceStrength(b) + totalLevel(b) / 200 -
        (resonanceStrength(a) + totalLevel(a) / 200),
    )
    .slice(0, 3);

export function beginExpedition(
  state: GameState,
  town: BastionTown,
  depth: 1 | 2 | 3,
  today: number,
  creditFloor: number,
  workerIds?: number[],
): BastionWorkResult {
  if (!isFractured(state)) return { ok: false, reason: "The sky is still whole. There is no Gate." };
  if (!cityOfTown(state, town)) return { ok: false, reason: "No bastion there." };
  const def = EXPEDITIONS[depth];
  const eligible = expeditionEligible(state);
  let crew: Worker[];
  if (workerIds?.length) {
    crew = workerIds
      .map((id) => eligible.find((w) => w.id === id))
      .filter((w): w is Worker => w !== undefined);
    if (crew.length !== workerIds.length)
      return { ok: false, reason: "Someone named for the Gate can't go — hurt, away, or already beyond it." };
  } else {
    crew = expeditionCrew(state);
  }
  if (crew.length < 2)
    return { ok: false, reason: "Nobody goes through the Gate alone, and fewer than two hands can go." };
  if (crew.length > 4)
    return { ok: false, reason: "The Gate takes four at most. A fifth hand is a fifth funeral waiting." };
  const [cash, salvage] = def.cost;
  if (state.cash - cash < creditFloor)
    return { ok: false, reason: `Not enough cash or credit for provisions ($${cash.toLocaleString()} needed).` };
  if ((state.aegis?.salvage ?? 0) < salvage)
    return { ok: false, reason: `Not enough salvage for provisions (${salvage} units needed).` };
  state.cash -= cash;
  state.aegis!.salvage = (state.aegis!.salvage ?? 0) - salvage;
  const returnDay = today + def.days;
  for (const w of crew) w.expeditionUntil = returnDay * 1440;
  const id = Math.max(0, ...expeditionsOf(state).map((e) => e.id)) + 1;
  state.aegis!.expeditions = [
    ...expeditionsOf(state),
    { id, town, depth, workerIds: crew.map((w) => w.id), startedDay: today, returnDay },
  ];
  const risk =
    def.deathP > 0
      ? `Risk stated: about ${Math.round(def.injuryP * 100)}% hurt, ${Math.round(def.deathP * 100)}% dead, per hand.`
      : `Risk stated: about ${Math.round(def.injuryP * 100)}% hurt per hand; nobody dies in the Shallows.`;
  return {
    ok: true,
    message: `${crew.map((w) => w.name).join(", ")} step through the Gate into ${def.label} — back on day ${returnDay}, if the Deep is kind. ${risk}`,
  };
}

/** The exotic a Resonant tool upgrade consumes, by spec. */
const TOOL_EXOTIC: Record<string, ExoticId> = {
  warden: "voidChitin",
  bulwark: "voidChitin",
  geomancer: "bloomsteel",
  anchor: "bloomsteel",
  technoWeaver: "aetherQuartz",
  quartermaster: "aetherQuartz",
  tactician: "riftglass",
  emberheart: "riftglass",
};

/** Upgrade one worker's Resonant tool (levels 0–3): exotic
 * material worked into the kit they already carry. Strengthens
 * their specialization; never for sale, only ever made. */
export function upgradeResonantTool(
  state: GameState,
  workerId: number,
  creditFloor: number,
): BastionWorkResult {
  if (!isFractured(state)) return { ok: false, reason: "The sky is still whole." };
  const w = state.workers.find((x) => x.id === workerId);
  if (!w || !w.resonant) return { ok: false, reason: "No Resonant hand by that name on the crew." };
  const level = toolLevelOf(state, w);
  if (level >= 3) return { ok: false, reason: `${w.name}'s kit is as strange as it gets. There is no fourth working.` };
  const exotic = TOOL_EXOTIC[w.resonant] ?? "voidChitin";
  const need = level + 1;
  const cash = 400 * need;
  const salvage = 60 * need;
  if (exoticOf(state, exotic) < need)
    return { ok: false, reason: `Not enough ${EXOTICS[exotic].label} (${need} needed — expeditions bring it home).` };
  if (state.cash - cash < creditFloor)
    return { ok: false, reason: `Not enough cash or credit ($${cash.toLocaleString()} needed).` };
  if ((state.aegis?.salvage ?? 0) < salvage)
    return { ok: false, reason: `Not enough salvage on hand (${salvage} units needed).` };
  addExotic(state, exotic, -need);
  state.cash -= cash;
  state.aegis!.salvage = (state.aegis!.salvage ?? 0) - salvage;
  state.aegis!.resonantTools ??= {};
  state.aegis!.resonantTools[String(w.id)] = level + 1;
  return {
    ok: true,
    message: `${EXOTICS[exotic].label} worked into ${w.name}'s kit — Resonant tool level ${level + 1}. The ${resonantOf(w)?.label ?? "Resonant"} in them stands a little taller.`,
  };
}

/** The Binding has been accepted: rifts are weather now. */
export const isBound = (state: GameState): boolean =>
  state.aegis?.bindingDay !== undefined;


/* ---------- Act III: The Binding (v1.43) ---------- */

export interface AnchorZoneDef {
  label: string;
  labelFr: string;
  blurb: string;
  blurbFr: string;
  /** [cash, salvage, boards, crew-days], paid up front. */
  cost: [number, number, number, number];
  /** Exotics consumed, expedition-brought, never bought. */
  exotics: Partial<Record<ExoticId, number>>;
  /** Legacy banked when the zone comes online. */
  legacy: number;
}

/** The Anchor Station, zone by zone, in order. The first
 * off-world large process: multi-zone, offline-capable, fed
 * with exotics and salvage, paying demand back into the
 * bastions below it. */
export const ANCHOR_ZONES: Record<AnchorZoneId, AnchorZoneDef> = {
  keel: {
    label: "The keel",
    labelFr: "La quille",
    blurb: "The spine the rest hangs from. Salvage crews work its shadow: +8 salvage a day.",
    blurbFr: "L'épine dont tout le reste pend. Les équipes de récupération travaillent dans son ombre : +8 de récupération par jour.",
    cost: [60000, 1500, 6000, 120],
    exotics: { voidChitin: 8, aetherQuartz: 4 },
    legacy: 8,
  },
  ring: {
    label: "The ring",
    labelFr: "L'anneau",
    blurb: "Pylon lines tied into orbit. The air calms: saturation and drift ease daily.",
    blurbFr: "Les lignes de pylônes reliées à l'orbite. L'air se calme : la saturation et la dérive baissent chaque jour.",
    cost: [90000, 2200, 8000, 180],
    exotics: { aetherQuartz: 10, riftglass: 4 },
    legacy: 12,
  },
  habitat: {
    label: "The habitat",
    labelFr: "L'habitat",
    blurb: "Families above, families below. Housing, jobs and people grow in both bastions.",
    blurbFr: "Des familles en haut, des familles en bas. Logement, emplois et population croissent dans les deux bastions.",
    cost: [120000, 3000, 10000, 240],
    exotics: { bloomsteel: 10, voidChitin: 6 },
    legacy: 16,
  },
  dock: {
    label: "The dock",
    labelFr: "Le quai",
    blurb: "Council charters berth here: +$180 a day and +10 salvage, the joined economy paying rent.",
    blurbFr: "Les affrètements des Conseils y accostent : +180 $ par jour et +10 de récupération, l'économie jointe paie son loyer.",
    cost: [160000, 4000, 12000, 320],
    exotics: { riftglass: 8, bloomsteel: 8, aetherQuartz: 6 },
    legacy: 24,
  },
};

export const ANCHOR_ZONE_ORDER: AnchorZoneId[] = ["keel", "ring", "habitat", "dock"];

/** Station upkeep per online zone per day. */
export const ANCHOR_UPKEEP_PER_ZONE = 25;
/** Offline upkeep floor (v1.48, external consult finding):
 * bastion charges — fortification upkeep, Anchor Station
 * upkeep, intrusion and storm repair bills — used to subtract
 * cash unfloored during offline catch-up, so a thin-cash
 * absence could spiral past the operating line while the
 * player had no hand on the wheel. Online, charges land in
 * full exactly as before. Offline, a charge may draw cash
 * down to the credit floor (mirrors creditLimitFor in
 * state.ts; duplicated to keep this module cycle-free) and
 * any excess suspends into deferredUpkeep, stated in the
 * return report and repaid from positive cash on online
 * days. Nobody's absence is a debt trap. */
export function chargeBastion(state: GameState, amount: number, offline: boolean): number {
  if (amount <= 0) return 0;
  if (!offline) {
    state.cash -= amount;
    return 0;
  }
  const floor = -Math.min(40000, 4000 + state.reputation * 3000);
  const payable = Math.max(0, state.cash - floor);
  const paid = Math.min(amount, payable);
  state.cash -= paid;
  const suspended = amount - paid;
  if (suspended > 0 && state.aegis)
    state.aegis.deferredUpkeep = (state.aegis.deferredUpkeep ?? 0) + suspended;
  return suspended;
}

/** Repay suspended bastion charges from positive cash, online
 * days only, at most half the positive balance a day so the
 * firm keeps working capital. Returns amount repaid. */
export function repayDeferredUpkeep(state: GameState, offline: boolean): number {
  const owed = state.aegis?.deferredUpkeep ?? 0;
  if (offline || owed <= 0 || state.cash <= 0) return 0;
  const paid = Math.min(owed, Math.floor(state.cash / 2));
  if (paid <= 0) return 0;
  state.cash -= paid;
  state.aegis!.deferredUpkeep = owed - paid;
  return paid;
}


export const anchorZonesOnline = (state: GameState): number =>
  Object.keys(state.aegis?.anchor?.zones ?? {}).length;

export const anchorZoneOnline = (state: GameState, zone: AnchorZoneId): boolean =>
  state.aegis?.anchor?.zones?.[zone] !== undefined;

/** Act III tech read without a module cycle: magnate.ts owns
 * the tree, this reads the record. Unbound careers cannot
 * hold these nodes, so every hook below reads false there. */
const boundTech = (state: GameState, id: string): boolean =>
  state.magnate?.tech?.[id as keyof NonNullable<GameState["magnate"]>["tech"]] !== undefined;

/**
 * Begin an Anchor Station zone. Bound world only, zones in
 * order, one at a time, paid up front in cash (credit allowed),
 * salvage, boards and exotics. Advanced daily by available
 * hands, online and offline — the large process does not stop
 * because the player slept.
 */
export function beginAnchorZone(
  state: GameState,
  zone: AnchorZoneId,
  today: number,
  creditFloor: number,
): BastionWorkResult {
  if (!isBound(state))
    return { ok: false, reason: "The Anchor Station belongs to the bound world. Sixty sealed tiles, and the Binding answered, come first." };
  const aegis = state.aegis!;
  // Raise the full ledger, not a stub: a player may click
  // Raise the same day they accept the Binding, before the
  // first bound day roll initializes storms and drift.
  aegis.anchor ??= { zones: {}, work: null, drift: 20, stormsWeathered: 0, stormForecast: null };
  const anchor = aegis.anchor;
  if (anchor.zones?.[zone] !== undefined)
    return { ok: false, reason: `${ANCHOR_ZONES[zone].label} already stands in the joined sky.` };
  if (anchor.work)
    return { ok: false, reason: `${ANCHOR_ZONES[anchor.work.zone].label} is already under way — one zone at a time, done properly.` };
  const idx = ANCHOR_ZONE_ORDER.indexOf(zone);
  const prereq = idx > 0 ? ANCHOR_ZONE_ORDER[idx - 1] : null;
  if (prereq && anchor.zones?.[prereq] === undefined)
    return { ok: false, reason: `${ANCHOR_ZONES[prereq].label} comes first. Nothing hangs from air.` };
  const def = ANCHOR_ZONES[zone];
  for (const [kind, need] of Object.entries(def.exotics)) {
    const held = exoticOf(state, kind as ExoticId);
    if (held < (need ?? 0))
      return { ok: false, reason: `${def.label} needs ${need} ${EXOTICS[kind as ExoticId].label} — ${held} on hand. Expeditions bring it home; it is never for sale.` };
  }
  const short = payWork(state, def.cost, creditFloor);
  if (short) return { ok: false, reason: short };
  for (const [kind, need] of Object.entries(def.exotics))
    addExotic(state, kind as ExoticId, -(need ?? 0));
  anchor.work = { zone, progress: 0, required: def.cost[3], startedDay: today };
  return {
    ok: true,
    message: `${def.label} is under way — ${def.cost[3]} crew-days of work in the joined sky, paid in cash, salvage, boards and strange material. It advances while you sleep; large processes do.`,
  };
}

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
    if (w.expeditionUntil !== undefined && w.expeditionUntil > state.time) continue;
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
  // Phase C: Wardens organize the wall, Bulwarks are the wall,
  // Emberhearts keep frightened people standing on it. Bounded.
  const resonant =
    Math.min(8, specPower(state, "warden") * 2) +
    Math.min(10, specPower(state, "bulwark") * 3) +
    Math.min(4, specPower(state, "emberheart") * 1);
  return Math.round(
    18 + buildings + amenities + houses + crew + stock + integrityOf(state, town) / 10 + fort - creepDrag + resonant,
  );
}

/** Salvage-economy price pressure: scarcity bites, salvage on
 * hand eases it. Exactly 1 in Act I. */
export function salvagePriceMult(state: GameState): number {
  if (!isFractured(state)) return 1;
  // Quartermasters know what salvage is worth and to whom:
  // scarcity bites less hard with one keeping the ledger.
  const quartermaster = Math.min(0.05, specPower(state, "quartermaster") * 0.015);
  // The aether grid (v1.43) ties the exchange into the joined
  // system: scarcity eases a little further.
  const grid = boundTech(state, "aetherGrid") ? 0.03 : 0;
  return 1.18 - Math.min(0.16, (state.aegis?.salvage ?? 0) / 4000) - quartermaster - grid;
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
        (w) =>
          (w.injuredUntil === undefined || w.injuredUntil <= state.time) &&
          (w.expeditionUntil === undefined || w.expeditionUntil <= state.time),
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
  if (tier >= 4) return { ok: false, reason: `The ${FORT_DEFS[kind].label.toLowerCase()} stands at its fourth tier. There is no fifth.` };
  const cost = FORT_DEFS[kind].costs[tier];
  // The fourth tier is faced with exotic material (v1.42):
  // expedition-brought, never bought.
  const [exotic, exoticNeed] = FORT_DEFS[kind].tier4Exotic;
  if (tier === 3 && exoticOf(state, exotic) < exoticNeed)
    return { ok: false, reason: `The fourth tier is faced with ${EXOTICS[exotic].label} — ${exoticNeed} needed, ${exoticOf(state, exotic)} on hand. Expeditions bring it home.` };
  const short = payWork(state, cost, creditFloor);
  if (short) return { ok: false, reason: short };
  if (tier === 3) addExotic(state, exotic, -exoticNeed);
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
  bloomsteel = false,
): BastionWorkResult {
  if (!isFractured(state)) return { ok: false, reason: "The sky is still whole." };
  if (!cityOfTown(state, town)) return { ok: false, reason: "No bastion there." };
  if (workIn(state, town))
    return { ok: false, reason: "A bastion work is already under way there — one at a time, done properly." };
  if (creepOf(state, town).length === 0)
    return { ok: false, reason: "No creep stands there to seal. The ground is clean — for now." };
  // Bloomsteel sealing (v1.42): living material set into the
  // pylon line takes five tiles and roots faster. Geomancers
  // shorten any sealing work — they read where the ground
  // wants to close.
  if (bloomsteel && exoticOf(state, "bloomsteel") < 2)
    return { ok: false, reason: `Bloomsteel sealing needs 2 Bloomsteel on hand — expeditions bring it home.` };
  const short = payWork(state, SEAL_COST, creditFloor);
  if (short) return { ok: false, reason: short };
  if (bloomsteel) addExotic(state, "bloomsteel", -2);
  const tiles = bloomsteel ? 5 : SEAL_TILES_PER_WORK;
  const required = sealRequired(state, bloomsteel);
  state.aegis!.works = [
    ...(state.aegis!.works ?? []),
    { town, kind: "seal", progress: 0, required, startedDay: today, tiles },
  ];
  return {
    ok: true,
    message: `Sealing work begins at the creep's edge — ${required} crew-days to push back up to ${tiles} tiles${bloomsteel ? ", Bloomsteel rooting in the pylon line" : ""}. The hands know the risk; nobody works the edge alone.`,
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
  // After the Binding, gatherings come weaker: weather, not war.
  const boundMult = aegis.bindingDay !== undefined ? 0.75 : 1;
  const strength = Math.round((62 + tier * 9 + daysIn * 0.1 + rng.int(0, 14)) * boundMult);
  // Phase B: watchtowers see it sooner — a day per tier.
  // Phase C: a Tactician on the crew reads the sky a day
  // earlier still, and Riftglass in the tower sharpens it.
  const tactician = specPower(state, "tactician") >= 0.8 ? 1 : 0;
  // Riftglass optics (v1.43) read the sky two days sooner.
  const optics = boundTech(state, "riftglassOptics") ? 2 : 0;
  const warning = RIFT_WARNING_DAYS + fortTier(state, town, "watch") + tactician + optics;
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

  // Quartermasters strip a field properly: salvage yields rise.
  salvage = Math.round(salvage * (1 + Math.min(0.5, specPower(state, "quartermaster") * 0.12)));
  aegis.integrity = aegis.integrity ?? {};
  aegis.integrity[town] = Math.max(5, integrityOf(state, town) - damage);
  aegis.salvage = (aegis.salvage ?? 0) + salvage;
  // Exotics also come off intrusion fields (v1.42): salvage-only
  // besides expeditions, never for sale. Repelled fields give
  // more; a breach still leaves strange material in the rubble.
  const fieldKinds: ExoticId[] = ["voidChitin", "aetherQuartz", "riftglass", "bloomsteel"];
  const fieldCount = outcome === "repelled" ? 1 + Math.floor(f.tier / 2) : outcome === "breach" ? 1 : 0;
  for (let i = 0; i < fieldCount; i++)
    addExotic(state, fieldKinds[rng.int(0, 3)], 1);
  // Phase B: breaches feed the wound and chew the works. A
  // repelled Rift takes no ground; an evacuated one takes a
  // tile; a breach through a held wall takes two.
  const fort = fortOf(state, town);
  if ((fort.wall ?? 0) + (fort.pylon ?? 0) + (fort.watch ?? 0) > 0) {
    aegis.fortifications ??= {};
    aegis.fortifications[town] = {
      ...fort,
      // Bloomsteel frames (v1.43) root where they are planted:
      // the works are chewed at half rate.
      condition: Math.max(
        10,
        fortCondition(state, town) -
          damage * (outcome === "repelled" ? 0.5 : 0.9) * (boundTech(state, "bloomsteelFrames") ? 0.5 : 1),
      ),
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
  if (bill > 0) chargeBastion(state, bill, offline);

  // Casualties. Only a breach, only those who stood, only
  // online, never the player, never the four principals.
  if (outcome === "breach" && !offline) {
    // Wardens suppress casualties at bastion scale; Emberhearts
    // keep people standing and get them down alive. Bounded.
    const guard = 1 - Math.min(0.35, specPower(state, "warden") * 0.09 + specPower(state, "emberheart") * 0.05);
    const deathP = Math.min(0.18, 0.035 + shortfall * 0.28) * (muster === "overload" ? 1.5 : 1) * guard;
    const injuryP = Math.min(0.45, 0.16 + shortfall * 0.4) * guard;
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
      if (w.expeditionUntil !== undefined && w.expeditionUntil > state.time) continue;
      // Bulwarks hold breaches at real personal risk (§6.4).
      const personal = w.resonant === "bulwark" ? 1.4 : 1;
      if (rng.chance(deathP * personal)) dead.push(w);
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
  // Bound worlds gather farther apart: the hindrance keeps a
  // weather cadence, not a siege cadence.
  aegis.nextRiftDay = today + rng.int(16, 28) + (aegis.bindingDay !== undefined ? 14 : 0);
  // Resonance grows through the standing: everyone present who
  // lived through the day carries a little of it.
  gainResonance(state, presentCrew(state), outcome === "repelled" ? 6 : 4);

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

/** Exotic yield weights by depth: the Deep gives what the
 * Shallows only hints at. Deterministic counts, rolled kinds. */
function expeditionYield(
  state: GameState,
  exp: Expedition,
  rng: Rng,
  offline: boolean,
): Partial<Record<ExoticId, number>> {
  const kinds: ExoticId[] = ["voidChitin", "aetherQuartz", "riftglass", "bloomsteel"];
  const techno = 1 + Math.min(0.4, specPower(state, "technoWeaver") * 0.1);
  const base = [0, 3, 7, 13][exp.depth] * techno * (offline ? 0.7 : 1);
  const total = Math.max(1, Math.round(base * (0.75 + rng.next() * 0.5)));
  const out: Partial<Record<ExoticId, number>> = {};
  for (let i = 0; i < total; i++) {
    // Deeper water, stranger fish: Abyss skews to the rare kinds.
    const roll = rng.next() + (exp.depth - 1) * 0.12;
    const kind = kinds[Math.min(3, Math.floor(roll * 4))];
    out[kind] = (out[kind] ?? 0) + 1;
  }
  return out;
}

/**
 * Expeditions come home on their return day. Online, the
 * stated risk is real: injury, and in the Deep and Abyss,
 * death — named, memorialized, never principals, never the
 * player. Offline, the fairness rule holds: reduced yield,
 * hurt at worst, nobody dies while the player is away.
 */
function resolveExpeditions(
  state: GameState,
  today: number,
  rng: Rng,
  offline: boolean,
): AegisEvent[] {
  const aegis = state.aegis!;
  const events: AegisEvent[] = [];
  const due = expeditionsOf(state).filter((e) => today >= e.returnDay);
  if (!due.length) return events;
  aegis.expeditions = expeditionsOf(state).filter((e) => today < e.returnDay);
  for (const exp of due) {
    const def = EXPEDITIONS[exp.depth];
    const crew = exp.workerIds
      .map((id) => state.workers.find((w) => w.id === id))
      .filter((w): w is Worker => w !== undefined);
    for (const w of crew) w.expeditionUntil = undefined;
    const yields = expeditionYield(state, exp, rng, offline);
    for (const [kind, n] of Object.entries(yields))
      addExotic(state, kind as ExoticId, n ?? 0);
    const quartermaster = 1 + Math.min(0.5, specPower(state, "quartermaster") * 0.12);
    const salvage = Math.round(
      [0, 160, 340, 620][exp.depth] * quartermaster * (offline ? 0.7 : 1) * (0.8 + rng.next() * 0.4),
    );
    aegis.salvage = (aegis.salvage ?? 0) + salvage;
    aegis.expeditionsDone = (aegis.expeditionsDone ?? 0) + 1;
    const injured: string[] = [];
    const deaths: string[] = [];
    const dead: Worker[] = [];
    for (const w of crew) {
      const principal = (PRINCIPALS as readonly string[]).includes(w.name);
      const deathP = offline || principal || w.isPlayer ? 0 : def.deathP;
      const injuryP = def.injuryP * (offline ? 0.5 : 1) * (w.isPlayer ? 0.7 : 1);
      if (deathP > 0 && rng.chance(deathP)) dead.push(w);
      else if (rng.chance(injuryP)) {
        w.injuredUntil = state.time + rng.int(5, 14) * 1440;
        injured.push(w.name);
      }
    }
    for (const w of dead) {
      deaths.push(w.name);
      aegis.memorial = aegis.memorial ?? [];
      aegis.memorial.push({
        name: w.name,
        day: today,
        town: def.label,
        note: `${resonantOf(w)?.label ?? "Crew"} — went through the Gate into ${def.label} and did not come back through it. The crew carried the haul home. They would have wanted it used.`,
      });
      if (state.heirlooms)
        for (const rec of Object.values(state.heirlooms))
          if (rec && rec.workerId === w.id) rec.workerId = null;
    }
    if (dead.length) {
      const deadIds = new Set(dead.map((w) => w.id));
      state.workers = state.workers.filter((w) => !deadIds.has(w.id));
    }
    gainResonance(state, crew.filter((w) => !dead.includes(w)), exp.depth * 8);
    const yieldLine = Object.entries(yields)
      .map(([kind, n]) => `${n} ${EXOTICS[kind as ExoticId].label}`)
      .join(", ");
    events.push({
      kind: deaths.length ? "incident" : "money",
      title: `Expedition returns from ${def.label}`,
      body: `${crew.map((w) => w.name).join(", ")} come back through the Gate${offline ? " while you were away" : ""} carrying ${yieldLine}, and ${salvage} salvage units besides. Exotics are never for sale; they are for building with.${injured.length ? ` Hurt: ${injured.join(", ")} — named, treated, off the crew until cleared.` : " Everyone walks in under their own power."}`,
      legacy: exp.depth,
      history: `Gate Expedition returned from ${def.label} (${yieldLine})`,
    });
    for (const name of deaths)
      events.push({
        kind: "incident",
        title: name,
        body: `${name} did not come back through the Gate. The risk was stated before dispatch, in plain numbers, and ${name} stepped through anyway — that does not make it a mechanic. The memorial on the Record tab carries the name now, permanently.`,
        history: `${name} died beyond the Gate in ${def.label} (day ${today})`,
      });
  }
  return events;
}

/**
 * The Sovereign ledger complete arms the Binding (Richard's
 * ruling): the Fracturing stays accessible and overcomable,
 * and once the larger fulfilment is reached it becomes
 * another natural hindrance. Accepting is permanent;
 * deferring costs nothing and returns in 30 days.
 */
function armBinding(state: GameState, today: number, offline: boolean): AegisEvent[] {
  const aegis = state.aegis!;
  if (aegis.bindingDay !== undefined) return [];
  if ((aegis.sealedTiles ?? 0) < SOVEREIGN_SEAL_TARGET) return [];
  if (offline || state.pendingChoice) return [];
  if (today < (aegis.bindingDeferUntilDay ?? 0)) return [];
  if (aegis.sovereignArmedDay === today) return [];
  aegis.sovereignArmedDay = today;
  offerChoice(state, {
    id: "aegisBinding",
    title: "The Sovereign sealing",
    body: "Sixty tiles sealed. Bev reads the ledger twice, then looks at the sky the way she did the first day. \"It's not closed,\" she says. \"It'll never be closed. But it's... weather now, isn't it? Something you build around.\" The Binding joins the two environments into one system: the rifts persist as a natural hindrance — slower creep, weaker gatherings, longer quiet — and the calm that returns is the mature kind, with dangers rising inside it on a longer wave. It is permanent. Deferring costs nothing; the question returns in 30 days.",
    options: [
      { id: "bind", label: "Bind them — let the Rift become weather" },
      { id: "defer", label: "Not yet — the wound still needs watching" },
    ],
  });
  return [
    {
      kind: "warn",
      title: "The Sovereign sealing",
      body: "The ledger is complete and Bev is waiting on the Site tab. What the town has earned is not safety. It is a different relationship with the sky.",
    },
  ];
}

/** Accept the Binding: minimal Act III state, honestly scoped.
 * The magnate path reopens transformed in later builds; here,
 * the hindrance demotion itself is the mechanic. */
export function bindWorlds(state: GameState, today: number): AegisEvent[] {
  const aegis = state.aegis!;
  aegis.bindingDay = today;
  aegis.pressure = Math.min(aegis.pressure ?? 40, 35);
  aegis.saturation = Math.min(aegis.saturation ?? 35, 40);
  return [
    {
      kind: "money",
      title: "The Binding",
      body: "Pylon lines hum in a key nobody taught them, and somewhere above the water tower the broken sky knits into a system instead of a wound. The rifts remain — accessible, possible, real — and demoted: creep spreads at half pace, gatherings come weaker and farther apart, and the town builds the way it builds around winter. Calm, with dangers rising inside it. That was always the shape of the thing.",
      legacy: 15,
      history: "The Binding — the Rift became weather, and the calm that returned was the mature kind",
    },
  ];
}


/**
 * One bound day (v1.43): the Anchor Station advances and pays
 * its yields, anchor drift rises, and resonance storms gather
 * and discharge. Called only when the Binding holds, so Act I
 * and Act II draw no RNG and write nothing for any of it.
 * Storms are hindrance-grade by construction: forecast days
 * ahead, damage capped in single digits of integrity, repair
 * bills bounded, nobody hurt, nobody dies — the new danger
 * inside the calm, never a second apocalypse. Offline, a
 * storm that lands in your absence lands at half stakes.
 */
function dailyBinding(
  state: GameState,
  today: number,
  rng: Rng,
  offline: boolean,
): AegisEvent[] {
  const aegis = state.aegis!;
  const events: AegisEvent[] = [];
  if (aegis.anchor === undefined || aegis.anchor.nextStormDay === undefined) {
    // First bound day — or a ledger stub raised by an eager
    // Raise click before it. Heal the storm clock either way,
    // preserving any zones or work already standing.
    const fresh = aegis.anchor === undefined;
    aegis.anchor ??= { zones: {}, work: null, drift: 20, stormsWeathered: 0, stormForecast: null };
    aegis.anchor.nextStormDay = today + rng.int(24, 40);
    if (!fresh) {
      // Stub healed silently; the survey event below belongs
      // to the first bound morning only.
    } else {
    events.push({
      kind: "info",
      title: "The joined sky, surveyed",
      body: "Dana walks the pylon lines with a theodolite and a new kind of quiet. The Binding holds, and above the bastions there is room — for a keel, a ring, a habitat, a dock: an Anchor Station, raised zone by zone, the first large process of the bound world. The City tab carries the ledger. With the room comes drift: the joined system slides slowly from true, and now and then a resonance storm discharges it. Forecast, bounded, buildable-around — weather, of the new kind.",
      history: "The Anchor Station ledger opened — the bound world's first large process",
    });
    }
  }
  const anchor = aegis.anchor;
  const zones = anchorZonesOnline(state);
  const grid = boundTech(state, "aetherGrid") ? 1.5 : 1;

  // The station advances by the hands available, asleep or
  // awake. Anchor rigging speeds every lift.
  if (anchor.work) {
    const pace = handsAvailable(state) * (boundTech(state, "anchorRigging") ? 1.25 : 1);
    anchor.work.progress += pace;
    if (anchor.work.progress >= anchor.work.required) {
      const zone = anchor.work.zone;
      const def = ANCHOR_ZONES[zone];
      anchor.zones = { ...(anchor.zones ?? {}), [zone]: today };
      anchor.work = null;
      events.push({
        kind: "money",
        title: `${def.label} stands in the joined sky`,
        body: `${def.blurb} Legacy +${def.legacy}. The town looks up at lights it built, in a sky it joined — the mature calm, with a skyline in it.`,
        legacy: def.legacy,
        history: `Anchor Station: ${def.label.toLowerCase()} came online`,
      });
      gainResonance(state, presentCrew(state), 4);
    }
  }

  // Yields: the station pays the bastions back, daily, and
  // charges upkeep for the privilege. The aether grid
  // multiplies what the joined system returns.
  if (zones > 0) {
    chargeBastion(state, zones * ANCHOR_UPKEEP_PER_ZONE, offline);
    let salvageYield = 0;
    if (anchorZoneOnline(state, "keel")) salvageYield += 8;
    if (anchorZoneOnline(state, "dock")) {
      salvageYield += 10;
      state.cash += Math.round(180 * grid);
    }
    if (salvageYield > 0)
      aegis.salvage = (aegis.salvage ?? 0) + Math.round(salvageYield * grid);
    if (anchorZoneOnline(state, "ring")) {
      aegis.saturation = Math.max(0, (aegis.saturation ?? 35) - 0.05 * grid);
      aegis.pressure = Math.max(5, (aegis.pressure ?? 40) - 0.03 * grid);
    }
    if (anchorZoneOnline(state, "habitat")) {
      // Demand loop: families above draw families below —
      // housing, jobs and people in both bastions, slowly.
      for (const town of ["halston", "portsable"] as const) {
        const city = cityOfTown(state, town);
        if (!city) continue;
        city.population += 0.5 * grid;
        city.housing += 0.03 * grid;
        city.jobs += 0.03 * grid;
      }
    }
  }

  // Drift: the joined system slides from true. Anchors steady
  // it, the ring steadies it, storms discharge it.
  const steady =
    Math.min(0.3, specPower(state, "anchor") * 0.08) +
    (anchorZoneOnline(state, "ring") ? 0.25 : 0);
  anchor.drift = Math.max(0, Math.min(100, (anchor.drift ?? 20) + 0.8 + zones * 0.1 - steady));

  // Resonance storms: gathered on a weather cadence, forecast
  // days ahead (Riftglass optics see them sooner), discharged
  // against fortifications, Anchors and the station itself.
  if (anchor.stormForecast) {
    const f = anchor.stormForecast;
    if (today >= f.day) {
      anchor.stormForecast = null;
      anchor.stormsWeathered = (anchor.stormsWeathered ?? 0) + 1;
      anchor.drift = Math.max(0, (anchor.drift ?? 20) - 35);
      const shelter =
        Math.max(fortDefense(state, "halston"), fortDefense(state, "portsable")) +
        Math.min(12, specPower(state, "anchor") * 3) +
        zones * 6;
      const raw = Math.max(0, f.strength - shelter);
      const integrityLoss = Math.min(6, Math.round(raw / 8)) * (offline ? 0.5 : 1);
      const bill = Math.min(2500, Math.round(raw * 30)) * (offline ? 0.5 : 1);
      if (integrityLoss > 0) {
        aegis.integrity = aegis.integrity ?? {};
        for (const town of ["halston", "portsable"] as const)
          if (cityOfTown(state, town))
            aegis.integrity[town] = Math.max(5, integrityOf(state, town) - integrityLoss);
      }
      if (bill > 0) chargeBastion(state, Math.round(bill), offline);
      events.push({
        kind: integrityLoss > 0 ? "warn" : "info",
        title: "Resonance storm, weathered",
        body: `The joined sky rang like a struck beam for an hour${offline ? " while you were away" : ""} — strength about ${f.strength} against shelter ${Math.round(shelter)}. ${integrityLoss > 0 ? `Integrity −${integrityLoss} in both bastions${bill ? `, repairs $${Math.round(bill).toLocaleString()}` : ""}.` : "The works took it the way a roof takes rain."} Nobody was hurt; storms are weather now, and the drift reads truer for the discharge.`,
        legacy: integrityLoss === 0 ? 1 : 0,
      });
      anchor.nextStormDay = today + rng.int(35, 55);
    }
  } else if (today >= (anchor.nextStormDay ?? Number.POSITIVE_INFINITY)) {
    const warning = 5 + (boundTech(state, "riftglassOptics") ? 2 : 0);
    const strength = Math.round(30 + (anchor.drift ?? 20) * 0.4 + rng.int(0, 12));
    anchor.stormForecast = { day: today + warning, strength };
    events.push({
      kind: "warn",
      title: "A resonance storm is gathering",
      body: `The pylon lines have started to hum in a key that means weather. Strength about ${strength}, landing in ${warning} days. Fortifications, Anchors on the crew and the station itself are the shelter; the damage, when it comes, is bounded and nobody stands in it. Build around it — that is what the calm is for.`,
    });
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
      offerChoice(state, {
        id: "aegisTurn",
        title: "Something's wrong with the sky",
        body: "Bev doesn't knock. \"You've built enough of this town that people look at you when they're scared,\" she says. \"So look up, and tell me what you see.\" The sky over the water tower is wrong in a way that has no trade name yet. Facing it changes the world permanently for this career — towns become bastions, the work becomes reconstruction and defence, and there is no road back to the calm. Not yet costs nothing: the question will return in 30 days, and Act I remains a complete life.",
        options: [
          { id: "face", label: "Face it — whatever is coming, we build against it" },
          { id: "defer", label: "Not yet — the calm is worth keeping a while longer" },
        ],
      });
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
  // Phase C: expeditions come home on their return day,
  // fairness rule intact while the player is away.
  events.push(...resolveExpeditions(state, today, rng, offline));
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
    // Anchors steady the bastion: integrity mends a little
    // faster with the unchanged people holding it.
    const anchor = Math.min(0.4, specPower(state, "anchor") * 0.1);
    aegis.integrity[town] = Math.max(
      5,
      Math.min(
        100,
        integrityOf(state, town) +
          0.6 +
          anchor +
          (boundTech(state, "bloomsteelFrames") ? 0.2 : 0) -
          creep * 0.01,
      ),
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
  if (upkeep > 0) chargeBastion(state, upkeep, offline);
  repayDeferredUpkeep(state, offline);
  aegis.saturation = Math.min(
    100,
    Math.max(0, (aegis.saturation ?? 35) + 0.06 - Math.min(3, pylonTiers) * 0.025),
  );
  const totalCreep =
    creepOf(state, "halston").length + creepOf(state, "portsable").length;
  aegis.pressure = Math.min(
    100,
    Math.max(
      5,
      (aegis.pressure ?? 40) +
        0.05 +
        totalCreep * 0.002 -
        Math.min(0.04, specPower(state, "anchor") * 0.01),
    ),
  );
  aegis.salvage = Math.max(0, Math.floor((aegis.salvage ?? 0) * 0.99));

  // Bastion works advance by the hands available. Sealing is
  // worked at the Rift's edge: injury possible, online only,
  // named, never fatal, principals never on the edge crew.
  if (aegis.works?.length) {
    // Techno-Weavers build pylon-grade work faster; anchor
    // rigging (v1.43, bound world only) speeds every lift.
    const hands =
      (handsAvailable(state) + Math.min(2, specPower(state, "technoWeaver") * 0.5)) *
      (boundTech(state, "anchorRigging") ? 1.25 : 1);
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
        const removed = Math.min(work.tiles ?? SEAL_TILES_PER_WORK, tiles.length);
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
    gainResonance(state, presentCrew(state), 1);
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
      offerChoice(state, {
        id: "aegisMuster",
        title: `Muster at ${city?.name ?? f.town}`,
        body: `The tier ${f.tier} Rift breaches in ${f.breachDay - today} day${f.breachDay - today === 1 ? "" : "s"}: strength about ${f.strength} against a Defense Rating of ${defenseRating(state, f.town)}. How does the crew meet it? Holding risks named people. Evacuating risks the structure instead. Overloading the pylons burns integrity for strength, and the risk rises with the light.`,
        options: [
          { id: "hold", label: "Hold the wall — everyone stands" },
          { id: "evacuate", label: "Evacuate the outer works — nobody stands" },
          { id: "overload", label: "Overload the pylons — burn bright, pay in integrity" },
        ],
      });
      events.push({
        kind: "warn",
        title: "The muster question",
        body: `Bev has the crew list and a pencil. How ${city?.name ?? f.town} meets the breach is decided on the Site tab.`,
      });
    }
  } else if (today >= (aegis.nextRiftDay ?? Number.POSITIVE_INFINITY)) {
    events.push(scheduleForecast(state, today, rng));
  }
  // Act III (v1.43): the bound world's daily ledger. Gated on
  // the Binding, so Act I/II draw nothing and write nothing.
  if (isBound(state)) events.push(...dailyBinding(state, today, rng, offline));
  // The Sovereign ledger, complete, arms the Binding choice.
  events.push(...armBinding(state, today, offline));
  return events;
}
