import { CARDS } from "./content";
import { collectedCardIds } from "./codex";
import { dayOf } from "./clock";
import { skillLevel } from "./skills";
import type { AttributeId, BreakPolicy, GameState, Role, SkillId, TaskId, TraitId, Worker } from "./types";

/**
 * The Body (v1.16): attributes, task demands, the work/rest rhythm,
 * and achievements. Richard's rulings are the law here:
 * - Four attributes — Strength, Dexterity, Stamina, Focus. Recovery
 *   folds into Stamina.
 * - NO hard cap on growth, but growth resists: each point costs more
 *   use than the last, so mid-game bodies stay human.
 * - Use it or lose it: attributes ebb toward a personal baseline on
 *   worked days where they went unused. Gentle, legible (a band
 *   slipping is the warning), and NEVER offline — absence does not
 *   rot a crew; side work maintains the focus trade instead.
 * - Bands first, numbers earned: you learn a worker by watching
 *   them; the sheet resolves as supervision skill grows.
 * - Break policy is the player's lever (strict / flexible / push),
 *   with worker behaviour modifying compliance.
 *
 * Scale: ~10 is an average hand. Fatigue accrual is calibrated so a
 * worker at exactly 10 on the demanded attributes tires at the old
 * flat rate (5/h field, 2/h practice) — the body personalizes the
 * curve around the v1.15 baseline instead of moving it.
 */

export const ATTRIBUTE_IDS: AttributeId[] = ["strength", "dexterity", "stamina", "focus"];

export const ATTRIBUTE_LABELS: Record<AttributeId, string> = {
  strength: "Strength",
  dexterity: "Dexterity",
  stamina: "Stamina",
  focus: "Focus",
};

/** Band thresholds: below 7 / 11 / 14 / 17.5, then the top band.
 * An average hand (~10) reads Average; a honed specialist crosses
 * into the fourth band over a career, the top band is rare air. */
export const BAND_EDGES = [7, 11, 14, 17.5];

const BAND_NAMES: Record<AttributeId, string[]> = {
  strength: ["Slight", "Average", "Sturdy", "Powerful", "Ox-strong"],
  dexterity: ["Clumsy", "Average", "Deft", "Nimble", "Surgeon's hands"],
  stamina: ["Winded", "Average", "Steady", "Tireless", "Iron lungs"],
  focus: ["Scattered", "Average", "Attentive", "Locked-in", "Hawk-eyed"],
};

export const bandIndex = (value: number): number =>
  value < BAND_EDGES[0] ? 0 : value < BAND_EDGES[1] ? 1 : value < BAND_EDGES[2] ? 2 : value < BAND_EDGES[3] ? 3 : 4;

export const bandName = (attr: AttributeId, value: number): string => BAND_NAMES[attr][bandIndex(value)];

/* ---------- Starting bodies: role, trait, skills ---------- */

const ROLE_LEANS: Record<Role, Partial<Record<AttributeId, number>>> = {
  labourer: { strength: 1, stamina: 1, focus: -0.5 },
  apprentice: { dexterity: 0.5, stamina: 0.5 },
  journeyperson: { strength: 0.5, dexterity: 0.5, stamina: 0.5, focus: 0.5 },
  foreman: { focus: 1.5, stamina: 0.5, dexterity: 0.5 },
  pm: { focus: 2, strength: -1, stamina: -1, dexterity: -0.5 },
};

const TRAIT_LEANS: Record<TraitId, Partial<Record<AttributeId, number>>> = {
  moneyMotivated: { stamina: 0.5, focus: 0.5 },
  skillOriented: { dexterity: 1, focus: 0.5 },
  passionate: { stamina: 1, strength: 0.5 },
  bullHeaded: { strength: 1.5, stamina: 0.5, focus: -1 },
  safetyMinded: { focus: 1.5, dexterity: 0.5 },
  networker: { focus: 0.5, stamina: 0.5, strength: -0.5 },
  detailOriented: { focus: 1.5, dexterity: 1, strength: -0.5 },
  oldSchool: { strength: 1.5, stamina: 1, dexterity: 0.5, focus: -0.5 },
};

