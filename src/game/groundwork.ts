import { skillLevel } from "./skills";
import type { GameState, GroundTaskId, Lot, Plot, Role, SkillId, TaskId, TradeId, Worker } from "./types";

/**
 * Groundwork (v1.18–v1.20, Full Build Slices 1–3): trade identity
 * and the subdivision's ordered lots.
 *
 * Richard's doctrine: apprenticeships are where crew members
 * differentiate — a trade at a stage decides whose work is whose —
 * and a building is not sellable and not livable until every task
 * is complete and in order. Slice 1 was the ground itself: survey,
 * clear, excavate. Slice 2 goes underground and pours the
 * foundation: sewer/water piping deeper first, then conduit, then
 * forming, pouring, cure, backfill — each task inspected before
 * the next covers it, each logged on the house-to-be.
 *
 * Where eligibility BITES (hard rules, groundwork only):
 *  - Surveying is surveyors' work; the dig is operators' work;
 *    underground plumbing is plumbers' work and conduit is
 *    electricians' — the player and undecided labourers assisting
 *    aside, a journeyperson framer does none of it. Specialists
 *    stay specialists. Forming is concrete/framing work (forms are
 *    carpentry that holds back a pour); pouring is concrete work.
 *  - Survey, dig, plumbing, electrical, forming and pouring need a
 *    LEAD on the lot before progress accrues: the player, or a
 *    journeyperson/foreman of the matching trade (the licence
 *    gate). Apprentices assist a lead — the apprentice plumber
 *    trenches, loads and lays pipe, covers pipe after a fix — but
 *    they don't sign off a pressure test.
 *  - Nothing is covered before its inspection: the order itself
 *    enforces it, and a failed pressure test can flood the trench
 *    (see sim.ts) — water damage bills like the real thing.
 * Where it only BENDS (bonuses/penalties, never blocks):
 *  - Clearing and backfill are anyone's labour; general/excavation/
 *    undecided hands are faster, off-trade journeypersons slower
 *    and tire faster.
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
  concrete: "Concrete hand",
  painting: "Painter",
  cabinetry: "Cabinetmaker",
  roofing: "Roofer",
  hvac: "HVAC hand",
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
    { trade: "plumbing", level: skillLevel(w, "plumbing") },
    { trade: "electrical", level: skillLevel(w, "electrical") },
    { trade: "concrete", level: Math.max(skillLevel(w, "forming"), skillLevel(w, "pouring")) },
    { trade: "painting", level: skillLevel(w, "painting") },
    { trade: "cabinetry", level: skillLevel(w, "cabinetry") },
    { trade: "roofing", level: skillLevel(w, "roofing") },
    { trade: "hvac", level: skillLevel(w, "hvac") },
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
  "electrical", "excavation", "surveying", "concrete", "painting", "cabinetry", "roofing", "hvac", "general",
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
/** Equipment rental per shift-day actually worked: clearing gear,
 * the excavator, trench boxes and the pump, the concrete pump.
 * Charged by the hour worked, so an idle lot only carries, it
 * doesn't rent. */
export const GROUND_EQUIPMENT_PER_DAY: Record<GroundTaskId, number> = {
  survey: 0,
  clear: 60,
  excavate: 180,
  plumbing: 90,
  electrical: 60,
  forming: 40,
  pouring: 220,
  backfill: 140,
  // Climb (v1.20): scaffold and lift, blower, sprayer — modest
  // rents; the house itself is the material bill.
  framing: 80,
  roofing: 60,
  roughPlumbing: 40,
  roughHvac: 45,
  roughElectrical: 30,
  insulation: 50,
  drywall: 40,
  painting: 30,
  cabinetry: 20,
  appliances: 20,
  hvacSet: 35,
  finishing: 20,
  finalInspection: 0,
  deficiencies: 0,
};

/** Materials per work unit, charged as the work accrues (v1.19):
 * pipe and fittings, conduit and wire, form lumber and rebar,
 * concrete by the load. Per-lot consumables bought as needed —
 * deliberately not a second stockpile beside boards/lumber; the
 * yard stocks what the contracts burn, the lots buy their own.
 * (Design call: no Gord/supplier coupling this slice.) */
