import type { City, GameState, TownStageId } from "./types";

/**
 * The Founding (v1.24): town stages.
 *
 * Richard's vision (2026-12-10): "the starting town to be in very
 * new development on a very small scale, starts with the base
 * building blocks that lead to a metropolis. You get first dibs on
 * either digging the first basement or framing the first structure
 * and live within it as it develops throughout your online/offline
 * progress."
 *
 * The town evolves Field → Hamlet → Village → Town → City →
 * Metropolis, derived from population and standing — never a
 * progress bar the player fills directly. Existing careers
 * grandfather in at Town (Halston's founding ~900) and play
 * exactly as v1.23: stage is read-only display for them, no gates,
 * no settler clock, no stage-up rewards. A Founding start begins
 * at Field scale with the founders present, the first structure
 * waiting, and systems unlocking at the stage a real settlement
 * would have them — service board at Village, the GC plan room at
 * Town — while founder dailies and the gig board guarantee work
 * from day one, so the harder start is never a trap.
 *
 * This module is pure derivation over state fields (no sim RNG, no
 * state.ts import): the daily founding tick and stage-up moment
 * live in sim.ts, creation in state.ts, gates at the boards.
 */

export interface TownStageDef {
  id: TownStageId;
  name: string;
  /** One line for the City tab: what this stage of settlement is. */
  blurb: string;
  /** Population floor for the stage. */
  population: number;
  /** Standing beyond headcount, where a stage asks for it. */
  legacy?: number;
  buildings?: number;
}

export const TOWN_STAGES: TownStageDef[] = [
  {
    id: "field",
    name: "The Field",
    blurb: "Surveyed lots, a road allowance, and whoever was stubborn enough to stay. The first structure is yours to raise.",
    population: 0,
  },
  {
    id: "hamlet",
    name: "Hamlet",
    blurb: "First houses occupied, a yard, a road with a name. Word of mouth is literal — everyone knows whose work leaked.",
    population: 50,
  },
  {
    id: "village",
    name: "Village",
    blurb: "Service work appears and the first shopfront opens. A place, not just a claim — the street starts posting jobs.",
    population: 140,
  },
  {
    id: "town",
    name: "Town",
    blurb: "GCs, tenders, the plan room. Halston as the established career knows it — work enough to bid against rivals.",
    population: 420,
  },
  {
    id: "city",
    name: "City",
    blurb: "Districts, industry at scale, a skyline with your build logs in it. The second town is a link, not a lifeline.",
    population: 1600,
    buildings: 14,
  },
  {
    id: "metropolis",
    name: "Metropolis",
    blurb: "The magnate's skyline. What began as one basement or one frame is a city that remembers who started it.",
    population: 4200,
    legacy: 80,
    buildings: 28,
  },
];

export const stageIndex = (id: TownStageId): number =>
  TOWN_STAGES.findIndex((s) => s.id === id);

export const stageDef = (id: TownStageId): TownStageDef =>
  TOWN_STAGES[stageIndex(id)] ?? TOWN_STAGES[0];

/** Standing that counts toward the higher stages: finished
 * buildings on the map, amenities, and offline mega-projects
 * standing in this town (industry/commerce made physical). */
export interface TownStanding {
  buildings: number;
  legacy: number;
}

export function townStandingOf(state: GameState, city: City, townId?: string): TownStanding {
  const town = townId ?? state.activeTown ?? "halston";
  let mega = 0;
  if (state.offlineProject?.completedDay !== undefined && state.offlineProject.town === town) mega++;
  for (const p of [state.industry?.factory, state.industry?.farm])
    if (p?.completedDay !== undefined && p.town === town) mega++;
  return {
    // A completed mega-project is a district anchor, worth several
    // ordinary buildings of standing; amenities are civic weight.
    buildings: city.buildings.length + (city.amenities?.length ?? 0) * 2 + mega * 6,
    legacy: state.legacyScore ?? 0,
  };
}

const meetsStage = (def: TownStageDef, city: City, standing: TownStanding): boolean =>
  city.population >= def.population &&
  (def.legacy === undefined || standing.legacy >= def.legacy) &&
  (def.buildings === undefined || standing.buildings >= def.buildings);

/** The town's derived stage. Pure: same city, same standing, same
 * stage — for grandfathered and founding careers alike. */
export function townStageFor(city: City, standing: TownStanding): TownStageId {
  let stage: TownStageId = "field";
  for (const def of TOWN_STAGES) if (meetsStage(def, city, standing)) stage = def.id;
  return stage;
}

/** The city a stage reads from, without creating one: a pre-v1.0
 * save with no city yet reads as the default Town it always was. */
