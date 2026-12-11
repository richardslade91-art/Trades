import { dayOf } from "./clock";
import { stageIndex, townStageOf } from "./founding";
import { selfSufficiency } from "./industry";
import type { ExoticId, GameState, MagnateState, TechId } from "./types";

/**
 * The Magnate (v1.27): tech tree & challenges.
 *
 * Beyond GC, beyond developer: the stage where the firm stops
 * only building the town and starts deciding how building itself
 * is done. Earned, never picked (Richard's doctrine): headline
 * reputation 20 (the GC summit), legacy 40 (the town remembers),
 * and a town at City stage — or the equivalent standing of eight
 * families housed in houses you built from the survey pin, so a
 * grandfathered career whose town never re-founded can still
 * arrive. Recognition latches on the day roll (+10 legacy, the
 * ledger remembers); a veteran save that already qualifies reads
 * as magnate immediately, terms shown either way.
 *
 * The tech tree is research, not shopping: cash up front, office
 * days on the clock, one project at a time, prerequisites in
 * order. Nothing random is ever for sale and nothing here is
 * pay-to-win — every node is a real method with a bounded,
 * legible effect (single-digit to low-double-digit percent).
 * Challenges are the long horizon made visible: streets, families,
 * localization, a clean subdivision, a safe year — legacy for
 * finishing what a career is actually for.
 *
 * This module is derivation + definitions + the daily latch
 * (returning events for sim.ts to log); it imports no sim/state,
 * so effect hooks can read it from anywhere without a cycle.
 * Absent state = locked everything: pre-magnate play is v1.26
 * exactly, because every multiplier below reads 1.
 */

export const MAGNATE_REP = 20;
export const MAGNATE_LEGACY = 40;
export const MAGNATE_FAMILIES = 8;

export interface MagnateTerm {
  label: string;
  current: number;
  target: number;
  met: boolean;
}

const familiesHoused = (state: GameState): number =>
  state.subdivisionRecord?.housesOccupied ?? 0;

export function magnateTerms(state: GameState): MagnateTerm[] {
  const stage = townStageOf(state);
  const cityMet = stageIndex(stage) >= stageIndex("city");
  return [
    {
      label: "Headline reputation (GC summit)",
      current: state.reputation,
      target: MAGNATE_REP,
      met: state.reputation >= MAGNATE_REP,
    },
    {
      label: "Legacy",
      current: state.legacyScore ?? 0,
      target: MAGNATE_LEGACY,
      met: (state.legacyScore ?? 0) >= MAGNATE_LEGACY,
    },
    {
      label: cityMet
        ? "Town at City stage"
        : "Town at City stage — or families housed in your houses",
      current: cityMet ? MAGNATE_FAMILIES : familiesHoused(state),
      target: MAGNATE_FAMILIES,
      met: cityMet || familiesHoused(state) >= MAGNATE_FAMILIES,
    },
  ];
}

/** Derived live, latched or not: terms met is magnate, today. */
export const isMagnate = (state: GameState): boolean =>
  state.magnate?.sinceDay !== undefined ||
  magnateTerms(state).every((t) => t.met);

export const magnateOf = (state: GameState): MagnateState =>
  (state.magnate ??= {});

/* ---------- The tech tree ---------- */

export interface TechDef {
  id: TechId;
  name: string;
  branch: string;
  /** Cash paid up front. Research is bought with money and days,
   * never with luck. */
  cost: number;
  /** Office research days, one project at a time. */
  days: number;
  prereq?: TechId;
  /** Act III node (v1.43): researchable only after the Binding,
   * and fed with exotic material on top of cash and days. The
   * magnate path reopens transformed, exactly as ruled. */
  bindingEra?: boolean;
  exotic?: [ExoticId, number];
  /** The mechanical effect, in plain terms. */
  effect: string;
  /** Learning-card flavour: the real method, briefly. */
  lesson: string;
}