export const GROUND_MATERIAL_PER_UNIT: Record<GroundTaskId, number> = {
  survey: 0,
  clear: 0,
  excavate: 0,
  plumbing: 4,
  electrical: 3,
  forming: 2.5,
  pouring: 6,
  backfill: 0.5,
  // Climb (v1.20): framing draws lumber bundles and drywall draws
  // boards from yard stock (existing systems, sim.ts); the rest
  // are per-lot consumables — pipe and wire in the walls, batts,
  // paint, cabinets, appliances, trim.
  framing: 0,
  roofing: 1.5,
  roughPlumbing: 3.5,
  roughHvac: 3.2,
  roughElectrical: 3,
  insulation: 1.2,
  drywall: 0,
  painting: 0.55,
  cabinetry: 18,
  appliances: 55,
  hvacSet: 75,
  finishing: 4,
  finalInspection: 0,
  deficiencies: 2,
};

/** Foundation cure (v1.19): real time the lot waits and the crew
 * doesn't. Three days before backfill loads the walls; winter
 * stretches it and cold-weather measures (blankets, heat) bill
 * per day. */
export const CURE_DAYS = 3;
export const CURE_DAYS_WINTER = 5;
export const CURE_WINTER_COST_PER_DAY = 45;
/** Pumping a wet trench: high water table bills per shift-day
 * worked on underground tasks. */
export const PUMPING_PER_DAY = 70;

export const GROUND_ORDER: GroundTaskId[] = [
  "survey", "clear", "excavate", "plumbing", "electrical", "forming", "pouring", "backfill",
  // Climb the house (v1.20, Slice 3): frame, rough-ins inspected
  // before anything covers them, insulate, board, paint, cabinets,
  // appliances, finishing, final inspection, deficiencies closed.
  // Roof & Air (v1.26): the roof closes the house right after
  // framing — before rough-ins fill the walls, weather gets a
  // say. Rough-in order among the mechanicals: plumbing deepest
  // (stack and drains set the geometry), HVAC duct next (the
  // biggest runs claim the chases), electrical last (wire flexes
  // around both). The furnace/AC set lands with the appliances.
  "framing", "roofing", "roughPlumbing", "roughHvac", "roughElectrical", "insulation", "drywall",
  "painting", "cabinetry", "appliances", "hvacSet", "finishing", "finalInspection", "deficiencies",
];

/** The worker-task each groundwork step rides on. */
export const GROUND_TASK_OF: Record<GroundTaskId, TaskId> = {
  survey: "surveyLot",
  clear: "clearLot",
  excavate: "digLot",
  plumbing: "pipeLot",
  electrical: "wireLot",
  forming: "formLot",
  pouring: "pourLot",
  backfill: "backfillLot",
  framing: "frameLot",
  roofing: "roofLot",
  roughPlumbing: "roughPipeLot",
  roughHvac: "roughHvacLot",
  roughElectrical: "roughWireLot",
  insulation: "insulateLot",
  drywall: "boardLot",
  painting: "paintLot",
  cabinetry: "cabinetLot",
  appliances: "applianceLot",
  hvacSet: "hvacSetLot",
  finishing: "finishLot",
  finalInspection: "finalLot",
  deficiencies: "deficiencyLot",
};

export const GROUND_TASK_INFO: Record<
  GroundTaskId,
  { label: string; skill: SkillId; verb: string; checkLabel: string }