/** Deterministic per-worker jitter (−0.8..+0.8), stable hash like
 * loyalty: hires differ without threading rng through creation. */
function jitter(w: Pick<Worker, "id" | "name">, attr: AttributeId): number {
  let h = w.id * 2654435761 + w.name.length * 40503;
  for (const ch of w.name + attr) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return ((h % 161) / 100) - 0.8;
}

/**
 * Derive a worker's starting attributes (and personal baseline) from
 * role, trait and the skills they already carry. Used at creation
 * and to backfill pre-v1.16 saves: a veteran taper's focus reads
 * honed because the skill says so, without inventing a history.
 */
export function deriveAttributes(w: Worker): Record<AttributeId, number> {
  const lvl = (s: SkillId): number => skillLevel(w, s);
  const skillLean: Record<AttributeId, number> = {
    strength: Math.min(2.5, Math.max(0, (lvl("framing") + lvl("boardHanging")) / 2 - 1) * 0.12),
    dexterity: Math.min(2.5, Math.max(0, (lvl("taping") + lvl("layout")) / 2 - 1) * 0.12),
    stamina: Math.min(2, Math.max(0, lvl("safety") - 1) * 0.08 + Math.max(0, lvl("framing") - 1) * 0.05),
    focus: Math.min(
      2.5,
      Math.max(0, (lvl("qualityControl") + lvl("estimating")) / 2 - 1) * 0.12 +
        Math.max(0, lvl("supervision") - 1) * 0.05,
    ),
  };
  const attrs = {} as Record<AttributeId, number>;
  for (const attr of ATTRIBUTE_IDS) {
    const v =
      10 +
      (ROLE_LEANS[w.role][attr] ?? 0) +
      (TRAIT_LEANS[w.trait][attr] ?? 0) +
      skillLean[attr] +
      jitter(w, attr);
    attrs[attr] = Math.round(v * 100) / 100;
  }
  return attrs;
}

/** The worker's attributes, deriving and storing them on first
 * touch so old saves and test-built workers grow a body lazily. */
export function attrsOf(w: Worker): Record<AttributeId, number> {
  if (!w.attrs) {
    w.attrs = deriveAttributes(w);
    w.attrBase = { ...w.attrs };
  }
  if (!w.attrBase) w.attrBase = { ...w.attrs };
  return w.attrs;
}

export const attrOf = (w: Worker, attr: AttributeId): number => attrsOf(w)[attr];

/** Body wear (v1.3) erodes the player's effective attributes:
 * at wear 100 the body reads a quarter weaker. Rest sheds wear,
 * so rest restores the sheet — the erosion is reversible. */
export const wearAttrMult = (wear: number): number => 1 - Math.min(100, Math.max(0, wear)) / 400;

/* ---------- Task demands ---------- */

export interface DemandProfile {
  weights: Partial<Record<AttributeId, number>>;
  /** Fatigue intensity: 1 = a full field hour at the old 5/h. */
  intensity: number;
}

/** What each task asks of the body. Taping is dexterity and focus,
 * hardly strength (Richard's example); ceilings are strength and
 * stamina overhead; estimating and QC are focus work. */
