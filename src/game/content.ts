import type { BackgroundId, CertId, Difficulty, GcId, Role, SiteQuirk, SkillGroup, SkillId, TaskId, ToolTier, TraitId } from "./types";

/** One real second is one game minute, so one real minute is one game hour. */
export const GAME_MINUTES_PER_REAL_SECOND = 1;
export const MINUTES_PER_DAY = 24 * 60;
export const SHIFT_START_HOUR = 7;
export const SHIFT_END_HOUR = 15;
/** Most offline time simulated on return, in game minutes (14 game days). */
export const OFFLINE_CAP_MINUTES = 14 * MINUTES_PER_DAY;

export const SQFT_PER_BOARD = 32; // a 4x8 sheet
export const WASTE_FACTOR = 1.1; // 10% waste

/** Payment terms, modelled on Ontario's Construction Act structure. */
export const COMMERCIAL_PAYMENT_DAYS = 35; // 28 days owner to GC, 7 days GC to sub
export const RESIDENTIAL_PAYMENT_DAYS = 3;
export const HOLDBACK_RATE = 0.1;
export const HOLDBACK_RELEASE_DAYS = 45;

export const SKILLS: { id: SkillId; label: string; group: SkillGroup }[] = [
  { id: "estimating", label: "Estimating", group: "Procurement" },
  { id: "ordering", label: "Ordering", group: "Procurement" },
  { id: "logistics", label: "Logistics", group: "Procurement" },
  { id: "framing", label: "Framing", group: "Field" },
  { id: "layout", label: "Layout", group: "Field" },
  { id: "boardHanging", label: "Board hanging", group: "Field" },
  { id: "taping", label: "Taping and finishing", group: "Field" },
  { id: "insulation", label: "Insulation", group: "Field" },
  { id: "surveying", label: "Surveying", group: "Field" },
  { id: "excavation", label: "Excavation", group: "Field" },
  { id: "plumbing", label: "Plumbing", group: "Field" },
  { id: "electrical", label: "Electrical", group: "Field" },
  { id: "forming", label: "Forming", group: "Field" },
  { id: "pouring", label: "Pouring & finishing", group: "Field" },
  { id: "painting", label: "Painting", group: "Field" },
  { id: "cabinetry", label: "Cabinetry", group: "Field" },
  { id: "appliances", label: "Appliances", group: "Field" },
  { id: "finishing", label: "Finishing carpentry", group: "Field" },
  { id: "roofing", label: "Roofing", group: "Field" },
  { id: "hvac", label: "HVAC / sheet metal", group: "Field" },
  { id: "safety", label: "Safety", group: "Oversight" },
  { id: "qualityControl", label: "Quality control", group: "Oversight" },
  { id: "supervision", label: "Supervision", group: "Oversight" },
  { id: "bidding", label: "Bidding", group: "Business" },
  { id: "negotiation", label: "Negotiation", group: "Business" },
  { id: "hiring", label: "Hiring", group: "Business" },
];

export interface TraitDef {
  id: TraitId;
  label: string;
  upside: string;
  cost: string;
  xpMult: number;
  rateMult: number;
  riskMult: number;
  /** Added to every bid's win chance. */
  bidBonus: number;
  /** Added to the contract value on a win. */
  marginBonus: number;
  /** Multiplier on crew fatigue gain. */
  crewFatigueMult: number;
}

export const TRAITS: TraitDef[] = [
  {
    id: "moneyMotivated",
    label: "Money-motivated",
    upside: "Higher margins on every contract",
    cost: "Cuts corners: more risk",
    xpMult: 1,
    rateMult: 1.05,
    riskMult: 1.2,
    bidBonus: 0,
    marginBonus: 0.05,
    crewFatigueMult: 1,
  },
  {
    id: "skillOriented",
    label: "Skill-oriented",
    upside: "25% more skill XP",
    cost: "Slower early output",
    xpMult: 1.25,
    rateMult: 0.95,
    riskMult: 1,
    bidBonus: 0,
    marginBonus: 0,
    crewFatigueMult: 1,
  },
  {
    id: "passionate",
    label: "Passionate",
    upside: "Your crew tires 15% slower",
    cost: "No business edge",
    xpMult: 1.1,
    rateMult: 1,
    riskMult: 1,
    bidBonus: 0,
    marginBonus: 0,
    crewFatigueMult: 0.85,
  },
  {
    id: "bullHeaded",
    label: "Bull-headed",
    upside: "10% faster on the tools",
    cost: "40% more incident risk",
    xpMult: 1,
    rateMult: 1.1,
    riskMult: 1.4,
    bidBonus: 0,
    marginBonus: 0,
    crewFatigueMult: 1.1,
  },
  {
    id: "safetyMinded",
    label: "Safety-minded",
    upside: "40% less incident risk",
    cost: "Slower early output",
    xpMult: 1,
    rateMult: 0.95,
    riskMult: 0.6,
    bidBonus: 0.03,
    marginBonus: 0,
    crewFatigueMult: 1,
  },
  {
    id: "networker",
    label: "Networker",
    upside: "Win more bids",
    cost: "Weaker on the tools",
    xpMult: 1,
    rateMult: 0.95,
    riskMult: 1,
    bidBonus: 0.1,
    marginBonus: 0,
    crewFatigueMult: 1,
  },
  {
    id: "detailOriented",
    label: "Detail-oriented",
    upside: "Learns fast, fewer incidents",
    cost: "A touch slower on the tools",
    xpMult: 1.15,
    rateMult: 0.97,
    riskMult: 0.85,
    bidBonus: 0.02,
    marginBonus: 0,
    crewFatigueMult: 1,
  },
  {
    id: "oldSchool",
    label: "Old school",
    upside: "Fast hands, prices work well",
    cost: "Set in his ways: learns slower",
    xpMult: 0.9,
    rateMult: 1.08,
    riskMult: 1.1,
    bidBonus: 0,
    marginBonus: 0.02,
    crewFatigueMult: 1.05,
  },
];

export const traitById = (id: TraitId): TraitDef => TRAITS.find((t) => t.id === id)!;

/* ---------- Backgrounds & character development (v1.6) ---------- */

export interface BackgroundDef {
  id: BackgroundId;
  label: string;
  /** The rest of the creation line: "Family business — …". */
  blurb: string;
  /** The trait this start leans toward while developing. */
  trait: TraitId;
  /** The small starting bonus, in the player's words. */
  bonusLabel: string;
}

/**
 * The one pick at creation: how you got into the trades. It seeds
 * the developing character's lean (at minor, half strength) and one
 * small fitting bonus — the traits themselves are earned in play
 * from here (see the signal hooks and milestones in sim.ts).
 */
export const BACKGROUNDS: BackgroundDef[] = [
  {
    id: "family",
    label: "Family business",
    blurb: "grew up around the tools",
    trait: "networker",
    bonusLabel: "Your name is already known — Bev starts warm (+10 opinion)",
  },
  {
    id: "money",
    label: "Needed the money",
    blurb: "rent was due",
    trait: "moneyMotivated",
    bonusLabel: "+$300 in your pocket from day one",
  },
  {
    id: "shop",
    label: "Shop class stuck",
    blurb: "good with my hands",
    trait: "skillOriented",
    bonusLabel: "+20 framing XP — the hands remember",
  },
  {
    id: "second",
    label: "Second career",
    blurb: "walked away from a desk",
    trait: "detailOriented",
    bonusLabel: "+20 estimating XP — spreadsheets were good for something",
  },
];

export const backgroundById = (id: BackgroundId): BackgroundDef => BACKGROUNDS.find((b) => b.id === id)!;

/** Default background for a scenario start that doesn't pick one. */
export const SCENARIO_BACKGROUNDS: Record<string, BackgroundId> = {
  winterGrind: "money",
  comeback: "second",
  unionShop: "family",
  deepWinterCareer: "money",
  deepWinterFounding: "shop",
  inTheHole: "second",
  oneTruckTown: "shop",
  secondGeneration: "family",
};

/** One line per trait for the moment it sets: why the work made you
 * this way. Keyed by trait; used for both the primary and the
 * secondary character moments. */
export const TRAIT_ORIGIN_LINES: Record<TraitId, string> = {
  moneyMotivated: "Rent, invoices, holdbacks — you think in dollars first now, and the dollars have started answering.",
  skillOriented: "You've started watching the best hands on site the way other people watch game film.",
  passionate: "Somewhere along the way, the work stopped being just a paycheque.",
  bullHeaded: "You've learned that the fastest way through a wall is usually straight through it.",
  safetyMinded: "After what you've seen on site, you check everything twice now.",
  networker: "Jobs come from people — and you've been collecting people.",
  detailOriented: "You catch the crooked line, the missed screw, the gap nobody else saw. Every time, now.",
  oldSchool: "No courses, no shortcuts: you learned it the way it was always learned — on the tools.",
};