> = {
  survey: { label: "Surveying", skill: "surveying", verb: "Survey", checkLabel: "Survey check" },
  clear: { label: "Clearing", skill: "excavation", verb: "Clear", checkLabel: "Clearing walk" },
  excavate: { label: "Excavation", skill: "excavation", verb: "Dig", checkLabel: "Depth & grade check" },
  plumbing: { label: "Underground plumbing", skill: "plumbing", verb: "Lay pipe", checkLabel: "Pressure test & inspection" },
  electrical: { label: "Underground electrical", skill: "electrical", verb: "Pull conduit", checkLabel: "Conduit inspection" },
  forming: { label: "Forming", skill: "forming", verb: "Form", checkLabel: "Pre-pour form & rebar check" },
  pouring: { label: "Pouring", skill: "pouring", verb: "Pour", checkLabel: "Foundation check" },
  backfill: { label: "Backfill & grade", skill: "excavation", verb: "Backfill", checkLabel: "Grade check" },
  framing: { label: "Framing", skill: "framing", verb: "Frame", checkLabel: "Framing inspection" },
  roofing: { label: "Roofing", skill: "roofing", verb: "Roof", checkLabel: "Roof inspection" },
  roughPlumbing: { label: "Rough-in plumbing", skill: "plumbing", verb: "Rough in pipe", checkLabel: "Rough-in plumbing inspection" },
  roughHvac: { label: "Rough-in HVAC", skill: "hvac", verb: "Hang duct", checkLabel: "Mechanical rough-in inspection" },
  roughElectrical: { label: "Rough-in electrical", skill: "electrical", verb: "Rough in wire", checkLabel: "Rough-in electrical inspection" },
  insulation: { label: "Insulation", skill: "insulation", verb: "Insulate", checkLabel: "Close-in inspection" },
  drywall: { label: "Drywall — hang & tape", skill: "boardHanging", verb: "Board", checkLabel: "Drywall check" },
  painting: { label: "Painting", skill: "painting", verb: "Paint", checkLabel: "Paint check" },
  cabinetry: { label: "Cabinetry", skill: "cabinetry", verb: "Install cabinets", checkLabel: "Cabinet check" },
  appliances: { label: "Appliances", skill: "appliances", verb: "Hook up appliances", checkLabel: "Appliance commissioning check" },
  hvacSet: { label: "Furnace & AC set", skill: "hvac", verb: "Set the furnace", checkLabel: "Mechanical commissioning check" },
  finishing: { label: "Finishing", skill: "finishing", verb: "Finish", checkLabel: "Finishing walk" },
  finalInspection: { label: "Final inspection", skill: "qualityControl", verb: "Walk the final", checkLabel: "Final inspection" },
  deficiencies: { label: "Deficiency closure", skill: "finishing", verb: "Close deficiencies", checkLabel: "Deficiency sign-off" },
};

/** Work units a lot needs per task, sized by footprint and ground.
 * One formula for new lots (buySubdivision) and for backfilling
 * v1.18 lots on load, so an old lot's underground is priced by the
 * same ground its dig was. */
export function lotRequired(footprintSqFt: number, plot: Plot): Record<GroundTaskId, number> {
  return {
    survey: 96,
    clear: Math.round(80 + plot.trees * 12 + (plot.slope === "steep" ? 36 : plot.slope === "gentle" ? 16 : 0)),
    excavate: Math.round(footprintSqFt / 5),
    plumbing: Math.round(footprintSqFt / 7),
    electrical: Math.round(footprintSqFt / 10),
    forming: Math.round(footprintSqFt / 5),
    pouring: Math.round(footprintSqFt / 4),
    backfill: Math.round(footprintSqFt / 8),
    // Climb (v1.20): existing trades in sq ft of wall/ceiling over
    // the footprint; back-end trades in smaller units. The
    // deficiencies placeholder is re-sized at final inspection by
    // the list the inspector actually writes.
    framing: Math.round(footprintSqFt * 2),
    roofing: Math.round(footprintSqFt * 1.15),
    roughPlumbing: Math.round(footprintSqFt / 6),
    roughHvac: Math.round(footprintSqFt / 7),
    roughElectrical: Math.round(footprintSqFt / 8),
    insulation: Math.round(footprintSqFt * 1.8),
    drywall: Math.round(footprintSqFt * 2.2),
    painting: Math.round(footprintSqFt * 2),
    cabinetry: Math.round(footprintSqFt / 8),
    appliances: 48,
    hvacSet: 36,
    finishing: Math.round(footprintSqFt / 4),
    finalInspection: 40,
    deficiencies: Math.round(footprintSqFt / 20),
  };
}