export const TECH_TREE: TechDef[] = [
  {
    id: "droneSurvey",
    name: "Drone survey",
    branch: "Ground",
    cost: 18000,
    days: 10,
    effect: "Surveying +25%.",
    lesson:
      "A drone with RTK positioning flies a lot in minutes and builds a surface model accurate to centimetres. The surveyor still owns the legal boundary — the drone just stops making them walk every contour.",
  },
  {
    id: "panelizedWalls",
    name: "Panelized walls",
    branch: "Structure",
    cost: 45000,
    days: 21,
    effect: "Framing +10%, lumber use −10%.",
    lesson:
      "Walls framed flat on a jig in the shop, trucked to site, and stood by crane. The framing happens out of the weather, square every time — site labour becomes assembly, and offcuts stay in the shop where they can be used.",
  },
  {
    id: "massTimber",
    name: "Mass timber",
    branch: "Structure",
    cost: 90000,
    days: 35,
    prereq: "panelizedWalls",
    effect: "Commercial framing +12%, commercial lumber use −8% more.",
    lesson:
      "Cross-laminated timber panels and glulam beams carry loads once reserved for steel and concrete, and they go up with a small crew and a crane. Canada grows the feedstock; the carbon stays locked in the building.",
  },
  {
    id: "roboticLayout",
    name: "Robotic layout",
    branch: "Precision",
    cost: 40000,
    days: 18,
    effect: "Framing and board work +5%, deficiency lists −20%.",
    lesson:
      "A robotic total station projects layout points straight from the drawing onto the slab — every stud, box and sleeve where the model says. Layout errors are the cheapest to prevent and the dearest to find at drywall.",
  },
  {
    id: "digitalModels",
    name: "Digital models (BIM)",
    branch: "Precision",
    cost: 75000,
    days: 30,
    prereq: "roboticLayout",
    effect: "Bid win chance +2 points, deficiency lists −30% more.",
    lesson:
      "Building information modelling: every trade's work in one coordinated model, clashes found on screen instead of in the ceiling. The estimate reads quantities off the model, so the number you bid is the building you priced.",
  },
  {
    id: "prefabPods",
    name: "Prefab bathroom pods",
    branch: "Services",
    cost: 55000,
    days: 24,
    effect: "Plumbing/electrical rough-in +12%, underground services +6%.",
    lesson:
      "Whole bathrooms built, plumbed, wired and tiled in a factory, craned into the structure and connected at a handful of points. The wettest, fiddliest rooms in the building stop depending on site conditions.",
  },
  {
    id: "radiantHeating",
    name: "Radiant heating",
    branch: "Services",
    cost: 50000,
    days: 21,
    effect: "HVAC work +8%, house asking price +2.5%.",
    lesson:
      "Warm water through tubing in the slab or under the floor: even heat, no blowing dust, and a pressure test before anything covers it — the test is the trade's signature. Buyers who have lived with it ask for it by name.",
  },
  {
    id: "renewables",
    name: "Renewables & energy scores",
    branch: "Services",
    cost: 110000,
    days: 40,
    prereq: "radiantHeating",
    effect:
      "House asking price +3.5% (+1% more with an Energy Advisor on staff). Your houses carry a posted energy score.",
    lesson:
      "Heat pumps, rooftop solar, and an EnerGuide-style energy score on the listing: the house's appetite, printed where buyers can read it. Efficient houses sell the decade of bills they won't send.",
  },
  /* --- Act III (v1.43): the tree grows a strange roof. These
   * nodes exist only in the bound world — the panel hides them
   * before the Binding, and the blocker refuses them — so an
   * Act I or Act II career never sees the sky it hasn't earned. */
  {
    id: "anchorRigging",
    name: "Anchor rigging",
    branch: "Binding",
    cost: 140000,
    days: 30,
    bindingEra: true,
    exotic: ["voidChitin", 8],
    effect: "Bastion works and Anchor Station zones advance 25% faster.",
    lesson:
      "Void-Chitin worked into rigging and lift points: the material that faced the wall now hangs the ring. Every lift plan still gets engineered and signed — the strange material changes the loads, not the discipline.",
  },
  {
    id: "riftglassOptics",
    name: "Riftglass optics",
    branch: "Binding",
    cost: 120000,
    days: 26,
    bindingEra: true,
    exotic: ["riftglass", 8],
    effect: "Rift gatherings and resonance storms are seen two days sooner.",
    lesson:
      "Riftglass lenses in the watchtower and the survey kit: the sky's weather read like a barometer. Prediction is a trade skill — the forecast only pays if somebody built the instrument and somebody watches it.",
  },
  {
    id: "bloomsteelFrames",
    name: "Bloomsteel frames",
    branch: "Binding",
    cost: 160000,
    days: 36,
    prereq: "anchorRigging",
    bindingEra: true,
    exotic: ["bloomsteel", 10],
    effect: "Fortification condition loss halved; bastion integrity mends faster.",
    lesson:
      "Living structural material set into frames and wall plates, rooting where it is planted. Self-repairing is not maintenance-free — it is maintenance of a different kind, and the inspection schedule says so in writing.",
  },
  {
    id: "aetherGrid",
    name: "The aether grid",
    branch: "Binding",
    cost: 200000,
    days: 45,
    prereq: "riftglassOptics",
    bindingEra: true,
    exotic: ["aetherQuartz", 12],
    effect: "Anchor Station yields +50%; salvage scarcity eases further.",
    lesson:
      "Aether-Quartz resonators tying the pylon lines, the station ring and the town grid into one system. Two environments, one load path — the Binding expressed as electrical work, with the same lockout rules as any panel.",
  },
];