export interface CertDef {
  id: CertId;
  name: string;
  /** Game days it stays valid. Infinity never expires. */
  validityDays: number;
  cost: number;
  /** Game hours spent in training, off the crew. */
  hours: number;
  realWorld: string;
}

export const CERTS: CertDef[] = [
  {
    id: "awareness",
    name: "Worker safety awareness",
    validityDays: Infinity,
    cost: 0,
    hours: 2,
    realWorld: "Ontario requires basic health and safety awareness training for every worker and supervisor.",
  },
  {
    id: "whmis",
    name: "WHMIS",
    validityDays: 365,
    cost: 60,
    hours: 3,
    realWorld: "WHMIS covers hazardous products on site: labels, safety data sheets and handling.",
  },
  {
    id: "firstAid",
    name: "First aid and CPR",
    validityDays: 1095,
    cost: 180,
    hours: 16,
    realWorld: "Sites need trained first aiders. Certificates must be kept current.",
  },
  {
    id: "workingAtHeights",
    name: "Working at Heights",
    validityDays: 1095,
    cost: 250,
    hours: 8,
    realWorld:
      "In Ontario, Working at Heights training must be refreshed every 3 years. An expired card means the worker can't work at heights.",
  },
  {
    id: "forklift",
    name: "Forklift operator",
    validityDays: 1095,
    cost: 300,
    hours: 8,
    realWorld: "Lift truck operators need training and periodic re-evaluation.",
  },
  {
    id: "ewp",
    name: "Elevated work platform",
    validityDays: 1095,
    cost: 220,
    hours: 6,
    realWorld:
      "Scissor and boom lift operators need training on the platform they'll use. A current EWP card makes ceiling work safer.",
  },
  {
    id: "tradeCert",
    name: "Trade certificate",
    validityDays: Infinity,
    cost: 1200,
    hours: 40,
    realWorld: "A certificate of qualification shows a journeyperson has passed the trade's exam.",
  },
  {
    id: "redSeal",
    name: "Red Seal Endorsement",
    validityDays: Infinity,
    cost: 2500,
    hours: 120,
    realWorld:
      "The Red Seal is the interprovincial standard of excellence for the skilled trades: an endorsement earned by examination on top of a certificate of qualification, recognized across Canada. Nobody is handed one — it is bled for.",
  },
  {
    id: "supervisor",
    name: "Supervisor training",
    validityDays: 1825,
    cost: 400,
    hours: 16,
    realWorld: "Supervisors carry legal duties for the workers they direct, so their training matters.",
  },
  {
    id: "energyAdvisor",
    name: "Energy Advisor",
    validityDays: 1095,
    cost: 650,
    hours: 24,
    realWorld:
      "Energy advisors model a building's heat loss and air leakage. On site, the ticket means insulation and air-barrier work done to a measured standard — and done faster, because the details are understood. Holders insulate 25% faster, and their mechanical rough-ins and furnace sets verify cleaner — heat loss is a system, not a cavity.",
  },
  {
    id: "firestopping",
    name: "Firestopping Ticket",
    validityDays: 1095,
    cost: 550,
    hours: 16,
    realWorld:
      "Firestopping seals the penetrations where pipes and cables pass through rated assemblies, so a fire stays in the compartment it started in. Ticketed installers tape 15% faster, and their presence on a big job measurably shortens the deficiency list.",
  },
];

export const certById = (id: CertId): CertDef => CERTS.find((c) => c.id === id)!;

export interface TaskDef {
  id: TaskId;
  label: string;
  skill: SkillId | null;
  /** Base output per hour: boards for stocking, square feet otherwise. */
  baseRate: number;
  roles: Role[];
  requiresCert?: CertId;
  /** Multiplier on incident risk while doing the task. */
  risk: number;
}

export const TASKS: TaskDef[] = [
  { id: "idle", label: "Idle", skill: null, baseRate: 0, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 0 },
  { id: "stockFloors", label: "Stock floors", skill: "logistics", baseRate: 24, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 1 },
  { id: "excavate", label: "Excavate", skill: "logistics", baseRate: 110, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 1.1 },
  { id: "frameWalls", label: "Frame walls", skill: "framing", baseRate: 135, roles: ["apprentice", "journeyperson", "foreman"], risk: 1.2 },
  { id: "insulate", label: "Insulate", skill: "insulation", baseRate: 130, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 0.8 },
  { id: "hangWalls", label: "Hang walls", skill: "boardHanging", baseRate: 120, roles: ["apprentice", "journeyperson", "foreman"], risk: 1 },
  {
    id: "hangCeilings",
    label: "Hang ceilings",
    skill: "boardHanging",
    baseRate: 90,
    roles: ["apprentice", "journeyperson", "foreman"],
    requiresCert: "workingAtHeights",
    risk: 2.5,
  },
  { id: "tape", label: "Tape", skill: "taping", baseRate: 100, roles: ["apprentice", "journeyperson", "foreman"], risk: 0.7 },
  {
    // Correcting the faults an inspector noted on his walk-through
    // (v1.7). The sim works the assigned project's fault list in
    // order; the skill that applies (framing / board hanging)
    // follows the phase the faults belong to, so the nominal skill
    // here is only a fallback. No materials — corrections are labour.
    id: "fixFaults",
    label: "Fix inspection faults",
    skill: "framing",
    baseRate: 85,
    roles: ["labourer", "apprentice", "journeyperson", "foreman"],
    risk: 0.8,
  },
  // HVAC service call (v1.26): furnace no-heat / AC no-cool work on
  // the service board. Scope units, not sq ft — diagnose, repair,
  // charge, test. Client supplies parts, as at every archetype.
  { id: "hvacCall", label: "HVAC service call", skill: "hvac", baseRate: 45, roles: ["apprentice", "journeyperson", "foreman"], risk: 0.9 },
  // Groundwork (v1.18): assigned from the City tab's subdivision
  // panel, never from the crew task row — eligibility is trade+stage
  // (see groundwork.ts), so these defs carry rate/skill/risk only.
  { id: "surveyLot", label: "Survey lot", skill: "surveying", baseRate: 14, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 0.5 },
  { id: "clearLot", label: "Clear lot", skill: "excavation", baseRate: 22, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 1.2 },
  { id: "digLot", label: "Dig basement", skill: "excavation", baseRate: 26, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 1.4 },
  // Underground & foundation (v1.19, Slice 2): sewer/water deeper
  // first, then conduit, then forms, pour, cure, backfill.
  { id: "pipeLot", label: "Underground plumbing", skill: "plumbing", baseRate: 20, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 1.0 },
  { id: "wireLot", label: "Underground electrical", skill: "electrical", baseRate: 20, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 0.9 },
  { id: "formLot", label: "Form foundation", skill: "forming", baseRate: 22, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 1.1 },
  { id: "pourLot", label: "Pour foundation", skill: "pouring", baseRate: 26, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 1.2 },
  { id: "backfillLot", label: "Backfill & grade", skill: "excavation", baseRate: 30, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 1.2 },
  // Climb the house (v1.20, Slice 3): framing through final
  // inspection. Existing trades keep sq-ft units and near their
  // contract rates; the back-end trades work in smaller units.
  { id: "frameLot", label: "Frame house", skill: "framing", baseRate: 120, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 1.2 },
  // Roof & Air (v1.26): the roof goes on right after framing —
  // sheathing, underlay, shingles, flashing — before rough-ins
  // fill the walls. Work at height: risk prices the fall, and
  // Working at Heights cards matter (see groundwork/sim).
  { id: "roofLot", label: "Roof house", skill: "roofing", baseRate: 65, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 2.2 },
  { id: "roughPipeLot", label: "Rough-in plumbing", skill: "plumbing", baseRate: 18, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 0.9 },
  { id: "roughHvacLot", label: "Rough-in HVAC duct", skill: "hvac", baseRate: 16, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 0.9 },
  { id: "roughWireLot", label: "Rough-in electrical", skill: "electrical", baseRate: 18, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 0.9 },
  { id: "insulateLot", label: "Insulate house", skill: "insulation", baseRate: 120, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 0.8 },
  { id: "boardLot", label: "Hang & tape house", skill: "boardHanging", baseRate: 95, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 0.9 },
  { id: "paintLot", label: "Paint house", skill: "painting", baseRate: 85, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 0.6 },
  { id: "cabinetLot", label: "Install cabinets", skill: "cabinetry", baseRate: 14, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 0.7 },
  { id: "applianceLot", label: "Hook up appliances", skill: "appliances", baseRate: 10, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 0.7 },
  { id: "hvacSetLot", label: "Set furnace & AC", skill: "hvac", baseRate: 9, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 0.8 },
  { id: "finishLot", label: "Finishing carpentry", skill: "finishing", baseRate: 20, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 0.7 },
  { id: "finalLot", label: "Final inspection", skill: "qualityControl", baseRate: 12, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 0.4 },
  { id: "deficiencyLot", label: "Close deficiencies", skill: "finishing", baseRate: 16, roles: ["labourer", "apprentice", "journeyperson", "foreman"], risk: 0.6 },
  {
    // Yard practice trains the worker's weakest field skill instead of
    // producing square feet — the sim special-cases it (skill/baseRate
    // here are placeholders). It works with no project running, so the
    // grind never fully stops between contracts.
    id: "practice",
    label: "Yard practice",
    skill: "boardHanging",
    baseRate: 0,
    roles: ["labourer", "apprentice", "journeyperson", "foreman"],
    risk: 0.5,
  },
];