/** The full order of operations as the build log shows it: Slices
 * 1–2 tasks are workable, the rest are locked rows so the whole
 * house is visible from the first survey pin. */
export const BUILD_ORDER: { id: string; label: string; slice: number }[] = [
  { id: "survey", label: "Surveying — lot lines, grade stakes", slice: 1 },
  { id: "clear", label: "Clearing — trees, brush, topsoil", slice: 1 },
  { id: "excavate", label: "Excavation — basement dig", slice: 1 },
  { id: "plumbing", label: "Underground plumbing — water & sewer", slice: 2 },
  { id: "electrical", label: "Underground electrical — conduit & wire", slice: 2 },
  { id: "forming", label: "Forming — footings, walls, rebar", slice: 2 },
  { id: "pouring", label: "Pouring — foundation & cure", slice: 2 },
  { id: "backfill", label: "Backfill & grade", slice: 2 },
  { id: "framing", label: "Framing", slice: 3 },
  { id: "roofing", label: "Roofing — sheathing, underlay, shingles, flashing", slice: 3 },
  { id: "roughPlumbing", label: "Rough-in plumbing — stack, vents, supply & drain", slice: 3 },
  { id: "roughHvac", label: "Rough-in HVAC — duct, lines, vents", slice: 3 },
  { id: "roughElectrical", label: "Rough-in electrical — panel, circuits, boxes", slice: 3 },
  { id: "insulation", label: "Insulation", slice: 3 },
  { id: "drywall", label: "Drywall — hang & tape", slice: 3 },
  { id: "painting", label: "Painting", slice: 3 },
  { id: "cabinetry", label: "Cabinetry", slice: 3 },
  { id: "appliances", label: "Appliances — hookup & test", slice: 3 },
  { id: "hvacSet", label: "Furnace & AC — set, charge, commission", slice: 3 },
  { id: "finishing", label: "Finishing — trim, doors, hardware", slice: 3 },
  { id: "finalInspection", label: "Final inspection", slice: 3 },
  { id: "deficiencies", label: "Deficiencies closed", slice: 3 },
];

export const lotTaskDone = (lot: Lot, task: GroundTaskId): boolean =>
  lot.done[task] >= lot.required[task] - 1e-6 && lot.check?.[task] === "passed";

/** The next task in order that still needs work, or null when the
 * house is Complete — awaiting sale (Slice 3 terminus). Order is law: a
 * later task is never offered while an earlier one is unverified —
 * nothing gets covered before its inspection. */
export function nextGroundTask(lot: Lot): GroundTaskId | null {
  for (const task of GROUND_ORDER) if (!lotTaskDone(lot, task)) return task;
  return null;
}

/** Is the poured foundation still curing at this game minute? */
export const lotCuring = (lot: Lot, time: number): boolean =>
  lot.cureUntil !== undefined && time < lot.cureUntil;

export const lotStageLabel = (lot: Lot, time = 0): string => {
  const next = nextGroundTask(lot);
  if (!next) return "Complete — awaiting sale";
  if (next === "backfill" && lotCuring(lot, time)) return "Curing — foundation";
  const started = lot.done[next] > 0;
  const labels: Record<GroundTaskId, [string, string]> = {
    survey: ["Raw lot", "Surveying"],
    clear: ["Surveyed", "Clearing"],
    excavate: ["Cleared", "Digging"],
    plumbing: ["Excavated", "Laying pipe"],
    electrical: ["Piped", "Pulling conduit"],
    forming: ["Services in", "Forming"],
    pouring: ["Formed", "Pouring"],
    backfill: ["Poured", "Backfilling"],
    framing: ["Foundation in — ready to frame", "Framing"],
    roofing: ["Framed — open to the sky", "Roofing"],
    roughPlumbing: ["Roof on — dried in", "Roughing in plumbing"],
    roughHvac: ["Plumbing roughed in", "Hanging duct"],
    roughElectrical: ["Duct in", "Roughing in electrical"],
    insulation: ["Rough-ins in", "Insulating"],
    drywall: ["Insulated", "Boarding & taping"],
    painting: ["Boarded", "Painting"],
    cabinetry: ["Painted", "Installing cabinets"],
    appliances: ["Cabinets in", "Hooking up appliances"],
    hvacSet: ["Appliances in", "Setting the furnace"],
    finishing: ["Mechanicals commissioned", "Finishing"],
    finalInspection: ["Finished", "Final inspection"],
    deficiencies: ["Final inspection done", "Closing deficiencies"],
  };
  return labels[next][started ? 1 : 0];
};

