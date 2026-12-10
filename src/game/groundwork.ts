import { skillLevel } from "./skills";
import type { GameState, GroundTaskId, Lot, Role, SkillId, TradeId, Worker } from "./types";

/**
 * Groundwork (v1.18, Full Build Slice 1): trade identity and the
 * subdivision's ordered lots.
 *
 * Richard's doctrine: apprenticeships are where crew members
 * differentiate — a trade at a stage decides whose work is whose —
 * and a building is not sellable and not livable until every task
 * is complete and in order. Slice 1 is the ground itself: survey,
 * clear, excavate, each logged on the house-to-be.
 *
 * Where eligibility BITES (hard rules, new groundwork only):
 *  - Surveying is surveyors' work: the player, surveying-trade crew,
 *    and undecided labourers assisting. A journeyperson framer does
 *    not survey — specialists stay specialists.
 *  - Basement digging is operators' work: the player, excavation
 *    trade, general hands and undecided labourers assisting.
 *  - Survey and dig need a LEAD on the lot before progress accrues:
 *    the player, or a journeyperson/foreman of the matching trade.
 *    Apprentices assist a lead; they don't sign off a grade.
 * Where it only BENDS (bonuses/penalties, never blocks):
 *  - Clearing is anyone's labour; general/excavation/undecided hands
 *    are faster, off-trade journeypersons slower and tire faster.
 *  - Existing phases (frame/insulate/hang/tape) are numerically
 *    untouched: identity labels them, it does not re-price them.
 *    That is what keeps a no-subdivision career byte-identical.
 */

export const TRADE_LABELS: Record<TradeId, string> = {
  undecided: "Labourer",
  framing: "Framer",
  insulation: "Insulator",
  drywall: "Drywaller",
  plumbing: "Plumber",
  electrical: "Electrician",
  excavation: "Operator",
  surveying: "Surveyor",
  general: "General hand",
};

const STAGE_LABELS: Record<Role, string> = {
  labourer: "Labourer",
  apprentice: "Apprentice",
  journeyperson: "Journeyperson",
  foreman: "Foreman",
  pm: "Project manager",
};

/** "Apprentice Plumber", "Journeyperson Framer" — the card lead. */
export function tradeStageLabel(w: Worker): string {
  const trade = tradeOf(w);
  if (w.role === "pm") return "Project manager · coordination";
  if (trade === "undecided") return w.role === "labourer" ? "Labourer · trade undecided" : `${STAGE_LABELS[w.role]} · trade undecided`;
  if (trade === "general") return `${STAGE_LABELS[w.role]} · general hand`;
  return `${STAGE_LABELS[w.role]} ${TRADE_LABELS[trade]}`;
}

/**
 * Derive a trade from role and strongest field skill — the backfill
 * for pre-v1.18 saves and the identity new crew are born with when
 * no explicit trade is assigned. Layout reads as surveying's kin:
 * the eye that lays out walls can learn to stake a lot.
 */
export function deriveTrade(w: Worker): TradeId {
  if (w.role === "pm") return "general";
  if (w.role === "labourer" && !w.isPlayer) return "undecided";
  const ranked: { trade: TradeId; level: number }[] = [
    { trade: "drywall", level: Math.max(skillLevel(w, "boardHanging"), skillLevel(w, "taping")) },
    { trade: "framing", level: skillLevel(w, "framing") },
    { trade: "insulation", level: skillLevel(w, "insulation") },
    { trade: "surveying", level: skillLevel(w, "surveying") },
    { trade: "excavation", level: skillLevel(w, "excavation") },
  ];
  ranked.sort((a, b) => b.level - a.level);
  // A foreman whose eye outranks their hands is a general hand.
  if (w.role === "foreman" && skillLevel(w, "supervision") > ranked[0].level + 4) return "general";
  return ranked[0].trade;
}

/** The worker's trade, deriving (and caching) it if absent. The
 * player's trade follows their side-work focus when one is set —
 * who you moonlight as is who you are becoming. */
export function tradeOf(w: Worker, state?: GameState): TradeId {
  if (w.isPlayer && state?.sideWork?.focus) {
    const focus = state.sideWork.focus;
    return focus === "boardHanging" || focus === "taping" ? "drywall" : focus;
  }
  if (!w.trade) w.trade = deriveTrade(w);
  return w.trade;
}