export const taskById = (id: TaskId): TaskDef => TASKS.find((t) => t.id === id)!;

/* ---------- Tool tiers (the loot layer) ---------- */

/**
 * Tool kits are the game's gear. Better tools multiply a worker's field
 * output — and unlike a sword in a fantasy RPG, they wear out, walk off
 * sites, and are bought with real money out of the operating line.
 * Names stay fictional until a brand deal is real.
 */
export const TOOL_TIERS: { name: string; mult: number }[] = [
  { name: "Bargain kit", mult: 1 },
  { name: "Trade-grade kit", mult: 1.2 },
  { name: "Premium kit", mult: 1.4 },
];

/** Cost to upgrade FROM the given tier (0→1 costs $600, 1→2 $1,800). */
export const toolUpgradeCost = (tier: ToolTier): number => (tier === 0 ? 600 : 1800);

export const toolTierOf = (tier: ToolTier | undefined): { name: string; mult: number } =>
  TOOL_TIERS[tier ?? 0];

export const ROLE_INFO: Record<Role, { label: string; wage: number; baseLevel: number }> = {
  labourer: { label: "Labourer", wage: 21, baseLevel: 1 },
  apprentice: { label: "Apprentice", wage: 24, baseLevel: 4 },
  journeyperson: { label: "Journeyperson", wage: 38, baseLevel: 15 },
  foreman: { label: "Foreman", wage: 46, baseLevel: 20 },
  pm: { label: "Project manager", wage: 52, baseLevel: 20 },
};

export interface GcDef {
  id: GcId;
  name: string;
  blurb: string;
  specialty: "commercial" | "mixed" | "residential";
  /** Days added to the standard payment terms (negative pays faster). */
  payDelta: number;
}

/**
 * The general contractors. Each one tracks your reputation separately,
 * feeds you work in its specialty as your standing grows, and pays on
 * its own schedule.
 */
export const GCS: GcDef[] = [
  {
    id: "harbourline",
    name: "Harbourline Construction",
    specialty: "commercial",
    payDelta: 0,
    blurb: "Big commercial GC. By the book, pays on standard Ontario terms.",
  },
  {
    id: "mapleCity",
    name: "Maple City Builders",
    specialty: "mixed",
    payDelta: -3,
    blurb: "Regional builder. Pays three days early and expects the same hustle back.",
  },
  {
    id: "trueNorth",
    name: "True North Developments",
    specialty: "commercial",
    payDelta: 7,
    blurb: "Prestige developer. Slowest payer in the province, but their name opens doors.",
  },
  {
    id: "cornerstone",
    name: "Cornerstone Homes",
    specialty: "residential",
    payDelta: -1,
    blurb: "Home builder. Friendly, fast-paying, mostly houses.",
  },
];

export const gcById = (id: GcId): GcDef => GCS.find((g) => g.id === id)!;

export const SITE_QUIRKS: SiteQuirk[] = [
  { id: "open", label: "Open site, good access", stockMult: 1, extraLeadHours: 0 },
  { id: "sharedHoist", label: "Hoist shared with 3 trades", stockMult: 0.75, extraLeadHours: 0 },
  { id: "downtown", label: "Tight downtown lot, timed deliveries", stockMult: 0.9, extraLeadHours: 12 },
  { id: "muddy", label: "Wet clay site, rough yard access", stockMult: 0.85, extraLeadHours: 4 },
  { id: "winter", label: "Winter build, heaters and hoarding", stockMult: 0.9, extraLeadHours: 6 },
  { id: "occupied", label: "Occupied building, tenants in place", stockMult: 0.8, extraLeadHours: 8 },
  { id: "heritage", label: "Heritage building, extra care needed", stockMult: 0.95, extraLeadHours: 0 },
  { id: "greenfield", label: "New subdivision, services not in yet", stockMult: 0.9, extraLeadHours: 10 },
];

export const FIRST_NAMES = [
  "Dev", "Marta", "Sam", "Priya", "Luc", "Tasha", "Omar", "Keegan", "Ana", "Jules",
  "Ravi", "Nadia", "Cole", "Mei", "Andre", "Bree", "Tomas", "Leah", "Femi", "Gus",
];

export const SITE_NAMES = [
  "Harbourview", "Cataraqui", "Millstone", "Riverside", "Quarry Lane", "Lakeshore", "Old Mill", "Fort Hill",
  "Birchwood", "Stonebridge", "Elm Crossing", "Northgate", "Cedar Point", "Unionville", "Maple Grove", "Ironbridge",
];

/* ---------- Learning cards ---------- */

export type CardTheme = "site" | "business" | "town" | "people";

export interface CardDef {
  id: string;
  /** Codex shelf (v1.38): Site craft / Business / Town / People. */
  theme: CardTheme;
  /** Glossary terms this card teaches, cross-linked in the codex. */
  terms?: string[];
  title: string;
  body: string;
  realWorld: string;
  /** How the player earns it, shown on the locked card. */
  hint: string;
}

/**
 * Real Ontario construction knowledge, collected by playing. Each card is
 * unlocked by the moment on site that teaches the lesson — the original
 * thirteen by sim events, the v1.38 corpus derived from career facts
 * (see codex.ts), so veterans collect retroactively and nothing in
 * the sim changes.
 */