/** Work-in-progress value: land share + cash sunk + labour value of
 * verified tasks. Shown, never sold — sale is Slice 4. */
export function lotWipValue(state: GameState, lot: Lot): number {
  const sub = state.subdivision;
  if (!sub) return 0;
  const landShare = sub.landCost / Math.max(1, sub.lots.length);
  const taskValue: Record<GroundTaskId, number> = {
    survey: 400, clear: 900, excavate: 2400, plumbing: 2600, electrical: 1800,
    forming: 2200, pouring: 3400, backfill: 1100,
    framing: 6500, roofing: 4200, roughPlumbing: 3200, roughHvac: 3400, roughElectrical: 2800, insulation: 2400,
    drywall: 5200, painting: 2600, cabinetry: 3800, appliances: 3400, hvacSet: 3800,
    finishing: 3000, finalInspection: 800, deficiencies: 600,
  };
  let v = landShare + lot.invested;
  for (const t of GROUND_ORDER) if (lotTaskDone(lot, t)) v += taskValue[t];
  return Math.round(v);
}

/* ---------- Eligibility: whose work is whose ---------- */

const isJourneypersonStage = (w: Worker): boolean =>
  w.role === "journeyperson" || w.role === "foreman";

/** Trades whose hands may work each task (the player aside).
 * Clearing and backfill are anyone's labour; the rest belong to
 * their trade, with undecided labourers assisting — trench support,
 * loading pipe, tying rebar is how an apprentice learns whose
 * work is whose. Forming also takes framers: forms are carpentry. */
const TASK_TRADES: Record<GroundTaskId, TradeId[] | "any"> = {
  survey: ["surveying", "undecided"],
  clear: "any",
  excavate: ["excavation", "general", "undecided"],
  plumbing: ["plumbing", "undecided"],
  electrical: ["electrical", "undecided"],
  forming: ["concrete", "framing", "general", "undecided"],
  pouring: ["concrete", "general", "undecided"],
  backfill: "any",
  // Climb (v1.20): rough-ins stay licensed-trade work; cabinetry
  // is carpentry-adjacent (cabinetmakers and framers — design
  // call); appliances take plumber/electrician hands for the
  // connections; finishing is carpentry with cabinetmakers and
  // drywallers welcome; the final walk and deficiency closure
  // are anyone's eyes and hands under a lead.
  framing: ["framing", "general", "undecided"],
  // Roofing is its own trade (v1.26 design call): framers may
  // assist — sheathing is carpentry at pitch — but the lead is a
  // roofer, and shingle layout/flashing is roofer's judgement.
  roofing: ["roofing", "framing", "undecided"],
  roughPlumbing: ["plumbing", "undecided"],
  roughHvac: ["hvac", "undecided"],
  roughElectrical: ["electrical", "undecided"],
  insulation: ["insulation", "general", "undecided"],
  drywall: ["drywall", "general", "undecided"],
  painting: ["painting", "general", "undecided"],
  cabinetry: ["cabinetry", "framing", "undecided"],
  appliances: ["plumbing", "electrical", "general", "undecided"],
  hvacSet: ["hvac", "undecided"],
  finishing: ["framing", "cabinetry", "drywall", "general", "undecided"],
  finalInspection: "any",
  deficiencies: "any",
};