export const TASK_DEMANDS: Record<TaskId, DemandProfile> = {
  idle: { weights: {}, intensity: 0 },
  stockFloors: { weights: { strength: 0.7, stamina: 0.3 }, intensity: 1 },
  excavate: { weights: { strength: 0.6, stamina: 0.4 }, intensity: 1.1 },
  frameWalls: { weights: { strength: 0.5, dexterity: 0.5 }, intensity: 1 },
  insulate: { weights: { dexterity: 0.5, stamina: 0.5 }, intensity: 0.85 },
  hangWalls: { weights: { strength: 0.5, dexterity: 0.3, stamina: 0.2 }, intensity: 1 },
  hangCeilings: { weights: { strength: 0.55, stamina: 0.45 }, intensity: 1.15 },
  tape: { weights: { dexterity: 0.5, focus: 0.5 }, intensity: 0.8 },
  fixFaults: { weights: { dexterity: 0.4, focus: 0.3, strength: 0.3 }, intensity: 0.9 },
  hvacCall: { weights: { dexterity: 0.45, focus: 0.4, strength: 0.15 }, intensity: 0.85 },
  practice: { weights: { dexterity: 0.5, stamina: 0.5 }, intensity: 0.4 },
  // Groundwork (v1.18): surveying is eye-and-instrument work;
  // clearing and digging are strength and stamina in the dirt.
  surveyLot: { weights: { focus: 0.6, dexterity: 0.4 }, intensity: 0.7 },
  clearLot: { weights: { strength: 0.55, stamina: 0.45 }, intensity: 1.1 },
  digLot: { weights: { strength: 0.5, stamina: 0.5 }, intensity: 1.15 },
  // Underground & foundation (v1.19): pipe is hands and back,
  // conduit is hands and eye, forms are strength placed precisely,
  // the pour is strength that doesn't stop, backfill is the dig
  // in reverse.
  pipeLot: { weights: { dexterity: 0.5, strength: 0.5 }, intensity: 1.05 },
  wireLot: { weights: { dexterity: 0.55, focus: 0.45 }, intensity: 0.85 },
  formLot: { weights: { strength: 0.5, dexterity: 0.5 }, intensity: 1.05 },
  pourLot: { weights: { strength: 0.55, stamina: 0.45 }, intensity: 1.2 },
  backfillLot: { weights: { strength: 0.5, stamina: 0.5 }, intensity: 1.1 },
  // Climb the house (v1.20): framing is strength placed true,
  // rough-ins are hands and eye in the stud bays, painting is
  // dexterity that doesn't stop, finishing is focus at the mitre.
  frameLot: { weights: { strength: 0.5, dexterity: 0.5 }, intensity: 1 },
  // Roof & Air (v1.26): bundles up a ladder and shingles laid true
  // at pitch — strength and stamina with balance; duct is sheet
  // metal placed by eye; the set is a furnace muscled into place
  // and then charged with care.
  roofLot: { weights: { strength: 0.45, stamina: 0.35, dexterity: 0.2 }, intensity: 1.15 },
  roughHvacLot: { weights: { dexterity: 0.5, strength: 0.3, focus: 0.2 }, intensity: 0.95 },
  hvacSetLot: { weights: { strength: 0.4, dexterity: 0.35, focus: 0.25 }, intensity: 0.9 },
  roughPipeLot: { weights: { dexterity: 0.5, strength: 0.5 }, intensity: 1 },
  roughWireLot: { weights: { dexterity: 0.55, focus: 0.45 }, intensity: 0.85 },
  insulateLot: { weights: { dexterity: 0.5, stamina: 0.5 }, intensity: 0.85 },
  boardLot: { weights: { strength: 0.4, dexterity: 0.4, stamina: 0.2 }, intensity: 0.95 },
  paintLot: { weights: { dexterity: 0.5, stamina: 0.5 }, intensity: 0.8 },
  cabinetLot: { weights: { dexterity: 0.5, focus: 0.3, strength: 0.2 }, intensity: 0.85 },
  applianceLot: { weights: { strength: 0.4, dexterity: 0.4, focus: 0.2 }, intensity: 0.9 },
  finishLot: { weights: { dexterity: 0.5, focus: 0.5 }, intensity: 0.8 },
  finalLot: { weights: { focus: 0.7, stamina: 0.3 }, intensity: 0.6 },
  deficiencyLot: { weights: { dexterity: 0.5, focus: 0.5 }, intensity: 0.8 },
};

/** Demand profile for a skill, for practice / side work / mall work
 * where the scope is named by trade rather than task. */