export const CARDS: CardDef[] = [
  {
    id: "firstPunch",
    theme: "site",
    terms: ["Deficiency list"],
    title: "The first deficiency list",
    body: "Before a job closes, the GC walks it with a list: every scuff, gap and missed screw gets written down, and the sub fixes each item at their own cost. Finding your own deficiencies first — with a flashlight and a critical eye — is always cheaper than having them found for you.",
    realWorld: "Deficiency lists are standard practice at substantial performance. Items left uncorrected can hold up release of holdback.",
    hint: "Complete a project",
  },
  {
    id: "holdback",
    theme: "business",
    terms: ["Holdback"],
    title: "Holdback & the Construction Act",
    body: "On every payment, the payer keeps back 10% of the price. That holdback is your protection money pooled with everyone else's: if someone down the chain isn't paid, the holdback is there to cover it. It is released once the work is substantially performed and the lien period runs out.",
    realWorld: "Ontario's Construction Act requires a basic holdback of 10% on every payment, held until 60 days after publication of substantial performance.",
    hint: "See a holdback released",
  },
  {
    id: "promptPay",
    theme: "business",
    terms: ["Progress billing", "Receivable"],
    title: "Prompt payment",
    body: "Ontario's prompt payment rules put the money on a clock: once a proper invoice is given, the owner has 28 days to pay the contractor, and the contractor then has 7 days to pay each subcontractor. Disagreements go to a notice of non-payment — silence is not an option.",
    realWorld: "Prompt payment and interim adjudication came into force in Ontario on October 1, 2019, under the Construction Act.",
    hint: "Get paid on a commercial job",
  },
  {
    id: "heights",
    theme: "site",
    terms: ["Working at Heights"],
    title: "Working at heights",
    body: "Falls are the leading cause of death and critical injury in Ontario construction. Working at Heights training teaches harnesses, anchors and guardrails before a worker ever leaves the ground — and the card expires, because skills and standards both fade.",
    realWorld: "Working at Heights certification is valid for 3 years in Ontario; a refresher is needed before it lapses.",
    hint: "Send someone to training",
  },
  {
    id: "inspectionCard",
    theme: "site",
    terms: ["Close-in inspection"],
    title: "Cover nothing before inspection",
    body: "The Building Code requires inspections at set stages, and work covered up before its inspection can be ordered opened again — at your cost. A failed inspection is rarely a disaster; covering work you knew wasn't inspected is.",
    realWorld: "Required inspection stages are set out in the Ontario Building Code; the building department must be notified at each stage.",
    hint: "Finish an inspection",
  },
  {
    id: "incidentCard",
    theme: "people",
    terms: ["WSIB"],
    title: "When someone gets hurt",
    body: "The first hour after an injury is about the worker, not the paperwork: first aid, emergency services if needed, and securing the scene. Then the notifications start — supervisor, employer, and for critical injuries the Ministry and the joint health and safety committee.",
    realWorld: "Critically injured workers trigger immediate notice duties under Ontario's Occupational Health and Safety Act, and the scene generally must not be disturbed.",
    hint: "Have an incident",
  },
  {
    id: "wsib",
    theme: "business",
    terms: ["WSIB"],
    title: "WSIB & premiums",
    body: "Workplace insurance isn't a fixed tax: your premiums follow your record. Injuries and lost time push the rate up for years, while a clean record and a real return-to-work program pull it down. Safety is a line item whether you manage it or not.",
    realWorld: "Ontario's WSIB rate framework adjusts an employer's premium based on its own injury and claims experience.",
    hint: "Have an incident",
  },
  {
    id: "unionCard",
    theme: "people",
    terms: ["Journeyperson"],
    title: "Union vs open shop",
    body: "A union shop trades higher wages and dues for trained labour on call, standardized ratios and a deep safety culture. An open shop trades flexibility and lower overhead for doing your own recruiting and training. Neither is free — you pick which bill you'd rather pay.",
    realWorld: "In Ontario's ICI sector, collective agreements set wages, ratios and working conditions for unionized trades; open-shop contractors set their own terms within employment law.",
    hint: "Change your labour model",
  },
  {
    id: "lien",
    theme: "business",
    terms: ["Holdback"],
    title: "Lien deadlines",
    body: "A construction lien is powerful but perishable: it must be preserved within 60 days of last supply, and perfected within two years after that period expires, or it vanishes. Miss the deadline and your best leverage for getting paid evaporates with it.",
    realWorld: "Under Ontario's Construction Act, liens expire unless preserved (registered or a claim issued) within 60 days after last supply of services or materials.",
    hint: "Wait 45 days for a holdback",
  },
  {
    id: "supervisionCard",
    theme: "people",
    terms: ["Journeyperson", "Strain"],
    title: "Ratios keep people alive",
    body: "Supervision ratios and lead capacities aren't paperwork targets — they're how much attention one experienced person can actually give. Spread a lead too thin and the first thing that slips is the thing that hurts somebody.",
    realWorld: "Ontario law caps apprentice-to-journeyperson ratios by trade, and supervisors carry personal legal duties for the workers they direct.",
    hint: "Run a crew over capacity",
  },
  {
    id: "creditCard",
    theme: "business",
    terms: ["Operating line", "Receivable"],
    title: "The line of credit",
    body: "Almost no sub is paid before they're out of pocket: materials land this week, wages are due Friday, and the cheque arrives in five weeks. An operating line bridges that gap — and the interest is simply the rent you pay for time.",
    realWorld: "Working-capital financing is the norm in construction; lenders size operating lines against receivables and the contractor's track record.",
    hint: "Use your credit line",
  },
  {
    id: "bankruptcyCard",
    theme: "business",
    terms: ["Subcontractor"],
    title: "Starting over",
    body: "When a contractor fails, contracts terminate, sureties step in, and the owner's record follows them to the next venture. What survives is skill and whatever reputation can be rebuilt — which is why the comeback is a trades story of its own.",
    realWorld: "An assignment in bankruptcy lets GCs terminate contracts; owners often restart smaller, with bonding harder to get until a new record is built.",
    hint: "Go bankrupt",
  },
  {
    id: "liability",
    theme: "people",
    terms: ["WSIB", "COR"],
    title: "When the Ministry comes",
    body: "An injury is never just an injury. The claim moves your insurance premium; a pattern of claims brings inspectors; an investigation stops the job and lands on everyone up the chain — the GC, as constructor, wears part of it, and the supervisor who ran the site can be charged personally. The way back is a recovery program: retraining, audits, and weeks of clean work. Prevention is not cheaper than recovery by a little. It is cheaper by an order of magnitude.",
    realWorld: "Under Ontario's Occupational Health and Safety Act, constructors and supervisors carry personal legal duties for site safety — charges are laid against people, not just companies. WSIB premiums are experience-rated: your claims history moves your rate.",
    hint: "Face a Ministry investigation",
  },
  {
    id: "faultFix",
    theme: "site",
    terms: ["Deficiency list", "Close-in inspection"],
    title: "Fix it before they come back",
    body: "A failed inspection here is a list, not a verdict: the inspector names each fault, and if the crew fixes them all inside the window, sign-off happens without a second visit. That is how good sites run — catch it, fix it, prove it. Let the window lapse, or cover work that was never inspected, and the small list becomes rework, tear-out and a story the GC tells about you.",
    realWorld: "Ontario building departments issue correction notices listing deficiencies; re-inspection is required before the work is covered or the permit closes.",
    hint: "Meet named inspection faults",
  },
  {
    id: "orderOps",
    theme: "site",
    terms: ["Rough-in", "Scope"],
    title: "The order of operations",
    body: "Excavation, forming, pouring, framing, plumbing, electrical, insulation, drywall, painting, cabinetry, appliances, finishing. The sequence is not tradition — each trade needs the last one's work in place and inspected before it can hide it. A house is not sellable, and nobody can live in it, until every task is done in order. Partial scopes are normal work; out-of-order work is rework.",
    realWorld: "The Ontario Building Code sets required inspection stages that enforce this sequence: structure, rough-ins, insulation and vapour barrier, then finishes.",
    hint: "Buy a subdivision",
  },
  {
    id: "underground",
    theme: "site",
    terms: ["Rough-in", "Backcharge"],
    title: "Nothing buried uninspected",
    body: "Underground plumbing goes in deeper than the electrical, pressure-tested before a shovel of backfill covers it — because a failed test after backfill means digging it all up again, and a flooded trench bills somebody. Apprentices trench and lay pipe; a journeyperson signs off. Concrete cures on its own clock, longer in winter, and backfill waits for it.",
    realWorld: "Ontario requires inspection of underground plumbing and drainage before backfilling; pressure testing of water lines is standard before cover.",
    hint: "Pass an underground inspection on a lot",
  },
  {
    id: "roofingCard",
    theme: "site",
    terms: ["Working at Heights"],
    title: "Dried in",
    body: "The roof closes the house: sheathing, underlay, shingles and flashing turn an open frame into a building that can take weather. Until it is on, every storm is a bill — tarping, soaked lumber, swollen board. Roofing is height work with a weather window: rain stalls it, an expired Working at Heights card doubles the risk, and a leak found at inspection costs more than the flashing would have.",
    realWorld: "Fall protection is required in Ontario where a worker may fall more than 3 metres; roofing is among the highest-risk residential trades.",
    hint: "Roof a house in the subdivision",
  },
  {
    id: "hvacCard",
    theme: "site",
    terms: ["Rough-in", "Journeyperson"],
    title: "Air is a system",
    body: "Ductwork is geometry with consequences: the biggest runs claim the chases first, between plumbing's deep pipes and electrical's flexible wire. Then the furnace and air conditioner are set, charged and commissioned — started, measured and proven, not just installed. A no-heat call in January is emergency work, and only a firm with a licensed hand can take it. Specialists stay specialists.",
    realWorld: "In Ontario, gas work requires TSSA certification, and heating equipment must be commissioned to manufacturer and code requirements before occupancy.",
    hint: "Set and commission a furnace on a lot",
  },
  {
    id: "gradesCard",
    theme: "site",
    terms: ["Finish level"],
    title: "Grade is a promise",
    body: "Economy board is cheaper and wastes more; premium cuts cleaner, finishes higher and sells dearer — where the spec rewards it. Grade is not snobbery, it is matching material to the promise: premium everywhere is a money pit, economy under a Level 4 finish is a ceiling on quality no taper can sand past. What went into the house is written in its build log, and buyers price it.",
    realWorld: "Gypsum board grades and lumber grades (SPF No.2 and better, stud grade) are standardized; finish levels 0–5 come from the Gypsum Association.",
    hint: "Order off-standard material grade",
  },
  {
    id: "breakCard",
    theme: "people",
    terms: ["Strain"],
    title: "Breaks are entitlements",
    body: "The shift runs 07:00 to 15:00 with beats at 09:30, lunch at noon and 14:00 — and the breaks are paid. A paced crew buys the hour back in output; pushing trades breaks for raw minutes and pays in fatigue, incidents and loyalty. Taping is focus work, ceilings are strength: the body keeps the ledger either way, and what you don't use, you lose.",
    realWorld: "Ontario's Employment Standards Act requires a 30-minute eating period after five hours; union agreements add paid coffee breaks. Fatigue is a recognized safety hazard.",
    hint: "Set a break policy",
  },
  {
    id: "scheduling",
    theme: "business",
    terms: ["Strain", "Scope"],
    title: "Buffer is not laziness",
    body: "Phase one Monday, phase two Thursday, Tuesday and Wednesday spoken for. Scheduling is the taught skill of this trade: the foreman plans around inspection waits, and you set the appetite — Light, Steady, or Loaded. Stacking work is a gamble you chose with your eyes open. Overwhelm yourself and strain makes you fail flat; leave buffer and the promise holds. Buffer is a tool, not a dare.",
    realWorld: "Look-ahead scheduling (two- to six-week plans) is standard practice with general contractors; float in a schedule is what absorbs weather and inspections.",
    hint: "Set the appetite dial in Dispatch",
  },
  {
    id: "gasCard",
    theme: "business",
    terms: ["Receivable"],
    title: "Gas money",
    body: "Frame gig A, wait on inspection, board gig B across town — if you can pay for the hop. Travel is a costed input like board and wages: distance, minutes and fuel, quoted before anyone rolls. And if you can't pay for gas, you wait it out and get paid. Cash flow is not an abstraction when the truck is the bottleneck.",
    realWorld: "Vehicle operating costs — fuel, insurance, wear — are real overhead; contractors price travel and mobilization into bids or bleed it quietly.",
    hint: "Drive between gig sites",
  },
  {
    id: "serviceCard",
    theme: "business",
    terms: ["Scope", "Subcontractor"],
    title: "The service board",
    body: "Registration does not end small work; it changes who dispatches it. Repairs, service calls and board jobs post in their own lane beside the tenders, priced by word of mouth, rushed at a premium, crewed by your hands in your truck. The client supplies material; you supply the promise. Keep it and the street knows your name; slip and the dock is arithmetic, not malice.",
    realWorld: "Service and maintenance work is the steady cash flow of many trades firms, smoothing the long payment cycles of construction contracts.",
    hint: "Complete a service-board job",
  },
  {
    id: "sideWorkCard",
    theme: "business",
    terms: ["Journeyperson"],
    title: "Moonlighting honestly",
    body: "While the firm sleeps, the trade still works: side work in your focus trade, crews assigned before you leave, mega-projects that only rise in absence. You come back to skill growth, a competency report, and a town that changed — a mall where a field was, jobs where none were. Offline builds demand; online serves it. But standing orders go stale, and a firm left too long bleeds into its credit line.",
    realWorld: "Many tradespeople moonlight; employers and unions often restrict competing side work, and WSIB coverage does not follow unreported jobs.",
    hint: "Earn side-work hours while away",
  },
  {
    id: "equipmentCard",
    theme: "business",
    terms: ["Backcharge"],
    title: "Buy iron or rent it",
    body: "Renting is operated rental: the machine arrives with its operator and its bill. Owning is cheaper per worked day — past a breakeven the panel states honestly — but the iron needs your operator, your maintenance, your float between sites, and it breaks down on your schedule, not the rental yard's. One subdivision rarely pays for a fleet; a career of them does.",
    realWorld: "Equipment ownership economics turn on utilization: rental converts capital cost to operating cost, ownership wins only at high, steady use.",
    hint: "Buy a piece of equipment",
  },
  {
    id: "supplyCard",
    theme: "town",
    terms: ["Tender"],
    title: "Towns feed towns",
    body: "A sawmill town ships lumber; a harbour town lands components; a farm town feeds people. Specialization is derived from what stands in each place, but nothing moves until somebody builds the road — yard, depot, siding. Transport eats its share, shortages still bite, and a linked town mutes the spike. The web is an investment, not weather.",
    realWorld: "Regional supply chains are real: Ontario lumber, gypsum and components move by truck and rail, and freight is priced into every sheet and stud.",
    hint: "Build a supply link",
  },
  {
    id: "foundersCard",
    theme: "town",
    terms: ["Change order"],
    title: "The founders' purse",
    body: "A young town is expensive, and somebody funds it before it can fund itself. Here the founders draft a contract every morning and carry most of the cost; your escrowed share grows as the town matures, until the torch passes and funding the place is your seat at the table. Declining costs nothing. The streak, though — the town notices who shows up daily.",
    realWorld: "New developments are seeded by anchor investment — a mill, a store, a railway — long before rooftops make them self-sustaining.",
    hint: "Complete a founders' daily contract",
  },
  {
    id: "townStageCard",
    theme: "town",
    terms: [],
    title: "Field to metropolis",
    body: "Field, hamlet, village, town, city, metropolis: the settlement grows in stages, and systems unlock as the place can support them — service work at village scale, the plan room at town scale. Houses need jobs, jobs need industry, industry needs housing. You live in the town you are raising; its stage is your career at a second scale.",
    realWorld: "Real settlements grow the same way: services and trades follow rooftops, and municipal infrastructure follows assessment base.",
    hint: "Grow a founding town to village scale",
  },
  {
    id: "techCard",
    theme: "town",
    terms: ["RFI"],
    title: "How building itself is done",
    body: "Past general contractor sits a different question: not which jobs to take, but how building is done. Panelized walls, mass timber, robotic layout, digital models — research bought with cash and office days, prerequisites in order, effects bounded and permanent. Nothing here is for sale for luck; the tree is climbed the way the career was, one earned rung at a time.",
    realWorld: "Ontario builders adopt panelization, mass timber and BIM where labour scarcity and schedule pressure justify the capital — slowly, then all at once.",
    hint: "Start a research project",
  },
  {
    id: "heirloomCard",
    theme: "people",
    terms: ["Red Seal"],
    title: "Tools with provenance",
    body: "Some tools stop being equipment and become record: the trowel that taught you, the square that framed the hall. Heirlooms are earned at milestones, never bought and never gambled for; field work dulls them slowly, a sharpen-and-oil restores them, and they carry across retirement whole — the tool box handed down. One per pair of hands: whose hands is your call.",
    realWorld: "Tradespeople keep tools for decades; a journeyperson's kit is capital, identity and inheritance at once.",
    hint: "Earn an heirloom",
  },
  {
    id: "damagedStructure",
    theme: "site",
    terms: [],
    title: "Reading a damaged building",
    body: "After a breach, the building tells you what happened if you read it in order: load path first — what is still carrying what — then connections, then finishes. Cracks that step through mortar joints are movement; cracks through units are force. A wall out of plumb is a decision someone else made for you. Never enter a compromised structure to save material: shore from outside, or let it go.",
    realWorld: "Post-disaster assessment (ATC-20 placarding) sorts buildings green, yellow, red — inspected, restricted, unsafe — and the red tag means nobody enters, whatever is inside.",
    hint: "Survive the Fracturing",
  },
  {
    id: "disasterBasics",
    theme: "people",
    terms: [],
    title: "The first seventy-two hours",
    body: "Disaster response runs on triage of attention: life safety, then shelter, then water and heat, then everything else. The muster list matters more than the tool list — know who is where before you need to know. Rotate people before they break; exhaustion makes its own casualties. And say the names of the hurt and the dead out loud: a crew that grieves together keeps working together.",
    realWorld: "Emergency management plans for 72 hours of self-sufficiency; Canadian municipalities and the Red Cross teach exactly that window — water, heat, medication, and a list of who checks on whom.",
    hint: "Meet a Rift breach, however it ends",
  },
  {
    id: "bastionBuilding",
    theme: "town",
    terms: [],
    title: "Building is the defence",
    body: "A bastion is not a wall; it is everything standing inside it. The arena you funded is where people shelter. Occupied houses are hearths that hold a street. A stocked yard is preparation you can touch. Defense Rating is the built world read as a fortification — which means every honest building you raised in the calm was a military decision you didn't know you were making.",
    realWorld: "Resilience research says the same of real towns: social infrastructure — halls, arenas, libraries — is what communities actually shelter in, and it is built in peacetime or not at all.",
    hint: "Repel an intrusion",
  },
  {
    id: "woundCard",
    theme: "town",
    terms: [],
    title: "Holding ground, taking it back",
    body: "Creep is a maintenance problem before it is a battle: it spreads where nobody is looking, degrades what it stands on, and costs more to remove than to prevent. Fortifications are a payroll, not a purchase — walls chew, pylons draw upkeep, watchtowers only pay if somebody acts on what they see. Sealing is the reverse trade: slow, close work at the edge, priced in crew-days and risk. The Sovereign ledger counts tiles, but what it measures is whether a town still believes the ground is theirs.",
    realWorld: "Real defensive works live or die on maintenance budgets — flood levees, firebreaks and snow fences all fail the same way, by deferred upkeep in quiet years. Prevention is cheaper than reclamation in every trade that touches ground.",
    hint: "Raise a fortification or seal creep back",
  },
  {
    id: "deepCard",
    theme: "town",
    terms: [],
    title: "Through the Gate, back with strange lumber",
    body: "An expedition is training with the stakes left in: crew off-site for days, composition mattering, the risk stated in plain numbers before anyone steps through. What they bring back — Void-Chitin, Aether-Quartz, Riftglass, Bloomsteel — is never for sale, because some materials only exist where somebody went and got them. Spend them where they compound: a fourth tier on the wall, Bloomsteel in the sealing line, a Resonant kit worked stranger. And when the Sovereign ledger completes, the question changes from how to survive the sky to how to live under it.",
    realWorld: "Real expeditions — mine rescue, disaster assessment, polar logistics — run on the same arithmetic: stated risk, named people, provisions paid up front, and a return report that tells the truth either way.",
    hint: "Bring a Gate Expedition home",
  },
  {
    id: "bindingCard",
    theme: "town",
    terms: [],
    title: "Calm is something you build",
    body: "The Binding does not close the sky; it changes the town's relationship with it. Rifts become weather — forecast, bounded, built around — and the work turns from survival to stewardship: drift watched, storms weathered, an Anchor Station raised zone by zone so the joined system pays rent to the streets below it. The magnate path reopens here, transformed, because mastery was never the end of the story. It was preparation for a larger site.",
    realWorld: "Communities that live with floods, fire seasons and ice storms learn the same lesson: the hazard rarely leaves, so resilience is maintenance, forecasting and building codes — calm as a practice, not a gift. Recovery research calls it post-traumatic growth: not the absence of the wound, but a life rebuilt larger around it.",
    hint: "Accept the Binding",
  },
];