export const TRADE_IDS: TradeId[] = [
  "undecided", "framing", "insulation", "drywall", "plumbing",
  "electrical", "excavation", "surveying", "general",
];

/* ---------- The subdivision ---------- */

/** Unlock: Small contractor (rep 5), owner stage. Earlier than the
 * developer flip (rep 20) on purpose — Richard should see lots
 * while the firm is still small enough that groundwork is the work,
 * and rep 5 is reachable in a normal career (bot-verified). The
 * rep-20 developer parcels stay the abstract big-money lane. */
export const SUBDIVISION_MIN_REP = 5;
export const SUBDIVISION_LOTS = 8;
/** Raw land, cash only, like every land purchase in the game. */
export const SUBDIVISION_LAND_COST = 8000;
/** Carrying cost per lot per day: taxes, insurance, the fence. */
export const LOT_CARRY_PER_DAY = 6;
/** Equipment rental per shift-day actually worked: clearing gear
 * and the excavator. Charged by the hour worked, so an idle lot
 * only carries, it doesn't rent. */
export const GROUND_EQUIPMENT_PER_DAY: Record<GroundTaskId, number> = {
  survey: 0,
  clear: 60,
  excavate: 180,
};

export const GROUND_ORDER: GroundTaskId[] = ["survey", "clear", "excavate"];

export const GROUND_TASK_INFO: Record<
  GroundTaskId,
  { label: string; skill: SkillId; verb: string; checkLabel: string }
> = {
  survey: { label: "Surveying", skill: "surveying", verb: "Survey", checkLabel: "Survey check" },
  clear: { label: "Clearing", skill: "excavation", verb: "Clear", checkLabel: "Clearing walk" },
  excavate: { label: "Excavation", skill: "excavation", verb: "Dig", checkLabel: "Depth & grade check" },
};

/** The full order of operations as the build log shows it: Slice 1
 * tasks are workable, the rest are locked rows so the whole house
 * is visible from the first survey pin. */
export const BUILD_ORDER: { id: string; label: string; slice: number }[] = [
  { id: "survey", label: "Surveying — lot lines, grade stakes", slice: 1 },
  { id: "clear", label: "Clearing — trees, brush, topsoil", slice: 1 },
  { id: "excavate", label: "Excavation — basement dig", slice: 1 },
  { id: "underground", label: "Underground services — piping & conduit", slice: 2 },
  { id: "forming", label: "Forming & basement pours", slice: 2 },
  { id: "framing", label: "Framing", slice: 3 },
  { id: "roughin", label: "Plumbing & electrical rough-in", slice: 3 },
  { id: "insulation", label: "Insulation", slice: 3 },
  { id: "drywall", label: "Drywall — hang & tape", slice: 3 },
  { id: "painting", label: "Painting", slice: 3 },
  { id: "cabinetry", label: "Cabinetry & appliances", slice: 3 },
  { id: "finishing", label: "Finishing & final inspection", slice: 3 },
];

export const lotTaskDone = (lot: Lot, task: GroundTaskId): boolean =>
  lot.done[task] >= lot.required[task] - 1e-6 && lot.check?.[task] === "passed";

/** The next task in order that still needs work, or null when the
 * lot is excavated (Slice 1 terminus). Order is law: a later task
 * is never offered while an earlier one is unverified. */
export function nextGroundTask(lot: Lot): GroundTaskId | null {
  for (const task of GROUND_ORDER) if (!lotTaskDone(lot, task)) return task;
  return null;
}

export const lotStageLabel = (lot: Lot): string => {
  const next = nextGroundTask(lot);
  if (!next) return "Excavated — ready for underground services";
  const started = lot.done[next] > 0;
  return next === "survey"
    ? started ? "Surveying" : "Raw lot"
    : next === "clear"
      ? started ? "Clearing" : "Surveyed"
      : started ? "Digging" : "Cleared";
};

/** Work-in-progress value: land share + cash sunk + labour value of
 * verified tasks. Shown, never sold — sale is Slice 4. */