export function skillDemand(skill: SkillId): DemandProfile {
  switch (skill) {
    case "framing":
      return TASK_DEMANDS.frameWalls;
    case "insulation":
      return TASK_DEMANDS.insulate;
    case "boardHanging":
      return TASK_DEMANDS.hangWalls;
    case "taping":
      return TASK_DEMANDS.tape;
    case "layout":
      return { weights: { dexterity: 0.5, focus: 0.5 }, intensity: 0.7 };
    case "logistics":
      return TASK_DEMANDS.stockFloors;
    case "surveying":
      return TASK_DEMANDS.surveyLot;
    case "excavation":
      return TASK_DEMANDS.digLot;
    case "plumbing":
      return TASK_DEMANDS.pipeLot;
    case "electrical":
      return TASK_DEMANDS.wireLot;
    case "forming":
      return TASK_DEMANDS.formLot;
    case "pouring":
      return TASK_DEMANDS.pourLot;
    case "painting":
      return TASK_DEMANDS.paintLot;
    case "cabinetry":
      return TASK_DEMANDS.cabinetLot;
    case "appliances":
      return TASK_DEMANDS.applianceLot;
    case "finishing":
      return TASK_DEMANDS.finishLot;
    case "roofing":
      return TASK_DEMANDS.roofLot;
    case "hvac":
      return TASK_DEMANDS.roughHvacLot;
    case "safety":
      return { weights: { focus: 0.6, stamina: 0.4 }, intensity: 0.6 };
    default:
      // Estimating, ordering, QC, supervision, bidding, negotiation,
      // hiring: desk-and-eye work. Focus carries it.
      return { weights: { focus: 0.8, stamina: 0.2 }, intensity: 0.6 };
  }
}

/** The attribute average a demand profile draws on, blended with
 * stamina — endurance underlies every task, whatever else it asks. */
export function effectiveAttr(w: Worker, profile: DemandProfile, wear = 0): number {
  const attrs = attrsOf(w);
  const mult = w.isPlayer ? wearAttrMult(wear) : 1;
  let sum = 0;
  let total = 0;
  for (const attr of ATTRIBUTE_IDS) {
    const weight = profile.weights[attr] ?? 0;
    if (weight > 0) {
      sum += attrs[attr] * mult * weight;
      total += weight;
    }
  }
  if (total === 0) return 10;
  return 0.75 * (sum / total) + 0.25 * attrs.stamina * mult;
}

/** Fatigue per hour on a task: demand ÷ body. Exactly the old flat
 * 5/h (2/h practice) at an effective attribute of 10. */
export function fatigueRatePerHour(w: Worker, profile: DemandProfile, wear = 0): number {
  const eff = Math.max(3, effectiveAttr(w, profile, wear));
  return 5 * profile.intensity * Math.pow(10 / eff, 0.9);
}

/** Mismatch pressure on incident risk: the wrong body on the task
 * is a hazard, the right body is protection. Never a hard block. */
export function mismatchRiskMult(w: Worker, profile: DemandProfile, wear = 0): number {
  if (profile.intensity === 0) return 1;
  const eff = effectiveAttr(w, profile, wear);
  return Math.max(0.85, Math.min(1.25, 1 + (10 - eff) * 0.02));
}

/* ---------- Growth & decay ---------- */

const ATTR_BITS: Record<AttributeId, number> = { strength: 1, dexterity: 2, stamina: 4, focus: 8 };

/** Mark attributes exercised today (decay reads the mask). */
export function markAttrUse(w: Worker, profile: DemandProfile, day: number): void {
  if (w.attrUsedDay !== day) {
    w.attrUsedDay = day;
    w.attrUsedMask = 0;
  }
  for (const attr of ATTRIBUTE_IDS) {
    if ((profile.weights[attr] ?? 0) > 0) w.attrUsedMask = (w.attrUsedMask ?? 0) | ATTR_BITS[attr];
  }
  // Any field work exercises stamina, whatever else it asks.
  if (profile.intensity > 0) w.attrUsedMask = (w.attrUsedMask ?? 0) | ATTR_BITS.stamina;
}

/**
 * Use-based growth with resistance: gain per hour falls with the
 * square of the attribute, so there is no cap and no Hulk — a
 * specialist gains roughly a band over a 200-day career of daily
 * work, and the next band costs more than the last.
 */
export function growAttributes(
  w: Worker,
  profile: DemandProfile,
  hours: number,
  day: number,
  rateScale = 1,
): void {
  if (hours <= 0 || profile.intensity === 0) return;
  const attrs = attrsOf(w);
  for (const attr of ATTRIBUTE_IDS) {
    const weight = profile.weights[attr] ?? 0;
    if (weight <= 0) continue;
    const gain = 0.0032 * (weight * 2) * Math.pow(10 / Math.max(3, attrs[attr]), 2) * hours * rateScale;
    attrs[attr] = Math.round((attrs[attr] + gain) * 10000) / 10000;
  }
  // Stamina underlies everything: a small gain from any field hour
  // that didn't already train it directly.
  if ((profile.weights.stamina ?? 0) === 0) {
    const gain = 0.0008 * Math.pow(10 / Math.max(3, attrs.stamina), 2) * hours * rateScale;
    attrs.stamina = Math.round((attrs.stamina + gain) * 10000) / 10000;
  }
  markAttrUse(w, profile, day);
  w.workedDay = day;
}