export const cardById = (id: string): CardDef | undefined => CARDS.find((c) => c.id === id);

/* ---------- Scenarios ---------- */

export type ScenarioGoalKind =
  | "cash"
  | "projects"
  | "reputation"
  | "gigs"
  | "population"
  | "houses"
  | "legacy"
  | "registered"
  | "inheritedProject"
  | "debtFree";

export interface ScenarioCondition {
  kind: ScenarioGoalKind;
  target: number;
  label: string;
  labelFr: string;
}

export interface ScenarioDef {
  id: string;
  name: string;
  nameFr?: string;
  desc: string;
  descFr?: string;
  /** Honest opening terms, printed on the creation card before
   * the player commits (Hard Winters). */
  terms?: string;
  termsFr?: string;
  startCash: number;
  startRep: number;
  labourModel?: "open" | "union";
  goalLabel: string;
  goalLabelFr?: string;
  goal: { kind: ScenarioGoalKind; target: number; days: number };
  /** Extra conditions that must all hold with the primary goal. */
  conditions?: ScenarioCondition[];
  /* --- Hard Winters (v1.36). Absent on the v0.8 scenarios,
   * whose starts and resolution play exactly as before. --- */
  hard?: boolean;
  /** The start underneath the scenario: prologue, founding
   * prologue, or owner. Absent means owner (the v0.8 shape). */
  base?: "career" | "founding" | "owner";
  /** Forced starting market, whatever the selector says. */
  difficulty?: Difficulty;
  /** Seasonal phase shift: 270 puts career day 1 in January. */
  seasonOffsetDays?: number;
  /** Legacy score the career starts carrying. */
  startLegacy?: number;
  /** Retirement record handed down (Second Generation). */
  startPrestige?: { retirements: number; bankedLegacy: number };
  /** Seed an explicitly empty heirloom display case. */
  emptyHeirloomCase?: boolean;
  /** Cap on the founders' daily funding share (One Truck Town:
   * the purse is thinner, so your share starts bigger). */
  founderShareCap?: number;
  /** Multiplier on the founding first structure's pay. */
  firstStructurePayMult?: number;
  /** Legacy banked once if the goal completes in time. */
  legacyReward?: number;
}