export const techDef = (id: TechId): TechDef =>
  TECH_TREE.find((t) => t.id === id) ?? TECH_TREE[0];

export const hasTech = (state: GameState, id: TechId): boolean =>
  state.magnate?.tech?.[id] !== undefined;

/** Why a node can't start today, or null when it can. Terms are
 * shown on locked nodes — progression you can read. */
const EXOTIC_LABEL: Record<ExoticId, string> = {
  voidChitin: "Void-Chitin",
  aetherQuartz: "Aether-Quartz",
  riftglass: "Riftglass",
  bloomsteel: "Bloomsteel",
};

export function researchBlocker(state: GameState, id: TechId): string | null {
  const def = techDef(id);
  if (hasTech(state, id)) return "Already online.";
  if (!isMagnate(state))
    return "The magnate stage comes first — reputation 20, legacy 40, and a City-stage town (or eight families housed).";
  // Act III nodes (v1.43): the Binding reopens the magnate path
  // transformed — and only the Binding. Before it, these
  // methods do not exist to be researched.
  if (def.bindingEra && state.aegis?.bindingDay === undefined)
    return "This method belongs to the bound world. It opens when the Binding does — sixty sealed tiles, and the question answered.";
  if (def.prereq && !hasTech(state, def.prereq))
    return `Research ${techDef(def.prereq).name} first.`;
  const active = state.magnate?.research;
  if (active)
    return `The office is on ${techDef(active.id).name} until day ${active.doneDay}. One project at a time.`;
  if (state.cash < def.cost)
    return `Research is paid up front: $${def.cost.toLocaleString()} cash, no credit. You hold $${Math.floor(state.cash).toLocaleString()}.`;
  if (def.exotic) {
    const [kind, need] = def.exotic;
    const held = state.aegis?.exotics?.[kind] ?? 0;
    if (held < need)
      return `${def.name} is fed with ${EXOTIC_LABEL[kind]} — ${need} needed, ${held} on hand. Expeditions bring it home; it is never for sale.`;
  }
  return null;
}

/* ---------- Effect hooks (all read 1 / 0 pre-magnate) ---------- */

/** Framing pace: panelized walls, robotic layout. */
export const techFramingMult = (state: GameState): number =>
  (hasTech(state, "panelizedWalls") ? 1.1 : 1) *
  (hasTech(state, "roboticLayout") ? 1.05 : 1);

/** Commercial framing pace: mass timber on top. */
export const techCommercialFramingMult = (state: GameState): number =>
  hasTech(state, "massTimber") ? 1.12 : 1;

/** Lumber consumed per sq ft framed. */
export const techLumberMult = (state: GameState, commercial = false): number =>
  (hasTech(state, "panelizedWalls") ? 0.9 : 1) *
  (commercial && hasTech(state, "massTimber") ? 0.92 : 1);

/** Board hanging/drywall pace: robotic layout points. */
export const techBoardMult = (state: GameState): number =>
  hasTech(state, "roboticLayout") ? 1.05 : 1;

/** Deficiency-list pressure: layout and models catch it early. */
export const techDeficiencyMult = (state: GameState): number =>
  (hasTech(state, "roboticLayout") ? 0.8 : 1) *
  (hasTech(state, "digitalModels") ? 0.7 : 1);

