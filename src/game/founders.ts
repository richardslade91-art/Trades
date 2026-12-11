import { dayOf } from "./clock";
import { scenarioById } from "./content";
import { createRng } from "./rng";
import { activeCity, legacyOf, peopleOf, projectsOf, townOf } from "./state";
import type {
  DailyContract,
  DailyMeter,
  DailyState,
  FounderId,
  GameState,
  GigArchetype,
  GigPhase,
  Project,
} from "./types";

/**
 * The Founding Fathers (v1.23): daily contracts.
 *
 * Richard's rulings (2026-12-10): daily contracts are drafted by
 * the founding fathers. Starting a small city destined for
 * metropolis is expensive; the founders help fund the initial
 * build, making room for the user to take their place in funding
 * later on. So each morning a founder drafts one piece of
 * town-building work and funds most of it while the town is young;
 * as reputation, legacy and population grow, the funding split
 * inverts until the player is the one paying for the town's daily
 * work — philanthropy with a streak attached. A daily invites,
 * never punishes: declining costs nothing, an unfinished day
 * refunds the player's escrowed share in full, and no policy ever
 * accepts one — the founders wrote it for you, not your foreman.
 *
 * Drafting draws from a derived per-day RNG stream, never the sim
 * stream: ignoring dailies leaves the game exactly as v1.22.
 * Completion/expiry logging lives in sim.ts; this module holds
 * definitions, drafting and the funding arithmetic.
 */

export interface FounderDef {
  id: FounderId;
  name: string;
  role: string;
  /** How their contracts read — each founder funds their own kind
   * of town-building. */
  flavour: string;
  startOpinion: number;
}

export const FOUNDERS: FounderDef[] = [
  {
    id: "crowe",
    name: "Elias Crowe",
    role: "Founding father — sawmill money, first stake in the town",
    flavour: "Crowe funds structure: roofs, frames, anything that stands up to a winter.",
    startOpinion: 10,
  },
  {
    id: "venn",
    name: "Marta Venn",
    role: "Founding father — storekeeper, keeps the town ledger",
    flavour: "Venn funds commerce: shopfronts, counters, the first shelf of goods.",
    startOpinion: 15,
  },
  {
    id: "thibault",
    name: "August Thibault",
    role: "Founding father — retired section foreman, laid the first road",
    flavour: "Thibault funds services: water, power, the lines under the street.",
    startOpinion: 5,
  },
];

export const founderById = (id: FounderId): FounderDef =>
  FOUNDERS.find((f) => f.id === id) ?? FOUNDERS[0];

/** Daily state, lazy-created so pre-v1.23 saves grow the layer on
 * first touch. */
export const dailyOf = (state: GameState): DailyState =>
  (state.daily ??= {
    streak: 0,
    bestStreak: 0,
    completed: 0,
    founderFunded: 0,
    playerFunded: 0,
  });

/** Founders join the people ledger (v1.4) alongside Bev/Brent/Dana/
 * Gord; old saves grow their entries on first touch. */
export function ensureFounders(state: GameState): void {
  const people = peopleOf(state);
  for (const f of FOUNDERS) {
    if (!people[f.id])
      people[f.id] = { company: "The founding fathers", opinion: f.startOpinion };
  }
}

interface DailyTemplate {
  title: string;
  blurb: string;
  archetype: GigArchetype;
  scope: GigPhase[];
  meter: DailyMeter;
  /** Founders lean to their own kind of work; any founder may
   * draft any contract, theirs come up more often. */
  founder: FounderId;
  /** Maturity (0..1) before this work appears in the draft pool. */
  minMaturity: number;
}