/** Daily decay step for one worker, for the day just ended. Only
 * ticks if that day was a worked day; unused attributes ebb toward
 * baseline. Returns band slips for the log — the legible warning. */
export function decayAttributes(
  w: Worker,
  endedDay: number,
): { attr: AttributeId; from: string; to: string }[] {
  const slips: { attr: AttributeId; from: string; to: string }[] = [];
  if (w.workedDay !== endedDay) return slips;
  const attrs = attrsOf(w);
  const base = w.attrBase!;
  const mask = w.attrUsedDay === endedDay ? (w.attrUsedMask ?? 0) : 0;
  for (const attr of ATTRIBUTE_IDS) {
    if (mask & ATTR_BITS[attr]) continue;
    if (attrs[attr] <= base[attr]) continue;
    const before = bandIndex(attrs[attr]);
    attrs[attr] = Math.max(base[attr], Math.round((attrs[attr] - 0.012) * 10000) / 10000);
    const after = bandIndex(attrs[attr]);
    if (after < before) slips.push({ attr, from: bandName(attr, attrs[attr] + 0.012), to: bandName(attr, attrs[attr]) });
  }
  return slips;
}

/* ---------- The work/rest rhythm ---------- */

/** Break beats in the 07:00–15:00 shift, minute-of-day windows. */
export const BREAK_WINDOWS = {
  morning: [570, 585] as const, // 09:30–09:45
  lunch: [720, 750] as const, // 12:00–12:30
  afternoon: [840, 855] as const, // 14:00–14:15
};

export const breakPolicyOf = (state: GameState): BreakPolicy => state.breakPolicy ?? "flexible";

/**
 * Is this worker on break at this minute, under this policy?
 * Compliance is character: the bull-headed hand skips breaks under
 * flexible and push; the passionate hand works through the
 * afternoon; the money-motivated hand skips the morning; the
 * old-school hand takes his full lunch (and fifteen more under
 * strict/flexible) no matter what the policy says; the
 * safety-minded hand takes every break even under push — break
 * entitlements are not a suggestion to him.
 */
export function breakAt(
  w: Worker,
  policy: BreakPolicy,
  minuteOfDay: number,
): { kind: "morning" | "lunch" | "afternoon"; recoveryPerHour: number } | null {
  const trait = w.trait;
  const inWindow = (win: readonly [number, number], extraEnd = 0): boolean =>
    minuteOfDay >= win[0] && minuteOfDay < win[1] + extraEnd;

  // Lunch: everyone eats. Push shortens it to fifteen minutes —
  // except old-school and safety-minded, who take the full half
  // hour regardless, and old-school takes fifteen more besides
  // when the policy isn't pushing.
  const lunchFull = policy !== "push" || trait === "oldSchool" || trait === "safetyMinded";
  const lunchExtra = trait === "oldSchool" && policy !== "push" ? 15 : 0;
  if (lunchFull ? inWindow(BREAK_WINDOWS.lunch, lunchExtra) : minuteOfDay >= 720 && minuteOfDay < 735)
    return { kind: "lunch", recoveryPerHour: 16 };

  const takesShort = (which: "morning" | "afternoon"): boolean => {
    if (trait === "safetyMinded") return true;
    if (policy === "strict") return true;
    if (policy === "push") return false;
    // Flexible: behaviour shows.
    if (trait === "bullHeaded") return false;
    if (trait === "passionate" && which === "afternoon") return false;
    if (trait === "moneyMotivated" && which === "morning") return false;
    return true;
  };
  if (inWindow(BREAK_WINDOWS.morning) && takesShort("morning"))
    return { kind: "morning", recoveryPerHour: 12 };
  if (inWindow(BREAK_WINDOWS.afternoon) && takesShort("afternoon"))
    return { kind: "afternoon", recoveryPerHour: 12 };
  return null;
}

