export type SkillId =
  | "estimating"
  | "ordering"
  | "logistics"
  | "framing"
  | "boardHanging"
  | "taping"
  | "safety"
  | "qualityControl"
  | "supervision"
  | "bidding"
  | "hiring";

export type SkillGroup = "Procurement" | "Field" | "Oversight" | "Business";

export type TraitId =
  | "moneyMotivated"
  | "skillOriented"
  | "passionate"
  | "bullHeaded"
  | "safetyMinded"
  | "networker"
  | "detailOriented"
  | "oldSchool";

export type Role = "labourer" | "apprentice" | "journeyperson" | "foreman" | "pm";

export type CertId =
  | "awareness"
  | "whmis"
  | "firstAid"
  | "workingAtHeights"
  | "ewp"
  | "forklift"
  | "tradeCert"
  | "supervisor";

export type TaskId = "idle" | "stockFloors" | "frameWalls" | "hangWalls" | "hangCeilings" | "tape";

export type ProjectKind = "residential" | "commercial";

/** The general contractors whose work you bid on. Each tracks you separately. */
export type GcId = "harbourline" | "mapleCity" | "trueNorth" | "cornerstone";

export interface Worker {
  id: number;
  name: string;
  isPlayer: boolean;
  role: Role;
  trait: TraitId;
  /** Experience points per skill. Levels are derived from XP. */
  xp: Record<SkillId, number>;
  /** 0 to 100. Rises while working, falls while off. */
  fatigue: number;
  /** Cert id to the game day it expires on. Infinity never expires. */
  certs: Partial<Record<CertId, number>>;
  task: TaskId;
  /** Project this worker is assigned to. Absent means the first active project. */
  projectId?: string;
  wagePerHour: number;
  /** Game minute when current training ends, if training. */
  trainingUntil?: number;
  trainingCert?: CertId;
  /** Game minute when the worker is back from injury, if injured. */
  injuredUntil?: number;
  /** Permanent employment record lines. */
  record: string[];
}

export interface SiteQuirk {
  id: string;
  label: string;
  /** Multiplier on floor stocking speed. */
  stockMult: number;
  /** Extra hours added to every delivery. */
  extraLeadHours: number;
}

export interface Project {
  /** Unique id ("p1", "p2", ...). Assigned on load to pre-v0.7 saves. */
  id: string;
  name: string;
  kind: ProjectKind;
  totalSqFt: number;
  /** Share of the scope that is ceilings (needs Working at Heights). */
  ceilingShare: number;
  hungWalls: number;
  hungCeilings: number;
  taped: number;
  /** Square feet framed so far. Absent on pre-v0.5 saves (grandfathered as fully framed). */
  framed?: number;
  /** Square feet of framing that has passed inspection. */
  inspectedFramed?: number;
  /** Square feet of hung board that has passed close-in inspection. */
  inspectedHung?: number;
  /** Game minute the next booked inspection resolves at, if one is booked. */
  inspectionDueAt?: number;
  inspectionKind?: "framing" | "closein";
  inspectionsFailed?: number;
  /** The GC who awarded the job. Absent on pre-v0.6 saves. */
  gcId?: GcId;
  gcName?: string;
  /** Days added to (or saved from) the standard payment terms for this GC. */
  payDelta?: number;
  contractValue: number;
  /** Progress-billing milestones already invoiced, in tenths. */
  billedTenths: number;
  stopWorkUntil: number;
  quirk: SiteQuirk;
  completed: boolean;
  incidents: number;
}

export type Margin = "tight" | "fair" | "rich";

export interface Tender {
  id: number;
  name: string;
  kind: ProjectKind;
  totalSqFt: number;
  ceilingShare: number;
  estimatedCost: number;
  quirk: SiteQuirk;
  /** The GC offering the work. Absent on pre-v0.6 saves (an independent GC). */
  gcId: GcId;
  gcName: string;
  /** How hard rival subs are chasing this tender (0 to 0.15, subtracted
   * from the bid's win chance). Absent on pre-v0.8 saves (no pressure). */
  rivalPressure?: number;
}

export interface Order {
  /** Amount ordered: boards for kind "boards", bundles for kind "lumber". */
  boards: number;
  arrivesAt: number;
  /** Material ordered. Absent on pre-v0.5 saves (means boards). */
  kind?: "boards" | "lumber";
}

export interface Receivable {
  label: string;
  amount: number;
  dueAt: number;
}

export type LogKind = "info" | "warn" | "incident" | "money";

export interface LogEntry {
  time: number;
  kind: LogKind;
  title: string;
  body: string;
  realWorld?: string;
}

export interface GameState {
  version: 1;
  seed: number;
  rngState: number;
  /** Game minutes since the start. Day 1 starts at minute 0 (midnight). */
  time: number;
  cash: number;
  reputation: number;
  /** Standing with each GC, tracked separately. Absent on pre-v0.6 saves
   * (every GC then reads as the global reputation). */
  gcRep?: Partial<Record<GcId, number>>;
  /** Labour model: open shop (default) or union. Absent means open. */
  labourModel?: "open" | "union";
  companyName: string;
  workers: Worker[];
  /** Legacy single-project field (pre-v0.7 saves). Migrated into `projects`
   * on load and ignored by the engine afterwards. */
  project: Project | null;
  /** All projects, active and completed. Absent on pre-v0.7 saves. */
  projects?: Project[];
  /** Counter used to mint project ids. Absent on pre-v0.7 saves. */
  projectCounter?: number;
  /** How many times the firm has gone bankrupt. */
  bankruptcies?: number;
  /** Learning cards collected so far (card ids). Absent on pre-v0.8 saves. */
  unlockedCards?: string[];
  /** The scenario being played, if any. Absent/null in the sandbox. */
  scenario?: { id: string; startedDay: number; status: "active" | "won" | "lost" } | null;
  /** Lifetime project completions (survives bankruptcy). */
  projectsCompletedTotal?: number;
  /** Bids lost to each rival firm, by name. */
  rivalWins?: Record<string, number>;
  /** Game day the last office-overhead / bankruptcy daily check ran on. */
  lastOverheadDay?: number;
  tenders: Tender[];
  boardsYard: number;
  boardsFloor: number;
  /** Bundles of lumber in the yard. Absent on pre-v0.5 saves (means 0). */
  lumberYard?: number;
  /** Bundles of lumber stocked on the floor. Absent on pre-v0.5 saves (means 0). */
  lumberFloor?: number;
  orders: Order[];
  supplier: {
    stock: number;
    basePrice: number;
    leadHours: number;
    /** Bundles of lumber in stock. Absent on pre-v0.5 saves (means 300). */
    lumberStock?: number;
    /** Base price per lumber bundle. Absent on pre-v0.5 saves (means $60). */
    lumberBasePrice?: number;
  };
  receivables: Receivable[];
  log: LogEntry[];
  nextId: number;
  lastIncidentTime: number;
  /** Game day the last daily site event fired on, so events fire at most once per day. */
  lastEventDay?: number;
  /** Game minute until which weather blocks stocking, if a rain delay is in effect. */
  weatherUntil?: number;
  /** Game day the last line-of-credit interest notice was logged on. */
  lastInterestDay?: number;
  /** Real-world ms timestamp of the last save, for offline progress. */
  lastSavedReal: number;
}