const TEMPLATES: DailyTemplate[] = [
  {
    title: "Repair the hall roof",
    blurb: "The community hall roof took the weather badly. Patch the framing, board it, tape it before the next rain finds the piano.",
    archetype: "repair",
    scope: ["framing", "hang", "tape"],
    meter: "housing",
    founder: "crowe",
    minMaturity: 0,
  },
  {
    title: "Board the first shop",
    blurb: "A storefront with bare studs sells nothing. Hang and tape the shop walls so the shelves can go up.",
    archetype: "board",
    scope: ["hang", "tape"],
    meter: "jobs",
    founder: "venn",
    minMaturity: 0,
  },
  {
    title: "Trench a service run",
    blurb: "Frame and board the service chase before the lines go in — water and power under the street, not over it.",
    archetype: "board",
    scope: ["framing", "hang"],
    meter: "water",
    founder: "thibault",
    minMaturity: 0,
  },
  {
    title: "Clear and frame a town lot",
    blurb: "A surveyed lot, a foundation waiting. Frame the first walls of somebody's house.",
    archetype: "board",
    scope: ["framing", "insulation"],
    meter: "housing",
    founder: "crowe",
    minMaturity: 0,
  },
  {
    title: "Tape out the schoolroom",
    blurb: "One room, thirty kids come September. Tape it clean enough to learn in.",
    archetype: "service",
    scope: ["tape"],
    meter: "housing",
    founder: "venn",
    minMaturity: 0,
  },
  {
    title: "Insulate the pumphouse",
    blurb: "Pipes freeze, towns go thirsty. Insulate and board the pumphouse before the cold does its arithmetic.",
    archetype: "reno",
    scope: ["insulation", "hang"],
    meter: "water",
    founder: "thibault",
    minMaturity: 0.15,
  },
  {
    title: "Frame the market stalls",
    blurb: "Saturday market needs stalls that survive the wind off the fields. Frame them, board the backs.",
    archetype: "board",
    scope: ["framing", "hang"],
    meter: "jobs",
    founder: "venn",
    minMaturity: 0.15,
  },
  {
    title: "Board the clinic rooms",
    blurb: "Two exam rooms and a waiting bench. Hang, tape, and keep the dust out of the bandages.",
    archetype: "board",
    scope: ["hang", "tape"],
    meter: "housing",
    founder: "crowe",
    minMaturity: 0.3,
  },
  {
    title: "Chase for the power drop",
    blurb: "The new feeder line needs its chase framed and boarded before the utility crew arrives.",
    archetype: "board",
    scope: ["framing", "hang"],
    meter: "power",
    founder: "thibault",
    minMaturity: 0.3,
  },
  {
    title: "Finish the library corner",
    blurb: "Insulate, board and tape the reading corner. A town with a library is a town staying.",
    archetype: "reno",
    scope: ["insulation", "hang", "tape"],
    meter: "jobs",
    founder: "venn",
    minMaturity: 0.45,
  },
  {
    title: "Frame the fire hall bay",
    blurb: "The truck needs a bay before winter. Frame it true; the doors hang on your layout.",
    archetype: "reno",
    scope: ["framing", "insulation", "hang"],
    meter: "housing",
    founder: "crowe",
    minMaturity: 0.45,
  },
  {
    title: "Board the substation shed",
    blurb: "Switchgear hates weather. Board and tape the shed that keeps the town lit.",
    archetype: "board",
    scope: ["hang", "tape"],
    meter: "power",
    founder: "thibault",
    minMaturity: 0.6,
  },
];

/**
 * How grown the town-and-firm are, 0..1: reputation carries the
 * most weight, then legacy, then population growth past founding.
 * Drives both the draft pool and the funding split.
 */
export function townMaturity(state: GameState): number {
  const city = activeCity(state);
  const foundingPop = townOf(state) === "portsable" ? 620 : 900;
  const popGrowth = Math.min(1, Math.max(0, (city.population - foundingPop) / 600));
  const m =
    Math.min(1, state.reputation / 20) * 0.45 +
    Math.min(1, legacyOf(state) / 100) * 0.3 +
    popGrowth * 0.25;
  return Math.min(1, Math.max(0, m));
}

/**
 * The founders' share of today's funding. A young town: they carry
 * 90% — starting a city is expensive and they know it. The share
 * falls as maturity rises, flooring at 10% while they still fund;
 * once the torch has passed, the town's daily work is yours to
 * fund entire.
 */
export function founderShareFor(state: GameState): number {
  if (state.daily?.torchPassedDay !== undefined) return 0;
  // One Truck Town (v1.36): the founders' purse is thinner, so
  // their share is capped lower and yours starts bigger. The
  // maturity slide and 10% floor are unchanged underneath.
  const cap = state.scenario
    ? (scenarioById(state.scenario.id)?.founderShareCap ?? 0.9)
    : 0.9;
  return Math.round(Math.min(cap, Math.max(0.1, 0.9 - townMaturity(state) * 0.95)) * 100) / 100;
}

/** The accepted daily project running today, if any. */
export const activeDailyProject = (state: GameState): Project | undefined =>
  projectsOf(state).find((p) => p.daily && !p.completed);

/** A daily was already completed today (no second draft). */
const completedToday = (state: GameState): boolean =>
  dailyOf(state).lastCompletedDay === dayOf(state.time);

/**
 * Draft today's contract if none is waiting. Derived stream only —
 * the sim RNG is never touched, so a career that ignores the
 * founders plays byte-identically to v1.22 on every metric.
 * Returns the waiting contract, or undefined when today is settled
 * (declined, accepted and running, or already completed).
 */