/** Goal-driven starts with deadlines. The sandbox stays open underneath. */
export const SCENARIOS: ScenarioDef[] = [
  {
    id: "winterGrind",
    name: "Winter Grind",
    desc: "Start with $3,000 in the slow season. Bank $15,000 in 60 days.",
    startCash: 3000,
    startRep: 1,
    goalLabel: "Bank $15,000 in 60 days",
    goal: { kind: "cash", target: 15000, days: 60 },
  },
  {
    id: "comeback",
    name: "The Comeback",
    desc: "Fresh off a collapse: $1,500, a thin crew's reputation. Complete 5 projects in 75 days.",
    startCash: 1500,
    startRep: 2,
    goalLabel: "Complete 5 projects in 75 days",
    goal: { kind: "projects", target: 5, days: 75 },
  },
  {
    id: "unionShop",
    name: "Union Shop",
    desc: "Run a union crew from day one. Reach reputation 10 in 90 days.",
    startCash: 6000,
    startRep: 0,
    labourModel: "union",
    goalLabel: "Reach reputation 10 in 90 days",
    goal: { kind: "reputation", target: 10, days: 90 },
  },
  /* Hard Winters (v1.36): starting conditions, never starting
   * certifications or traits — those are still bled for. Every
   * term is printed before choosing; the background bonus still
   * applies on top, as it does on every start. Failure is soft:
   * the goal lapses, the career continues. */
  {
    id: "deepWinterCareer",
    name: "Deep Winter — Career",
    nameFr: "Grand froid — Carrière",
    desc: "The labourer opening, begun in January on a hard market.",
    descFr: "L'ouverture comme manœuvre, commencée en janvier sur un marché dur.",
    terms:
      "Career start: $400, no company, no crew. It is January — winter boards are thin, stocking is slow, and the market is forced Hard whatever the selector below says. Register the business and reach reputation 5 by day 180 for +10 legacy.",
    termsFr:
      "Départ Carrière : 400 $, pas d'entreprise, pas d'équipe. C'est janvier — les tableaux d'hiver sont minces, l'approvisionnement est lent, et le marché est forcé Dur, peu importe le sélecteur ci-dessous. Enregistrez l'entreprise et atteignez une réputation de 5 d'ici le jour 180 pour +10 d'héritage.",
    startCash: 400,
    startRep: 0,
    goalLabel: "Register and reach reputation 5 by day 180",
    goalLabelFr: "Enregistrer et atteindre une réputation de 5 d'ici le jour 180",
    goal: { kind: "reputation", target: 5, days: 180 },
    conditions: [
      {
        kind: "registered",
        target: 1,
        label: "Business registered",
        labelFr: "Entreprise enregistrée",
      },
    ],
    hard: true,
    base: "career",
    difficulty: "redseal",
    seasonOffsetDays: 270,
    legacyReward: 10,
  },
  {
    id: "deepWinterFounding",
    name: "Deep Winter — The Founding",
    nameFr: "Grand froid — La Fondation",
    desc: "Raise New Halston from a frozen field, in January, on a hard market.",
    descFr: "Élevez New Halston à partir d'un champ gelé, en janvier, sur un marché dur.",
    terms:
      "Founding start: $400, 36 souls, the first structure waiting under snow. January and a forced Hard market. Grow the settlement to City scale (1,600 souls) by day 360 for +15 legacy.",
    termsFr:
      "Départ Fondation : 400 $, 36 âmes, la première structure sous la neige. Janvier et marché forcé Dur. Faites grandir l'établissement jusqu'à l'échelle d'une cité (1 600 âmes) d'ici le jour 360 pour +15 d'héritage.",
    startCash: 400,
    startRep: 0,
    goalLabel: "Reach City scale — 1,600 souls — by day 360",
    goalLabelFr: "Atteindre l'échelle d'une cité — 1 600 âmes — d'ici le jour 360",
    goal: { kind: "population", target: 1600, days: 360 },
    hard: true,
    base: "founding",
    difficulty: "redseal",
    seasonOffsetDays: 270,
    legacyReward: 15,
  },
  {
    id: "inTheHole",
    name: "In the Hole",
    nameFr: "Dans le trou",
    desc: "An owner start already carrying the line, with somebody else's half-finished job promised by day 8.",
    descFr: "Un départ propriétaire déjà sur la marge de crédit, avec le chantier à moitié fini d'un autre promis pour le jour 8.",
    terms:
      "Owner start at reputation 3, cash −$8,500 on a $13,000 operating line (interest 0.15%/day). The inherited duplex conversion is half done — framed, half insulated and boarded, nothing taped — client supplies material, $9,500 cash on completion, promised by end of day 8 (10% docked day 9, 25% day 11, client walks day 14). Finish it and get cash back to $0 or better by day 75 for +8 legacy.",
    termsFr:
      "Départ propriétaire, réputation 3, argent à −8 500 $ sur une marge de crédit de 13 000 $ (intérêt de 0,15 % par jour). La conversion en duplex héritée est à moitié faite — charpentée, isolée et pannautée à moitié, rien de tiré — le client fournit les matériaux, 9 500 $ comptant à la fin, promis pour la fin du jour 8 (10 % retenu le jour 9, 25 % le jour 11, le client part le jour 14). Terminez-la et ramenez l'argent à 0 $ ou mieux d'ici le jour 75 pour +8 d'héritage.",
    startCash: -8500,
    startRep: 3,
    goalLabel: "Finish the inherited job and clear the line by day 75",
    goalLabelFr: "Terminer le chantier hérité et effacer la marge d'ici le jour 75",
    goal: { kind: "inheritedProject", target: 1, days: 75 },
    conditions: [
      {
        kind: "debtFree",
        target: 0,
        label: "Cash back to $0 or better",
        labelFr: "Argent revenu à 0 $ ou mieux",
      },
    ],
    hard: true,
    base: "owner",
    legacyReward: 8,
  },
  {
    id: "oneTruckTown",
    name: "One Truck Town",
    nameFr: "Ville à un camion",
    desc: "The Founding, but the founders' purse is thin and the first stake is smaller.",
    descFr: "La Fondation, mais la bourse des fondateurs est mince et la première mise est plus petite.",
    terms:
      "Founding start with $250. The founders fund at most 55% of each daily contract (not 90%), so your escrowed share starts at 45%, and the first structure pays 75% of the usual stake. House four families of your own building by day 720 — year two — for +20 legacy.",
    termsFr:
      "Départ Fondation avec 250 $. Les fondateurs financent au plus 55 % de chaque contrat quotidien (pas 90 %), votre part en fiducie commence donc à 45 %, et la première structure paie 75 % de la mise habituelle. Logez quatre familles dans vos propres maisons d'ici le jour 720 — la deuxième année — pour +20 d'héritage.",
    startCash: 250,
    startRep: 0,
    goalLabel: "House four families by day 720 (year two)",
    goalLabelFr: "Loger quatre familles d'ici le jour 720 (deuxième année)",
    goal: { kind: "houses", target: 4, days: 720 },
    hard: true,
    base: "founding",
    founderShareCap: 0.55,
    firstStructurePayMult: 0.75,
    legacyReward: 20,
  },
  {
    id: "secondGeneration",
    name: "Second Generation",
    nameFr: "Deuxième génération",
    desc: "The name on the door is yours now. The display case is empty; the legacy is not.",
    descFr: "Le nom sur la porte est le vôtre maintenant. La vitrine est vide; l'héritage, non.",
    terms:
      "Career start with $1,900 ($400 plus the $1,500 retirement dividend), legacy 20 already carrying your family name, one retirement banked behind you (+2% crew output), and an empty heirloom case — every named tool still has to be earned by your hands. No certification and no trait comes with the name. Register the business and reach legacy 40 by day 360 for +10 more.",
    termsFr:
      "Départ Carrière avec 1 900 $ (400 $ plus le dividende de retraite de 1 500 $), un héritage de 20 qui porte déjà votre nom de famille, une retraite en banque derrière vous (+2 % de rendement d'équipe), et une vitrine d'héritages vide — chaque outil nommé doit encore être gagné par vos mains. Aucune certification et aucun trait ne vient avec le nom. Enregistrez l'entreprise et atteignez un héritage de 40 d'ici le jour 360 pour +10 de plus.",
    startCash: 1900,
    startRep: 0,
    goalLabel: "Register and reach legacy 40 by day 360",
    goalLabelFr: "Enregistrer et atteindre un héritage de 40 d'ici le jour 360",
    goal: { kind: "legacy", target: 40, days: 360 },
    conditions: [
      {
        kind: "registered",
        target: 1,
        label: "Business registered",
        labelFr: "Entreprise enregistrée",
      },
    ],
    hard: true,
    base: "career",
    startLegacy: 20,
    startPrestige: { retirements: 1, bankedLegacy: 40 },
    emptyHeirloomCase: true,
    legacyReward: 10,
  },
];

