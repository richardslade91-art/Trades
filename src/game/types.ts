export type SkillId =
  | "estimating"
  | "ordering"
  | "logistics"
  | "framing"
  | "layout"
  | "boardHanging"
  | "taping"
  | "insulation"
  | "safety"
  | "qualityControl"
  | "supervision"
  | "bidding"
  | "negotiation"
  | "hiring"
  | "surveying"
  | "excavation"
  | "plumbing"
  | "electrical"
  | "forming"
  | "pouring"
  | "painting"
  | "cabinetry"
  | "appliances"
  | "finishing"
  | "roofing"
  | "hvac";

export type SkillGroup = "Procurement" | "Field" | "Oversight" | "Business";

/** How the player got into the trades (v1.6): the one creation pick
 * that quietly seeds the developing character's first lean. */
export type BackgroundId = "family" | "money" | "shop" | "second";

/** The founding choice (v1.21 seed): first dibs on digging the
 * first basement or framing the first structure. A lean, not a
 * certification — those are still earned. */
export type FoundingId = "basement" | "frame";

/** Town evolution stages (v1.24, The Founding): the base building
 * blocks that lead to a metropolis. Derived from population and
 * standing; existing careers grandfather in at Town (Halston's
 * ~900) and play unchanged — gates bind Founding starts only. */
export type TownStageId = "field" | "hamlet" | "village" | "town" | "city" | "metropolis";

/** Founding-start town state (v1.24). Absent on every career that
 * did not choose The Founding — including all pre-v1.24 saves,
 * which grandfather in at Town with no gates and no settler clock. */
export interface FoundingTownState {
  /** Highest stage whose stage-up moment has fired. */
  stageSeen: TownStageId;
  /** Game day the first structure was completed, once it stands. */
  firstStructureDay?: number;
  /** Settlers who arrived on the daily founding clock, lifetime. */
  settlersArrived: number;
}

/** Character-development stage (v1.6): "developing" — only the
 * background lean, at half strength; "primary" — the primary trait
 * has set at full strength and the secondary is developing; "set" —
 * both traits are fixed. Absent on pre-v1.6 saves, which read "set". */
export type TraitStage = "developing" | "primary" | "set";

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

/** Trade identity (v1.18): apprenticeship differentiates the crew.
 * A worker is a trade at a stage (role); the trade decides whose
 * apprentice/journeyperson work is theirs on the ordered build.
 * "undecided" is the labourer earning hours toward a trade;
 * "general" is the general hand / coordination path. Plumbing and
 * electrical identities arrived before their scopes did (v1.18);
 * their underground work landed in v1.19, with the concrete trade
 * (forming/pouring) beside them. */
export type TradeId =
  | "undecided"
  | "framing"
  | "insulation"
  | "drywall"
  | "plumbing"
  | "electrical"
  | "excavation"
  | "surveying"
  | "concrete"
  | "painting"
  | "cabinetry"
  | "roofing"
  | "hvac"
  | "general";

/** The body under the skills (v1.16). Four attributes, no hard cap:
 * growth resists, and what isn't used ebbs back toward the worker's
 * personal baseline. Recovery folds into Stamina (ruled). */
export type AttributeId = "strength" | "dexterity" | "stamina" | "focus";

/** Break policy (v1.16): the player's management lever over the
 * shift's work/rest rhythm. Worker traits modify compliance. */
export type BreakPolicy = "strict" | "flexible" | "push";

/* ---------- Iron & Grades (v1.29) ---------- */

/** Material grade (v1.29): economy / standard / premium board and
 * lumber (and lot consumables — pipe, shingle, fixtures). Standard
 * is the historical default everywhere: an old save, or a player
 * who never touches the grade selector, plays exactly as v1.28. */
export type MaterialGrade = "economy" | "standard" | "premium";

/** Owned equipment kinds (v1.29). Everything else still rents. */
export type EquipmentKind = "excavator" | "pumpTruck" | "trenchBox" | "scaffold" | "telehandler";

/** One owned machine. It lives somewhere (yard, a lot, a project),
 * wears with worked hours, breaks down when neglected, and rides
 * a float between sites at a fee. Absent fleet = renting, as ever. */
export interface EquipmentUnit {
  id: number;
  kind: EquipmentKind;
  /** 0..100. Wear per worked hour; service restores it. */
  condition: number;
  /** "yard", a lot id, or a project id — where the iron stands. */
  site: string;
  /** Game minute the float arrives. Absent = on site. */
  transitUntil?: number;
  /** Game minute a breakdown/shop visit ends. Absent = runnable. */
  downUntil?: number;
  boughtDay: number;
  /** Lifetime worked hours on this unit. */
  hoursWorked: number;
  /** Condition warnings already logged (40 / 20 thresholds). */
  warnedAt?: number;
  /** Last game minute wear/maintenance was charged (step guard). */
  lastWearAt?: number;
}

export interface FleetState {
  units: EquipmentUnit[];
  /** Lifetime fleet counters for the panel and balance. */
  stats?: {
    rentSaved: number;
    maintenancePaid: number;
    transportPaid: number;
    breakdowns: number;
    workedDays: number;
  };
}

/** Grade mix of a stockpile, in boards or bundles. Piles exist only
 * once non-standard material first lands; before that every pile
 * reads as all-standard and nothing is stored. */
export type GradePile = Record<MaterialGrade, number>;

export interface GradePiles {
  boards: { yard: GradePile; floor: GradePile };
  lumber: { yard: GradePile; floor: GradePile };
}

/** Weighted grade of material actually consumed on a job: points
 * (economy 0, standard 1, premium 2) summed over weight (sq ft or
 * work units). Absent = standard throughout, as before v1.29. */
export interface GradeUse {
  points: number;
  weight: number;
}

export type CertId =
  | "awareness"
  | "whmis"
  | "firstAid"
  | "workingAtHeights"
  | "ewp"
  | "forklift"
  | "tradeCert"
  | "redSeal"
  | "supervisor"
  | "energyAdvisor"
  | "firestopping";

export type TaskId =
  | "idle"
  | "stockFloors"
  | "excavate"
  | "frameWalls"
  | "insulate"
  | "hangWalls"
  | "hangCeilings"
  | "tape"
  | "fixFaults"
  | "hvacCall"
  | "practice"
  | "surveyLot"
  | "clearLot"
  | "digLot"
  | "pipeLot"
  | "wireLot"
  | "formLot"
  | "pourLot"
  | "backfillLot"
  | "frameLot"
  | "roofLot"
  | "roughPipeLot"
  | "roughHvacLot"
  | "roughWireLot"
  | "insulateLot"
  | "boardLot"
  | "paintLot"
  | "cabinetLot"
  | "applianceLot"
  | "hvacSetLot"
  | "finishLot"
  | "finalLot"
  | "deficiencyLot";

/** Groundwork tasks on a subdivision lot, in order. Slice 1 (v1.18)
 * surveyed, cleared and dug; Slice 2 (v1.19) runs the underground
 * services — sewer/water deeper first, then conduit — forms and
 * pours the foundation, cures it, and backfills. Later slices climb
 * the house; the order is law. */
export type GroundTaskId =
  | "survey"
  | "clear"
  | "excavate"
  | "plumbing"
  | "electrical"
  | "forming"
  | "pouring"
  | "backfill"
  | "framing"
  | "roofing"
  | "roughPlumbing"
  | "roughHvac"
  | "roughElectrical"
  | "insulation"
  | "drywall"
  | "painting"
  | "cabinetry"
  | "appliances"
  | "hvacSet"
  | "finishing"
  | "finalInspection"
  | "deficiencies";

/** Tool kit quality: 0 bargain, 1 trade grade, 2 premium. Better tools
 * are the game's loot — they multiply a worker's field output. */
export type ToolTier = 0 | 1 | 2;

/** Chosen at creation. Absent on pre-v0.10 saves (journeyperson). */
export type Difficulty = "apprentice" | "journeyperson" | "redseal";

export type ProjectKind = "residential" | "commercial";

/** The general contractors whose work you bid on. Each tracks you separately. */
export type GcId = "harbourline" | "mapleCity" | "trueNorth" | "cornerstone";