/**
 * A paced crew out-produces a grinding one: real breaks inside the
 * shift buy back their hour in pace and a fresher afternoon. Push
 * trades that pace for raw minutes — deadline time at a body and
 * loyalty bill, not free output.
 */
export const breakPaceMult = (policy: BreakPolicy): number => (policy === "push" ? 1 : 1.1);

/** Daily loyalty drift from break policy, per crew member. Modest
 * and legible: strict pleases, push bills, union makes push a
 * grievance and strict simply the agreement kept. */
export function breakLoyaltyDelta(w: Worker, policy: BreakPolicy, union: boolean): number {
  if (w.isPlayer) return 0;
  let delta = 0;
  if (policy === "strict") {
    delta = 0.12;
    if (w.trait === "safetyMinded") delta = 0.25;
    if (w.trait === "bullHeaded") delta = -0.05;
    if (union) delta += 0.05;
  } else if (policy === "push") {
    delta = -0.35;
    if (w.trait === "bullHeaded" || w.trait === "passionate" || w.trait === "moneyMotivated") delta = -0.1;
    if (w.trait === "safetyMinded") delta = -0.8;
    if (w.trait === "oldSchool") delta = -0.5;
    if (union) delta -= 0.3;
  } else if (w.trait === "safetyMinded") {
    delta = 0.05;
  }
  return delta;
}

/* ---------- Reading the sheet ---------- */

/**
 * How precisely the player reads a worker's attribute. Your own
 * body you know exactly. A crew member's sheet is bands until
 * supervision 5, band plus a rough range to supervision 9, and
 * exact numbers from supervision 10 — scouting, earned.
 */
export function sheetReading(
  state: GameState,
  w: Worker,
  attr: AttributeId,
): { label: string; exact: boolean } {
  const value = attrOf(w, attr);
  if (w.isPlayer) return { label: `${bandName(attr, value)} · ${value.toFixed(1)}`, exact: true };
  const player = state.workers.find((x) => x.isPlayer);
  const sup = player ? skillLevel(player, "supervision") : 1;
  if (sup >= 10) return { label: `${bandName(attr, value)} · ${value.toFixed(1)}`, exact: true };
  if (sup >= 5)
    return { label: `${bandName(attr, value)} · ~${Math.max(1, Math.round(value) - 2)}–${Math.round(value) + 2}`, exact: false };
  return { label: bandName(attr, value), exact: false };
}

/** The player's stamina/focus average — the body strain reads. */
export function playerBodyAvg(state: GameState): number {
  const player = state.workers.find((w) => w.isPlayer);
  if (!player) return 10;
  const attrs = attrsOf(player);
  return (attrs.stamina + attrs.focus) / 2;
}

/** Strain spends the body: a honed stamina/focus absorbs double
 * booking, a frail one pays double. 1.0 at an average body. */
export const strainBodyFactor = (state: GameState): number =>
  Math.max(0.5, Math.min(1.6, 10 / Math.max(4, playerBodyAvg(state))));

/* ---------- Achievements (rider) ---------- */

export interface AchievementDef {
  id: string;
  name: string;
  blurb: string;
  test: (state: GameState) => boolean;
}