export const scenarioById = (id: string): ScenarioDef | undefined => SCENARIOS.find((s) => s.id === id);

/** The Hard Winters starts (v1.36), in creation-screen order. */
export const HARD_SCENARIOS: ScenarioDef[] = SCENARIOS.filter((s) => s.hard);

/* ---------- Seasons ---------- */

export type Season = "Spring" | "Summer" | "Fall" | "Winter";

/** A 360-day seasonal cycle: 90 days per season, starting in
 * Spring. `offsetDays` shifts the phase without renumbering the
 * career (v1.36 Deep Winter: +270, so day 1 is in January). */
export const seasonOfDay = (day: number, offsetDays = 0): Season => {
  const d = (((day - 1 + offsetDays) % 360) + 360) % 360 + 1;
  return d <= 90 ? "Spring" : d <= 180 ? "Summer" : d <= 270 ? "Fall" : "Winter";
};

/* ---------- Trucks (v1.3) ---------- */

export interface TruckTierDef {
  tier: 0 | 1 | 2 | 3;
  name: string;
  price: number;
}

/** Bought with personal money (the draw pocket in the owner stage,
 * state.cash in the prologue). Tier 2+ pays back in field pace. */
export const TRUCK_TIERS: TruckTierDef[] = [
  { tier: 0, name: "No truck", price: 0 },
  { tier: 1, name: "Beater", price: 3500 },
  { tier: 2, name: "Reliable", price: 12000 },
  { tier: 3, name: "New", price: 30000 },
];

export const truckTierDef = (tier: number): TruckTierDef =>
  TRUCK_TIERS.find((t) => t.tier === tier) ?? TRUCK_TIERS[0];

/* ---------- Career prologue: sponsors & interview ---------- */

export interface SponsorDef {
  id: string;
  name: string;
  desc: string;
  /** Signing cash paid the day you sign. */
  bonus: number;
}

/**
 * The three doors into the trade. Each sponsor offers some mix of
 * apprenticeship registration, tools and steady work — and each one
 * bends the career that follows in its own direction.
 */
export const SPONSORS: SponsorDef[] = [
  {
    id: "harbourlineSub",
    name: "Interiors Plus (sub)",
    desc: "A drywall sub. Steady interior work, tools provided, fair and plain.",
    bonus: 500,
  },
  {
    id: "gcDirect",
    name: "Harbourline Construction (GC)",
    desc: "The big GC hires its own crews. Slower start, prestige, structured training.",
    bonus: 350,
  },
  {
    id: "unionHall",
    name: "Local 675 Union Hall",
    desc: "Dispatch work at union scale. Dues from day one, best training in the province.",
    bonus: 750,
  },
];

export const sponsorById = (id: string): SponsorDef | undefined => SPONSORS.find((s) => s.id === id);

export interface InterviewQuestion {
  q: string;
  options: [string, string, string];
  /** Index into options of the right answer. */
  answer: number;
  /** One line on why, shown when the answer is wrong. */
  why: string;
}

/** The graded test every employer runs in some form: can you count
 * board, spot a hazard, and respect the paperwork? */
export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    q: "A wall is 12 ft long and 8 ft high. Hung vertically, how many 4x8 sheets cover it?",
    options: ["2 sheets", "3 sheets", "4 sheets"],
    answer: 1,
    why: "Each sheet covers 4 ft of wall length: 12 ÷ 4 = 3 sheets — plus a waste allowance in real life.",
  },
  {
    q: "You arrive on a new site for the first time. What's the first thing you do?",
    options: ["Start unloading board", "Report in and do the hazard assessment", "Find the coffee truck"],
    answer: 1,
    why: "Sign-in and a hazard assessment come before any work — every site, every time.",
  },
  {
    q: "In Ontario construction, fall protection is required when working at heights above about:",
    options: ["1 metre", "2 metres", "3 metres"],
    answer: 2,
    why: "About 3 metres (10 ft) — and a valid Working at Heights card is required to be up there.",
  },
  {
    q: "On every payment under a construction contract, the standard holdback kept back is:",
    options: ["5%", "10%", "15%"],
    answer: 1,
    why: "The Construction Act holdback is 10%, held until the lien period runs out after substantial performance.",
  },
  {
    q: "You need to reach a screw 8 feet up. The safest way is:",
    options: ["Stand on a bucket", "Stand on the top step of a stepladder", "Use a proper platform or scaffold"],
    answer: 2,
    why: "Buckets and top steps are how falls happen. Use a platform rated for the work.",
  },
  {
    q: "You price a job with a 25% markup on cost. Your margin on the selling price is:",
    options: ["25%", "20%", "30%"],
    answer: 1,
    why: "Margin = markup ÷ (1 + markup) = 0.25 ÷ 1.25 = 20%. Markup and margin are not the same number.",
  },
];

/* ---------- Legacy projects (v1.5) ---------- */