export interface Worker {
  id: number;
  name: string;
  isPlayer: boolean;
  role: Role;
  /** Trade identity (v1.18). Absent on older saves; derived on load
   * from role/strongest field skill (see groundwork.ts). */
  trade?: TradeId;
  /** Subdivision lot this worker is assigned to (v1.18), when their
   * task is a lot task (surveyLot … backfillLot). Absent = not on
   * groundwork. */
  lotId?: string;
  trait: TraitId;
  /** How the worker feels about the firm, 0 to 100. Absent on pre-v0.9
   * saves (reads as a neutral 70). Neglected workers eventually quit. */
  loyalty?: number;
  /** Tool kit tier (0 bargain, 1 trade grade, 2 premium). Absent on
   * pre-v0.10 saves (reads as bargain). */
  toolTier?: ToolTier;
  /** Experience points per skill. Levels are derived from XP. */
  xp: Record<SkillId, number>;
  /** 0 to 100. Rises while working, falls while off. */
  fatigue: number;
  /* --- The Body (v1.16). All optional; absent on older saves and
   * derived on load from role/trait/skills (see attributes.ts). --- */
  /** Attribute values, ~10 is an average hand. No hard cap. */
  attrs?: Record<AttributeId, number>;
  /** Personal baseline each attribute ebbs toward when unused.
   * The floor decay never crosses — a body keeps its nature. */
  attrBase?: Record<AttributeId, number>;
  /** Game day the worker last did field work (decay reads it:
   * decay ticks only on worked days, never offline). */
  workedDay?: number;
  /** Game day `attrUsedMask` describes. */
  attrUsedDay?: number;
  /** Bitmask of attributes exercised on `attrUsedDay`
   * (strength 1, dexterity 2, stamina 4, focus 8). */
  attrUsedMask?: number;
  /** Cert id to the game day it expires on. Infinity never expires. */
  certs: Partial<Record<CertId, number>>;
  task: TaskId;
  /** Project this worker is assigned to. Absent means the first active project. */
  projectId?: string;
  /** Physical site this worker is standing on (v1.14): a project id,
   * or null at home/the yard. Absent on old saves — reads as their
   * assigned project. Assignment and location are different facts
   * once crews drive to service gigs: one body, one site. */
  siteId?: string | null;
  /** A drive in progress to a service-gig site (v1.14). Gas was paid
   * at departure; the worker works nothing until arrival. */
  travel?: {
    toProjectId: string;
    fromLabel: string;
    toLabel: string;
    arrivesAt: number;
    minutes: number;
    gas: number;
  } | null;
  wagePerHour: number;
  /** Game minute when current training ends, if training. */
  trainingUntil?: number;
  trainingCert?: CertId;
  /** Game minute when the worker is back from injury, if injured. */
  injuredUntil?: number;
  /** Resonant specialization id (v1.40, Aegis Phase A): the set
   * trait re-read under pressure — Warden, Bulwark, Anchor and
   * kin. Absent until the Fracturing, and forever on a career
   * that never turns. */
  resonant?: string;
  /** Resonance experience (v1.42, Phase C): grows through Act II
   * work — musters, sealing, fortifying, expeditions. No hard
   * cap; effects diminish as it climbs. Absent = 0. */
  resonantXp?: number;
  /** Game minute the worker returns through the Gate (v1.42).
   * While set and ahead of the clock they are off-site entirely:
   * no project work, no muster, no sealing edge. */
  expeditionUntil?: number;
  /** Game minute when the worker is back from facing personal charges
   * after a Ministry investigation (v1.1). Treated like a training
   * absence: the worker is off the crew until it passes. */
  chargedUntil?: number;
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

/**
 * The ground a project sits on, generated per tender. Hidden until the
 * plot is investigated (boreholes); the estimate prices the risk either
 * way — blind if you gamble, knowingly if you pay for the report.
 */
export interface Plot {
  seed: number;
  slope: "flat" | "gentle" | "steep";
  trees: number;
  protectedTrees: number;
  soil: "clay" | "sand" | "till" | "silt";
  bedrock: "none" | "deep" | "shallow";
  water: "low" | "high";
  pastUse: "greenfield" | "farmland" | "demolished" | "gasStation";
  servicesRisk: boolean;
  investigated: boolean;
}

/**
 * One fault an inspector noted on his walk-through (v1.7). Minor
 * faults fixed inside the correction window are signed off without
 * a return visit; a major fault — or a window that lapses — fails
 * the phase the old way. A covered-work fault is insulation placed
 * before sign-off: fixing it means opening the work up (tear-out),
 * and that framing goes through inspection again in the usual way.
 */
export interface InspectionFault {
  label: string;
  severity: "minor" | "major";
  /** Square feet of correction work the fault represents. */
  sqFt: number;
  /** Correction work completed so far, in sq ft. */
  done?: number;
  /** True for the covered-work fault (a tear-out, not a sign-off). */
  covered?: boolean;
}

/** A phase of work that can be handed to a subcontractor (v1.9).
 * "hang" is board hanging only (hungWalls + hungCeilings): insulation
 * stays crew work, and a hang sub's progress is capped by the
 * insulated area, exactly as the crew's is. "whole" is the GC path —
 * one firm executes every phase of the contract in sequence. */
export type SubPhase = "framing" | "hang" | "taping" | "whole";

/** A subcontractor's offer for one phase (v1.9). Stored on the
 * project between viewing and accepting; regenerated fresh on view. */
export interface SubOffer {
  firm: string;
  /** Total price for the phase's remaining area. */
  price: number;
  /** Promised duration in days. Drives the daily draw and pace. */
  days: number;
  /** 0.5–0.97. Never shown raw — the UI shows a word only. */
  reliability: number;
  /** Square feet the price was quoted on (the phase's remaining
   * area at quote time). */
  areaSqFt: number;
}

/** A signed subcontract (v1.9). Draws are charged daily at
 * priceTotal / days, clamped so paidSoFar never exceeds priceTotal. */
export interface SubContract {
  id: number;
  phase: SubPhase;
  firm: string;
  priceTotal: number;
  /** Draws paid so far. Lost in full if the firm walks off. */
  paidSoFar: number;
  /** Square feet subbed. For "whole", the full multi-phase workload
   * (totalSqFt × the number of progress phases, matching the
   * completion numerator). */
  areaSqFt: number;
  /** Square feet the sub has completed. */
  doneSqFt: number;
  /** The phase's progress (sq ft) when the sub signed, so completion
   * can snap the phase counters exactly. */
  startSqFt: number;
  /** Promised duration in days. */
  days: number;
  /** 0.5–0.97; hidden — the UI shows only a word. */
  reliability: number;
  state: "active" | "done" | "walked" | "sloppy-done";
}

/** Partial-scope phases a freelance gig can touch (v1.13). These are
 * the built phases only; unbuilt pipeline trades are not advertised. */
export type GigPhase = "framing" | "insulation" | "hang" | "tape" | "hvac";

/** The four Slice 1 gig archetypes: different days of work, not sizes. */
export type GigArchetype = "repair" | "service" | "reno" | "board" | "hvac";

/**
 * A freelance gig's contract terms (v1.13, The Juggle Slice 1).
 * The same record rides the board tender and, once accepted, the
 * project — with `promiseDay` stamped at acceptance. Coordinates are
 * kilometres east/north of home in a deliberately simple town plane;
 * pairwise hops derive from them. All fields are plain JSON so saves
 * round-trip untouched.
 */
export interface GigInfo {
  archetype: GigArchetype;
  scope: GigPhase[];
  client: string;
  /** "shop" work feeds the city jobs meter; the rest feeds housing. */
  clientKind: "homeowner" | "shop";
  urgency: "emergency" | "rush" | "standard";
  /** Premium already folded into `pay` for a rush/emergency posting
   * (v1.14), as a fraction (0.25 = +25%). Shown on the card. */
  rushPremium?: number;
  /** Who supplies material. Service work is client-supplies at every
   * archetype (v1.14 design call): no yard stock is drawn, so a gig
   * can never starve a contract of board or lumber. */
  materials?: "client";
  x: number;
  y: number;
  /** Cash paid on completion before any lateness dock. */
  pay: number;
  /** Promise length in days from acceptance (due end of that day). */
  promiseDays: number;
  /** Absolute game day the promise falls due. Absent on the board. */
  promiseDay?: number;
  /** Escalation already applied: 0 on time, 1 docked, 2 docked harder
   * plus word-of-mouth damage. Walk-off is terminal, not a stage. */
  penaltyStage?: 0 | 1 | 2;
  /** The due-today warning has been logged. */
  promiseWarned?: boolean;
}

/* ---------- The Founding Fathers: daily contracts (v1.23) ---------- */

/** The town founders who draft and fund the daily contract. */
export type FounderId = "crowe" | "venn" | "thibault";

/** Which city meter a finished daily contract nudges. */
export type DailyMeter = "housing" | "jobs" | "power" | "water";

/**
 * One day's drafted contract (v1.23): town-building work written by
 * a founding father, funded mostly by the founders while the town
 * is young and increasingly by the player as it matures. Drafted
 * fresh each morning from a derived RNG stream; expires at day
 * end; declining costs nothing — a daily invites, never punishes.
 */
export interface DailyContract {
  id: string;
  /** Game day it was drafted for; it expires when the day does. */
  day: number;
  founderId: FounderId;
  title: string;
  blurb: string;
  archetype: GigArchetype;
  scope: GigPhase[];
  totalSqFt: number;
  ceilingShare: number;
  /** Full value of the work. The founders pay `founderShare` of it
   * on completion; the player escrows the rest at acceptance. */
  value: number;
  /** 0..1 — the founders' share of the funding. Starts near 0.9 in
   * a young town and falls toward 0 as the player takes their
   * place in funding the town (Richard's arc, 2026-12-10). */
  founderShare: number;
  meter: DailyMeter;
  meterGain: number;
  /** Town-plane coordinates, like gig sites (v1.13). */
  x: number;
  y: number;
  town: string;
}

/** Terms stamped on an accepted daily contract's project. */
export interface DailyInfo {
  founderId: FounderId;
  day: number;
  value: number;
  founderShare: number;
  /** Player's funding share, escrowed at acceptance and refunded
   * in full if the day lapses unfinished — never a penalty. */
  playerPaid: number;
  meter: DailyMeter;
  meterGain: number;
}

/**
 * Daily-contract state (v1.23). Absent on pre-v1.23 saves; the
 * first morning drafts a contract and play is otherwise untouched.
 */
export interface DailyState {
  /** Today's drafted contract, waiting on the Bids tab. */
  drafted?: DailyContract;
  /** Game day the player last declined — no second draft that day. */
  declinedDay?: number;
  /** Consecutive days with a completed daily, as of last completion. */
  streak: number;
  bestStreak: number;
  lastCompletedDay?: number;
  completed: number;
  /** Lifetime funding by each side of the split. */
  founderFunded: number;
  playerFunded: number;
  /** Game day the founders passed the torch (funding the town is
   * the player's place now). Absent while they still fund. */
  torchPassedDay?: number;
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
  /** HVAC service-call progress in scope units (v1.26). Absent on
   * every project that is not a furnace/AC call — reads as 0. */
  hvacDone?: number;
  /** The plot this project is built on. Absent on pre-v1.0 saves. */
  plot?: Plot;
  /** True for mid/big commercial new-builds (4,500+ sq ft): the site
   * must be excavated before framing can start. Absent/false for
   * residential work and everything pre-v1.0 — no new gates there. */
  requiresDig?: boolean;
  /** Square feet (equivalent) excavated so far. Absent on projects that
   * don't dig (reads as fully dug) and on pre-v1.0 saves. */
  dug?: number;
  /** Square feet framed so far. Absent on pre-v0.5 saves (grandfathered as fully framed). */
  framed?: number;
  /** Square feet insulated so far. Absent on pre-v0.10 saves (grandfathered
   * as fully insulated, like framing). */
  insulated?: number;
  /** Finish grade awarded at completion, on the industry 0–5 scale.
   * Absent on projects completed before v0.10. */
  finishLevel?: number;
  /** Premium-spec job (v1.29): the GC's allowance pays a bonus if
   * the board that went up averages premium grade. Copied from the
   * tender at award. Absent = no spec, as before. */
  specGrade?: MaterialGrade;
  /** Weighted grade of board/lumber consumed on this job (v1.29).
   * Absent = standard throughout. */
  gradeUse?: { board?: GradeUse; lumber?: GradeUse };
  /** The taper worked this job's box by hand in a Live Shift
   * mini-game (v1.2). Finish Level 5 — glass-smooth — is only ever
   * awarded to hands-on work; the completion roll caps at 4 without it. */
  handsOn?: boolean;
  /** A quality toolbox talk was held on this job during a Live Shift
   * (v1.2): the deficiency chance at completion is halved. Consumed
   * (cleared) by the completion roll. */
  liveQuality?: boolean;
  /** Square feet of framing that has passed inspection. */
  inspectedFramed?: number;
  /** Square feet of hung board that has passed close-in inspection. */
  inspectedHung?: number;
  /** Game minute the next booked inspection resolves at, if one is booked. */
  inspectionDueAt?: number;
  inspectionKind?: "framing" | "closein";
  inspectionsFailed?: number;
  /* --- Inspection faults & the correction window (v1.7). All
   * optional; present only while corrections are outstanding. --- */
  /** Faults noted at the last inspection, worked in order. */
  inspectionFaults?: InspectionFault[];
  /** The phase the pending faults belong to. */
  faultKind?: "framing" | "closein";
  /** New visible sq ft at stake when the faults were noted: the
   * amount the sign-off will add on top of `faultBase`. */
  faultAttempted?: number;
  /** Inspected sq ft of that phase when the inspection resolved —
   * the floor the sign-off builds on. */
  faultBase?: number;
  /** Covered sq ft folded into the pending faults (framing only). */
  faultCovered?: number;
  /** Game minute the correction window closes. Past it, the
   * corrections are void and the phase fails as it used to. */
  faultFixBy?: number;
  /** How hard rivals chased this job at tender (0 to 0.15), copied from
   * the tender at award. Absent on pre-v1.1 saves (no sabotage risk). */
  rivalPressure?: number;
  /** A rival has already hit this job once (v1.1). Sabotage never
   * strikes the same project twice. */
  sabotaged?: boolean;
  /** The crew skipped documentation to save time (v1.1 shortcut
   * choice): the deficiency roll at completion is doubled. */
  shortcut?: boolean;
  /** Requests for information raised on this job (v1.3). The third
   * one, answered clean, is noticed by the GC. */
  rfiCount?: number;
  /** The town this job belongs to ("halston" | "portsable", v1.5).
   * Absent on pre-v1.5 saves (reads as Halston). */
  town?: string;
  /* --- Subcontracting out (v1.9). All optional; absent on
   * pre-v1.9 saves and on jobs that never sub work out. --- */
  /** Signed subcontracts on this job, past and present. */
  subs?: SubContract[];
  /** Masonry/glazing upgrade packages (v1.30). Absent = none
   * ordered; the contract pays exactly as v1.29. */
  packages?: PackageOrder[];
  /** Offers currently on the table for one phase, awaiting a
   * decision. Replaced whenever offers are viewed fresh. */
  subOffers?: { phase: SubPhase; list: SubOffer[] };
  /** The GC who awarded the job. Absent on pre-v0.6 saves. */
  gcId?: GcId;
  gcName?: string;
  /** Days added to (or saved from) the standard payment terms for this GC. */
  payDelta?: number;
  contractValue: number;
  /** Game minute the project was awarded (used to grade gig speed). */
  startedAt?: number;
  /** A partial-scope gig (prologue freelance work, or an owner-stage
   * service-board job since v1.14): the client supplies material and
   * it pays cash in full on completion. It never consumes a
   * tender/project slot — its own lane. (Field name is historical:
   * owner service gigs can carry a whole crew.) */
  solo?: boolean;
  /** Place in the town plane for contract sites (v1.14), so crew hops
   * to and from service gigs can be quoted. Gig sites carry their
   * coordinates on `gig` instead. Absent on old saves (derived). */
  siteX?: number;
  siteY?: number;
  /** Partial-scope gig terms (v1.13). Absent on owner projects and
   * pre-v1.13 solo gigs, which read as full-scope board work. */
  gig?: GigInfo;
  /** A founding-fathers daily contract (v1.23): rides the gig
   * machinery in its own lane — no held slot, no promise penalties,
   * expires at day end with the player's share refunded. */
  daily?: DailyInfo;
  /** The town's first structure (v1.24, Founding start): the
   * founding choice made physical — first basement or first frame,
   * pre-accepted at creation, founder-funded, logged into the
   * town's buildings on completion. Absent everywhere else. */
  firstStructure?: boolean;
  /** The client walked after a long, telegraphed slip (v1.13).
   * The project is also marked completed so it leaves the active
   * list; this flag keeps the failure legible in the record. */
  gigWalkedOff?: boolean;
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
  /** Big work for the COR-gated GCs (v1.4): only a COR-certified
   * firm may bid. Absent on pre-v1.4 saves and smaller tenders. */
  requiresCor?: boolean;
  /** The ground under the job. Absent on pre-v1.0 saves and on gigs. */
  plot?: Plot;
  /** The town offering the work ("halston" | "portsable", v1.5).
   * Absent on pre-v1.5 saves (reads as Halston). */
  town?: string;
  /** The GC offering the work. Absent on pre-v0.6 saves (an independent GC). */
  gcId: GcId;
  gcName: string;
  /** How hard rival subs are chasing this tender (0 to 0.15, subtracted
   * from the bid's win chance). Absent on pre-v0.8 saves (no pressure). */
  rivalPressure?: number;
  /** Premium material spec (v1.29): big commercial work sometimes
   * carries a premium-board allowance — a completion bonus if the
   * board averages premium. Absent = no spec. */
  specGrade?: MaterialGrade;
  /** Freelance gig terms (v1.13). Absent on owner tenders and on
   * pre-v1.13 gig-board saves (those accept as legacy full-scope work). */
  gig?: GigInfo;
}

export interface Order {
  /** Amount ordered: boards for kind "boards", bundles for kind "lumber". */
  boards: number;
  arrivesAt: number;
  /** Material ordered. Absent on pre-v0.5 saves (means boards).
   * "aggregate" (v1.51): boards field holds loads from the pit. */
  kind?: "boards" | "lumber" | "aggregate";
  /** Grade ordered (v1.29). Absent means standard, as ever. */
  grade?: MaterialGrade;
}

export interface Receivable {
  label: string;
  amount: number;
  dueAt: number;
}

/** One line in the permanent work record (see the Record tab). */
export interface HistoryEntry {
  /** Game day the entry was written. */
  day: number;
  kind: "hire" | "quit" | "bankruptcy" | "incident" | "milestone" | "sponsor";
  text: string;
  /** Whose mistake it was, when the entry records one: the worker's own
   * ("self"), the employer's ("employer"), or a company decision
   * ("company"). The record tells three different stories. */
  fault?: "self" | "employer" | "company";
}

/** One finished building standing in the city (see the City tab). */
export interface CityBuilding {
  name: string;
  kind: string;
  sqFt: number;
  day: number;
}

/**
 * The town the game is set in. Its needs (housing/jobs/power/water, as
 * satisfaction percentages) steer what work comes to tender, and every
 * completion moves them. Absent on pre-v1.0 saves (see cityOf).
 */
export interface City {
  name: string;
  population: number;
  housing: number;
  jobs: number;
  power: number;
  water: number;
  buildings: CityBuilding[];
  /** Community amenities standing in the town (v1.5): the legacy
   * projects funded there — the food bank, the arena changerooms.
   * The town remembers who built them. Absent on pre-v1.5 saves. */
  amenities?: string[];
}

/* ---------- Side work & offline mega-projects (v1.15) ---------- */

/** The field trades a worker can moonlight in. Layout and quality
 * control shape other people's work; they are not standalone hired-hand
 * scopes with their own square footage, so they stay off this list. */
export type SideWorkFocus = "framing" | "insulation" | "boardHanging" | "taping";

/** Where a worker spends an absence: at home with the firm, hired out
 * on side work, or on the offline mega-project. Set online, executed
 * only during offline catch-up. */
export type OfflineAssignment = "home" | "side" | "mall" | "project";

/** The offline mega-project kinds (v1.15 mall; v1.22 factory & farm).
 * One is worked at a time; the player picks the active one. */
export type OfflineProjectKind = "mall" | "factory" | "farm";

export interface SideWorkState {
  /** The player's chosen focus trade. Absent reads as their strongest. */
  focus?: SideWorkFocus;
  /** Explicit assignments by worker id. Absent reads as: player to side
   * work, crew home — an absence never silently strips the online crew. */
  assignments?: Record<number, OfflineAssignment>;
  /** Lifetime side-work / mega-project counters for the report and record. */
  stats?: {
    absences: number;
    shiftHours: number;
    sideSqFt: number;
    sideWages: number;
    mallWages: number;
    mallShiftHours: number;
  };
}

/** One zone of an offline mega-project, 0..100 percent complete. Zones
 * are worked in order; each reports separately on the return report. */
export interface OfflineZone {
  id: string;
  name: string;
  pct: number;
}

/**
 * The offline mega-project (v1.15, first slice: the shopping mall).
 * One at a time. It exists only in absence: crews assigned to it work
 * it during offline catch-up at a significantly reduced rate, and it
 * stands on the City tab in a dusk colour until it opens.
 */
export interface OfflineProject {
  kind: OfflineProjectKind;
  name: string;
  town: "halston" | "portsable";
  unlockedDay: number;
  zones: OfflineZone[];
  completedDay?: number;
}

/* ---------- First Industry: factory, farm & town trade (v1.22) ---------- */

/** A production component the town can stop importing by building it
 * locally (Richard: start from scratch, slowly build the needed
 * components, export until they can be produced). */
export type TradeComponentId = "lumberMill" | "boardPlant" | "feedMill" | "coldStorage";

export interface TradeComponentState {
  /** Built and producing locally — its import line is closed. */
  local?: boolean;
  /** Offline build progress 0..100 while crew are assigned to it. */
  pct?: number;
}

/** The town trade ledger: cumulative imports/exports and the last
 * settled day, so the City tab can show the bargain plainly. */
export interface TradeLedger {
  imports: number;
  exports: number;
  /** The firm's distribution share actually credited to cash. */
  firmShare: number;
  lastDay?: number;
  lastImports?: number;
  lastExports?: number;
  lastNet?: number;
}

export interface IndustryState {
  /** The mega-project crew work in absence (one at a time). */
  active?: OfflineProjectKind;
  factory?: OfflineProject;
  farm?: OfflineProject;
  /** Component the player chose to localize next (decision online,
   * crew build it offline once its parent project stands). */
  target?: TradeComponentId;
  components?: Partial<Record<TradeComponentId, TradeComponentState>>;
  ledger?: TradeLedger;
}

/** The dismissible return report (v1.15): what slipped at home first,
 * then what the absence earned. View state only — never saved. */
export interface ReturnReport {
  minutes: number;
  shiftHours: number;
  /** Slipped promises, walk-offs, incidents — always first. */
  headlines: string[];
  home: {
    cashDelta: number;
    sqFt: number;
    completions: number;
    payments: number;
    incidents: number;
  };
  side?: {
    focus: SideWorkFocus;
    focusLabel: string;
    outfit: string;
    workers: string[];
    sqFt: number;
    xp: number;
    wages: number;
    grade: number;
    gradeLabel: string;
  };
  mall?: {
    kind?: OfflineProjectKind;
    name: string;
    workers: string[];
    zoneDeltas: { name: string; from: number; to: number }[];
    totalFrom: number;
    totalTo: number;
    wages: number;
    completed: boolean;
    unlocked: boolean;
  };
  /** Town trade (v1.22): imports/exports over the absence and any
   * component that went local while the player was away. */
  trade?: {
    imports: number;
    exports: number;
    net: number;
    firmShare: number;
    localized: string[];
  };
  levelUps: string[];
  fatigue: { name: string; fatigue: number }[];
  notes: string[];
  /** The Calendar (v1.25): plan adherence while away. */
  plan?: {
    lines: string[];
    kept: number;
    slipped: number;
    buffered: number;
  };
  /** Delegation (v1.17): what the pre-made policies did in absence. */
  /** Act II/III absence ledger (v1.48, consult finding):
   * intrusions weathered, creep delta, suspended charges. */
  aegis?: {
    lines: string[];
    intrusions: number;
    creepDelta: number;
    deferred: number;
  };
  policies?: {
    lines: string[];
    orders: number;
    orderSpend: number;
    assignments: number;
    gigsAccepted: number;
    bidsSubmitted: number;
    bidsWon: number;
    unlocks: string[];
  };
}

/* ---------- Groundwork: the subdivision (v1.18) ---------- */

/** One logged task on a house-to-be: who did it, when, how it
 * checked out. The build log is the house's biography. */
export interface BuildLogEntry {
  task: GroundTaskId;
  /** Game day the task completed (or the fault was noted). */
  day: number;
  workers: string[];
  /** Verification result: "passed", or the fault found. */
  result: string;
  fault?: boolean;
}

/** A buyer's offer on a listed house (v1.21). Expires if ignored —
 * buyers walk, houses carry. */
export interface HouseOffer {
  amount: number;
  family: string;
  day: number;
  expiresDay: number;
}

/** The sale state of a completed house (v1.21, Slice 4). Absent
 * until listed. Sold is not livable: closing pays the balance,
 * occupancy moves the family in days later. */
export interface LotSale {
  listedDay: number;
  askingPrice: number;
  offer?: HouseOffer;
  /** Day the offer was accepted (firm sale, deposit paid). */
  soldDay?: number;
  salePrice?: number;
  family?: string;
  /** Day the balance lands and title changes hands. */
  closingDay?: number;
  closedDay?: number;
  /** Day the family actually moves in — the livable gate. */
  occupiedDay?: number;
  familySize?: number;
}

/** A subcontractor engaged on a lot's next task through the
 * build-needs lane (v1.21). Fixed price, paid in daily draws;
 * the sub bears rework until the task verifies. */
export interface LotSub {
  firm: string;
  task: GroundTaskId;
  price: number;
  paid: number;
  startedDay: number;
}

/** One lot in the subdivision: a house-to-be with an ordered task
 * checklist. Slice 2 terminus is a cured, backfilled foundation;
 * later tasks render locked in the log so the full order is
 * visible from day one. */
export interface Lot {
  id: string;
  /** Lot number on the street (1-based). */
  number: number;
  /** House footprint the basement dig is sized to, sq ft. */
  footprintSqFt: number;
  plot: Plot;
  /** Work units required per groundwork task (sized by lot/conditions). */
  required: Record<GroundTaskId, number>;
  /** Work units done per task. Order enforced: a task only accrues
   * once every task before it is complete and verified. */
  done: Record<GroundTaskId, number>;
  /** Verification state per task: pending check, passed, or fault
   * outstanding (rework units added back to `done` shortfall). */
  check?: Partial<Record<GroundTaskId, "passed" | "fault">>;
  /** Game minute the poured foundation finishes curing (v1.19).
   * Backfill cannot accrue before it; crew are free meanwhile.
   * Cleared (and logged) once the cure completes. */
  cureUntil?: number;
  /** Deficiency items named at final inspection (v1.20), closed by
   * the deficiencies task. Absent until the final walk. */
  deficiencies?: string[];
  /** Drywall finish level the house was boarded to (v1.20), 2–4.
   * Level 5 is glass-smooth by hand — Live Shift territory, not a
   * subdivision spec house. */
  finishLevel?: number;
  /** Game day the house reached Complete — awaiting sale (v1.20). */
  completeDay?: number;
  log: BuildLogEntry[];
  /** Cash sunk into this lot beyond land share (equipment, fixes). */
  invested: number;
  /** Sale state once Complete (v1.21). Absent = unlisted. */
  sale?: LotSale;
  /** Grade of lot consumables bought as work accrues — pipe,
   * shingle, fixtures (v1.29). Absent means standard. */
  materialGrade?: MaterialGrade;
  /** Weighted grade of everything that went into the house
   * (v1.29): lumber, board and consumables. Prices the sale.
   * Absent = standard throughout. */
  gradeUse?: GradeUse;
  /** Subcontractor on the next task via build-needs (v1.21). */
  sub?: LotSub;
  /** Masonry/glazing upgrade packages ordered from named sub
   * firms (v1.30). Absent = spec house, as ever. */
  packages?: PackageOrder[];
}

/* ---------- The Supply Web (v1.30) ---------- */

/** A town in the web. The founding town is Halston; Port Sable is
 * the harbour an hour down the coast. */
export type TownId = "halston" | "portsable";

/** What a town can learn to supply: sawn lumber, gypsum board,
 * factory components, or food for the people who live there. */
export type SupplyLineId = "lumber" | "board" | "components" | "food";

/**
 * Supply-web state: the player's built links into each town's
 * specialization, by town then line, level 1–3 (yard, depot,
 * siding). Absent = nothing built; specialization still derives
 * from what stands in each town, but no price reads it until a
 * link exists — towns feed towns once somebody builds the road.
 */
export interface SupplyState {
  investments?: Partial<Record<TownId, Partial<Record<SupplyLineId, number>>>>;
  /** Lifetime upkeep paid on yards/depots/sidings. */
  upkeepPaid?: number;
  /** Lifetime package spend (deposits + balances). */
  packageSpend?: number;
}

/** Subcontractor-only upgrade packages (matrix call, v1.30):
 * masonry and glazing are specialist firms you hire, never a
 * player trade — specialists stay specialists. */
export type PackageKind = "masonry" | "glazing";

/** One ordered package: quoted, deposit paid, lead time running,
 * then installed over days by the named firm. Quality is rolled
 * at install from a derived stream — ordering never reshuffles
 * inspections or tenders. */
export interface PackageOrder {
  kind: PackageKind;
  firm: string;
  /** Firm reliability 0.5–0.97, shown only as a word. */
  reliability: number;
  price: number;
  depositPaid: number;
  orderedDay: number;
  /** Game day the crew and material land on site. */
  arriveDay: number;
  /** Install days remaining once arrived. */
  installDaysLeft: number;
  state: "ordered" | "installing" | "installed" | "fault";
  /** Day the install finished (clean or fault). */
  doneDay?: number;
}

/**
 * The subdivision (v1.18): land the firm owns, lots advancing
 * independently through the order of operations. A house is not
 * sellable and not livable until every task is complete and in
 * order — Slice 1 cannot reach that gate, and says so.
 */
export interface Subdivision {
  name: string;
  town: "halston" | "portsable";
  boughtDay: number;
  landCost: number;
  lots: Lot[];
  /** Game day carrying costs were last charged. */
  lastCarryDay?: number;
  /** Which subdivision this is (v1.21): 1st, 2nd… Absent = first. */
  generation?: number;
}

/* ---------- Delegation: automation unlocks (v1.17) ---------- */

export type PolicyId = "standingOrders" | "foremanBoard" | "serviceDispatch" | "bidPolicy";

/**
 * Policies are decisions pre-made by the player, executed online and
 * in absence. Every policy is earned (management tier / reputation /
 * staff / word of mouth), defaults OFF, and stays off until the
 * player opts in — an old save plays identically until then.
 */
export interface DelegationState {
  /** Policy id → game day it was earned. Absent = not yet earned. */
  unlocked?: Partial<Record<PolicyId, number>>;
  standingOrders: {
    enabled: boolean;
    /** Reorder boards when yard+floor+on-order falls below this. */
    boardFloor: number;
    /** Reorder lumber bundles below this. */
    lumberFloor: number;
    rush: boolean;
    /** Cash guard: an order may never push cash below this line
     * (negative = that much of the credit line may be used). */
    cashReserve: number;
    /** Grade the standing order buys (v1.29). Absent = standard. */
    grade?: MaterialGrade;
    /** Reorder aggregate loads when pile + on-order falls below
     * this (v1.51). Absent/0 = off, as before the pile existed. */
    aggregateFloor?: number;
  };
  foremanBoard: { enabled: boolean };
  serviceDispatch: {
    enabled: boolean;
    archetypes: GigArchetype[];
    /** Minimum estimated pay per crew-hour to accept. */
    minPayPerHour: number;
    allowRush: boolean;
    /** Tightest promise accepted, in days (won't take shorter). */
    minPromiseDays: number;
    /** Never accept into strain above this level (0 steady, 1 strained). */
    strainCap: 0 | 1;
  };
  bidPolicy: {
    enabled: boolean;
    margin: Margin;
    /** Optional different posture for commercial tenders. */
    commercialMargin?: Margin;
    /** Cash guard: only bid while cash is at or above this line. */
    cashReserve: number;
  };
  stats?: {
    orders: number;
    orderSpend: number;
    assignments: number;
    gigsAccepted: number;
    bidsSubmitted: number;
    bidsWon: number;
  };
  /** Cadence guards: at most one policy bid / dispatch accept a day. */
  lastBidDay?: number;
  lastDispatchDay?: number;
  /** Why a policy is currently paused (guard tripped), by policy. */
  paused?: Partial<Record<PolicyId, string>>;
  lastPauseLogDay?: Partial<Record<PolicyId, number>>;
  /** Assignment-log throttle: worker id → last day logged. */
  lastAssignLogDay?: Record<number, number>;
}

/* ---------- The Calendar: binding phase scheduling (v1.25) ---------- */

/**
 * One planned phase pinned to a day (Richard, 2026-12-10: "phase
 * one on Monday and phase 2 on Thursday because two other projects
 * are active on Tuesday and Wednesday"). A pin is a decision made
 * in advance: advisory by default, binding once a foreman or PM
 * runs the board — the plan becomes policy. Double booking and
 * short scheduling are allowed and warned, never blocked: the
 * gamble is deliberate and visible, and strain collects the bill.
 */
export interface PlanPin {
  id: number;
  /** Absolute game day the phase is planned for. */
  day: number;
  kind: "project" | "lot";
  projectId?: string;
  lotId?: string;
  /** Project phase task (gig or contract). */
  task?: TaskId;
  /** Subdivision lot task, in groundwork order. */
  groundTask?: GroundTaskId;
  createdDay: number;
  /** Day crew actually took the pinned work up. Absent = not yet. */
  honouredDay?: number;
  /** How many times the pin has slipped a day. */
  slipped?: number;
  /** v1.52: placed by the foreman's auto-plan, rebuilt daily.
   * Absent = a manual pin — an override the auto-plan honours
   * until cleared or completed. */
  auto?: boolean;
}

/** v1.52 Auto-Scheduling: how much work the foreman stacks.
 * Light = one promise with buffer; Steady = buffer kept;
 * Loaded = deliberate double-booking, strain and dock risk
 * shown up front. Absent on old saves reads as Steady. */
export type Appetite = "light" | "steady" | "loaded";

export interface CalendarState {
  /** Binding execution: the foreman's board prefers pinned work.
   * Earned with a foreman/PM on staff (delegation-consistent);
   * absent/false = advisory — pins warn and teach, never assign. */
  binding?: boolean;
  /** v1.52 appetite dial. Absent = Steady (the auto-plan runs
   * either way; the dial only sets how hard it stacks). */
  appetite?: Appetite;
  pins: PlanPin[];
  nextPinId?: number;
  stats?: { kept: number; slipped: number; buffered: number };
}

/* ---------- The Magnate (v1.27) ---------- */

export type TechId =
  | "droneSurvey"
  | "panelizedWalls"
  | "massTimber"
  | "roboticLayout"
  | "digitalModels"
  | "prefabPods"
  | "radiantHeating"
  | "renewables"
  // Act III (v1.43): the magnate path, transformed. Researchable
  // only after the Binding, fed with exotic materials.
  | "anchorRigging"
  | "riftglassOptics"
  | "bloomsteelFrames"
  | "aetherGrid";

/* ---------- The Ledger (v1.28): statistics, compacting, help ----
 * Presentation + tracking only. Nothing here feeds the sim: the
 * snapshot ring is read by the Record graph, the compact flag by
 * number formatting, the seen record by first-encounter notes. */

/** One day-end reading of the career, taken at the day rollover. */
export interface DaySnapshot {
  day: number;
  cash: number;
  /** Lifetime billed at day end; income per day is the difference. */
  billed: number;
  reputation: number;
  population: number;
  legacy: number;
}

export type HelpId =
  | "credit"
  | "holdback"
  | "supervision"
  | "strain"
  | "wordOfMouth"
  | "breakPolicy"
  | "offline"
  | "funding"
  | "townStage"
  /* v1.44 UX De-clutter: instructional prose that used to sit
   * inline forever now lives in dismissible notes. */
  | "lifeDraw"
  | "lifeTruck"
  | "lifeBody"
  | "lifeHome"
  | "bidsTenders"
  | "crewLabour";

/* ---------- Open Doors (v1.31): language + accessibility ----
 * Presentation only. Nothing in the sim reads prefs: the same
 * career plays byte-identically in either language, at any text
 * size, in either contrast. Absent = English, 100%, standard
 * contrast — every pre-v1.31 save opens exactly as it always did. */
export type Language = "en" | "fr";
export type TextScale = 100 | 115 | 130;
/** Cue volume percent (v1.32). Absent means 50. */
export type SoundVolume = 25 | 50 | 75 | 100;
/** City map presentation (v1.37). Absent means isometric. */
export type TownViewMode = "iso" | "flat";
/** Site tab sub-view (v1.44). Absent means Active Work. */
export type SiteView = "work" | "yard" | "books";
/** Crew tab sub-view (v1.44). Absent means Roster & Tasks. */
export type CrewView = "roster" | "policies" | "away";

export interface PrefsState {
  /** UI language. Absent means English (en-CA). */
  language?: Language;
  /** Text size percent. Absent means 100. */
  textScale?: TextScale;
  /** High-contrast palette. Absent/false = the house palette. */
  highContrast?: boolean;
  /* --- Site Sounds (v1.32). All absent/false = silent, still,
   * unpinged: every pre-v1.32 save opens exactly as it always
   * did, and no sim value reads any of these. --- */
  /** Synthesized sound cues. Absent/false = off. */
  sound?: boolean;
  /** Cue volume percent. Absent means 50. */
  soundVolume?: SoundVolume;
  /** Vibration patterns on cue beats. Absent/false = off. */
  haptics?: boolean;
  /** System notifications while the tab is open. Absent/false = off. */
  notifications?: boolean;
  /* --- The Town in Three Dimensions (v1.37). Presentation only:
   * the isometric town or its flat-grid fallback. Absent reads as
   * isometric; no sim value reads it either way. --- */
  townView?: TownViewMode;
  /* --- UX De-clutter (v1.44). Presentation only: which sub-view
   * of Site / Crew is showing. Absent reads as Active Work /
   * Roster & Tasks; no sim value reads either. --- */
  siteView?: SiteView;
  crewView?: CrewView;
}

export interface BooksState {
  /** Daily snapshots, oldest first, ring-capped (see ledger.ts). */
  snapshots: DaySnapshot[];
  /** Game day recording began — old saves start honestly at load. */
  sinceDay: number;
  /** K/M/B number compacting. Absent/false = full numbers, as always. */
  compactNumbers?: boolean;
  /** First-encounter explainer id → game day dismissed. */
  seenHelp?: Partial<Record<HelpId, number>>;
}

/* ---------- Heirlooms (v1.34) ----------
 * Named tools with provenance, earned deterministically at
 * career milestones — never bought, never rolled for, and never
 * sold for prestige currency (the legacy shop stays tabled).
 * One per worker; small bounded effects tied to each tool's
 * story; they carry across retirement in the literal sense. */

export type HeirloomId =
  | "bevTrowel"
  | "foundersSquare"
  | "firstHouseLevel"
  | "redSealHammer"
  | "hundredGigKnife"
  | "cleanBookPlumbBob"
  | "cityLaserLevel"
  | "augustCompass";

export interface HeirloomRecord {
  /** Game day the milestone earned it. */
  earnedDay: number;
  /** Worker carrying it. Absent/null = in the display case. */
  workerId?: number | null;
  /** Condition 0–100. Absent means 100 (fresh from the story).
   * Field work wears it slowly; a sharpen-and-oil restores it.
   * The effect never falls below 60% of its posted strength. */
  condition?: number;
}

/* ---------- Story beats (v1.35) ---------- */

export type StoryBeatId =
  | "registration"
  | "firstHire"
  | "firstFailedInspection"
  | "firstHouseOccupied"
  | "rep10"
  | "rep20"
  | "torch"
  | "magnate"
  | "retirement"
  // Act II scenes (v1.41, Phase B): the principals, re-read.
  | "brentWorse"
  | "bevShelter"
  | "danaWall"
  | "gordSalvage"
  // Act III scenes (v1.43): the Binding's aftermath.
  | "bevCalm"
  | "gordBound"
  | "brentLands"
  | "danaAnchor";

/** The people arc's bookkeeping. Absent on a pre-v1.35 save means
 * the career predates the beats: on the first day roll every beat
 * whose threshold is already passed latches as seen, unplayed —
 * a veteran is never asked to re-live registration. A fresh
 * career starts with an empty record and meets each beat as it
 * comes. */
export interface StoryState {
  /** Beat id → game day it queued (or latched retroactively). */
  seen?: Partial<Record<StoryBeatId, number>>;
  /** Beats waiting to be answered, oldest first. Only the head
   * is presented; the rest wait their turn, offline included. */
  queue?: StoryBeatId[];
  /** Beat id → option id chosen (the default's id when dismissed). */
  answered?: Partial<Record<StoryBeatId, string>>;
}

export interface MagnateState {
  /** Game day the magnate stage was recognized. Absent = not yet:
   * the stage is also derived live from its terms, so a veteran
   * save that already qualifies reads as magnate on first open and
   * the recognition moment latches on the next day roll. */
  sinceDay?: number;
  /** Research in progress: one project at a time, office-paced. */
  research?: { id: TechId; startedDay: number; doneDay: number } | null;
  /** Completed tech, id → game day it came online. */
  tech?: Partial<Record<TechId, number>>;
  /** Completed magnate challenges, id → game day. */
  challenges?: Record<string, number>;
}

/* ---------- The Aegis Arc, Phase A: The Turn (v1.40) ---------- */

/** How the crew meets a breach. Hold: everyone stands, full
 * defense, real risk. Evacuate: nobody stands, no deaths,
 * heavier structural damage. Overload: the pylons burn bright —
 * defense up, integrity pays, risk up. */
export type MusterChoice = "hold" | "evacuate" | "overload";

/** A Rift gathering over a bastion: visible days ahead, resolved
 * automatically at the breach — preparation is the strategy. */
export interface IntrusionForecast {
  town: "halston" | "portsable";
  /** Rift tier, 1 and climbing with Act II's age. */
  tier: number;
  /** Strength the Defense Rating is measured against. */
  strength: number;
  breachDay: number;
  /** The muster stance chosen, once the player answers. Absent =
   * unanswered; at the breach an unanswered muster defaults to
   * evacuate offline, hold online (see aegis.ts fairness rule). */
  muster?: MusterChoice;
  /** The muster question has been put (never asked twice). */
  musterAsked?: boolean;
}

/** One resolved intrusion, kept for the bastion panel. */
export interface IntrusionRecord {
  day: number;
  town: "halston" | "portsable";
  tier: number;
  outcome: "repelled" | "breach" | "evacuated";
  defense: number;
  strength: number;
  /** Bastion integrity points lost. */
  damage: number;
  /** Salvage recovered, in units. */
  salvage: number;
  injured: string[];
  deaths: string[];
  /** Resolved while the player was away — reduced stakes. */
  offline?: boolean;
}

/** A name the town does not forget. Deaths are serious, named,
 * and permanent; the memorial rides across retirement. */
export interface MemorialEntry {
  name: string;
  day: number;
  town: string;
  note: string;
}

/** Fortification kinds (v1.41, Phase B): the wall holds, the
 * pylon array calms the air and slows creep, the watchtower
 * sees the Rift gather sooner. Tiers 0–3 each, per town. */
export type FortKind = "wall" | "pylon" | "watch";

export interface Fortification {
  wall?: number;
  pylon?: number;
  watch?: number;
  /** Shared condition 0–100: breaches chew it, repair restores
   * it, and the Defense bonus scales with it. Absent = 100. */
  condition?: number;
}

/** A bastion work in progress: fortification tier or sealing
 * push, paid up front in cash, salvage and boards, advanced
 * daily by the hands available (crew-days). One per town. */
export interface BastionWork {
  town: "halston" | "portsable";
  kind: FortKind | "seal";
  /** Tier being built (fortification only). */
  tier?: number;
  /** Crew-days banked / required. */
  progress: number;
  required: number;
  startedDay: number;
  /** Tiles this sealing work pushes back (v1.42: Bloomsteel
   * sealing takes five). Absent = the standard three. */
  tiles?: number;
}

/** Exotic materials (v1.42, Phase C): the strange roof over the
 * material-grades ladder. Expedition- and salvage-only, never
 * for sale at any price. */
export type ExoticId = "voidChitin" | "aetherQuartz" | "riftglass" | "bloomsteel";

/** A Gate Expedition (v1.42): crew through a stabilized Gate
 * for a set duration, resolved on the return day. The Act II
 * analogue of training — off-site, time passes, stakes real. */
export interface Expedition {
  id: number;
  town: "halston" | "portsable";
  /** 1 Shallows, 2 Deep, 3 Abyss. */
  depth: 1 | 2 | 3;
  workerIds: number[];
  startedDay: number;
  returnDay: number;
}

/**
 * Act II state. Absent = Act I exactly: no offer machinery, no
 * bastions, no intrusions, byte-identical play. The offer fields
 * appear only once the trigger terms are met and the question is
 * put; `fracturedDay` is the point of no return (Richard's
 * ruling, 2026-12-11: permanent per career).
 */
export interface AegisState {
  /** Game day the sky broke. Absent = still Act I. */
  fracturedDay?: number;
  /** Game day the turn was last offered. */
  offeredDay?: number;
  /** Deferral floor: the offer does not return before this day
   * (30-day cadence, never nagging, deferrable forever). */
  deferUntilDay?: number;
  /** Bastion integrity per town, 0–100. */
  integrity?: Partial<Record<"halston" | "portsable", number>>;
  /** Resonance saturation, 0–100: how strange the air has become. */
  saturation?: number;
  /** Rift pressure, 0–100: how hard the dark is pushing. */
  pressure?: number;
  /** Salvage stock, in units: eases salvage-economy prices. */
  salvage?: number;
  /** The gathering Rift, if one is counting down. */
  forecast?: IntrusionForecast | null;
  /** Game day the next Rift begins to gather. */
  nextRiftDay?: number;
  history?: IntrusionRecord[];
  memorial?: MemorialEntry[];
  repelled?: number;
  breaches?: number;
  /* --- Phase B: The Wound (v1.41). All optional; a v1.40
   * fractured save grows its wound on the first day roll, and
   * a pre-trigger save never carries any of it. --- */
  /** Rift creep per town: corrupted isometric tile indices
   * (col + row × 8, the townView frame), in spread order —
   * sealing takes the most recent first. */
  creep?: Partial<Record<"halston" | "portsable", number[]>>;
  fortifications?: Partial<Record<"halston" | "portsable", Fortification>>;
  /** Bastion works in progress, at most one per town. */
  works?: BastionWork[];
  /** Creep tiles sealed, lifetime — the Sovereign ledger. */
  sealedTiles?: number;
  /** Sealing works completed, lifetime. */
  sealWorks?: number;
  /* --- Phase C: The Deep (v1.42). All optional; a v1.41
   * fractured save simply has no exotics, no expeditions and
   * no Binding yet, and a pre-trigger save never carries any
   * of it. --- */
  /** Exotic material stock, by kind. Never for sale. */
  exotics?: Partial<Record<ExoticId, number>>;
  /** Gate Expeditions currently beyond the Gate. */
  expeditions?: Expedition[];
  /** Expeditions returned, lifetime. */
  expeditionsDone?: number;
  /** Resonant tool upgrade level per worker id, 0–3. */
  resonantTools?: Record<string, number>;
  /** Day the Sovereign ledger completed and the Binding was
   * armed (the choice scene put). Absent = not yet earned. */
  sovereignArmedDay?: number;
  /** Deferral floor for the Binding choice, 30-day cadence. */
  bindingDeferUntilDay?: number;
  /** Day the Binding was accepted (v1.42 minimal Act III:
   * rifts demote to a natural hindrance). Permanent. */
  bindingDay?: number;
  /* --- Act III: The Binding (v1.43). All optional; absent on
   * every Act I/II save and on a v1.42 bound save until the
   * first bound day roll raises the Anchor Station ledger. --- */
  /** The Anchor Station: the interstellar large process. */
  anchor?: AnchorStation;
  /** Bastion charges suspended at the credit floor during an
   * absence (v1.48, consult finding): upkeep and repair bills
   * that would have pushed cash below the operating line while
   * the player was away accrue here instead of spiralling.
   * Repaid from positive cash on online days; never interest. */
  deferredUpkeep?: number;
}

/** Anchor Station zones (v1.43), raised in order: the keel
 * first, the dock last. Each is a multi-zone offline-capable
 * build fed with cash, salvage, boards and exotics. */
export type AnchorZoneId = "keel" | "ring" | "habitat" | "dock";

export interface AnchorStation {
  /** Zone id → game day it came online. */
  zones?: Partial<Record<AnchorZoneId, number>>;
  /** Zone under construction, advanced daily by available hands
   * online and offline alike — the large process runs while
   * the player is away, like side work. */
  work?: {
    zone: AnchorZoneId;
    progress: number;
    required: number;
    startedDay: number;
  } | null;
  /** Anchor drift 0–100: how far the joined system has slid
   * from true. Rises daily, steadied by Anchors and the ring;
   * resonance storms discharge it. */
  drift?: number;
  /** Resonance storms weathered, lifetime. */
  stormsWeathered?: number;
  /** Game day the next storm begins to gather. */
  nextStormDay?: number;
  /** A gathering resonance storm: forecast days ahead, bounded
   * damage, never deaths — a hindrance, not an apocalypse. */
  stormForecast?: { day: number; strength: number } | null;
}

/* ---------- Developing & legacy (v1.5) ---------- */

/** One bid on your own development, seen from the owner's side of
 * the table: a firm, a fixed price, a promised duration, and a
 * reliability the UI only ever shows as a word. */
export interface DevBid {
  firm: string;
  /** Fixed price for the whole build. */
  price: number;
  /** Promised duration in days. */
  days: number;
  /** 0.55–0.97. Hidden: rendered as Proven / Steady / Risky. */
  reliability: number;
}

/**
 * A development the firm owns end to end (rep 20+): buy the land
 * with cash, judge the builders' bids, pay the daily draws, sell
 * the finished building. Every backcharge lesson from the way up
 * becomes a decision here.
 */
export interface Development {
  id: number;
  name: string;
  /** Town id the parcel sits in ("halston" | "portsable"). */
  town: string;
  landCost: number;
  buildSqFt: number;
  kind: string;
  stage: "land" | "bidding" | "building" | "sold";
  bids?: DevBid[];
  /** Index into bids, once a builder is hired. */
  chosenBid?: number;
  /** Square feet built so far. */
  progress: number;
  daysElapsed: number;
  salePrice?: number;
  profit?: number;
}

/**
 * A decision the game is waiting on (v1.1 integrity choices). Only one
 * can be pending at a time; generators skip while one waits, and an
 * unanswered choice never blocks the sim — the world moves on.
 */
export interface PendingChoice {
  id: string;
  title: string;
  body: string;
  options: { id: string; label: string }[];
  /** The project the choice is about, when it is about one (dumping,
   * shortcut). Absent for the bribe. */
  projectId?: string;
  /** The GC the choice is about, when it is about one (warranty
   * callbacks, v1.3). */
  gcId?: GcId;
  /** A name the choice refers to (the callback's project, v1.3;
   * the poaching rival, v1.4). */
  refName?: string;
  /** The worker the choice is about, when it is about one
   * (poaching, v1.4). */
  workerId?: number;
}

/* ---------- People & ledgers (v1.4) ---------- */

/**
 * One named person in the world's relationship ledger: where they
 * work now, and what they think of you (−100 to 100). People move
 * between companies and carry their opinion with them — the doors
 * they open (and close) follow the person, not the logo.
 */
export interface PersonState {
  company: string;
  opinion: number;
  /** Game day of their last move between companies (120-day
   * cooldown between moves). */
  movedDay?: number;
}

/** One remembered moment in a person's ledger: what changed, and why. */
export interface LedgerEntry {
  day: number;
  delta: number;
  reason: string;
}

/* ---------- Trades Life (v1.3) ---------- */

export type Lifestyle = "lean" | "standard" | "creep";

/**
 * The player's own money, split from the company's at registration
 * (v1.3). The company pays a monthly draw; rent, food and lifestyle
 * come out of this pocket, and so do the truck and the physio. The
 * prologue runs on a single wallet (state.cash) and never touches
 * this — it is created lazily by personalOf.
 */
export interface PersonalFinances {
  cash: number;
  lifestyle: Lifestyle;
  /** Lean, deliberately locked in: lifestyle creep cannot move it. */
  leanLock: boolean;
  /** Game day the last monthly budget ran on. */
  lastBudgetDay: number;
}

/** The player's truck (v1.3). Bought with personal money; it shapes
 * the commute (fatigue), field pace, and strands you when neglected. */
export interface Truck {
  tier: 0 | 1 | 2 | 3;
  /** 0 to 100. Wears with worked weeks; maintenance restores it. */
  condition: number;
}

export type EconomyPhase = "growth" | "steady" | "slowdown" | "boom";

/**
 * The wider economy (v1.3): a slow cycle that turns every ~150 days
 * through a fixed rotation, moving tender volume, bid competition
 * and supplier prices. Created lazily by economyOf.
 */
export interface Economy {
  phase: EconomyPhase;
  /** Game day the current phase began. */
  sinceDay: number;
  /** Rotations performed so far (the rotation visits "steady"
   * twice per cycle, so the phase name alone can't order it). */
  turns?: number;
}

/**
 * A warranty callback waiting out its fuse (v1.3): pushed when a
 * project completes, due 45–90 days later, when nail pops find you.
 */
export interface Callback {
  name: string;
  gcId?: GcId;
  dueDay: number;
  fired: boolean;
}

export type LogKind = "info" | "warn" | "incident" | "money";

/* ---------- The Live Shift (v1.2) ---------- */

/** One of the three objectives a Live Shift is scored on. Progress is
 * measured against the snapshot taken when the shift started. */
export interface LiveObjective {
  id: string;
  label: string;
  kind: "frame" | "tape" | "inspect" | "flow" | "safe" | "progress";
  /** Sq ft for frame/tape, 70 for flow, 0.15 for progress, 0 for
   * safe/inspect (event-based). */
  target: number;
  done: boolean;
}

/** A timed decision in the live event stream. If it expires
 * unanswered, the template's default option applies — the world
 * moves on, at a small cost to flow. */
export interface LivePrompt {
  /** Template id (see LIVE_PROMPTS in content.ts). */
  id: string;
  title: string;
  body: string;
  options: { id: string; label: string }[];
  /** Game minute the prompt stops waiting. */
  expiresAt: number;
}

/**
 * An opt-in focused session (v1.2): one shift on one project, played
 * at 15× clock speed from the UI layer. Bonuses only — ending early
 * pays exactly the same per objective earned, and nothing anywhere
 * punishes leaving. Absent/null whenever no live shift is running,
 * which is always on pre-v1.2 saves.
 */
export interface LiveShift {
  projectId: string;
  /** Toolbox talk chosen at shift start: "safety" | "production" |
   * "quality". Absent until chosen (no prompts flow before it). */
  talkId?: string;
  objectives: LiveObjective[];
  /** 0–100. Rises while the crew makes progress; incidents and
   * expired prompts knock it down. At 50+ the crew works ×1.25. */
  flow: number;
  flowPeak: number;
  prompt?: LivePrompt | null;
  promptCount: number;
  /** Game minute the next prompt may appear. */
  nextPromptAt: number;
  /** Mini-game rounds played this shift (max 3). */
  mgRounds: number;
  /** Best mini-game round average so far (0–100). */
  mgBest: number;
  /** Game minute the shift started. */
  startedAt: number;
  /** The project's state at shift start, for objective scoring. */
  snapshot: { framed: number; taped: number; incidents: number; completion: number };
}

export interface LogEntry {
  time: number;
  kind: LogKind;
  title: string;
  body: string;
  realWorld?: string;
}

/** Scenario progress (v0.8, deepened v1.36 Hard Winters). The
 * baseline and resolution fields are optional so every pre-v1.36
 * scenario save reads exactly as it did; absent/null in the
 * sandbox and on standard starts. */
export interface ScenarioState {
  id: string;
  startedDay: number;
  status: "active" | "won" | "lost";
  /** Counters captured at creation, so relative goals measure
   * this career's work rather than a lifetime total. */
  baseline?: {
    cash: number;
    projects: number;
    gigs: number;
    housesOccupied: number;
    population: number;
    legacy: number;
  };
  /** The inherited job In the Hole must close, if any. */
  projectId?: string;
  /** Day the goal completed or lapsed (Hard Winters only). */
  resolvedDay?: number;
  /** Completion legacy is banked once, on the day roll. */
  legacyAwarded?: boolean;
}

export interface GameState {
  version: 1;
  seed: number;
  rngState: number;
  /** Game minutes since the start. Day 1 starts at minute 0 (midnight). */
  time: number;
  /** Seasonal phase shift in days (v1.36 Deep Winter: 270, so
   * career day 1 falls in January/Winter without renumbering the
   * career). Absent means the standard spring start. */
  seasonOffsetDays?: number;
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
  scenario?: ScenarioState | null;
  /** Lifetime project completions (survives bankruptcy). */
  projectsCompletedTotal?: number;
  /** Bids lost to each rival firm, by name. */
  rivalWins?: Record<string, number>;
  /** Career arc stage. "labourer" is the v0.9 prologue (gigs, interview,
   * sponsor, registration); absent means "owner" — every pre-v0.9 save
   * and every quick/scenario start is already an owner. */
  careerStage?: "labourer" | "owner";
  /** The player's primary trait (mirrors the player worker's trait) and
   * minor trait at half strength. Absent on pre-v0.9 saves. */
  playerTrait?: TraitId;
  playerTraitMinor?: TraitId;
  /* --- Character development (v1.6). All optional; pre-v1.6 saves
   * have no traitStage and read as "set" — their chosen traits
   * stand exactly as picked. --- */
  /** The background picked at creation (or seeded by a scenario). */
  background?: BackgroundId;
  /** Where the character build stands. Absent means "set". */
  traitStage?: TraitStage;
  /** Play-style signals accumulating toward the next trait setting.
   * Keys are TraitIds; values are never rendered as numbers. */
  traitSignals?: Record<string, number>;
  /** Game day the primary trait set (paces the secondary). */
  traitSetDay?: number;
  /** True once any training or night school has ever been started;
   * its absence at the primary milestone feeds Old school. */
  trainedEver?: boolean;
  /** The player's yard-practice hours today, for the once-a-day
   * Passionate signal. `counted` latches once the signal lands. */
  practiceDay?: { day: number; hours: number; counted: boolean };
  /** Hours the player has logged toward apprenticeship (prologue). */
  apprenticeHours?: number;
  /** Running SUMS of gig grades (0..100 each), divided by `gigs` for
   * the visible averages scouts judge. */
  gigRecord?: { gigs: number; quality: number; speed: number; safety: number; waste: number };
  /** Interview state: step -1/3 means finished; qlist holds the three
   * question indices; retryAt is the gig count needed to try again. */
  interview?: { step: number; correct: number; qlist?: number[]; retryAt?: number } | null;
  /** The sponsor signed with in the prologue, if any. */
  sponsorId?: string;
  /* --- The Juggle, Slice 1 (v1.13). All optional; absent on
   * pre-v1.13 saves and backfilled/grandfathered on load. --- */
  /** Project id of the site the player is physically at, or null at
   * home. Absent on old saves (reads as the active solo gig, if any). */
  playerSiteId?: string | null;
  /** A drive in progress between gig sites. The player works
   * nothing until arrival; gas was paid at departure. */
  travel?: {
    toProjectId: string;
    fromLabel: string;
    toLabel: string;
    arrivesAt: number;
    minutes: number;
    gas: number;
  } | null;
  /** Homeowner word of mouth, 0..100 (starts 50). Kept promises
   * raise it; slips and walk-offs damage it. */
  wordOfMouth?: number;
  /** Lifetime Juggle counters, for the dispatch view and balance. */
  juggleStats?: {
    gasSpent: number;
    trips: number;
    penaltyStages: number;
    walkOffs: number;
    dockedPay: number;
    /** Owner-stage service income/completions (v1.14). Optional so
     * Slice 1 counters backfill by reading as zero. */
    serviceIncome?: number;
    serviceCompleted?: number;
  };
  /** The owner-stage service board (v1.14): partial-scope postings in
   * their own lane beside the plan room (`tenders`). Absent on
   * pre-v1.14 saves; backfilled on load. The prologue board still
   * rides in `tenders`, as it always has. */
  serviceBoard?: Tender[];
  /** Game day the service board was last manually refreshed
   * ("ask around" is once a day in owner stage). */
  lastServiceRefreshDay?: number;
  /** Game day the labourer gig board was last refreshed by asking
   * around (v1.52.2): once a day, like the service board. */
  lastGigRefreshDay?: number;
  /** Each town's boards, stashed on switch (v1.52.2): driving back
   * and forth is travel, not a free reroll. */
  townBoards?: Record<string, { tenders: Tender[]; serviceBoard?: Tender[] }>;
  /* --- Side work & the mall (v1.15). All optional; absent on older
   * saves and backfilled/grandfathered on load. --- */
  /** Offline assignment plan: focus trade + who goes where in an absence. */
  sideWork?: SideWorkState;
  /** The one offline mega-project (the mall), once city demand unlocks it. */
  offlineProject?: OfflineProject;
  /* --- First Industry (v1.22). Absent = no factory/farm demanded yet;
   * the game plays exactly as v1.21 until city demand unlocks one. --- */
  industry?: IndustryState;
  /* --- The Founding Fathers (v1.23). Absent = no daily drafted
   * yet; drafting touches no sim RNG and ignoring dailies leaves
   * the game exactly as v1.22. --- */
  daily?: DailyState;
  /* --- The Founding (v1.24). Absent = a grandfathered career:
   * town reads at its derived stage (Town for Halston), no stage
   * gates, no settler clock, play exactly as v1.23. --- */
  /** True only for careers created with The Founding start. */
  foundingStart?: boolean;
  foundingTown?: FoundingTownState;
  /* --- The Body (v1.16). All optional; absent reads as defaults. --- */
  /** Break policy lever. Absent means "flexible". */
  breakPolicy?: BreakPolicy;
  /* --- Delegation (v1.17). Absent = nothing earned, nothing on:
   * old saves play identically until the player opts in. --- */
  delegation?: DelegationState;
  /* --- The Calendar (v1.25). Absent = no pins, advisory nothing:
   * old saves play identically until the player plans a phase. --- */
  calendar?: CalendarState;
  /* --- The Magnate (v1.27). Absent = not a magnate, no tech, no
   * challenges banked: old saves play exactly as v1.26 until the
   * stage is earned. --- */
  magnate?: MagnateState;
  /* --- The Aegis Arc, Phase A (v1.40). Absent = Act I, whole
   * and untouched: the offer only writes here once its terms
   * are met, and a save that never turns sees none of it. --- */
  aegis?: AegisState;
  /* --- Heirlooms (v1.34). Absent = none earned yet: old saves
   * play exactly as v1.33, and earning is retroactive on the
   * next day roll, so a veteran's milestones are honoured. --- */
  heirlooms?: Partial<Record<HeirloomId, HeirloomRecord>>;
  /* --- Story Beats (v1.35). Absent = a career that predates the
   * people arc: passed thresholds latch as seen on the first day
   * roll, choices never replayed. Fresh careers carry an empty
   * record from creation. --- */
  story?: StoryState;
  /* --- The Ledger (v1.28). Absent = nothing recorded yet; the
   * ring starts at the next day rollover and no sim value reads
   * it, so old saves play exactly as v1.27. --- */
  books?: BooksState;
  /* --- Open Doors (v1.31). Absent = English, 100% text, standard
   * contrast. Presentation only; no sim value reads it. --- */
  prefs?: PrefsState;
  /* --- Iron & Grades (v1.29). Absent = renting everything and
   * standard grade throughout: old saves play exactly as v1.28
   * until the player buys iron or orders off-grade. --- */
  fleet?: FleetState;
  gradePiles?: GradePiles;
  /* --- The Supply Web (v1.30). Absent = no yard, depot or siding
   * built and no masonry/glazing package ordered: specialization
   * is derived and displayed, but no price reads it, so old saves
   * play exactly as v1.29 until the player invests. --- */
  supply?: SupplyState;
  /* --- Groundwork (v1.18). Absent = no subdivision bought; the
   * game plays exactly as v1.17 until the player opts in. --- */
  subdivision?: Subdivision;
  /** Subdivision track record across generations (v1.21): houses
   * sold and how clean their logs were. Reads into developer-stage
   * land terms — a builder who closes gets better ground. */
  subdivisionRecord?: { housesSold: number; housesOccupied: number; qualitySum: number; profit: number };
  /** The founding lean chosen at creation (v1.21). Absent on older
   * saves and formed characters. */
  founding?: FoundingId;
  /** Achievements unlocked, id → game day earned. Absent on older
   * saves; evaluation is retroactive, so veterans get their credit. */
  achievements?: Record<string, number>;
  /** The permanent work record, oldest first. */
  history?: HistoryEntry[];
  /** Lifetime counters for the Record tab (survive bankruptcy). */
  totals?: { framed: number; hung: number; taped: number; billed: number; incidents: number; level5?: number };
  /** Difficulty chosen at creation. Absent means journeyperson. */
  difficulty?: Difficulty;
  /** The living city. Absent on pre-v1.0 saves (see cityOf). */
  city?: City;
  /* --- Towns, developer flip & legacy (v1.5). All optional; the
   * lazy accessors in state.ts backfill old saves, Halston first. --- */
  /** The town the firm is currently working out of. Absent means
   * Halston — every pre-v1.5 save stays exactly where it was. */
  activeTown?: "halston" | "portsable";
  /** The second town, Port Sable. Created lazily by portCityOf. */
  portCity?: City;
  /** Developments owned by the firm (rep 20+, the developer flip). */
  developments?: Development[];
  /** Legacy score: the career's lasting mark on the towns. Accrues
   * from finished buildings, honoured callbacks, profitable
   * developments and funded community projects. Never washes off. */
  legacyScore?: number;
  /** Legacy projects funded, recorded per town: each project can
   * be funded once in each town. */
  legacyProjects?: { id: string; town: string }[];
  /** Prestige groundwork: what carries across retirements. */
  prestige?: { retirements: number; bankedLegacy: number };
  /** Hidden liability risk score, 0 to 100 (v1.1, see riskOf). Never
   * rendered as a number; it drives premiums, audits, investigations
   * and the Record tab's qualitative scrutiny line. */
  riskScore?: number;
  /** Game day the last workplace-insurance premium was charged on. */
  lastPremiumDay?: number;
  /** Game day the last Ministry investigation began (60-day cooldown). */
  lastInvestigationDay?: number;
  /** Game minute the post-investigation recovery program runs until. */
  recoveryUntil?: number;
  /** An injury happened during the recovery program: the file does
   * not close clean. */
  recoveryInjury?: boolean;
  /** The Live Shift session currently running, if any (v1.2). */
  liveShift?: LiveShift | null;
  /** Game day a Live Shift last settled with a bonus paid
   * (v1.52.1): one paid shift per day, so start/end clicking
   * can't re-pay objectives. Absent on older saves. */
  liveShiftPaidDay?: number;
  /** Mini-game rounds played today across all shifts (v1.52.2):
   * three rounds is a day's worth of mud, however many shifts
   * you start. Absent on older saves. */
  liveMgDay?: { day: number; rounds: number };
  /* --- Trades Life (v1.3): the person inside the career. All
   * optional; the lazy accessors in state.ts backfill old saves. --- */
  /** Personal finances (owner stage). Created by personalOf. */
  personal?: PersonalFinances;
  /** The player's truck. Created by truckOf. */
  truck?: Truck;
  /** Game minute until which the truck is in the shop (breakdown). */
  truckDownUntil?: number;
  /** Body wear, 0..100. Field work raises it, rest sheds it. */
  bodyWear?: number;
  /** Game day the player last did field work (set in the worker
   * loop; read by the daily gate for wear, home and truck wear). */
  playerWorkedDay?: number;
  /** Game day of the last physio visit (7-day cooldown). */
  lastPhysioDay?: number;
  /** Home balance, 0..100. Worked days strain it, rest restores. */
  homeBalance?: number;
  /** One-line summary of the last monthly budget, for the Life tab. */
  lastBudgetNote?: string;
  /** Game minute until which the site hoist is queued (no stocking). */
  hoistUntil?: number;
  /** Warranty callbacks ticking down after completions. */
  callbacks?: Callback[];
  /** The economy cycle. Created by economyOf. */
  economy?: Economy;
  /** Game day the last collective agreement was ratified (union). */
  lastAgreementDay?: number;
  /** The one-shot organizing drive has happened (open shop). */
  organizingDone?: boolean;
  /** Highest risk band already telegraphed to the player (40 =
   * "Watched" logged). Re-arms when risk falls back below the band. */
  riskBand?: number;
  /** The integrity decision currently waiting on the player, if any. */
  pendingChoice?: PendingChoice | null;
  /** v1.52: decisions waiting behind the open card, oldest
   * first, capped (overflow lapses oldest-first with a log
   * note). Absent = none waiting. The clock pauses online
   * while a decision card is open; offline auto-resolves as
   * before and never queues beyond what the sim offers. */
  choiceQueue?: PendingChoice[];
  /* --- Education, markets & ledgers (v1.4). All optional; the
   * lazy accessors in state.ts backfill old saves. --- */
  /** Named people (Bev, Brent, Dana, Gord) and their opinion of
   * you, by person id. Created by peopleOf. */
  people?: Record<string, PersonState>;
  /** The remembered moments behind each opinion, by person id,
   * oldest first, capped at 10 per person. */
  ledger?: Record<string, LedgerEntry[]>;
  /** The night-school course the player is currently taking. */
  course?: { id: string; daysLeft: number } | null;
  /** Completed enrolments per course id (tuition scales +25%
   * per repeat). */
  courseRepeats?: Record<string, number>;
  /** COR certification held (v1.4): unlocks the gated big tenders
   * at True North and Harbourline. */
  corCertified?: boolean;
  /** A COR application under audit, counting down to a decision. */
  corAudit?: { daysLeft: number } | null;
  /** The active supplier shortage, if one is biting. */
  shortage?: { kind: "boards" | "lumber"; untilDay: number } | null;
  /** A shortage rumoured to start on a future day — Gord may
   * warn you before it lands. */
  shortagePlan?: { kind: "boards" | "lumber"; startDay: number } | null;
  /** Game day the current tariff episode ends (board +15%). */
  tariffUntilDay?: number;
  /** Game day the last poaching attempt was made (45-day cooldown). */
  lastPoachDay?: number;
  /** Lifetime material orders placed (drives Gord's ledger). */
  orderCount?: number;
  /** Warranty callbacks fixed over the career. */
  callbacksHonoured?: number;
  /** Game day a bribe was paid; the daily gate rolls for discovery
   * for 20 days afterwards. */
  bribeRiskDay?: number;
  /** Game day soil was illegally dumped; discovery rolls for 15 days.
   * The project it came from rides along for the record. */
  dumpRiskDay?: number;
  dumpProjectId?: string;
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
  /** Aggregate pile in loads (v1.51, Material Gains phase 1).
   * Absent = no pile; backfill/pour bill exactly as before. */
  aggregateLoads?: number;
  /** Keep clean excavation excess as aggregate instead of selling
   * it (v1.51). Absent/false = sell, the historical behaviour. */
  keepExcessFill?: boolean;
  /** Lifetime aggregate counters for the panel and balance. */
  aggregateStats?: { bought: number; kept: number; drawnLoads: number; saved: number };
  /** Accepted town haul contract (v1.51, piece work): paid per load
   * as the truck lands them. Absent = none running. */
  haulJob?: {
    label: string;
    loadsTotal: number;
    loadsDone: number;
    /** Fractional progress toward the next load, in minutes. */
    progressMinutes: number;
    payPerLoad: number;
    acceptedDay: number;
    deadlineDay: number;
  };
  /** Day the last haul posting was accepted (one a day). */
  lastHaulDay?: number;
  supplier: {
    stock: number;
    basePrice: number;
    leadHours: number;
    /** Bundles of lumber in stock. Absent on pre-v0.5 saves (means 300). */
    lumberStock?: number;
    /** Base price per lumber bundle. Absent on pre-v0.5 saves (means $60). */
    lumberBasePrice?: number;
    /** Premium-grade availability at the yard (v1.29): premium is
     * the scarce shelf, restocking slower than standard. Absent
     * until premium is first ordered (then seeded full). */
    premiumStock?: { boards: number; lumber: number };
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