export function ensureDaily(state: GameState): DailyContract | undefined {
  const daily = dailyOf(state);
  const today = dayOf(state.time);
  if (daily.drafted?.day === today) return daily.drafted;
  daily.drafted = undefined;
  if (daily.declinedDay === today || completedToday(state) || activeDailyProject(state))
    return undefined;
  ensureFounders(state);
  const town = townOf(state);
  const rng = createRng(
    (state.seed ^ Math.imul(today, 2654435761) ^ (town === "portsable" ? 0x51ab : 0x9e37)) >>> 0,
  );
  const founder = rng.pick(FOUNDERS);
  const maturity = townMaturity(state);
  const pool = TEMPLATES.filter((t) => maturity >= t.minMaturity);
  const own = pool.filter((t) => t.founder === founder.id);
  const template = own.length && rng.chance(0.65) ? rng.pick(own) : rng.pick(pool);
  // Scope-hours stay well inside one shift for a small crew:
  // phase-sq-ft totals 200–440, growing modestly with the town.
  // A daily is a morning's town work, not a second contract.
  const phaseSqFt = Math.round((140 + rng.next() * 110 + maturity * 60) / 10) * 10;
  const totalSqFt = Math.max(80, Math.round(phaseSqFt / template.scope.length / 10) * 10);
  // Founder-funded pay sits above service-board rates while they
  // carry the town (premium ~1.25 early), settling to honest rates
  // as the player's share grows — but bounded hard: one contract a
  // day must smooth early cash, never replace tenders or service
  // work (bot-tuned, docs/balance.md v1.23).
  const share = founderShareFor(state);
  const premium = 1 + share * 0.28;
  const value = Math.round(((30 + phaseSqFt * 0.5) * premium) / 5) * 5;
  const angle = rng.next() * Math.PI * 2;
  const dist = 1.5 + rng.next() * 5;
  daily.drafted = {
    id: `daily-${today}`,
    day: today,
    founderId: founder.id,
    title: template.title,
    blurb: template.blurb,
    archetype: template.archetype,
    scope: [...template.scope],
    totalSqFt,
    ceilingShare: Math.round(rng.next() * 25) / 100,
    value,
    founderShare: share,
    meter: template.meter,
    meterGain: Math.round((0.04 + maturity * 0.08) * 100) / 100,
    x: Math.round(Math.cos(angle) * dist * 10) / 10,
    y: Math.round(Math.sin(angle) * dist * 10) / 10,
    town,
  };
  return daily.drafted;
}

/** The streak as it stands today: a completion yesterday or today
 * keeps it alive; anything older has quietly lapsed. */
export function currentStreak(state: GameState): number {
  const daily = dailyOf(state);
  if (daily.lastCompletedDay === undefined) return 0;
  return daily.lastCompletedDay >= dayOf(state.time) - 1 ? daily.streak : 0;
}

/** Streak milestones: every seventh consecutive day the founders
 * mark it — legacy, regard, and a material gift for the yard. */
export const STREAK_MILESTONE_EVERY = 7;
export const STREAK_GIFT_BOARDS = 15;

/**
 * Lapse an accepted-but-unfinished daily from a prior day: the
 * player's escrowed share comes back in full and the crew stands
 * down. Returns the lapsed project for the caller to log, or null.
 */
export function expireDaily(state: GameState): Project | null {
  const today = dayOf(state.time);
  const p = projectsOf(state).find((x) => x.daily && !x.completed && x.daily.day < today);
  if (!p?.daily) return null;
  p.completed = true;
  state.cash += p.daily.playerPaid;
  for (const w of state.workers) if (w.projectId === p.id) w.task = "idle";
  return p;
}

/**
 * The torch passes when the firm is plainly the town's funder now:
 * GC standing, a legacy with weight, and a town grown well past
 * founding — and only for a player who has actually walked the
 * arc (completed at least one founders' contract). Returns true
 * on the day it passes, for the caller to announce.
 */
export function checkTorch(state: GameState): boolean {
  const daily = dailyOf(state);
  if (daily.torchPassedDay !== undefined || daily.completed === 0) return false;
  const city = activeCity(state);
  const foundingPop = townOf(state) === "portsable" ? 620 : 900;
  if (state.reputation < 20 || legacyOf(state) < 60 || city.population < foundingPop + 300)
    return false;
  daily.torchPassedDay = dayOf(state.time);
  daily.drafted = undefined; // tomorrow's draft carries the new split
  return true;
}