export function lotWipValue(state: GameState, lot: Lot): number {
  const sub = state.subdivision;
  if (!sub) return 0;
  const landShare = sub.landCost / Math.max(1, sub.lots.length);
  const taskValue: Record<GroundTaskId, number> = { survey: 400, clear: 900, excavate: 2400 };
  let v = landShare + lot.invested;
  for (const t of GROUND_ORDER) if (lotTaskDone(lot, t)) v += taskValue[t];
  return Math.round(v);
}

/* ---------- Eligibility: whose work is whose ---------- */

const isJourneypersonStage = (w: Worker): boolean =>
  w.role === "journeyperson" || w.role === "foreman";

/** Can this worker be assigned to this groundwork task at all?
 * Returns the refusal reason, or null. PMs coordinate; they don't
 * stake lots. */
export function groundBlocker(w: Worker, task: GroundTaskId): string | null {
  if (w.role === "pm") return "Project managers coordinate groundwork; they don't work it.";
  if (w.isPlayer) return null; // the owner can always pick up the tools
  const trade = tradeOf(w);
  if (task === "survey" && trade !== "surveying" && trade !== "undecided")
    return `${w.name} is a ${TRADE_LABELS[trade].toLowerCase()} — surveying is surveyors' work.`;
  if (task === "excavate" && trade !== "excavation" && trade !== "general" && trade !== "undecided")
    return `${w.name} is a ${TRADE_LABELS[trade].toLowerCase()} — the dig is operators' work.`;
  return null;
}

/** A lead signs off the grade: the player, or a journeyperson-stage
 * hand of the matching trade. Clearing needs no lead — it needs
 * backs. */
export function isGroundLead(w: Worker, task: GroundTaskId): boolean {
  if (task === "clear") return true;
  if (w.isPlayer) return true;
  const trade = tradeOf(w);
  return isJourneypersonStage(w) && ((task === "survey" && trade === "surveying") || (task === "excavate" && trade === "excavation"));
}

/**
 * Rate and fatigue multipliers for a worker on a groundwork task —
 * where identity bends instead of blocks. Specialist journeyperson
 * 1.15×, matching apprentice 0.8× (assisting is real work, slower),
 * undecided labourer 0.7×, general hand clearing 1.0× / digging
 * assist 0.6×, off-trade clearing 0.75× and tires 15% faster.
 */
export function groundFit(w: Worker, task: GroundTaskId): { rate: number; fatigue: number } {
  if (w.isPlayer) return { rate: 1, fatigue: 1 };
  const trade = tradeOf(w);
  const match =
    (task === "survey" && trade === "surveying") ||
    (task === "excavate" && trade === "excavation") ||
    (task === "clear" && (trade === "excavation" || trade === "general"));
  if (match) return isJourneypersonStage(w) ? { rate: 1.15, fatigue: 0.9 } : { rate: 0.8, fatigue: 1 };
  if (trade === "undecided") return { rate: 0.7, fatigue: 1.05 };
  if (trade === "general") return { rate: 0.6, fatigue: 1.05 }; // digging assist
  return { rate: 0.75, fatigue: 1.15 }; // off-trade clearing only
}

/** Crew currently assigned to a lot's next task. */
export const lotCrew = (state: GameState, lotId: string): Worker[] =>
  state.workers.filter((w) => w.lotId === lotId);

/** Does the lot's next task have its lead on site? */
export function lotHasLead(state: GameState, lot: Lot): boolean {
  const task = nextGroundTask(lot);
  if (!task || task === "clear") return true;
  return lotCrew(state, lot.id).some((w) => isGroundLead(w, task));
}

/**
 * Gig-ordering seed: what the subdivision needs next, lot by lot,
 * in order. Slice 1 exposes the data and orders work through the
 * City panel; a build-needs lane on the gig/service boards is a
 * later slice — the boards are not destabilized for it now.
 */
export function subdivisionNeeds(state: GameState): { lotId: string; lotNumber: number; task: GroundTaskId }[] {
  if (!state.subdivision) return [];
  const needs: { lotId: string; lotNumber: number; task: GroundTaskId }[] = [];
  for (const lot of state.subdivision.lots) {
    const task = nextGroundTask(lot);
    if (task) needs.push({ lotId: lot.id, lotNumber: lot.number, task });
  }
  return needs;
}