const cityOrDefault = (state: GameState): City =>
  (state.activeTown ?? "halston") === "portsable"
    ? (state.portCity ?? { name: "Port Sable", population: 620, housing: 48, jobs: 42, power: 55, water: 70, buildings: [] })
    : (state.city ?? { name: "New Halston", population: 900, housing: 55, jobs: 50, power: 60, water: 60, buildings: [] });

export function townStageOf(state: GameState): TownStageId {
  const city = cityOrDefault(state);
  return townStageFor(city, townStandingOf(state, city));
}

export const isFoundingStart = (state: GameState): boolean => state.foundingStart === true;

/** The founding town itself — Halston, always, wherever the firm
 * is based later. Its stage is the arc's clock. */
export function foundingStageOf(state: GameState): TownStageId {
  const city = state.city ?? cityOrDefault(state);
  return townStageFor(city, townStandingOf(state, city, "halston"));
}

/**
 * Stage gates bind Founding starts only, and read the founding
 * town's stage. A grandfathered career keeps every system it has,
 * whatever its town derives to — the gate is the founding arc's
 * realism, never a removal.
 */
export function stageGateOpen(state: GameState, minStage: TownStageId): boolean {
  if (!isFoundingStart(state)) return true;
  return stageIndex(foundingStageOf(state)) >= stageIndex(minStage);
}

export interface StageTerm {
  label: string;
  current: number;
  target: number;
  met: boolean;
}

/** What the next stage asks for, term by term — progression you
 * can see on the City tab. Null at Metropolis. */
export function nextStageTerms(
  state: GameState,
): { next: TownStageDef; terms: StageTerm[] } | null {
  const city = cityOrDefault(state);
  const standing = townStandingOf(state, city);
  const current = townStageFor(city, standing);
  const next = TOWN_STAGES[stageIndex(current) + 1];
  if (!next) return null;
  const terms: StageTerm[] = [
    {
      label: "Population",
      current: Math.round(city.population),
      target: next.population,
      met: city.population >= next.population,
    },
  ];
  if (next.buildings !== undefined)
    terms.push({
      label: "Standing buildings & anchors",
      current: standing.buildings,
      target: next.buildings,
      met: standing.buildings >= next.buildings,
    });
  if (next.legacy !== undefined)
    terms.push({
      label: "Legacy",
      current: standing.legacy,
      target: next.legacy,
      met: standing.legacy >= next.legacy,
    });
  return { next, terms };
}

/**
 * Settlers arriving overnight in a founding town. The founders fund
 * the initial build and families follow the work: growth scales
 * with stage and with whether there's housing and employment to
 * arrive to. Deterministic — no RNG — and founding-only, so a
 * grandfathered town's population moves exactly as v1.23 moved it.
 */
export function settlersPerDay(state: GameState): number {
  if (!isFoundingStart(state)) return 0;
  const city = state.city ?? cityOrDefault(state);
  const stage = townStageFor(city, townStandingOf(state, city, "halston"));
  const base = { field: 2, hamlet: 3, village: 4, town: 6, city: 9, metropolis: 12 }[stage];
  let n = base;
  if (city.housing >= 50) n += 1;
  if (city.jobs >= 50) n += 1;
  if (city.housing < 25) n -= 1; // nowhere to live yet — arrivals slow
  if (city.jobs < 20) n -= 1; // no work to come to
  // A founding town never fully stalls: the founders keep the road
  // open and somebody's cousin always shows up with a truck.
  return Math.max(1, n);
}

/** Legacy banked when a founding town climbs a stage. */
export const STAGE_UP_LEGACY: Record<TownStageId, number> = {
  field: 0,
  hamlet: 2,
  village: 3,
  town: 5,
  city: 10,
  metropolis: 25,
};

/** Porch lines for the Life tab: what you see from home, by stage. */
export const PORCH_LINES: Record<TownStageId, string> = {
  field: "Your porch is a step and a view of surveyed lots. The road allowance ends at your yard, and the field is quiet enough to hear a hammer two lots over.",
  hamlet: "From the porch: first houses with lights on, a road with a name, and neighbours who wave because they watched you raise the walls.",
  village: "From the porch: a shopfront, service trucks on the street, kids cutting through the yard on their way somewhere that exists now.",
  town: "From the porch: a real town — plan room, GC signs, rooftops to the water tower. Some of those roofs are yours.",
  city: "From the porch: districts, cranes, a skyline. The street you live on was a field when you signed your name to it.",
  metropolis: "From the porch: a metropolis, and somewhere in it the first basement or first frame with your hands in the log. The town remembers.",
};

/** What home is worth, by stage — modest, display-and-quality only:
 * the house appreciates because the town around it did. */
export const HOME_VALUE_BY_STAGE: Record<TownStageId, number> = {
  field: 18000,
  hamlet: 42000,
  village: 85000,
  town: 165000,
  city: 290000,
  metropolis: 480000,
};