/** Bid win chance, additive points: the model prices the building. */
export const techBidBonus = (state: GameState): number =>
  hasTech(state, "digitalModels") ? 0.02 : 0;

/** Rough-in pace: pods arrive plumbed and wired. */
export const techRoughInMult = (state: GameState): number =>
  hasTech(state, "prefabPods") ? 1.12 : 1;

/** Underground services pace: pod connections, standardized. */
export const techUndergroundMult = (state: GameState): number =>
  hasTech(state, "prefabPods") ? 1.06 : 1;

/** HVAC pace: radiant loops, laid by the book. */
export const techHvacMult = (state: GameState): number =>
  hasTech(state, "radiantHeating") ? 1.08 : 1;

/** Surveying pace: the drone flies the lot. */
export const techSurveyMult = (state: GameState): number =>
  hasTech(state, "droneSurvey") ? 1.25 : 1;

/** House asking price: comfort and energy, posted and priced.
 * The Energy Advisor synergy is applied by the caller, who can
 * read certs without a cycle. */
export const techSaleMult = (state: GameState): number =>
  (hasTech(state, "radiantHeating") ? 1.025 : 1) *
  (hasTech(state, "renewables") ? 1.035 : 1);

/** The posted energy score of a magnate house, 0–100. Display and
 * pride; the price effect rides in techSaleMult. */
export const energyScoreOf = (state: GameState): number =>
  55 +
  (hasTech(state, "radiantHeating") ? 12 : 0) +
  (hasTech(state, "renewables") ? 18 : 0) +
  (hasTech(state, "digitalModels") ? 5 : 0) +
  (hasTech(state, "panelizedWalls") ? 4 : 0);

/* ---------- Magnate challenges ---------- */

export interface ChallengeDef {
  id: string;
  name: string;
  blurb: string;
  target: number;
  unit: string;
  legacy: number;
  /** Binding-era challenge (v1.43): shown and banked only in
   * the bound world, so Act II play is untouched. */
  bindingEra?: boolean;
  progress: (state: GameState) => number;
}

const cleanCompleteHouses = (state: GameState): number =>
  (state.subdivision?.lots ?? []).filter(
    (lot) =>
      lot.check?.deficiencies === "passed" &&
      (lot.deficiencies?.length ?? 0) === 0 &&
      !lot.log.some((e) => e.fault),
  ).length;

