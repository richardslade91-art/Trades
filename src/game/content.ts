import type { CertId, GcId, Role, SiteQuirk, SkillGroup, SkillId, TaskId, TraitId } from "./types";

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
  { id: "boardHanging", label: "Board hanging", group: "Field" },
  { id: "taping", label: "Taping and finishing", group: "Field" },
  { id: "safety", label: "Safety", group: "Oversight" },
  { id: "qualityControl", label: "Quality control", group: "Oversight" },
  { id: "supervision", label: "Supervision", group: "Oversight" },
  { id: "bidding", label: "Bidding", group: "Business" },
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
    id: "supervisor",
    name: "Supervisor training",
    validityDays: 1825,
    cost: 400,
    hours: 16,
    realWorld: "Supervisors carry legal duties for the workers they direct, so their training matters.",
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
  { id: "frameWalls", label: "Frame walls", skill: "framing", baseRate: 120, roles: ["apprentice", "journeyperson", "foreman"], risk: 1.2 },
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
];

export const taskById = (id: TaskId): TaskDef => TASKS.find((t) => t.id === id)!;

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