const TASK_OWNERS: Partial<Record<GroundTaskId, string>> = {
  survey: "surveying is surveyors' work",
  excavate: "the dig is operators' work",
  plumbing: "underground plumbing is plumbers' work",
  electrical: "conduit is electricians' work",
  forming: "forming is concrete and framing work",
  pouring: "the pour is concrete work",
  framing: "framing is framers' work",
  roofing: "roofing is roofers' work (framers may assist)",
  roughPlumbing: "rough-in plumbing is plumbers' work",
  roughHvac: "ductwork is HVAC hands' work",
  roughElectrical: "rough-in electrical is electricians' work",
  insulation: "insulating is insulators' work",
  drywall: "board and tape is drywallers' work",
  painting: "painting is painters' work",
  cabinetry: "cabinetry is cabinetmakers' and framers' work",
  appliances: "appliance hookups are plumbers' and electricians' work",
  hvacSet: "the furnace set is HVAC hands' work",
  finishing: "finishing is carpentry work",
};

/** Can this worker be assigned to this groundwork task at all?
 * Returns the refusal reason, or null. PMs coordinate; they don't
 * stake lots. */
export function groundBlocker(w: Worker, task: GroundTaskId): string | null {
  if (w.role === "pm") return "Project managers coordinate groundwork; they don't work it.";
  if (w.isPlayer) return null; // the owner can always pick up the tools
  const allowed = TASK_TRADES[task];
  if (allowed === "any") return null;
  const trade = tradeOf(w);
  if (!allowed.includes(trade))
    return `${w.name} is a ${TRADE_LABELS[trade].toLowerCase()} — ${TASK_OWNERS[task]}.`;
  return null;
}

/** Trades that can lead (sign off) each task. Clearing and
 * backfill need no lead — they need backs. */
const TASK_LEADS: Partial<Record<GroundTaskId, TradeId[]>> = {
  survey: ["surveying"],
  excavate: ["excavation"],
  plumbing: ["plumbing"],
  electrical: ["electrical"],
  forming: ["concrete", "framing"],
  pouring: ["concrete"],
  // Climb leads (v1.20): licensed where the law cares (rough-in
  // plumbing/electrical, appliance connections), journeyperson-led
  // where the structure cares (framing, cabinetry). Insulation,
  // drywall, painting, finishing and deficiency closure need no
  // lead — their inspections are the gate.
  framing: ["framing"],
  roofing: ["roofing"],
  roughPlumbing: ["plumbing"],
  roughHvac: ["hvac"],
  roughElectrical: ["electrical"],
  cabinetry: ["cabinetry", "framing"],
  appliances: ["plumbing", "electrical"],
  hvacSet: ["hvac"],
  finalInspection: ["general"],
};

export const taskNeedsLead = (task: GroundTaskId): boolean => TASK_LEADS[task] !== undefined;

/** A lead signs off the grade, the pressure test, the pour: the
 * player, or a journeyperson-stage hand of the matching trade —
 * the licence gate. Apprentices assist a lead; they don't sign. */
export function isGroundLead(w: Worker, task: GroundTaskId): boolean {
  const leads = TASK_LEADS[task];
  if (!leads) return true;
  if (w.isPlayer) return true;
  // The final walk is led by whoever answers for the house: a
  // foreman of any trade, or a general-hand journeyperson.
  if (task === "finalInspection")
    return w.role === "foreman" || (isJourneypersonStage(w) && tradeOf(w) === "general");
  return isJourneypersonStage(w) && leads.includes(tradeOf(w));
}

/** Deficiency items the final inspector writes up (v1.20) — small,
 * real, and every one of them somebody's name in the log. */
export const DEFICIENCY_POOL: string[] = [
  "paint touch-ups in the hall",
  "a cabinet door out of square",
  "caulking missing at the tub",
  "a squeak in the bedroom floor",
  "trim mitre open at the entry",
  "a receptacle plate cracked",
  "the ensuite fan rattles",
  "a drywall screw pop by the stairs",
  "weatherstripping short at the back door",
  "a slow drain at the kitchen sink",
  "hinge screws stripped on the pantry door",
  "grout haze on the bathroom tile",
];