export const CHALLENGES: ChallengeDef[] = [
  {
    id: "buildAStreet",
    name: "Build a street",
    blurb: "Eight families living in houses you built from the survey pin.",
    target: 8,
    unit: "families housed",
    legacy: 15,
    progress: familiesHoused,
  },
  {
    id: "hundredFamilies",
    name: "A hundred families",
    blurb: "A hundred households under roofs your firm raised. The long count.",
    target: 100,
    unit: "families housed",
    legacy: 40,
    progress: familiesHoused,
  },
  {
    id: "localizeAll",
    name: "Make it here",
    blurb: "Every factory and farm component produced locally — no import lines left.",
    target: 100,
    unit: "% self-sufficient",
    legacy: 25,
    progress: (state) => selfSufficiency(state).pct,
  },
  {
    id: "zeroDeficiency",
    name: "The clean book",
    blurb: "A house completed with zero deficiencies and a fault-free build log.",
    target: 1,
    unit: "clean houses",
    legacy: 20,
    progress: cleanCompleteHouses,
  },
  {
    id: "townToCity",
    name: "Raise a city",
    blurb: "Bring the town to City stage — districts, industry, a skyline.",
    target: stageIndex("city"),
    unit: "town stage",
    legacy: 25,
    progress: (state) => stageIndex(townStageOf(state)),
  },
  {
    id: "safeYear",
    name: "A year nobody got hurt",
    blurb: "360 days without a workplace incident. The only number that matters.",
    target: 360,
    unit: "incident-free days",
    legacy: 20,
    progress: (state) =>
      Math.max(0, dayOf(state.time) - dayOf(state.lastIncidentTime)),
  },
  {
    id: "lineage",
    name: "The lineage",
    blurb: "Eight journeypersons, foremen or PMs on staff — apprentices you raised, standing on their own tickets.",
    target: 8,
    unit: "ticketed hands",
    legacy: 15,
    progress: (state) =>
      state.workers.filter(
        (w) => !w.isPlayer && ["journeyperson", "foreman", "pm"].includes(w.role),
      ).length,
  },
  {
    id: "netZeroStreet",
    name: "The net-zero street",
    blurb: "Radiant heating and renewables online, eight families housed under scored roofs.",
    target: 3,
    unit: "of 3 terms",
    legacy: 30,
    progress: (state) =>
      (hasTech(state, "radiantHeating") ? 1 : 0) +
      (hasTech(state, "renewables") ? 1 : 0) +
      (familiesHoused(state) >= 8 ? 1 : 0),
  },
  /* --- Binding-era challenges (v1.43): the long horizon,
   * re-read under a joined sky. Legacy's ceiling rises with
   * the world it is measured in. --- */
  {
    id: "weatherKeeper",
    name: "The weather keeper",
    blurb: "Ninety creep tiles sealed, lifetime — the hindrance, kept.",
    target: 90,
    unit: "tiles sealed",
    legacy: 30,
    bindingEra: true,
    progress: (state) => state.aegis?.sealedTiles ?? 0,
  },
  {
    id: "stormSeasoned",
    name: "Storm-seasoned",
    blurb: "Six resonance storms weathered. Calm is something you build, then keep.",
    target: 6,
    unit: "storms weathered",
    legacy: 25,
    bindingEra: true,
    progress: (state) => state.aegis?.anchor?.stormsWeathered ?? 0,
  },
  {
    id: "anchorRaised",
    name: "The anchor raised",
    blurb: "Three Anchor Station zones online — keel, ring and habitat standing in the joined sky.",
    target: 3,
    unit: "zones online",
    legacy: 40,
    bindingEra: true,
    progress: (state) => Object.keys(state.aegis?.anchor?.zones ?? {}).length,
  },
  {
    id: "secondSkyline",
    name: "The second skyline",
    blurb: "The Anchor Station complete, dock and all — a skyline above the skyline, built by trades hands.",
    target: 4,
    unit: "zones online",
    legacy: 50,
    bindingEra: true,
    progress: (state) => Object.keys(state.aegis?.anchor?.zones ?? {}).length,
  },
];

export const challengeDone = (state: GameState, id: string): boolean =>
  state.magnate?.challenges?.[id] !== undefined;

/* ---------- The daily latch ---------- */

export interface MagnateEvent {
  title: string;
  body: string;
  history?: string;
  legacy: number;
}

/**
 * One magnate day: recognition latches, research lands, challenges
 * bank. Deterministic, no RNG — a pre-magnate career returns []
 * and plays v1.26 exactly. sim.ts logs what this returns.
 */
export function dailyMagnate(state: GameState, today: number): MagnateEvent[] {
  const events: MagnateEvent[] = [];
  if (!isMagnate(state)) return events;
  const m = magnateOf(state);
  if (m.sinceDay === undefined) {
    m.sinceDay = today;
    events.push({
      title: "The magnate stage",
      body: "Reputation, legacy and a town grown to city weight: the firm is past bidding for its place and into deciding how building itself is done. The tech tree and the magnate challenges are open on the Record tab. No ceiling — that was always the point.",
      history: "Reached the magnate stage — the tech tree opens",
      legacy: 10,
    });
  }
  const active = m.research;
  if (active && today >= active.doneDay) {
    const def = techDef(active.id);
    m.tech = { ...(m.tech ?? {}), [active.id]: today };
    m.research = null;
    events.push({
      title: `${def.name} — online`,
      body: `${def.effect} ${def.lesson}`,
      history: `Research complete: ${def.name}`,
      legacy: 2,
    });
  }
  for (const def of CHALLENGES) {
    if (challengeDone(state, def.id)) continue;
    // Binding-era challenges bank only in the bound world
    // (v1.43); before it they do not exist to be completed.
    if (def.bindingEra && state.aegis?.bindingDay === undefined) continue;
    if (def.progress(state) >= def.target) {
      m.challenges = { ...(m.challenges ?? {}), [def.id]: today };
      events.push({
        title: `Challenge complete — ${def.name}`,
        body: `${def.blurb} Done, and the town knows whose work it was. Legacy +${def.legacy}.`,
        history: `Magnate challenge complete: ${def.name}`,
        legacy: def.legacy,
      });
    }
  }
  return events;
}