export interface LegacyProjectDef {
  id: string;
  name: string;
  /** Company cash, paid in full — no credit, no holdback games. */
  cost: number;
  /** Legacy score granted for funding it. */
  legacy: number;
  /** Need-meter effects on the town where it's funded. */
  effect: { housing?: number; jobs?: number };
}

/**
 * Philanthropy with a hard hat on: the firm pays cash to build the
 * things a town remembers — and the town's needs move a little for
 * it. Each project can be funded once per town.
 */
export const LEGACY_PROJECTS: LegacyProjectDef[] = [
  { id: "foodbank", name: "Food bank warehouse", cost: 6000, legacy: 8, effect: { jobs: 2 } },
  { id: "arena", name: "Arena changeroom rebuild", cost: 8000, legacy: 10, effect: { housing: 1 } },
  { id: "skatepark", name: "Skate park", cost: 5000, legacy: 7, effect: {} },
  { id: "library", name: "Public library fit-out", cost: 12000, legacy: 14, effect: { jobs: 3 } },
];

export const legacyProjectById = (id: string): LegacyProjectDef | undefined =>
  LEGACY_PROJECTS.find((p) => p.id === id);

/* ---------- Rival firms ---------- */

export interface RivalDef {
  name: string;
  style: string;
  /** The person behind the firm, when the world knows them. */
  owner?: string;
  /** A signature line attached to a lost bid against this rival. */
  taunt?: string;
}

/** The subs you're bidding against. A lost bid always has a name attached. */
export const RIVALS: RivalDef[] = [
  { name: "ProBoard Interiors", style: "aggressive" },
  { name: "Atlas Drywall", style: "steady" },
  // Brent of QuickHang cuts corners to undercut — thin mud, skipped
  // screws, and a price nobody doing the work properly can match.
  { name: "QuickHang Bros", style: "cheap", owner: "Brent", taunt: "Brent undercut again" },
];

/* ---------- People & ledgers (v1.4) ---------- */

export interface PersonInfo {
  id: string;
  name: string;
  role: string;
}

/**
 * The named people whose opinion of you is tracked in the ledger.
 * They move between companies over a career and carry what they
 * think of you with them — favours follow the person, not the logo.
 */
export const PERSON_INFO: PersonInfo[] = [
  { id: "bev", name: "Bev", role: "Mentor — thirty years a taper" },
  { id: "brent", name: "Brent", role: "Owner, QuickHang Bros" },
  { id: "dana", name: "Dana", role: "Superintendent" },
  { id: "gord", name: "Gord", role: "Supplier yard rep" },
  // The founding fathers (v1.23): patrons of the young town who
  // draft and fund the daily contract until the torch passes.
  { id: "crowe", name: "Elias Crowe", role: "Founding father — sawmill money" },
  { id: "venn", name: "Marta Venn", role: "Founding father — storekeeper, town ledger" },
  { id: "thibault", name: "August Thibault", role: "Founding father — retired section foreman" },
];

export const personById = (id: string): PersonInfo | undefined => PERSON_INFO.find((p) => p.id === id);

/* ---------- Night school (v1.4) ---------- */

/** XP curve mirror (25 × (level − 1)²), duplicated here so course
 * grants can be written as the xpForLevel amounts they represent
 * without a content→skills import cycle. */
const xpFor = (level: number): number => 25 * (level - 1) ** 2;

export interface CourseDef {
  id: string;
  name: string;
  tuition: number;
  /** Calendar days the course runs, one evening at a time. */
  days: number;
  /** XP granted to the player per skill on completion. */
  grants: Partial<Record<SkillId, number>>;
  note?: string;
}

/**
 * Night school for the player: evenings traded for the skills the
 * tools alone don't teach. Repeatable — tuition rises 25% each
 * time, because the easy gains go first.
 */
export const COURSES: CourseDef[] = [
  { id: "estimating", name: "Estimating Mastery", tuition: 450, days: 12, grants: { estimating: xpFor(4) } },
  { id: "business", name: "Business Administration", tuition: 450, days: 12, grants: { negotiation: xpFor(3), hiring: xpFor(3) } },
  { id: "blueprint", name: "Blueprint Reading", tuition: 400, days: 10, grants: { layout: xpFor(3), qualityControl: xpFor(3) } },
  {
    id: "safetyLead",
    name: "Safety Leadership",
    tuition: 500,
    days: 14,
    grants: { safety: xpFor(4), supervision: xpFor(3) },
    note: "Required for COR",
  },
];

export const courseById = (id: string): CourseDef | undefined => COURSES.find((c) => c.id === id);

/* ---------- Bev: the mentor ---------- */

/**
 * Bev — taper, thirty years in — voices the prologue's first week. One
 * line per day, each one teaching the system that day is really about.
 * She never lectures; she just says the thing a good foreman says while
 * handing you the next sheet.
 */
export const BEV_LINES: string[] = [
  "First day, kid: keep the floor stocked and the board close. A hanger standing around is money evaporating.",
  "Watch the tired ones. Fatigue doesn't announce itself — it just quietly starts making decisions for you.",
  "Cards get checked at the gate, not after the fall. Know whose paper expires before the inspector does.",
  "Order ahead of the work, not behind it. A yard with no board is a crew with no paycheque.",
  "Payday's Friday, rent's the first, and the cheque for this job lands in five weeks. That gap is the whole business.",
  "Everything you do trains something. Sweep like it's beneath you and you'll stay beneath it.",
  "Hours count, grades count, and people remember. Pick your next step like it follows you — because it does.",
];

/* ---------- The Live Shift (v1.2) ---------- */

export interface LiveTalkDef {
  id: string;
  label: string;
  desc: string;
}

/** The morning toolbox talk: three minutes at the trailer door that
 * set the day's terms. One per Live Shift, chosen before work starts. */
export const LIVE_TALKS: LiveTalkDef[] = [
  { id: "safety", label: "Safety talk", desc: "Hazards named out loud. Incident risk ×0.65 for the shift." },
  { id: "production", label: "Production talk", desc: "Sequence the day, stage the material. Field rates ×1.1 for the shift." },
  { id: "quality", label: "Quality talk", desc: "Walk the standard before the work. This job's deficiency chance at completion is halved." },
];

export const liveTalkById = (id: string): LiveTalkDef | undefined => LIVE_TALKS.find((t) => t.id === id);

export interface LivePromptTemplate {
  id: string;
  title: string;
  body: string;
  options: { id: string; label: string }[];
  /** Option applied when the prompt expires unanswered. */
  defaultOption: string;
}

/**
 * The live event stream: small, real site moments that want a
 * decision inside a minute. Outcomes live in applyLivePromptOutcome
 * (sim.ts); templates cycle in order across a shift, at most six.
 */
export const LIVE_PROMPTS: LivePromptTemplate[] = [
  {
    id: "delivery",
    title: "Delivery at the gate",
    body: "The board truck is at the gate and the driver is on the clock. Sign the slip now, or walk the load first?",
    options: [
      { id: "sign", label: "Sign now — keep the day moving" },
      { id: "inspect", label: "Inspect the load first" },
    ],
    defaultOption: "sign",
  },
  {
    id: "walkthrough",
    title: "GC walkthrough",
    body: "The GC's super is coming through in ten minutes. The floor is honest work and honest mess in equal parts.",
    options: [
      { id: "tidy", label: "Tidy first — lose a little pace" },
      { id: "work", label: "Keep working — let the pace speak" },
    ],
    defaultOption: "work",
  },
  {
    id: "overtime",
    title: "Crew asks about overtime",
    body: "The crew can see the finish from here and they're asking: an extra hour today to close the gap?",
    options: [
      { id: "approve", label: "Approve it — $120" },
      { id: "decline", label: "Decline — quitting time is quitting time" },
    ],
    defaultOption: "decline",
  },
  {
    id: "weather",
    title: "Weather turning",
    body: "The sky to the west has gone the colour of wet concrete. Board in the yard won't survive a soaking.",
    options: [
      { id: "stock", label: "Push the stocking now, ahead of it" },
      { id: "ignore", label: "Ignore it — probably blows over" },
    ],
    defaultOption: "ignore",
  },
  {
    id: "question",
    title: "Apprentice has a question",
    body: "Your apprentice is holding a square and a doubtful expression. It's a good question, and it will take two minutes to answer properly.",
    options: [
      { id: "teach", label: "Teach it properly" },
      { id: "brush", label: "Brush it off — no time" },
    ],
    defaultOption: "brush",
  },
  {
    id: "coffee",
    title: "Coffee run",
    body: "The truck just pulled in. A round for the crew is $25 and worth more than $25.",
    options: [
      { id: "buy", label: "Buy a round — $25" },
      { id: "skip", label: "Skip it" },
    ],
    defaultOption: "skip",
  },
];