/**
 * Rate and fatigue multipliers for a worker on a groundwork task —
 * where identity bends instead of blocks. Specialist journeyperson
 * 1.15×, matching apprentice 0.8× (assisting is real work, slower),
 * undecided labourer 0.7×, general hand clearing/backfilling 1.0× /
 * assisting elsewhere 0.6×, off-trade labour 0.75× and tires 15%
 * faster.
 */
export function groundFit(w: Worker, task: GroundTaskId): { rate: number; fatigue: number } {
  if (w.isPlayer) return { rate: 1, fatigue: 1 };
  const trade = tradeOf(w);
  const match =
    (task === "survey" && trade === "surveying") ||
    (task === "excavate" && trade === "excavation") ||
    (task === "plumbing" && trade === "plumbing") ||
    (task === "electrical" && trade === "electrical") ||
    (task === "forming" && (trade === "concrete" || trade === "framing")) ||
    (task === "pouring" && trade === "concrete") ||
    ((task === "clear" || task === "backfill") && (trade === "excavation" || trade === "general")) ||
    (task === "framing" && trade === "framing") ||
    (task === "roofing" && trade === "roofing") ||
    (task === "roughHvac" && trade === "hvac") ||
    (task === "hvacSet" && trade === "hvac") ||
    (task === "roughPlumbing" && trade === "plumbing") ||
    (task === "roughElectrical" && trade === "electrical") ||
    (task === "insulation" && trade === "insulation") ||
    (task === "drywall" && trade === "drywall") ||
    (task === "painting" && trade === "painting") ||
    (task === "cabinetry" && (trade === "cabinetry" || trade === "framing")) ||
    (task === "appliances" && (trade === "plumbing" || trade === "electrical")) ||
    (task === "finishing" && (trade === "framing" || trade === "cabinetry")) ||
    (task === "deficiencies" && (trade === "framing" || trade === "cabinetry" || trade === "drywall"));
  if (match) return isJourneypersonStage(w) ? { rate: 1.15, fatigue: 0.9 } : { rate: 0.8, fatigue: 1 };
  if (trade === "undecided") return { rate: 0.7, fatigue: 1.05 };
  if (trade === "general") return { rate: 0.6, fatigue: 1.05 }; // assisting outside the labour tasks
  return { rate: 0.75, fatigue: 1.15 }; // off-trade clearing/backfill only
}

/** Crew currently assigned to a lot's next task. */
export const lotCrew = (state: GameState, lotId: string): Worker[] =>
  state.workers.filter((w) => w.lotId === lotId);

/** Does the lot's next task have its lead on site? */
export function lotHasLead(state: GameState, lot: Lot): boolean {
  const task = nextGroundTask(lot);
  if (!task || !taskNeedsLead(task)) return true;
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

/* ---------- Sale track record & developer terms (v1.21) ---------- */

export const subdivisionRecordOf = (state: GameState) =>
  (state.subdivisionRecord ??= { housesSold: 0, housesOccupied: 0, qualitySum: 0, profit: 0 });

/**
 * Developer-stage terms read the subdivision track record (v1.21):
 * a builder who has sold clean houses gets better ground and a
 * better exit. Bounded so it seasons the developer lane, never
 * replaces it.
 */
export function developerTerms(state: GameState): { landMult: number; saleMult: number } {
  const rec = state.subdivisionRecord;
  if (!rec || rec.housesSold === 0) return { landMult: 1, saleMult: 1 };
  const avgQuality = rec.qualitySum / rec.housesSold;
  const landMult = 1 - Math.min(0.12, rec.housesSold * 0.015 + Math.max(0, avgQuality - 80) * 0.001);
  const saleMult = 1 + Math.min(0.06, rec.housesSold * 0.008 + Math.max(0, avgQuality - 80) * 0.0005);
  return { landMult, saleMult };
}

/** Land price for the next subdivision: ground gets dearer each
 * generation, the track record talks it back down. */
export function nextSubdivisionLandCost(state: GameState, baseCost: number): number {
  const generation = (state.subdivision?.generation ?? 0) + 1;
  const escalated = baseCost * Math.pow(1.25, generation - 1);
  return Math.round((escalated * developerTerms(state).landMult) / 100) * 100;
}