const playerOf = (state: GameState): Worker | undefined => state.workers.find((w) => w.isPlayer);

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "firstGig", name: "First gig", blurb: "Finished a job with your own two hands.", test: (s) => (s.gigRecord?.gigs ?? 0) >= 1 || (s.juggleStats?.serviceCompleted ?? 0) >= 1 },
  { id: "registered", name: "Name on the truck", blurb: "Registered the business. The risk is yours now.", test: (s) => (s.careerStage ?? "owner") === "owner" },
  { id: "firstContract", name: "First contract closed", blurb: "A GC job, start to finish, paid.", test: (s) => (s.projectsCompletedTotal ?? 0) >= 1 },
  { id: "tenProjects", name: "Ten buildings standing", blurb: "Ten projects completed.", test: (s) => (s.projectsCompletedTotal ?? 0) >= 10 },
  { id: "twentyFiveProjects", name: "Twenty-five buildings", blurb: "The town has your fingerprints all over it.", test: (s) => (s.projectsCompletedTotal ?? 0) >= 25 },
  { id: "rep5", name: "Small contractor", blurb: "Reputation 5. The plan room knows your name.", test: (s) => s.reputation >= 5 },
  { id: "rep12", name: "Established firm", blurb: "Reputation 12. Crews, plural.", test: (s) => s.reputation >= 12 },
  { id: "rep20", name: "General contractor", blurb: "Reputation 20. Other firms build for you now.", test: (s) => s.reputation >= 20 },
  { id: "redSeal", name: "Bled for it", blurb: "Earned the Red Seal endorsement.", test: (s) => playerOf(s)?.certs.redSeal !== undefined },
  { id: "mallOpen", name: "The mall is open", blurb: "Built in absence, a few percent at a time.", test: (s) => s.offlineProject?.completedDay !== undefined },
  { id: "firstIndustry", name: "First industry", blurb: "A factory or farm opened — jobs the town made itself.", test: (s) => s.industry?.factory?.completedDay !== undefined || s.industry?.farm?.completedDay !== undefined },
  { id: "madeHere", name: "Made here", blurb: "A component went local. One import line closed for good.", test: (s) => Object.values(s.industry?.components ?? {}).some((c) => c?.local) },
  { id: "billed100k", name: "Six figures billed", blurb: "$100,000 of work invoiced.", test: (s) => (s.totals?.billed ?? 0) >= 100000 },
  { id: "billed1m", name: "Million-dollar outfit", blurb: "$1,000,000 billed over the career.", test: (s) => (s.totals?.billed ?? 0) >= 1000000 },
  { id: "glassSmooth", name: "Glass-smooth", blurb: "A Level 5 finish, done by hand.", test: (s) => (s.totals?.level5 ?? 0) >= 1 },
  {
    id: "safeMonth",
    name: "A safe month",
    blurb: "Thirty incident-free days with work running.",
    test: (s) =>
      (s.projectsCompletedTotal ?? 0) >= 1 &&
      dayOf(s.time) > 30 &&
      (s.lastIncidentTime <= 0 || dayOf(s.time) - dayOf(s.lastIncidentTime) >= 30),
  },
  { id: "crewSix", name: "A real crew", blurb: "Six hands on the payroll, counting you.", test: (s) => s.workers.length >= 6 },
  { id: "unionShop", name: "Union shop", blurb: "Signed with the local. Breaks are entitlements now.", test: (s) => s.labourModel === "union" },
  { id: "legacy60", name: "Town builder", blurb: "Legacy 60. The towns remember.", test: (s) => (s.legacyScore ?? 0) >= 60 },
  { id: "wordTravels", name: "Word travels", blurb: "Word of mouth 80. Homeowners ask for you.", test: (s) => (s.wordOfMouth ?? 50) >= 80 },
  { id: "sideHundred", name: "Hired hand", blurb: "100 shift hours of side work and mega-projects.", test: (s) => (s.sideWork?.stats?.shiftHours ?? 0) >= 100 },
  {
    id: "bodyBuilt",
    name: "Built by the work",
    blurb: "Someone on the crew reached a top attribute band.",
    test: (s) => s.workers.some((w) => ATTRIBUTE_IDS.some((a) => attrOf(w, a) >= BAND_EDGES[3])),
  },
  { id: "fullCards", name: "The whole notebook", blurb: "Every learning card collected.", test: (s) => collectedCardIds(s).size >= CARDS.length },
];

/** Unlock any achievements the state now earns. Retroactive by
 * design — a veteran opening v1.16 gets credit for the career
 * already lived. Returns the newly unlocked, for the log. */
export function evaluateAchievements(state: GameState): AchievementDef[] {
  const owned = (state.achievements ??= {});
  const fresh: AchievementDef[] = [];
  for (const def of ACHIEVEMENTS) {
    if (owned[def.id] !== undefined) continue;
    if (def.test(state)) {
      owned[def.id] = dayOf(state.time);
      fresh.push(def);
    }
  }
  return fresh;
}
