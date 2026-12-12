import { FIRST_NAMES, GCS, SITE_NAMES, INTERVIEW_QUESTIONS, RIVALS, ROLE_INFO, SITE_QUIRKS, SKILLS, TOOL_TIERS, certById, courseById, legacyProjectById, liveTalkById, sponsorById, taskById, toolUpgradeCost, traitById, truckTierDef } from "./content";
import type { CourseDef } from "./content";
import { dayOf, daysToMinutes } from "./clock";
import {
  AGGREGATE_PILE_CAP,
  AGGREGATE_PIT_PRICE,
  aggregateOnOrder,
  aggregatePileOf,
  haulOfferOf,
} from "./materials";
import { createRng } from "./rng";
import { skillLevel, xpForLevel } from "./skills";
import {
  INTERVIEW_GIGS,
  MARGINS,
  REGISTER_CASH,
  REGISTER_HOURS,
  UNION_WAGE_MULT,
  activeCity,
  activeProjects,
  addHistory,
  addRisk,
  adjustGcRep,
  adjustOpinion,
  bumpSignal,
  canAfford,
  canPayGas,
  careerStageOf,
  creditLimitFor,
  contractProjects,
  certValid,
  difficultyOf,
  economyWinDelta,
  ensureProjects,
  estimateCost,
  generateGigs,
  generatePlot,
  generateTenders,
  gigBoardOf,
  gigSlotCap,
  hasHvacLead,
  heldGigs,
  isGigProject,
  gigPayOf,
  gigScopeOf,
  juggleStatsOf,
  labourModelOf,
  ledgerOf,
  legacyOf,
  makeWorker,
  maxProjects,
  newGame,
  personalOf,
  playerLocationOf,
  playerTraitMods,
  projectFromTender,
  projectLocation,
  projectsOf,
  riskOf,
  seasonOf,
  serviceBoardRng,
  servicePostingCap,
  bodyOf,
  tenderBlocker,
  tierOf,
  topUpGigBoard,
  townOf,
  travelQuoteFor,
  truckOf,
  workerLocationOf,
  workerProject,
  wordOfMouthOf,
} from "./state";
import { activeSub, addLog, applyLivePromptOutcome, boardPrice, dugOf, framedOf, inspectedFramedOf, inspectedHungOf, insulatedOf, lumberPrice, maybeUnlock, projectCompletion, projectHung, setPrimaryTrait } from "./sim";
import { roundGrade, roundScore } from "./minigame";
import {
  AEGIS_DEFER_DAYS,
  beginAnchorZone,
  beginExpedition,
  beginFortification,
  beginSealing,
  RESONANT,
  bindWorlds,
  fracture,
  isFractured,
  repairFortifications,
  upgradeResonantTool,
} from "./aegis";
import type { Appetite, AnchorZoneId, FortKind, MusterChoice } from "./types";
import { TRAITS } from "./content";
import {
  assignmentOf,
  ensureMegaProjectsAnnounced,
  focusLabel,
  setActiveProject,
  setAssignment,
  setFocus,
  setTradeTarget,
} from "./offline";
import { PROJECT_DEFS, activeMegaProject, buildableComponent, componentDef, projectOf } from "./industry";
import { delegationOf, policyDef, policyUnlocked } from "./policies";
import { dailyOf, ensureDaily, founderById } from "./founders";
import { stageGateOpen, townStageOf } from "./founding";
import { magnateOf, researchBlocker, techBidBonus, techDef } from "./magnate";
import { HEIRLOOM_MAINTAIN_COST, heirloomDef, heirloomRecord } from "./heirlooms";
import { presentedBeat } from "./story";
import { DEPOSIT_RATE, askingPriceFor, buildNeeds, logQuality } from "./sales";
import {
  GROUND_ORDER,
  GROUND_TASK_INFO,
  GROUND_TASK_OF,
  SUBDIVISION_LAND_COST,
  SUBDIVISION_LOTS,
  SUBDIVISION_MIN_REP,
  groundBlocker,
  lotCuring,
  lotRequired,
  nextGroundTask,
  nextSubdivisionLandCost,
  tradeStageLabel,
} from "./groundwork";
import {
  APPETITE_INFO,
  PLAN_HORIZON_DAYS,
  PLAN_MAX_PINS,
  appetiteForecast,
  autoPlan,
  bindingEarned,
  calendarOf,
  notePlanWork,
  offerChoice,
  pinBufferDays,
  pinLabel,
  planWarnings,
  promoteChoice,
  remainingPhaseTasks,
} from "./calendar";
import { EXPLAINERS, booksOf, dismissHelp } from "./ledger";
import {
  EQUIPMENT,
  breakevenDays,
  conditionLabel,
  gradeLabel,
  gradePriceMult,
  premiumStockOf,
  sellValue,
  serviceCost,
} from "./iron";
import {
  PACKAGE_DEFS,
  SUPPLY_DEFS,
  SUPPLY_LEVEL_COSTS,
  lotPackageBlocker,
  packageFirm,
  packageQuote,
  projectPackageBlocker,
  supplyFlow,
  supplyLeadHours,
  supplyLevel,
  townName,
  townSpec,
} from "./supply";
import type { BreakPolicy, CertId, EquipmentKind, GameState, GigArchetype, GigInfo, GroundTaskId, HelpId, Language, Lifestyle, LiveObjective, Lot, Margin, MaterialGrade, OfflineAssignment, OfflineProjectKind, PackageKind, PackageOrder, PlanPin, PolicyId, Project, Role, SideWorkFocus, SkillId, SubContract, SubPhase, SupplyLineId, TaskId, Tender, ToolTier, TownId, TownViewMode, SiteView, CrewView, TradeComponentId, SoundVolume, TechId, TextScale, TradeId, Worker, HeirloomId } from "./types";

export type ActionResult = { ok: true; message?: string } | { ok: false; reason: string };

const fail = (reason: string): ActionResult => ({ ok: false, reason });

/** Why a worker can't take a task, or null if they can. */
export function taskBlocker(state: GameState, workerId: number, taskId: TaskId): string | null {
  const w = state.workers.find((x) => x.id === workerId);
  if (!w) return "No such worker";
  const task = taskById(taskId);
  if (!task.roles.includes(w.role)) return `${ROLE_INFO[w.role].label}s can't do this`;
  // Groundwork is assigned lot by lot from the City tab (v1.18):
  // trade+stage eligibility lives there, not in the task row.
  if (GROUND_ORDER.some((t) => GROUND_TASK_OF[t] === taskId))
    return "Assign groundwork from the subdivision panel on the City tab";
  if (task.requiresCert && w.certs[task.requiresCert] === undefined)
    return `Locked: needs ${certById(task.requiresCert).name}`;
  // Service sites have no yard to stock from and no hole to dig
  // (v1.14): the client supplies material, the scope is the scope.
  const assigned = workerProject(state, w);
  // HVAC calls are their own scope (v1.26): no furnace work on a
  // board job, and the call itself is the whole job.
  if (taskId === "hvacCall" && !(assigned?.gig?.scope.includes("hvac")))
    return "No HVAC call on this job — furnace work posts to the service board";
  if (assigned && isGigProject(assigned) && (taskId === "stockFloors" || taskId === "excavate"))
    return "No yard work on a service site — the client supplies material";
  // Partial scopes (v1.13, named plainly v1.52.1): a phase the
  // client didn't buy is already done in the counters, so its
  // task would stand dead with no progress and no explanation —
  // Richard's "I can't insulate" on a repair gig. Refuse it with
  // the reason, in the picker label where a phone can read it.
  if (assigned?.gig) {
    const phaseOf: Partial<Record<TaskId, string>> = {
      frameWalls: "framing",
      insulate: "insulation",
      hangWalls: "hang",
      hangCeilings: "hang",
      tape: "tape",
    };
    const phase = phaseOf[taskId];
    if (phase && !gigScopeOf(assigned).includes(phase as never))
      return `${task.label} is not in this job's scope — that phase came done`;
  }
  return null;
}

export function assignTask(state: GameState, workerId: number, taskId: TaskId): ActionResult {
  const blocker = taskBlocker(state, workerId, taskId);
  if (blocker) return fail(blocker);
  const w = state.workers.find((x) => x.id === workerId)!;
  w.task = taskId;
  w.lotId = undefined; // a new task means leaving the lot (v1.18)
  notePlanWork(state, w); // manual hands honour today's pins too (v1.25)
  const req = taskById(taskId).requiresCert;
  if (req && !certValid(w, req, state.time)) {
    return { ok: true, message: `Warning: ${w.name}'s ${certById(req).name} has expired.` };
  }
  return { ok: true };
}

export type MaterialKind = "boards" | "lumber";

/**
 * Order boards or lumber from the supplier. The Order.boards field holds the
 * amount for either material; Order.kind says which. Rush delivery costs
 * 25% more and lands in a quarter of the standard lead time.
 */
/** The one lead-time formula (v1.52.2 QA): orders and the materials
 * card both read it, so the hours shown are the hours applied —
 * ordering skill, site quirk, winter roads and cross-town sourcing
 * included. Aggregate comes from the pit: no quirk, no supply leg. */
export function materialLeadHours(
  state: GameState,
  kind: MaterialKind | "aggregate",
  rush = false,
): number {
  const player = state.workers.find((w) => w.isPlayer);
  const orderingLevel = player ? skillLevel(player, "ordering") : 1;
  const winterHours = seasonOf(state) === "Winter" ? 2 : 0;
  const standard =
    Math.max(4, state.supplier.leadHours - orderingLevel * 0.5) +
    winterHours +
    (kind === "aggregate"
      ? 0
      : (activeProjects(state)[0]?.quirk.extraLeadHours ?? 0) + supplyLeadHours(state, kind));
  return rush ? Math.max(1, Math.ceil(standard / 4)) : standard;
}

export function orderMaterials(
  state: GameState,
  kind: MaterialKind,
  amount: number,
  opts?: { rush?: boolean; grade?: MaterialGrade },
): ActionResult {
  const isLumber = kind === "lumber";
  const grade = opts?.grade ?? "standard";
  const stock = isLumber ? (state.supplier.lumberStock ?? 300) : state.supplier.stock;
  if (amount <= 0) return fail(isLumber ? "Order at least one bundle" : "Order at least one board");
  if (stock < amount)
    return fail(
      isLumber
        ? `Supplier only has ${Math.floor(stock)} bundles of lumber`
        : `Supplier only has ${Math.floor(stock)} boards`,
    );
  // Premium is the scarce shelf (v1.29): its own availability,
  // restocking slower than the common stock. Economy and standard
  // draw the common stock as they always have.
  if (grade === "premium") {
    const premium = premiumStockOf(state);
    const available = isLumber ? premium.lumber : premium.boards;
    if (available < amount)
      return fail(
        `The yard's premium shelf only has ${Math.floor(available)} ${isLumber ? "bundles" : "boards"} — premium restocks slowly. Order standard, or wait.`,
      );
  }
  const player = state.workers.find((w) => w.isPlayer);
  const rush = opts?.rush === true;
  const leadHours = materialLeadHours(state, kind, rush);
  // Grade prices off the same base (scarcity, shortage, tariff and
  // Gord's discount all inside it) — grade is the last multiplier.
  const basePrice = (isLumber ? lumberPrice(state) : boardPrice(state)) * gradePriceMult(grade, kind);
  const unitPrice = rush ? basePrice * 1.25 : basePrice;
  const cost = Math.round(unitPrice * amount);
  if (!canAfford(state, cost)) return fail(`Not enough cash or credit ($${cost.toLocaleString()} needed)`);
  state.cash -= cost;
  if (isLumber) state.supplier.lumberStock = stock - amount;
  else state.supplier.stock -= amount;
  if (grade === "premium") {
    const premium = premiumStockOf(state);
    if (isLumber) premium.lumber -= amount;
    else premium.boards -= amount;
  }
  state.orders.push({
    kind,
    boards: amount,
    arrivesAt: state.time + Math.round(leadHours * 60),
    ...(grade !== "standard" ? { grade } : {}),
  });
  if (player) player.xp.ordering += 15;
  // Gord's ledger (v1.4): the yard remembers its steady customers —
  // every tenth order earns a little goodwill. Rush jobs spend a
  // little of it, at most once a day: the yard runs on planning,
  // and panic is not a plan.
  state.orderCount = (state.orderCount ?? 0) + 1;
  if (state.orderCount % 10 === 0) adjustOpinion(state, "gord", 2, "Steady customer");
  if (rush) {
    const lastRush = [...(ledgerOf(state).gord ?? [])].reverse().find((e) => e.reason === "Another rush job");
    if (!lastRush || lastRush.day < dayOf(state.time)) {
      adjustOpinion(state, "gord", -1, "Another rush job");
    }
  }
  const noun = isLumber ? `${amount} bundles of lumber` : `${amount} boards`;
  const gradeNote = grade !== "standard" ? `${gradeLabel(grade).toLowerCase()} ` : "";
  return {
    ok: true,
    message: rush
      ? `${gradeNote}${noun} ordered for $${cost.toLocaleString()}, rush delivery in ~${Math.round(leadHours)} h.`
      : `${gradeNote}${noun} ordered for $${cost.toLocaleString()}, arriving in ${Math.round(leadHours)} h.`,
  };
}

/* ---------- Material Gains (v1.51): aggregate & haul ---------- */

/**
 * Order aggregate loads from the pit at the posted price. Same lead
 * shape as Gord's yard (ordering skill, winter roads), rush at +25%
 * for a quarter of the lead. The pile caps at 30 loads counting what
 * is already on order — a full pile stops the meter.
 */
export function orderAggregate(
  state: GameState,
  loads: number,
  opts?: { rush?: boolean },
): ActionResult {
  if (careerStageOf(state) !== "owner")
    return fail("Register the business first — the pit deals with firms.");
  if (loads <= 0) return fail("Order at least one load");
  const room = AGGREGATE_PILE_CAP - aggregatePileOf(state) - aggregateOnOrder(state);
  if (room <= 0)
    return fail(`The aggregate pile is full at ${AGGREGATE_PILE_CAP} loads — draw it down first.`);
  const amount = Math.min(loads, Math.floor(room));
  const player = state.workers.find((w) => w.isPlayer);
  const rush = opts?.rush === true;
  const leadHours = materialLeadHours(state, "aggregate", rush);
  const cost = Math.round(amount * AGGREGATE_PIT_PRICE * (rush ? 1.25 : 1));
  if (!canAfford(state, cost)) return fail(`Not enough cash or credit ($${cost.toLocaleString()} needed)`);
  state.cash -= cost;
  state.orders.push({ kind: "aggregate", boards: amount, arrivesAt: state.time + Math.round(leadHours * 60) });
  const stats = (state.aggregateStats ??= { bought: 0, kept: 0, drawnLoads: 0, saved: 0 });
  stats.bought += amount;
  if (player) player.xp.ordering += 15;
  return {
    ok: true,
    message: `${amount} load${amount === 1 ? "" : "s"} of aggregate ordered from the pit for $${cost.toLocaleString()}${rush ? ", rush" : ""} — arriving in ~${Math.round(leadHours)} h. Backfill and pours draw the pile before they bill.`,
  };
}

/** Keep clean excavation excess as aggregate instead of selling it. */
export function setKeepExcessFill(state: GameState, keep: boolean): ActionResult {
  state.keepExcessFill = keep ? true : undefined;
  return {
    ok: true,
    message: keep
      ? "Excess clean fill will be kept as aggregate loads instead of sold."
      : "Excess clean fill will be sold as before.",
  };
}

/**
 * Accept today's town haul posting (piece work, phase 0): the truck
 * runs loads during shift hours, paid per load as each lands, gas
 * charged per load. One posting a day, one job at a time.
 */
export function acceptHaul(state: GameState): ActionResult {
  if (careerStageOf(state) !== "owner")
    return fail("Town haul contracts go to registered firms.");
  if (state.haulJob) return fail("A haul contract is already running — finish it first.");
  const today = dayOf(state.time);
  if (state.lastHaulDay === today) return fail("Today's haul posting is taken — a new one posts tomorrow.");
  const offer = haulOfferOf(state);
  state.haulJob = {
    label: offer.label,
    loadsTotal: offer.loads,
    loadsDone: 0,
    progressMinutes: 0,
    payPerLoad: offer.payPerLoad,
    acceptedDay: today,
    deadlineDay: today + offer.promiseDays,
  };
  state.lastHaulDay = today;
  return {
    ok: true,
    message: `Haul contract accepted: ${offer.label} — ${offer.loads} loads at $${offer.payPerLoad}/load piece rate, done by end of day ${today + offer.promiseDays}. The truck runs it during shift hours.`,
  };
}

/* ---------- Iron & Grades (v1.29): fleet actions ---------- */

/** Buy a machine instead of renting it by the shift-day. Capital
 * can draw the credit line like any purchase; the panel shows the
 * breakeven before committing. Owner stage only — a labourer
 * moonlighting doesn't own a pump truck. */
export function buyEquipment(state: GameState, kind: EquipmentKind): ActionResult {
  if (careerStageOf(state) !== "owner")
    return fail("Register the business first — iron is an owner's decision.");
  const def = EQUIPMENT[kind];
  if (!canAfford(state, def.buyPrice))
    return fail(`Not enough cash or credit ($${def.buyPrice.toLocaleString()} needed for the ${def.label.toLowerCase()})`);
  state.cash -= def.buyPrice;
  state.fleet ??= { units: [] };
  const unit = {
    id: state.nextId++,
    kind,
    condition: 100,
    site: "yard",
    boughtDay: dayOf(state.time),
    hoursWorked: 0,
  };
  state.fleet.units.push(unit);
  addHistory(state, { kind: "milestone", text: `Bought a ${def.label.toLowerCase()} for $${def.buyPrice.toLocaleString()}.` });
  addLog(state, {
    kind: "money",
    title: `${def.label} bought`,
    body: `Your own ${def.label.toLowerCase()} stands in the yard — $${def.buyPrice.toLocaleString()} of iron. It beats the $${def.headlineRentPerDay}/day rental after ~${breakevenDays(kind)} worked days, needs ${def.operatorLabel}, and wears like everything that works.`,
  });
  return { ok: true, message: `${def.label} bought for $${def.buyPrice.toLocaleString()}. It dispatches itself to work that needs it.` };
}

/** Service a unit: condition to 100, a day in the shop. */
export function serviceEquipment(state: GameState, unitId: number): ActionResult {
  const unit = state.fleet?.units.find((u) => u.id === unitId);
  if (!unit) return fail("No such machine.");
  const def = EQUIPMENT[unit.kind];
  if (unit.condition >= 99) return fail(`The ${def.label.toLowerCase()} is already sound — nothing to service.`);
  const cost = serviceCost(unit);
  if (!canAfford(state, cost)) return fail(`Not enough cash or credit ($${cost.toLocaleString()} needed)`);
  state.cash -= cost;
  unit.condition = 100;
  unit.warnedAt = undefined;
  unit.downUntil = Math.max(unit.downUntil ?? 0, state.time + 1440);
  unit.site = "yard";
  unit.transitUntil = undefined;
  addLog(state, {
    kind: "info",
    title: `${def.label} serviced`,
    body: `The ${def.label.toLowerCase()} got a full service for $${cost.toLocaleString()} — condition back to 100%, back on site tomorrow.`,
  });
  return { ok: true, message: `${def.label} serviced for $${cost.toLocaleString()} — condition 100%, back tomorrow.` };
}

/** Sell a unit at condition-scaled value. */
export function sellEquipment(state: GameState, unitId: number): ActionResult {
  const units = state.fleet?.units;
  const idx = units?.findIndex((u) => u.id === unitId) ?? -1;
  if (!units || idx < 0) return fail("No such machine.");
  const unit = units[idx];
  const def = EQUIPMENT[unit.kind];
  const value = sellValue(unit);
  units.splice(idx, 1);
  state.cash += value;
  addLog(state, {
    kind: "money",
    title: `${def.label} sold`,
    body: `The ${def.label.toLowerCase()} (${conditionLabel(unit.condition)}, ${Math.round(unit.hoursWorked)} worked hours) sold for $${value.toLocaleString()}. Renting covers that work again.`,
  });
  return { ok: true, message: `${def.label} sold for $${value.toLocaleString()}.` };
}

/** Set the grade of lot consumables (pipe, shingle, fixtures)
 * bought as a lot's work accrues. */
export function setLotMaterialGrade(state: GameState, lotId: string, grade: MaterialGrade): ActionResult {
  const lot = state.subdivision?.lots.find((l) => l.id === lotId);
  if (!lot) return fail("No such lot.");
  if (!["economy", "standard", "premium"].includes(grade)) return fail("Unknown grade.");
  lot.materialGrade = grade === "standard" ? undefined : grade;
  return {
    ok: true,
    message: `Lot ${lot.number} consumables: ${gradeLabel(grade).toLowerCase()} grade from here on.`,
  };
}

/* ---------- The Supply Web (v1.30): links & packages ---------- */

/**
 * Build (or deepen) a supply link into a town's specialization:
 * yard → depot → siding. Owner stage; capital can draw the credit
 * line like iron. The town's score comes from what stands there —
 * investing in a line a town hasn't grown moves little, and the
 * panel says so before committing.
 */
export function investSupply(state: GameState, town: TownId, line: SupplyLineId): ActionResult {
  if (careerStageOf(state) !== "owner")
    return fail("Register the business first — supply links are an owner's decision.");
  const def = SUPPLY_DEFS[line];
  if (!def || !["halston", "portsable"].includes(town)) return fail("No such supply line.");
  const level = supplyLevel(state, town, line);
  if (level >= 3) return fail(`The ${def.linkNames[2].toLowerCase()} in ${townName(town)} is as deep as it goes.`);
  const cost = SUPPLY_LEVEL_COSTS[level];
  if (!canAfford(state, cost))
    return fail(`Not enough cash or credit ($${cost.toLocaleString()} needed for the ${def.linkNames[level].toLowerCase()})`);
  state.cash -= cost;
  state.supply ??= {};
  state.supply.investments ??= {};
  state.supply.investments[town] ??= {};
  state.supply.investments[town]![line] = level + 1;
  const score = townSpec(state, town)[line];
  const flow = supplyFlow(state, line);
  addHistory(state, {
    kind: "milestone",
    text: `Built the ${def.linkNames[level].toLowerCase()} in ${townName(town)} (${def.label.toLowerCase()} link, level ${level + 1}).`,
  });
  addLog(state, {
    kind: "money",
    title: `${def.linkNames[level]} built — ${townName(town)}`,
    body: `$${cost.toLocaleString()} of yard, roof and road. ${townName(town)}'s ${def.label.toLowerCase()} specialization reads ${score}/100 from what stands there; the link now moves ${Math.round(flow.flow * 100)}% of that strength into ${townName(townOf(state))}${flow.remote ? " across the road — transport eats its share, and orders run ~4 h longer until a siding (level 3) kills the wait" : ""}. Upkeep $${3 * (level + 1)}/day. ${level === 0 ? def.flavour : ""}`,
  });
  return {
    ok: true,
    message: `${def.linkNames[level]} built in ${townName(town)} for $${cost.toLocaleString()}. ${def.label} flow into ${townName(townOf(state))}: ${Math.round(flow.flow * 100)}%.`,
  };
}

const makePackage = (
  state: GameState,
  kind: PackageKind,
  firmId: string,
  areaSqFt: number,
  lot: boolean,
): PackageOrder | null => {
  const firm = packageFirm(kind, firmId);
  if (!firm) return null;
  const { price, deposit } = packageQuote(kind, firm, areaSqFt, lot);
  return {
    kind,
    firm: firm.name,
    reliability: firm.reliability,
    price,
    depositPaid: deposit,
    orderedDay: dayOf(state.time),
    arriveDay: dayOf(state.time) + firm.leadDays,
    installDaysLeft: firm.installDays,
    state: "ordered",
  };
};

/**
 * Order a masonry/glazing package for a subdivision house from a
 * named specialist firm. 40% deposit now, balance on install;
 * the full price counts into the lot's invested. Brick and glass
 * price into the sale when they land clean.
 */
export function orderLotPackage(
  state: GameState,
  lotId: string,
  kind: PackageKind,
  firmId: string,
): ActionResult {
  const lot = state.subdivision?.lots.find((l) => l.id === lotId);
  if (!lot) return fail("No such lot.");
  const blocker = lotPackageBlocker(state, lot, kind);
  if (blocker) return fail(blocker);
  const pkg = makePackage(state, kind, firmId, lot.footprintSqFt, true);
  if (!pkg) return fail("No such firm.");
  if (!canAfford(state, pkg.depositPaid))
    return fail(`Not enough cash or credit ($${pkg.depositPaid.toLocaleString()} deposit needed)`);
  state.cash -= pkg.depositPaid;
  lot.invested += pkg.price;
  (lot.packages ??= []).push(pkg);
  state.supply ??= {};
  state.supply.packageSpend = (state.supply.packageSpend ?? 0) + pkg.depositPaid;
  const def = PACKAGE_DEFS[kind];
  addLog(state, {
    kind: "info",
    title: `${def.label} ordered — Lot ${lot.number}`,
    body: `${pkg.firm} takes the ${def.label.toLowerCase()} on Lot ${lot.number}: $${pkg.price.toLocaleString()} all-in, $${pkg.depositPaid.toLocaleString()} deposit paid, crew lands day ${pkg.arriveDay}, balance on completion. Installed clean it prices +${Math.round((def.saleMult - 1) * 1000) / 10}% into the sale.${kind === "masonry" ? " Mortar waits on weather — rain and deep cold hold the install clock." : ""}`,
  });
  return {
    ok: true,
    message: `${def.label} ordered from ${pkg.firm} for Lot ${lot.number} — $${pkg.price.toLocaleString()}, crew lands day ${pkg.arriveDay}.`,
  };
}

/**
 * Order a masonry/glazing package on a commercial contract. The
 * owner pays an upgrade allowance when it lands before completion;
 * land it after and the lesson is the only payment.
 */
export function orderProjectPackage(
  state: GameState,
  projectId: string,
  kind: PackageKind,
  firmId: string,
): ActionResult {
  const p = projectsOf(state).find((x) => x.id === projectId);
  if (!p) return fail("No such project.");
  const blocker = projectPackageBlocker(state, p, kind);
  if (blocker) return fail(blocker);
  const pkg = makePackage(state, kind, firmId, p.totalSqFt, false);
  if (!pkg) return fail("No such firm.");
  if (!canAfford(state, pkg.depositPaid))
    return fail(`Not enough cash or credit ($${pkg.depositPaid.toLocaleString()} deposit needed)`);
  state.cash -= pkg.depositPaid;
  (p.packages ??= []).push(pkg);
  state.supply ??= {};
  state.supply.packageSpend = (state.supply.packageSpend ?? 0) + pkg.depositPaid;
  const def = PACKAGE_DEFS[kind];
  addLog(state, {
    kind: "info",
    title: `${def.label} ordered — ${p.name}`,
    body: `${pkg.firm} takes the ${def.label.toLowerCase()} on ${p.name}: $${pkg.price.toLocaleString()} all-in, $${pkg.depositPaid.toLocaleString()} deposit paid, crew lands day ${pkg.arriveDay}. Installed before completion, the owner pays a ${Math.round(def.contractBonus * 1000) / 10}% upgrade allowance on the contract.`,
  });
  return {
    ok: true,
    message: `${def.label} ordered from ${pkg.firm} for ${p.name} — $${pkg.price.toLocaleString()}, crew lands day ${pkg.arriveDay}.`,
  };
}

/** Boards-only wrapper kept for existing callers and tests. */
export function orderBoards(state: GameState, boards: number, opts?: { rush?: boolean }): ActionResult {
  return orderMaterials(state, "boards", boards, opts);
}

const round2 = (n: number): number => Math.round(n * 100) / 100;

/** One day's pay up front, at the wage your labour model pays. */
export const hireCost = (role: Role, state?: GameState): number =>
  Math.round(ROLE_INFO[role].wage * (state && labourModelOf(state) === "union" ? UNION_WAGE_MULT : 1) * 8);

export function hire(state: GameState, role: Role): ActionResult {
  if (role === "pm" && tierOf(state).minRep < 5)
    return fail("Reach Small contractor (reputation 5) to hire a project manager.");
  const cost = hireCost(role, state);
  if (!canAfford(state, cost)) return fail(`Not enough cash or credit ($${cost} needed to hire)`);
  const rng = createRng(state.rngState || state.seed);
  const used = new Set(state.workers.map((w) => w.name));
  const pool = FIRST_NAMES.filter((n) => !used.has(n));
  const name = pool.length ? rng.pick(pool) : `Worker ${state.nextId}`;
  const trait = rng.pick(TRAITS).id;
  const w = makeWorker(state.nextId++, name, role, trait, { time: state.time, loyalty: 55 + rng.int(0, 29) });
  // New hires arrive as who they are (v1.18): an apprentice plumber
  // is a plumber from day one, even before plumbing scopes exist.
  // Deterministic hash, not the sim stream — hiring must not
  // reshuffle inspections downstream. Labourers stay undecided:
  // they are earning hours toward choosing.
  if (role !== "labourer" && role !== "pm") {
    const roll = (w.id * 2654435761 + name.length * 40503) % 100;
    const arrived: TradeId =
      roll < 22 ? "drywall" : roll < 38 ? "framing" : roll < 48 ? "insulation" :
      roll < 57 ? "plumbing" : roll < 66 ? "electrical" : roll < 71 ? "excavation" :
      roll < 74 ? "surveying" : roll < 79 ? "concrete" : roll < 84 ? "painting" :
      roll < 88 ? "cabinetry" : roll < 92 ? "roofing" : roll < 95 ? "hvac" : "general";
    w.trade = arrived;
    // Their trade's skill arrives with them where the skill exists.
    const lvl = ROLE_INFO[role].baseLevel;
    if (arrived === "excavation") w.xp.excavation = Math.max(w.xp.excavation, xpForLevel(Math.max(1, lvl - 2)));
    if (arrived === "surveying") w.xp.surveying = Math.max(w.xp.surveying, xpForLevel(Math.max(1, lvl - 2)));
    if (arrived === "framing") w.xp.framing = Math.max(w.xp.framing, xpForLevel(lvl));
    if (arrived === "insulation") w.xp.insulation = Math.max(w.xp.insulation, xpForLevel(lvl));
    if (arrived === "plumbing") w.xp.plumbing = Math.max(w.xp.plumbing, xpForLevel(lvl));
    if (arrived === "electrical") w.xp.electrical = Math.max(w.xp.electrical, xpForLevel(lvl));
    if (arrived === "concrete") {
      w.xp.forming = Math.max(w.xp.forming, xpForLevel(lvl));
      w.xp.pouring = Math.max(w.xp.pouring, xpForLevel(Math.max(1, lvl - 1)));
    }
    if (arrived === "painting") w.xp.painting = Math.max(w.xp.painting, xpForLevel(lvl));
    if (arrived === "roofing") w.xp.roofing = Math.max(w.xp.roofing, xpForLevel(lvl));
    if (arrived === "hvac") w.xp.hvac = Math.max(w.xp.hvac, xpForLevel(lvl));
    if (arrived === "cabinetry") {
      w.xp.cabinetry = Math.max(w.xp.cabinetry, xpForLevel(lvl));
      w.xp.finishing = Math.max(w.xp.finishing, xpForLevel(Math.max(1, lvl - 1)));
    }
  }
  // Union shops pay the union rate from day one.
  if (labourModelOf(state) === "union") w.wagePerHour = round2(ROLE_INFO[role].wage * UNION_WAGE_MULT);
  // Better crews join reputable companies: experienced hands come with real field XP.
  if (state.reputation >= 5) {
    w.xp.boardHanging += xpForLevel(4);
    w.xp.taping += xpForLevel(4);
  }
  // Some hires arrive with a card that's close to expiring. Check their files.
  if (w.certs.workingAtHeights !== undefined && rng.chance(0.3)) {
    w.certs.workingAtHeights = Math.ceil(state.time / 1440) + rng.int(2, 20);
  }
  // In Act II a new hire's set trait resonates on arrival —
  // the air does it, the way it did for everyone else.
  if (isFractured(state)) w.resonant = RESONANT[w.trait].id;
  state.rngState = rng.state();
  state.cash -= cost;
  state.workers.push(w);
  // Character signal (v1.6): growing the crew grows the network.
  bumpSignal(state, "networker", 1);
  addHistory(state, { kind: "hire", text: `${w.name} (${tradeStageLabel(w)}) joined the crew` });
  const player = state.workers.find((x) => x.isPlayer);
  if (player) player.xp.hiring += 20;
  addLog(state, {
    kind: "info",
    title: "New hire",
    body: `${w.name} joins as ${ROLE_INFO[role].label.toLowerCase()} (${traitById(trait).label.toLowerCase()}).`,
  });
  return { ok: true, message: `${w.name} hired.` };
}

/** Field skills the Red Seal exam examines, combined (v1.8). */
export const RED_SEAL_FIELD_SKILLS: SkillId[] = ["framing", "boardHanging", "taping", "insulation"];
/** Combined field-skill levels the Red Seal exam demands. */
export const RED_SEAL_FIELD_MIN = 24;

/**
 * Why a worker can't yet sit the Red Seal exam, or null when they
 * can (v1.8). The endorsement sits on top of a certificate of
 * qualification — an expired card doesn't count — and the exam
 * presumes real field depth across the four board skills. The
 * training UI shows the same blocker text, so the refusal never
 * comes as a surprise.
 */
export function redSealBlocker(state: GameState, w: Worker): string | null {
  if (!certValid(w, "tradeCert", state.time))
    return `${w.name} needs a valid Trade Certificate before the Red Seal exam — the endorsement sits on top of the certificate.`;
  const combined = RED_SEAL_FIELD_SKILLS.reduce((sum, s) => sum + skillLevel(w, s), 0);
  if (combined < RED_SEAL_FIELD_MIN)
    return `The Red Seal exam needs field skills of ${RED_SEAL_FIELD_MIN}+ combined (framing, hanging, taping, insulation) — ${w.name} is at ${combined}.`;
  return null;
}

export function train(state: GameState, workerId: number, certId: CertId): ActionResult {
  const w = state.workers.find((x) => x.id === workerId);
  if (!w) return fail("No such worker");
  if (w.trainingUntil !== undefined && w.trainingUntil > state.time) return fail(`${w.name} is already in training`);
  if (w.injuredUntil !== undefined && w.injuredUntil > state.time) return fail(`${w.name} is injured — training waits for the all-clear.`);
  if (workerTravelling(state, w)) return fail(`${w.name} is on the road — training starts from a standstill.`);
  if (w.expeditionUntil !== undefined && w.expeditionUntil > state.time) return fail(`${w.name} is beyond the Gate — training waits for their return.`);
  const def = certById(certId);
  if (certValid(w, certId, state.time) && def.validityDays === Infinity) return fail("Already certified");
  // Renewals open inside 30 days of expiry (v1.52.2) — re-buying a
  // valid card was a loyalty/risk farm at $60 a pop.
  const expiry = w.certs[certId];
  if (expiry !== undefined && expiry !== Infinity && expiry - dayOf(state.time) > 30)
    return fail(`${w.name}'s ${def.name} is valid for ${expiry - dayOf(state.time)} more days — renewals open inside 30 days of expiry.`);
  if (certId === "tradeCert" && w.role === "labourer") return fail("Labourers need an apprenticeship first");
  if (certId === "redSeal") {
    const blocker = redSealBlocker(state, w);
    if (blocker) return fail(blocker);
  }
  if (!canAfford(state, def.cost)) return fail(`Not enough cash or credit ($${def.cost} needed for training)`);
  state.cash -= def.cost;
  // Character signal (v1.6): sending anyone for training is the
  // skill-oriented habit — and it retires the Old school call.
  bumpSignal(state, "skillOriented", 2);
  state.trainedEver = true;
  // The card lands on completion (v1.52.2), not enrolment — a
  // Red Seal's bid bonus during the 120h course was unearned.
  w.trainingUntil = state.time + Math.round(def.hours * 60);
  w.trainingCert = certId;
  maybeUnlock(state, "heights");
  // Bev's ledger (v1.4): a mentor notices a firm that trains its
  // people — at most once a week. She has seen the other kind too.
  const lastInvest = [...(ledgerOf(state).bev ?? [])].reverse().find((e) => e.reason === "Invests in the crew");
  if (!lastInvest || dayOf(state.time) - lastInvest.day > 6) {
    adjustOpinion(state, "bev", 1, "Invests in the crew");
  }
  return { ok: true, message: `${w.name} is off the crew for ${def.hours} h of ${def.name}.` };
}

export function winChance(state: GameState, margin: Margin): number {
  const player = state.workers.find((w) => w.isPlayer);
  const bidding = player ? skillLevel(player, "bidding") : 1;
  const bonus = player ? playerTraitMods(state).bidBonus : 0;
  // The economy leans on every bid (v1.3): in a boom every tender is
  // contested; in a slowdown owners take what they can get.
  const c =
    MARGINS[margin].winChance + state.reputation * 0.01 + bidding * 0.004 + bonus + economyWinDelta(state);
  return Math.max(0.05, Math.min(0.95, c));
}

/**
 * The true win chance for a specific tender: the display number from
 * winChance, plus the player's Negotiation skill and the difficulty's
 * flat adjustment, minus the rival pressure on this tender. This is the
 * single source submitBid rolls against; the Bids page stays
 * approximate (it can't know the pressure precisely either).
 */
export function bidWinChance(state: GameState, tender: Tender, margin: Margin): number {
  const player = state.workers.find((w) => w.isPlayer);
  const negotiation = player ? skillLevel(player, "negotiation") : 1;
  let c =
    winChance(state, margin) +
    negotiation * 0.002 +
    difficultyOf(state).winChanceDelta -
    (tender.rivalPressure ?? 0);
  // COR holders (v1.4) bid gated work against a much shorter
  // shortlist — most firms can't bid it at all.
  if (tender.requiresCor && state.corCertified) c += 0.04;
  // A Red Seal player (v1.8) carries the interprovincial standard
  // into every room: GCs know the work will be done right, and the
  // endorsement pulls envelopes up the pile on all work, gated
  // or not.
  if (player && certValid(player, "redSeal", state.time)) c += 0.03;
  // Digital models (v1.27): quantities read off the coordinated
  // model — the number bid is the building priced.
  c += techBidBonus(state);
  return Math.max(0.05, Math.min(0.95, c));
}

/**
 * Upgrade a worker's tool kit one tier. Tools are bought, never gambled:
 * the price is the price, and the productivity gain (see TOOL_TIERS)
 * starts with the next shift.
 */
export function buyTools(state: GameState, workerId: number): ActionResult {
  const w = state.workers.find((x) => x.id === workerId);
  if (!w) return fail("No such worker");
  const tier = w.toolTier ?? 0;
  if (tier >= 2) return fail(`${w.name} already runs a premium kit.`);
  const cost = toolUpgradeCost(tier);
  if (!canAfford(state, cost)) return fail(`Not enough cash or credit ($${cost.toLocaleString()} needed for tools)`);
  state.cash -= cost;
  w.toolTier = (tier + 1) as ToolTier;
  addLog(state, {
    kind: "info",
    title: "Tools upgraded",
    body: `${w.name} is running a ${TOOL_TIERS[tier + 1].name.toLowerCase()} now. Output up, excuses down.`,
  });
  return { ok: true, message: `${w.name}: ${TOOL_TIERS[tier + 1].name} ($${cost.toLocaleString()}).` };
}

export function submitBid(state: GameState, tenderId: number, margin: Margin): ActionResult {
  if (careerStageOf(state) === "labourer")
    return fail("You're freelancing — register a business to bid on tenders.");
  // The Founding (v1.24): no GC plan room until the town is a Town.
  if (!stageGateOpen(state, "town"))
    return fail("No plan room yet — the GCs come when the settlement is a Town. Founder dailies and the service board carry the young town.");
  // Service gigs are their own lane (v1.14, ruling 5): only GC
  // contracts eat project slots.
  const running = contractProjects(state).length;
  const limit = maxProjects(state);
  if (running >= limit)
    return fail(
      `You're running ${running} contracts — your limit as ${tierOf(state).name} is ${limit}. Finish one, grow reputation, or hire a project manager. (Service gigs don't eat contract slots.)`,
    );
  const tender = state.tenders.find((t) => t.id === tenderId);
  if (!tender) return fail("That tender has closed");
  // Character signal (v1.6): how you price is who you're becoming —
  // tightest pricing shouts money, the rest still leans that way.
  bumpSignal(state, "moneyMotivated", margin === "tight" ? 2 : 1);
  // Out-of-reach gating (v1.52.2): the card's chip is the law —
  // COR, size cap and GC standing all refuse here, named.
  const blocker = tenderBlocker(state, tender);
  if (blocker) return fail(blocker);
  const rng = createRng(state.rngState || state.seed);
  const chance = bidWinChance(state, tender, margin);
  const won = rng.chance(chance);
  const player = state.workers.find((w) => w.isPlayer);
  if (player) {
    player.xp.bidding += 30;
    player.xp.estimating += 20;
  }
  state.tenders = state.tenders.filter((t) => t.id !== tenderId);
  if (!won) {
    const winner = rng.pick(RIVALS);
    state.rngState = rng.state();
    if (!state.rivalWins) state.rivalWins = {};
    state.rivalWins[winner.name] = (state.rivalWins[winner.name] ?? 0) + 1;
    // Brent's ledger (v1.4): losing to QuickHang personally is the
    // one defeat he savours.
    if (winner.name === "QuickHang Bros") adjustOpinion(state, "brent", 3, "Beat you to a job");
    addLog(state, { kind: "warn", title: "Bid lost", body: `${tender.name} went to ${winner.name}.` });
    return {
      ok: true,
      message: winner.taunt
        ? `Lost to ${winner.name} — ${winner.taunt}. Try another tender.`
        : `Lost to ${winner.name}. Try another tender.`,
    };
  }
  state.rngState = rng.state();
  const marginBonus = player ? playerTraitMods(state).marginBonus : 0;
  const value = tender.estimatedCost * (1 + MARGINS[margin].markup + marginBonus);
  const project = projectFromTender(state, tender, value);
  ensureProjects(state).push(project);
  // Brent's ledger (v1.4): taking a job he had circled — a tender
  // under real rival pressure — is remembered at QuickHang.
  if ((tender.rivalPressure ?? 0) >= 0.12) adjustOpinion(state, "brent", -3, "You took a job he wanted");
  // The owner personally oversees the newest job — unless they're
  // standing on (or driving to) a service gig: one body, one site,
  // and a won tender doesn't teleport anyone (v1.14).
  if (player && !player.travel && !state.travel) {
    const standing = projectsOf(state).find((x) => x.id === workerLocationOf(state, player).projectId);
    const assigned = workerProject(state, player);
    if (!standing?.solo && !assigned?.solo) {
      player.projectId = project.id;
      player.siteId = project.id;
      state.playerSiteId = project.id;
    }
  }
  addLog(state, {
    kind: "money",
    title: "Contract won",
    body: `${tender.name} at $${project.contractValue.toLocaleString()}. Site: ${tender.quirk.label.toLowerCase()}.`,
  });
  return { ok: true, message: "Contract won!" };
}

/** Boreholes before you bid: what a geotechnical report costs. */
export const INVESTIGATE_COST = 350;

/**
 * Investigate a tender's plot: drill the boreholes, read the soil,
 * find the water. The ground stops being a rumour — its cost factor
 * was already in the estimate; now you know WHY, and the unforeseen-
 * conditions event can no longer ambush this project.
 */
export function investigatePlot(state: GameState, tenderId: number): ActionResult {
  const tender = state.tenders.find((t) => t.id === tenderId);
  if (!tender) return fail("That tender has closed");
  if (!tender.plot) return fail("There's no plot to investigate on this one.");
  if (tender.plot.investigated) return fail("Already investigated — the report's on file.");
  if (!canAfford(state, INVESTIGATE_COST))
    return fail(`Not enough cash or credit ($${INVESTIGATE_COST} needed for boreholes)`);
  state.cash -= INVESTIGATE_COST;
  tender.plot.investigated = true;
  return { ok: true, message: "Boreholes drilled. The plot has no secrets left." };
}

/**
 * Answer a pending integrity choice (v1.1). The clean option is never
 * punished and the dirty one is never free — it bills later, with
 * interest, through the hidden risk score and the sim's daily
 * discovery rolls.
 */
export function resolveChoice(state: GameState, choiceId: string, optionId: string): ActionResult {
  const choice = state.pendingChoice;
  if (!choice || choice.id !== choiceId) return fail("No decision is waiting.");
  if (!choice.options.some((o) => o.id === optionId)) return fail("That isn't one of the options.");
  state.pendingChoice = null;
  promoteChoice(state); // v1.52: the next queued decision opens; the clock stays paused
  if (choice.id === "retire") {
    // Handled before any rng is drawn: retiring replaces the whole
    // state, stream and all.
    if (optionId === "confirm") {
      retireCompany(state);
      return {
        ok: true,
        message: `Retired. The legacy is banked, and ${state.companyName} starts again — same name, wiser hands.`,
      };
    }
    return { ok: true, message: "Not yet. The tools stay out of the box a while longer." };
  }
  if (choice.id === "aegisTurn") {
    // The Turn (v1.40): permanent, opt-in, deferrable forever.
    // Handled before any rng is drawn — the Fracturing is
    // authored, not rolled.
    const today = dayOf(state.time);
    if (optionId === "defer") {
      state.aegis = { ...(state.aegis ?? {}), deferUntilDay: today + AEGIS_DEFER_DAYS };
      addLog(state, {
        kind: "info",
        title: "Not yet",
        body: "Bev nods like she expected it. \"The calm's worth keeping,\" she says. \"I'll ask again when the sky does.\" Nothing changes. The work goes on as it always has.",
      });
      return { ok: true, message: "Not yet. The calm holds, and the question will return in 30 days." };
    }
    for (const ev of fracture(state, today)) {
      if (ev.legacy) state.legacyScore = legacyOf(state) + ev.legacy;
      if (ev.history) addHistory(state, { kind: "milestone", text: ev.history });
      addLog(state, { kind: ev.kind, title: ev.title, body: ev.body });
    }
    return {
      ok: true,
      message: "The sky breaks. The towns are bastions now, and everything you built is the defence.",
    };
  }
  if (choice.id === "aegisMuster") {
    const f = state.aegis?.forecast;
    if (f && (optionId === "hold" || optionId === "evacuate" || optionId === "overload")) {
      f.muster = optionId as MusterChoice;
      const line =
        optionId === "hold"
          ? "Everyone stands. Bev reads the list twice."
          : optionId === "evacuate"
            ? "Nobody stands. The outer works are given up before they're taken."
            : "The pylons will burn bright. Gord crosses himself, then checks the salvage ledger.";
      addLog(state, { kind: "warn", title: "The muster is set", body: line });
      return { ok: true, message: line };
    }
    return fail("No breach is gathering.");
  }
  if (choice.id === "aegisBinding") {
    // The Binding (v1.42): permanent, deferrable, authored.
    const today = dayOf(state.time);
    if (optionId === "defer") {
      state.aegis = { ...(state.aegis ?? {}), bindingDeferUntilDay: today + AEGIS_DEFER_DAYS };
      addLog(state, {
        kind: "info",
        title: "Not yet",
        body: "Bev closes the ledger. \"Weather can wait,\" she says. \"We'll keep sealing, and I'll ask again when the sky does.\" The rifts remain what they are — for now.",
      });
      return { ok: true, message: "Not yet. The wound still gets watched, and the question returns in 30 days." };
    }
    for (const ev of bindWorlds(state, today)) {
      if (ev.legacy) state.legacyScore = legacyOf(state) + ev.legacy;
      if (ev.history) addHistory(state, { kind: "milestone", text: ev.history });
      addLog(state, { kind: ev.kind, title: ev.title, body: ev.body });
    }
    return { ok: true, message: "The Binding holds. The Rift is weather now — build around it." };
  }
  const rng = createRng(state.rngState || state.seed);
  const finish = (message: string): ActionResult => {
    state.rngState = rng.state();
    return { ok: true, message };
  };

  if (choice.id === "bribe" && optionId === "pay") {
    state.cash -= 300;
    addRisk(state, 15);
    // Character signal (v1.6): a bribe is money talking.
    bumpSignal(state, "moneyMotivated", 3);
    state.bribeRiskDay = dayOf(state.time);
    // The re-inspection jumps the queue: the earliest booked
    // inspection is due now and resolves on the next advance.
    const pending = activeProjects(state)
      .filter((p) => p.inspectionDueAt !== undefined)
      .sort((a, b) => (a.inspectionDueAt ?? 0) - (b.inspectionDueAt ?? 0))[0];
    if (pending) pending.inspectionDueAt = state.time;
    return finish("Paid. The inspector will be there today — and the receipt, such as it is, exists only in your head.");
  }
  if (choice.id === "bribe" && optionId === "refuse") {
    // Character signal (v1.6): refusing a bribe is the safety-
    // minded habit — rules over queue-jumping.
    bumpSignal(state, "safetyMinded", 2);
    // A quarter of the time, word of the refusal travels well.
    const act = activeProjects(state).filter((p) => p.gcId !== undefined);
    if (act.length > 0 && rng.chance(0.25)) {
      const p = rng.pick(act);
      adjustGcRep(state, p.gcId, 1);
      addLog(state, {
        kind: "info",
        title: "A quiet word",
        body: `You refused the clerk's offer. Word travels: ${p.gcName ?? "the GC"} heard you refused — honesty noticed. Reputation +1.`,
      });
      return finish("Refused. The wait stands — and someone noticed.");
    }
    addLog(state, {
      kind: "info",
      title: "A quiet word",
      body: "You refused the clerk's offer and kept your place in the queue.",
    });
    return finish("Refused. We wait our turn.");
  }
  if (choice.id === "dumping" && optionId === "proper") {
    state.cash -= 450;
    return finish("Disposed of properly — manifest filed, receipts kept.");
  }
  if (choice.id === "dumping" && optionId === "dump") {
    addRisk(state, 12);
    // Character signal (v1.6): rules are for other people.
    bumpSignal(state, "bullHeaded", 2);
    state.dumpRiskDay = dayOf(state.time);
    state.dumpProjectId = choice.projectId;
    return finish("Dumped in the lot before dawn. Free — for now.");
  }
  if (choice.id === "shortcut" && optionId === "accept") {
    const p = projectsOf(state).find((x) => x.id === choice.projectId);
    state.cash += 600;
    addRisk(state, 10);
    // Character signal (v1.6): the shortcut is the bull-headed way.
    bumpSignal(state, "bullHeaded", 3);
    if (p) p.shortcut = true;
    return finish("$600 saved. The photos that don't exist are nobody's problem — until the walk-through.");
  }
  if (choice.id === "callback" && optionId === "fix") {
    // Warranty work is company money (v1.3): $260 and an afternoon.
    // Half the time the GC banks it as goodwill.
    state.cash -= 260;
    // Character signal (v1.6): standing behind the small stuff is
    // the detail-oriented habit.
    bumpSignal(state, "detailOriented", 2);
    // A callback honoured is part of the legacy too (v1.5).
    state.legacyScore = legacyOf(state) + 2;
    state.callbacksHonoured = (state.callbacksHonoured ?? 0) + 1;
    // Dana's ledger (v1.4): warranty honoured without a fight is
    // exactly what a superintendent files away for later.
    adjustOpinion(state, "dana", 2, "Honours warranty work");
    if (rng.chance(0.5)) {
      adjustGcRep(state, choice.gcId, 1);
      addLog(state, {
        kind: "info",
        title: "Warranty honoured",
        body: `You fixed the nail pops at ${choice.refName ?? "the callback job"} without a murmur. Word of warranty honoured travels. Reputation +1.`,
      });
      return finish("Fixed — $260. The GC noticed you didn't argue. Reputation +1.");
    }
    addLog(state, {
      kind: "info",
      title: "Callback fixed",
      body: `Nail pops and a cracked seam at ${choice.refName ?? "the callback job"}: fixed, touched up, done. Warranty kept.`,
    });
    return finish("Fixed — $260 and an afternoon. Warranty kept.");
  }
  if (choice.id === "callback" && optionId === "refuse") {
    adjustGcRep(state, choice.gcId, -2);
    addLog(state, {
      kind: "warn",
      title: "Callback refused",
      body: `You refused the callback at ${choice.refName ?? "the job"}. The GC's super writes things like that down. Reputation -2.`,
    });
    return finish("Refused. The GC will remember that too — reputation -2.");
  }
  if (choice.id === "organizing" && optionId === "recognize") {
    imposeUnion(state);
    for (const w of state.workers) {
      if (!w.isPlayer) w.loyalty = Math.min(100, (w.loyalty ?? 70) + 6);
    }
    addLog(state, {
      kind: "info",
      title: "Union recognized",
      body: "You recognized the union voluntarily — no fight, no vote, no lawyers. The crew remembers who made it easy. Loyalty +6; you're a union shop now.",
    });
    return finish("Recognized. The crew's loyalty is noted — and so is yours.");
  }
  if (choice.id === "organizing" && optionId === "resist") {
    if (rng.chance(0.45)) {
      for (const w of state.workers) {
        if (!w.isPlayer) w.loyalty = Math.max(0, (w.loyalty ?? 70) - 4);
      }
      addLog(state, {
        kind: "warn",
        title: "The drive fizzled",
        body: "The organizing drive failed to get its cards — for now. Not everyone on the crew is relieved. Loyalty -4.",
      });
      return finish("The drive failed — this time. Loyalty took a knock.");
    }
    imposeUnion(state);
    adjustGcRep(state, undefined, -1);
    for (const w of state.workers) {
      if (!w.isPlayer) w.loyalty = Math.max(0, (w.loyalty ?? 70) - 2);
    }
    addLog(state, {
      kind: "warn",
      title: "Certified anyway",
      body: "The vote went against you. You're a union shop now — imposed, on worse terms, with the fight on the record. Reputation -1, loyalty -2.",
    });
    return finish("The vote went the other way. You're union now, the hard way.");
  }
  if (choice.id === "poach" && optionId === "match") {
    // Matching costs 20% more on the wage, forever (v1.4) — and
    // buys loyalty with it. Poaching is a market signal: the hand
    // was worth more than you were paying.
    const worker = state.workers.find((w) => w.id === choice.workerId);
    if (!worker) return finish("They've already moved on.");
    worker.wagePerHour = round2(worker.wagePerHour * 1.2);
    worker.loyalty = Math.min(100, (worker.loyalty ?? 70) + 12);
    addLog(state, {
      kind: "info",
      title: "Offer matched",
      body: `You matched ${choice.refName ?? "the rival"}'s offer for ${worker.name}: the wage goes up 20%, and the loyalty with it. Your training stays home.`,
    });
    return finish(`${worker.name} is staying — at a price.`);
  }
  if (choice.id === "poach" && optionId === "letgo") {
    const worker = state.workers.find((w) => w.id === choice.workerId);
    if (!worker) return finish("They've already moved on.");
    const bestSkill = (["framing", "boardHanging", "taping", "insulation"] as SkillId[]).reduce(
      (max, s) => Math.max(max, skillLevel(worker, s)),
      0,
    );
    state.workers = state.workers.filter((w) => w.id !== worker.id);
    addLog(state, {
      kind: "warn",
      title: "A hand walks",
      body: `${worker.name} left for ${choice.refName ?? "a rival"}. The training you paid for now works their sites.`,
    });
    // Bev's ledger (v1.4): losing a genuinely good hand is the
    // kind of thing a mentor hears about.
    if (bestSkill >= 10) adjustOpinion(state, "bev", -2, "Lost a good hand");
    return finish(`${worker.name} has left the crew.`);
  }
  // shortcut / refuse (and any other refusal): nothing happens, which
  // is exactly the point of refusing.
  return finish("Refused. Everything gets documented.");
}

/**
 * Bring the union in by recognition or imposition (v1.3): the same
 * wage rescale setLabourModel performs, minus its between-jobs rule —
 * certification doesn't wait for a gap in the schedule.
 */
function imposeUnion(state: GameState): void {
  if (labourModelOf(state) === "union") return;
  for (const w of state.workers) {
    if (w.isPlayer) continue;
    w.wagePerHour = round2(w.wagePerHour * UNION_WAGE_MULT);
  }
  state.labourModel = "union";
  maybeUnlock(state, "unionCard");
}

/* ---------- Trades Life actions (v1.3) ---------- */

/**
 * Spend from the life wallet: the personal pocket in the owner stage,
 * state.cash in the prologue's single-wallet days. Returns false (and
 * spends nothing) when the pocket can't cover it. Personal purchases
 * never draw on the company's credit line.
 */
function spendLifeMoney(state: GameState, cost: number): boolean {
  if (careerStageOf(state) === "owner") {
    const personal = personalOf(state);
    if (personal.cash < cost) return false;
    personal.cash -= cost;
    return true;
  }
  if (state.cash < cost) return false;
  state.cash -= cost;
  return true;
}

/** Set the lifestyle tier. Choosing Lean locks it against creep. */
export function setLifestyle(state: GameState, tier: string): ActionResult {
  if (tier !== "lean" && tier !== "standard" && tier !== "creep") return fail("Unknown lifestyle.");
  const personal = personalOf(state);
  personal.lifestyle = tier as Lifestyle;
  personal.leanLock = tier === "lean";
  return {
    ok: true,
    message:
      tier === "lean"
        ? "Lean — and locked in. Success can't creep what you've bolted down."
        : tier === "creep"
          ? "Living large. It bills $1,100 a month and it knows it."
          : "Standard. A normal life at a normal price.",
  };
}

/** Buy a better truck with personal money. Must beat the current tier. */
export function buyTruck(state: GameState, tier: number): ActionResult {
  const def = truckTierDef(tier);
  if (def.tier === 0 || def.tier !== tier) return fail("No such truck.");
  const truck = truckOf(state);
  if (tier <= truck.tier) return fail("You already have a truck that good.");
  if (!spendLifeMoney(state, def.price))
    return fail(`Not enough personal money — the ${def.name} is $${def.price.toLocaleString()}.`);
  truck.tier = def.tier;
  truck.condition = def.tier === 1 ? 70 : 100;
  addLog(state, {
    kind: "info",
    title: "New wheels",
    body: `You bought the ${def.name} for $${def.price.toLocaleString()} — personal money, not the company's.${def.tier >= 2 ? " Reliable wheels: the commute eases and the field pace picks up (×1.05)." : ""}`,
  });
  return { ok: true, message: `${def.name} bought — $${def.price.toLocaleString()} from your own pocket.` };
}

/** Maintain the truck: $180 of personal money, condition back to 100,
 * and a truck in the shop comes home today. */
export function maintainTruck(state: GameState): ActionResult {
  const truck = truckOf(state);
  if (truck.tier === 0) return fail("No truck to maintain.");
  const down = state.truckDownUntil !== undefined && state.truckDownUntil > state.time;
  if (truck.condition >= 100 && !down) return fail("The truck doesn't need work.");
  if (!spendLifeMoney(state, 180)) return fail("Not enough personal money — maintenance is $180.");
  truck.condition = 100;
  state.truckDownUntil = undefined;
  return { ok: true, message: "Maintained — $180. The truck is sound." };
}

/** See the physio: $90 of personal money, 16 points of wear off,
 * once every 7 days. */
export function seePhysio(state: GameState): ActionResult {
  const today = dayOf(state.time);
  if (state.lastPhysioDay !== undefined && today - state.lastPhysioDay < 7)
    return fail(`Physio is once a week — next visit from day ${state.lastPhysioDay + 7}.`);
  if (bodyOf(state) <= 0) return fail("You're as loose as you get. Save the $90.");
  if (!spendLifeMoney(state, 90)) return fail("Not enough personal money — physio is $90.");
  state.bodyWear = Math.max(0, bodyOf(state) - 16);
  state.lastPhysioDay = today;
  return { ok: true, message: "Physio done — $90. Sixteen points of wear, worked out." };
}

/** Move a worker (or project manager) onto another active project. */
/**
 * Start a drive for one worker to a project site: gas paid now,
 * arrival on the clock, assignment follows the body. Shared by
 * assignProject, travelToGig and acceptGig's first hop.
 */
function startWorkerTravel(state: GameState, w: Worker, p: Project, freeGas = false): { minutes: number; gas: number } {
  const from = workerLocationOf(state, w);
  const quote = travelQuoteFor(state, from, projectLocation(p));
  if (!freeGas) state.cash -= quote.gas;
  const stats = juggleStatsOf(state);
  if (!freeGas) stats.gasSpent += quote.gas;
  stats.trips++;
  w.fatigue = Math.min(100, w.fatigue + quote.minutes / 20);
  w.travel = {
    toProjectId: p.id,
    fromLabel: from.label,
    toLabel: p.name,
    arrivesAt: state.time + quote.minutes,
    minutes: quote.minutes,
    gas: quote.gas,
  };
  w.projectId = p.id;
  w.siteId = null; // on the road: standing nowhere until arrival
  if (w.isPlayer) {
    state.travel = { ...w.travel };
    state.playerSiteId = null;
  }
  addLog(state, {
    kind: "info",
    title: "On the road",
    body: `${w.name}: ${from.label} → ${p.name}: ${quote.distanceKm.toFixed(1)} km, about ${quote.minutes} min, $${quote.gas} of gas.`,
  });
  return quote;
}

/** Is this worker mid-drive (player legacy field included)? */
export const workerTravelling = (state: GameState, w: Worker): boolean =>
  w.travel != null || (w.isPlayer && state.travel != null);

/**
 * Assign a worker to a project. Contract-to-contract moves keep the
 * old instant abstraction; any hop touching a service gig is a real
 * drive — time and gas, quoted on the button before committing
 * (v1.14). One worker, one site: nobody teleports to a gig, and a
 * worker standing on a gig drives back out the same way.
 */
export function assignProject(state: GameState, workerId: number, projectId: string): ActionResult {
  const w = state.workers.find((x) => x.id === workerId);
  if (!w) return fail("No such worker");
  const p = activeProjects(state).find((x) => x.id === projectId);
  if (!p) return fail("That project isn't running");
  if (workerTravelling(state, w))
    return fail(`${w.name} is already driving — one body, one road at a time.`);
  const here = workerLocationOf(state, w);
  // One body, one site (v1.13): the prologue player cannot teleport
  // between gigs from the Crew tab — driving there is the move.
  if (w.isPlayer && p.solo && careerStageOf(state) === "labourer" && here.projectId !== p.id)
    return fail("You're not on that site — drive there from the Site tab dispatch.");
  const standing = here.projectId ? projectsOf(state).find((x) => x.id === here.projectId) : undefined;
  const hopTouchesGig = isGigProject(p) || (standing !== undefined && isGigProject(standing));
  if (hopTouchesGig && here.projectId !== p.id) {
    const quote = travelQuoteFor(state, here, projectLocation(p));
    if (!canPayGas(state, quote.gas))
      return fail(
        careerStageOf(state) === "labourer"
          ? `Not enough for gas — finish and get paid, or wait. The hop is $${quote.gas}; you have $${Math.max(0, Math.floor(state.cash))}.`
          : `Not enough cash or credit for gas ($${quote.gas}) — finish a job and get paid, or wait for a receivable. The crew where they stand can keep working.`,
      );
    const { minutes, gas } = startWorkerTravel(state, w, p);
    return { ok: true, message: `${w.name} driving to ${p.name} — ${minutes} min, $${gas} of gas.` };
  }
  w.projectId = projectId;
  w.siteId = projectId;
  w.lotId = undefined;
  if (["surveyLot", "clearLot", "digLot"].includes(w.task)) w.task = "idle";
  if (w.isPlayer) state.playerSiteId = projectId;
  notePlanWork(state, w);
  return { ok: true, message: `${w.name} → ${p.name}.` };
}

/**
 * Switch between open-shop and union labour. Only allowed between jobs:
 * every crew wage rescales, and the model carries dues, a stronger safety
 * culture, faster training and a wider apprentice ratio (see sim.ts and
 * supervision.ts). The player, as owner, is never paid either way.
 */
export function setLabourModel(state: GameState, model: "open" | "union"): ActionResult {
  if (activeProjects(state).length > 0)
    return fail("Finish the current project before changing your labour model.");
  const current = labourModelOf(state);
  if (model === current) return fail(model === "union" ? "You're already union." : "You're already open shop.");
  for (const w of state.workers) {
    if (w.isPlayer) continue;
    w.wagePerHour = round2(w.wagePerHour * (model === "union" ? UNION_WAGE_MULT : 1 / UNION_WAGE_MULT));
  }
  state.labourModel = model;
  maybeUnlock(state, "unionCard");
  addLog(state, {
    kind: "info",
    title: "Labour model",
    body:
      model === "union"
        ? "The crew is union now. Wages are up 25%, dues run $2 per worker per day, and the hall's training and safety culture come with the card."
        : "You're running open shop. Wages are back to standard rates, there are no dues, and apprentices run two to a mentor.",
  });
  return { ok: true, message: model === "union" ? "Union shop. Wages rescaled +25%." : "Open shop. Wages rescaled to standard." };
}

/** Refresh tenders for a small fee, so a run of lost bids never dead-ends the game. */
export function refreshTenders(state: GameState): ActionResult {
  const rng = createRng(state.rngState || state.seed);
  if (careerStageOf(state) === "labourer") {
    // The gig board is word of mouth: free, but once a day
    // (v1.52.2) — asking around is not a slot machine either.
    const today = dayOf(state.time);
    if (state.lastGigRefreshDay === today)
      return fail("You've already asked around today — new gigs land tomorrow, or as jobs finish.");
    state.lastGigRefreshDay = today;
    state.tenders = generateGigs(state, rng, 3);
    state.rngState = rng.state();
    return { ok: true, message: "New gigs posted." };
  }
  if (!stageGateOpen(state, "town"))
    return fail("No plan room yet — the GCs come when the settlement is a Town.");
  const fee = 150;
  if (!canAfford(state, fee)) return fail(`Not enough cash or credit ($${fee} needed for plan room access)`);
  state.cash -= fee;
  state.tenders = generateTenders(state, rng);
  state.rngState = rng.state();
  return { ok: true, message: "New tenders posted." };
}

/**
 * Ask around for fresh service postings (v1.14): free, once a game
 * day — word of mouth is not a slot machine you reroll for premiums.
 * The plan room keeps its paid refresh; this is the street's board.
 */
export function refreshServiceBoard(state: GameState): ActionResult {
  if (careerStageOf(state) !== "owner")
    return fail("The gig board refreshes from the Bids tab while you're freelancing.");
  if (!stageGateOpen(state, "village"))
    return fail("The street isn't posting service work yet — that comes when the settlement is a Village. Founder dailies carry the young town.");
  const today = dayOf(state.time);
  if (state.lastServiceRefreshDay === today)
    return fail("You've already asked around today — new postings land tomorrow, or as jobs finish.");
  state.lastServiceRefreshDay = today;
  state.serviceBoard = generateGigs(state, serviceBoardRng(state), servicePostingCap(state));
  return { ok: true, message: "Asked around — fresh service postings are up." };
}

/* ---------- Side work & the mall (v1.15) ---------- */

/** Pick the trade you moonlight in while away. Changeable anytime
 * online; takes effect next absence. */
export function setSideFocus(state: GameState, focus: SideWorkFocus): ActionResult {
  setFocus(state, focus);
  return { ok: true, message: `Side-work focus: ${focusLabel(focus)}. It takes effect next time you're away.` };
}

/** Assign a worker's absence: home with the firm, hired out on side
 * work, or on the mall. Whoever goes isn't home — their promises and
 * the firm's strain still run. */
export function setOfflineAssignment(
  state: GameState,
  workerId: number,
  where: OfflineAssignment,
): ActionResult {
  const w = state.workers.find((x) => x.id === workerId);
  if (!w) return fail("No such worker");
  if (where === "side" && w.role === "pm")
    return fail(`${w.name} coordinates work; project managers don't moonlight as hired hands.`);
  if (where === "mall" || where === "project") {
    ensureMegaProjectsAnnounced(state);
    const active = activeMegaProject(state);
    const component = buildableComponent(state);
    if (!active && !component)
      return fail("No mega-project is hiring yet — the town has to grow into one first.");
  }
  if (!setAssignment(state, workerId, where)) return fail("That assignment doesn't work.");
  const active = activeMegaProject(state);
  const component = buildableComponent(state);
  const label =
    where === "home" ? "stays home with the firm" :
    where === "side" ? "hires out on side work" :
    `works on ${active?.name ?? (component ? `the ${component.name.toLowerCase()}` : "the mega-project")}`;
  return { ok: true, message: `${w.name} ${label} while you're away.` };
}

/** Choose which mega-project the offline crew works (one at a time).
 * Choosing a finished factory/farm points them at its components. */
export function setActiveMegaProject(state: GameState, kind: OfflineProjectKind): ActionResult {
  ensureMegaProjectsAnnounced(state);
  const project = projectOf(state, kind);
  if (!project) return fail(`No ${PROJECT_DEFS[kind].label.toLowerCase()} is demanded yet.`);
  if (!setActiveProject(state, kind)) return fail("That choice doesn't work.");
  return {
    ok: true,
    message:
      project.completedDay !== undefined
        ? `Offline crew pointed at ${project.name}'s components.`
        : `Offline crew will work ${project.name} while you're away.`,
  };
}

/** Choose the next component to localize (v1.22). Decision online,
 * built offline once its parent project stands. */
export function setComponentTarget(state: GameState, id: TradeComponentId): ActionResult {
  ensureMegaProjectsAnnounced(state);
  const def = componentDef(id);
  if (state.industry?.components?.[id]?.local)
    return fail(`The ${def.name.toLowerCase()} is already local.`);
  if (!setTradeTarget(state, id)) return fail("That choice doesn't work.");
  const parent = projectOf(state, def.parent);
  return {
    ok: true,
    message:
      parent?.completedDay !== undefined
        ? `Next to localize: the ${def.name.toLowerCase()}. Assign crew to the mega-project and they will build it while you're away.`
        : `Next to localize: the ${def.name.toLowerCase()} — once ${parent?.name ?? `the ${def.parent}`} stands.`,
  };
}

export { assignmentOf };

/* ---------- The Body: break policy (v1.16) ---------- */

/** Set the crew's break policy. Strict keeps every break (and the
 * pace rest buys); flexible lets character show; push trades breaks
 * for raw minutes at a fatigue and loyalty bill — a grievance under
 * a union. Changeable anytime; the crew notices either way. */
/** The Ledger (v1.28): K/M/B number compacting, opt-in. Display
 * only — no sim value reads it. */
export function setCompactNumbers(state: GameState, on: boolean): ActionResult {
  booksOf(state).compactNumbers = on;
  return { ok: true, message: on ? "Numbers compacted — $12.4K reads big. Full figures ride in tooltips." : "Full numbers everywhere, as always." };
}

/* ---------- Open Doors (v1.31): language + accessibility ----
 * Presentation only, like compact numbers: these write prefs and
 * nothing else. No sim value reads them, in either language. */
export function setLanguage(state: GameState, language: Language): ActionResult {
  if (language !== "en" && language !== "fr") return fail("Unknown language.");
  state.prefs = { ...(state.prefs ?? {}), language };
  return {
    ok: true,
    message:
      language === "fr"
        ? "Français canadien — les termes du métier restent en anglais, avec leur glossaire."
        : "Canadian English — the trade's own words, as always.",
  };
}

export function setTextScale(state: GameState, textScale: TextScale): ActionResult {
  if (textScale !== 100 && textScale !== 115 && textScale !== 130)
    return fail(state.prefs?.language === "fr" ? "Taille de texte inconnue." : "Unknown text size.");
  state.prefs = { ...(state.prefs ?? {}), textScale };
  return {
    ok: true,
    message:
      state.prefs.language === "fr" ? `Texte à ${textScale} %.` : `Text at ${textScale}%.`,
  };
}

export function setHighContrast(state: GameState, on: boolean): ActionResult {
  state.prefs = { ...(state.prefs ?? {}), highContrast: on };
  const fr = state.prefs.language === "fr";
  return {
    ok: true,
    message: fr
      ? on
        ? "Contraste élevé — chaque statut garde aussi son mot et son symbole."
        : "Contraste standard, la palette de la maison."
      : on
        ? "High contrast — every status keeps its word and symbol too."
        : "Standard contrast, the house palette.",
  };
}

/* ---------- Site Sounds (v1.32): sound, haptics, notifications ----
 * Presentation only, like the rest of prefs: these write prefs and
 * nothing else. The cues themselves live in src/ui/feedback.ts;
 * the engine never hears them. All off by default. */
export function setSound(state: GameState, on: boolean): ActionResult {
  state.prefs = { ...(state.prefs ?? {}), sound: on };
  const fr = state.prefs.language === "fr";
  return {
    ok: true,
    message: fr
      ? on
        ? "Sons du chantier activés — marteau, monnaie, coup de l'inspecteur. Chaque son double un mot déjà écrit."
        : "Silence sur le chantier. Le journal dit toujours tout."
      : on
        ? "Site sounds on — hammer, coin, the inspector's knock. Every cue doubles a word already written."
        : "Quiet on site. The log still says everything.",
  };
}

export function setSoundVolume(state: GameState, volume: SoundVolume): ActionResult {
  if (volume !== 25 && volume !== 50 && volume !== 75 && volume !== 100)
    return fail(state.prefs?.language === "fr" ? "Volume inconnu." : "Unknown volume.");
  state.prefs = { ...(state.prefs ?? {}), soundVolume: volume };
  return {
    ok: true,
    message:
      state.prefs.language === "fr" ? `Volume à ${volume} %.` : `Volume at ${volume}%.`,
  };
}

export function setHaptics(state: GameState, on: boolean): ActionResult {
  state.prefs = { ...(state.prefs ?? {}), haptics: on };
  const fr = state.prefs.language === "fr";
  return {
    ok: true,
    message: fr
      ? on
        ? "Vibrations activées — le téléphone répond aux moments du chantier, là où il le peut."
        : "Vibrations désactivées."
      : on
        ? "Haptics on — the phone answers the site's beats, where it can."
        : "Haptics off.",
  };
}

/** The notifications pref. Browser permission is main.ts's affair,
 * asked only from the settings toggle; this just records intent. */
export function setNotifications(state: GameState, on: boolean): ActionResult {
  state.prefs = { ...(state.prefs ?? {}), notifications: on };
  const fr = state.prefs.language === "fr";
  return {
    ok: true,
    message: fr
      ? on
        ? "Notifications activées — inspections, promesses dues demain, recherche terminée, maison vendue. Seulement pendant que l'onglet est ouvert."
        : "Notifications désactivées. Rien ne vous dérangera."
      : on
        ? "Notifications on — inspections, promises due tomorrow, research done, a house sold. Only while the tab is open."
        : "Notifications off. Nothing will tap your shoulder.",
  };
}

/* ---------- The Town in Three Dimensions (v1.37) ----------
 * Presentation only, like the rest of prefs: the isometric town
 * or its flat-grid fallback. The derivation lives in
 * src/ui/townView.ts; the engine never sees the map. */
export function setTownView(state: GameState, mode: TownViewMode): ActionResult {
  if (mode !== "iso" && mode !== "flat")
    return fail(state.prefs?.language === "fr" ? "Vue de ville inconnue." : "Unknown town view.");
  state.prefs = { ...(state.prefs ?? {}), townView: mode };
  const fr = state.prefs.language === "fr";
  return {
    ok: true,
    message: fr
      ? mode === "flat"
        ? "Grille plane — chaque tuile garde son nom, sans le tableau."
        : "La ville en trois dimensions — touchez une tuile pour la nommer."
      : mode === "flat"
        ? "Flat grid — every tile keeps its name, without the picture."
        : "The town in three dimensions — tap a tile to name it.",
  };
}

/* ---------- UX De-clutter (v1.44): sub-view prefs ----------
 * Presentation only, like the rest of prefs: which face of the
 * Site / Crew tab is showing. No sim value reads them; the same
 * career plays byte-identically in any sub-view. Silent success —
 * flipping a view is not a toast-worthy beat. */
export function setSiteView(state: GameState, view: SiteView): ActionResult {
  if (view !== "work" && view !== "yard" && view !== "books")
    return fail(state.prefs?.language === "fr" ? "Vue de chantier inconnue." : "Unknown site view.");
  state.prefs = { ...(state.prefs ?? {}), siteView: view };
  return { ok: true };
}

export function setCrewView(state: GameState, view: CrewView): ActionResult {
  if (view !== "roster" && view !== "policies" && view !== "away")
    return fail(state.prefs?.language === "fr" ? "Vue d'équipe inconnue." : "Unknown crew view.");
  state.prefs = { ...(state.prefs ?? {}), crewView: view };
  return { ok: true };
}

/** Dismiss a first-encounter explainer for good (v1.28). */
export function dismissExplainer(state: GameState, id: HelpId): ActionResult {
  if (!EXPLAINERS.some((e) => e.id === id)) return fail("Unknown note.");
  dismissHelp(state, id);
  return { ok: true };
}

export function setBreakPolicy(state: GameState, policy: BreakPolicy): ActionResult {
  if (policy !== "strict" && policy !== "flexible" && policy !== "push")
    return fail("Unknown break policy.");
  state.breakPolicy = policy;
  const message =
    policy === "strict"
      ? "Strict breaks: every beat kept, full lunch. A paced crew, and the agreement honoured."
      : policy === "push"
        ? "Push: short lunch, no coffee breaks. More minutes today — the bill arrives in fatigue and loyalty."
        : "Flexible breaks: the rhythm holds, and character shows in who skips what.";
  return { ok: true, message };
}

/* ---------- Delegation: policy switches & rules (v1.17) ---------- */

/** Switch an earned policy on or off. Unearned policies refuse —
 * automation is progression, not a settings page. */
export function setPolicyEnabled(state: GameState, id: PolicyId, enabled: boolean): ActionResult {
  if (!policyUnlocked(state, id))
    return fail(`${policyDef(id).name} isn't earned yet. ${policyDef(id).unlockTerms}`);
  delegationOf(state)[id].enabled = enabled;
  return {
    ok: true,
    message: enabled
      ? `${policyDef(id).name} on — your rules, executed whether you're watching or away.`
      : `${policyDef(id).name} off. The thumb is yours again.`,
  };
}

/** Adjust one policy rule. Values are clamped to sane ranges; the
 * rule set is the player's standing decision, changeable anytime. */
export function setPolicyRule(state: GameState, id: PolicyId, rule: string, value: string): ActionResult {
  if (!policyUnlocked(state, id))
    return fail(`${policyDef(id).name} isn't earned yet. ${policyDef(id).unlockTerms}`);
  const d = delegationOf(state);
  const num = Number(value);
  const clampNum = (v: number, lo: number, hi: number): number =>
    Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : lo;
  if (id === "standingOrders") {
    const c = d.standingOrders;
    if (rule === "boardFloor") c.boardFloor = clampNum(num, 0, 400);
    else if (rule === "lumberFloor") c.lumberFloor = clampNum(num, 0, 60);
    else if (rule === "aggregateFloor") c.aggregateFloor = clampNum(num, 0, 30) || undefined;
    else if (rule === "rush") c.rush = value === "1";
    else if (rule === "cashReserve") c.cashReserve = clampNum(num, -20000, 20000);
    else if (rule === "grade" && ["economy", "standard", "premium"].includes(value))
      c.grade = value === "standard" ? undefined : (value as MaterialGrade);
    else return fail("Unknown rule.");
    return { ok: true, message: `Standing orders: board floor ${c.boardFloor}, lumber floor ${c.lumberFloor}${c.aggregateFloor ? `, aggregate floor ${c.aggregateFloor} loads` : ""}${c.rush ? ", rush" : ""}${c.grade ? `, ${c.grade} grade` : ""}, cash guard $${c.cashReserve.toLocaleString()}.` };
  }
  if (id === "serviceDispatch") {
    const c = d.serviceDispatch;
    if (rule === "minPayPerHour") c.minPayPerHour = clampNum(num, 0, 300);
    else if (rule === "allowRush") c.allowRush = value === "1";
    else if (rule === "minPromiseDays") c.minPromiseDays = clampNum(num, 1, 7);
    else if (rule === "strainCap") c.strainCap = num >= 1 ? 1 : 0;
    else if (rule.startsWith("archetype:")) {
      const arch = rule.slice("archetype:".length) as GigArchetype;
      if (!["repair", "service", "board", "reno", "hvac"].includes(arch)) return fail("Unknown archetype.");
      c.archetypes = value === "1"
        ? [...new Set([...c.archetypes, arch])]
        : c.archetypes.filter((a) => a !== arch);
    } else return fail("Unknown rule.");
    return { ok: true, message: `Dispatch rules updated — $${c.minPayPerHour}/h minimum, promises ${c.minPromiseDays}+ days, strain ceiling ${c.strainCap}.` };
  }
  if (id === "bidPolicy") {
    const c = d.bidPolicy;
    if (rule === "margin" && ["tight", "fair", "rich"].includes(value)) c.margin = value as Margin;
    else if (rule === "commercialMargin" && ["tight", "fair", "rich"].includes(value))
      c.commercialMargin = value as Margin;
    else if (rule === "cashReserve") c.cashReserve = clampNum(num, -20000, 50000);
    else return fail("Unknown rule.");
    return { ok: true, message: `Bid posture: ${c.margin}${c.commercialMargin ? ` (commercial ${c.commercialMargin})` : ""}, cash guard $${c.cashReserve.toLocaleString()}.` };
  }
  return fail("That policy has no rules to set — it runs on the foreman's judgement.");
}

/* ---------- The Calendar: binding phase scheduling (v1.25) ---------- */

/**
 * Pin a phase to a day inside the two-week horizon. Warnings —
 * double booking, short scheduling, planning past a promise —
 * ride back in the message and never block: the gamble is
 * deliberate and visible (Richard's spec), strain collects.
 */
export function pinPlan(
  state: GameState,
  kind: "project" | "lot",
  targetId: string,
  task: TaskId | GroundTaskId,
  day: number,
): ActionResult {
  const today = dayOf(state.time);
  if (!Number.isInteger(day) || day < today || day > today + PLAN_HORIZON_DAYS - 1)
    return fail(`The calendar plans ${PLAN_HORIZON_DAYS} days out — pin between day ${today} and day ${today + PLAN_HORIZON_DAYS - 1}.`);
  const cal = calendarOf(state);
  const pin: PlanPin = { id: 0, day, kind, createdDay: today };
  if (kind === "project") {
    const p = activeProjects(state).find((x) => x.id === targetId);
    if (!p) return fail("That job isn't running — nothing to plan.");
    if (!remainingPhaseTasks(p).includes(task as TaskId))
      return fail(`${taskById(task as TaskId).label} isn't ahead on ${p.name} — plan the phases that remain.`);
    pin.projectId = targetId;
    pin.task = task as TaskId;
  } else {
    const lot = state.subdivision?.lots.find((l) => l.id === targetId);
    if (!lot) return fail("No such lot — buy the subdivision first.");
    if (!GROUND_ORDER.includes(task as GroundTaskId))
      return fail("That isn't a task in the order of operations.");
    pin.lotId = targetId;
    pin.groundTask = task as GroundTaskId;
  }
  // One pin per phase: re-pinning moves the pin, it never stacks.
  // Tap +3d on a phase planned for Monday and it now sits Thursday.
  const existing = cal.pins.find(
    (p) =>
      p.kind === kind &&
      p.projectId === pin.projectId &&
      p.lotId === pin.lotId &&
      p.task === pin.task &&
      p.groundTask === pin.groundTask,
  );
  if (existing) {
    if (existing.day === day && !existing.auto) return fail(`${pinLabel(state, pin)} is already pinned to day ${day}.`);
    const from = existing.day;
    existing.day = day;
    existing.auto = undefined; // v1.52: pinning by hand overrides the foreman
    if (existing.id < 0) existing.id = (cal.nextPinId = (cal.nextPinId ?? 0) + 1); // auto ids are negative
    existing.honouredDay = undefined;
    autoPlan(state);
    const warnings = planWarnings(state, existing);
    return {
      ok: true,
      message: `Pinned by hand: ${pinLabel(state, existing)}${from !== day ? ` moved day ${from} →` : ""} day ${day} — your override, honoured until cleared or done.${warnings.length ? ` ⚠ ${warnings.join(" ")}` : ""}`,
    };
  }
  if (cal.pins.length >= PLAN_MAX_PINS)
    return fail(`The calendar holds ${PLAN_MAX_PINS} pins — unpin something before planning more. A plan nobody can read is a wish.`);
  pin.id = (cal.nextPinId = (cal.nextPinId ?? 0) + 1);
  cal.pins.push(pin);
  autoPlan(state);
  const warnings = planWarnings(state, pin);
  const buffer = pinBufferDays(state, pin);
  const bufferNote =
    buffer !== null && buffer > 0
      ? ` Buffer: ${buffer} day${buffer === 1 ? "" : "s"} between plan and promise — buffer is not laziness.`
      : "";
  return {
    ok: true,
    message: `Pinned: ${pinLabel(state, pin)}, day ${day}.${bufferNote}${warnings.length ? ` ⚠ ${warnings.join(" ")}` : ""}`,
  };
}

export function unpinPlan(state: GameState, pinId: number): ActionResult {
  const cal = state.calendar;
  const pin = cal?.pins.find((p) => p.id === pinId);
  if (!cal || !pin) return fail("That pin is already gone.");
  if (pin.auto)
    return fail("That's the foreman's plan — it replans every morning. Pin the phase yourself to override it, or turn the appetite dial.");
  cal.pins = cal.pins.filter((p) => p.id !== pinId);
  autoPlan(state);
  return { ok: true, message: `Unpinned: ${pinLabel(state, pin)} (was day ${pin.day}).` };
}

/**
 * Binding execution toggle. Earned with a foreman or PM on staff —
 * the plan becomes policy and the foreman's board prefers pinned
 * work, online and in absence. Advisory is the default and the
 * prologue's whole calendar: one body, one plan, your own thumb.
 */
export function setCalendarBinding(state: GameState, on: boolean): ActionResult {
  if (on && !bindingEarned(state))
    return fail(
      careerStageOf(state) !== "owner"
        ? "Binding plans need a foreman to run them — register the business and hire one. Until then the calendar advises and you drive."
        : "Binding plans are earned by putting a foreman or project manager on staff — somebody has to run the board. The calendar advises until then.",
    );
  calendarOf(state).binding = on;
  return {
    ok: true,
    message: on
      ? "Plan is binding — the foreman's board will prefer pinned work on its day, here or while you're away. Your manual assignments still win."
      : "Plan is advisory again — pins warn and teach, nobody is assigned by them.",
  };
}

/**
 * v1.52 appetite dial: the one scheduling decision left, made
 * in advance like every delegation rule. Turning it replans
 * the week immediately so the readout — collisions included —
 * is visible before the day runs. Loaded's strain/dock risk
 * is stated in the message, never discovered after.
 */
export function setAppetite(state: GameState, appetite: Appetite): ActionResult {
  if (!APPETITE_INFO[appetite]) return fail("That isn't an appetite the foreman knows.");
  calendarOf(state).appetite = appetite;
  autoPlan(state);
  const info = APPETITE_INFO[appetite];
  return {
    ok: true,
    message: `${info.glyph} Appetite: ${info.label}. ${info.blurb} ${appetiteForecast(state, appetite)}`,
  };
}

/* ---------- The career prologue: gigs, interview, sponsor, register ---------- */

/**
 * Drive a worker to a held service gig (v1.13 prologue player;
 * v1.14 any crew). Distance-based time and gas, shown before
 * committing; cash gates movement — if you can't pay for gas, you
 * wait it out and get paid. A crew already standing on a completable
 * gig can always finish it, so the gate strands, never soft-locks.
 */
export function travelWorkerToGig(state: GameState, workerId: number, projectId: string): ActionResult {
  const w = state.workers.find((x) => x.id === workerId);
  if (!w) return fail("No such worker");
  const p = activeProjects(state).find((x) => x.id === projectId && isGigProject(x));
  if (!p) return fail("That gig isn't running.");
  if (workerTravelling(state, w))
    return fail(`${w.name} is already driving — one body, one road at a time.`);
  const here = workerLocationOf(state, w);
  if (here.projectId === p.id) {
    w.projectId = p.id;
    w.siteId = p.id;
    if (w.isPlayer) state.playerSiteId = p.id;
    return fail(`${w.name} is already on that site.`);
  }
  const quote = travelQuoteFor(state, here, projectLocation(p));
  if (!canPayGas(state, quote.gas)) {
    // Bev's float (v1.52.2): a labourer stranded at home with no
    // site under them has no income to wait for — that's a
    // soft-lock, not a lesson. Bev covers the tank to the first
    // gig; stranded on a site, the old rule stands (finish, get paid).
    if (careerStageOf(state) === "labourer" && w.isPlayer && !here.projectId) {
      const { minutes } = startWorkerTravel(state, w, p, true);
      addLog(state, {
        kind: "info",
        title: "Bev's float",
        body: `Tank's empty and home pays nothing, so Bev covered the $${quote.gas} of gas to ${p.name}. "Finish it and we're square."`,
      });
      return { ok: true, message: `Bev covered the gas — driving to ${p.name}, ${minutes} min. Finish it and you're square.` };
    }
    return fail(
      careerStageOf(state) === "labourer"
        ? `Not enough for gas — finish and get paid, or wait. The hop is $${quote.gas}; you have $${Math.max(0, Math.floor(state.cash))}.`
        : `Not enough cash or credit for gas ($${quote.gas}) — finish a job and get paid, or wait for a receivable. The crew where they stand can keep working.`,
    );
  }
  const { minutes, gas } = startWorkerTravel(state, w, p);
  return { ok: true, message: `${w.name} driving to ${p.name} — ${minutes} min, $${gas} of gas.` };
}

/** Drive the player to a held gig (dispatch button, both stages). */
export function travelToGig(state: GameState, projectId: string): ActionResult {
  const player = state.workers.find((w) => w.isPlayer);
  if (!player) return fail("No player worker.");
  const p = activeProjects(state).find((x) => x.id === projectId && isGigProject(x));
  if (!p) return fail("That gig isn't running.");
  if (workerTravelling(state, player)) {
    const t = player.travel ?? state.travel;
    return fail(`Already driving — arriving at ${t?.toLabel ?? "the site"} soon.`);
  }
  if (playerLocationOf(state).projectId === p.id) return fail("You're already on that site.");
  return travelWorkerToGig(state, player.id, projectId);
}

/**
 * Accept a partial-scope gig (v1.13 prologue; v1.14 owner service
 * board — same machinery, own lane). Held slots scale with your
 * name; each gig is a partial scope with a promise stamped today.
 * Phases outside the scope arrive already done (the existing wall,
 * the finished cavity) so the phase counters tell the truth about
 * the work sold. The client supplies material at every archetype.
 * Prologue: accepting with nothing running heads you out the door.
 * Owner: accepting never yanks a crew off a site — dispatch them
 * from the Site tab or Crew tab, hop quoted before committing.
 */
export function acceptGig(state: GameState, tenderId: number): ActionResult {
  const held = heldGigs(state);
  const cap = gigSlotCap(state);
  if (held.length >= cap)
    return fail(
      careerStageOf(state) === "labourer"
        ? `You're holding ${cap} gigs already — finish a promise before taking another.`
        : `You're holding ${cap} service gigs already — finish a promise, or grow the name that earns another slot (rep 8/14/20).`,
    );
  const board = gigBoardOf(state);
  const t = board.find((x) => x.id === tenderId);
  if (!t) return fail("That gig is gone.");
  if (t.gig?.archetype === "hvac" && !hasHvacLead(state))
    return fail("A furnace call is licensed mechanical work — you need an HVAC journeyperson on staff (or your own HVAC skill at level 13) before the street trusts you with no-heat calls.");
  // A pre-v1.13 board card has no terms: it accepts as legacy
  // full-scope work at a deterministic place in town.
  const gig: GigInfo = t.gig ?? {
    archetype: "board",
    scope: ["framing", "insulation", "hang", "tape"],
    client: "Homeowner",
    clientKind: "homeowner",
    urgency: "standard",
    materials: "client",
    x: ((t.id * 37) % 13) - 6,
    y: ((t.id * 53) % 13) - 6,
    pay: gigPayOf(t),
    promiseDays: 4,
  };
  const p = projectFromTender(state, { ...t, gig }, gig.pay);
  p.solo = true;
  p.gcId = undefined;
  p.gcName = gig.client;
  p.gig = { ...gig, scope: [...gig.scope], promiseDay: dayOf(state.time) + gig.promiseDays, penaltyStage: 0 };
  const total = p.totalSqFt;
  if (!gig.scope.includes("framing")) {
    p.framed = total;
    p.inspectedFramed = total;
  }
  if (!gig.scope.includes("insulation")) p.insulated = total;
  if (!gig.scope.includes("hang")) {
    p.hungWalls = total * (1 - p.ceilingShare);
    p.hungCeilings = total * p.ceilingShare;
    p.inspectedHung = total;
  }
  if (!gig.scope.includes("tape")) p.taped = total;
  ensureProjects(state).push(p);
  if (careerStageOf(state) === "labourer") {
    state.tenders = state.tenders.filter((x) => x.id !== tenderId);
  } else {
    state.serviceBoard = (state.serviceBoard ?? []).filter((x) => x.id !== tenderId);
  }
  const player = state.workers.find((w) => w.isPlayer);
  let travelNote = "";
  if (careerStageOf(state) === "labourer") {
    if (held.length === 0 && player && !workerTravelling(state, player) && playerLocationOf(state).projectId !== p.id) {
      const quote = travelQuoteFor(state, playerLocationOf(state), projectLocation(p));
      if (canPayGas(state, quote.gas)) {
        startWorkerTravel(state, player, p);
        travelNote = ` Driving there now — ${quote.minutes} min, $${quote.gas} of gas.`;
      } else if (!playerLocationOf(state).projectId) {
        // Bev's float (v1.52.2): home pays nothing to wait for.
        startWorkerTravel(state, player, p, true);
        travelNote = ` Bev covered the $${quote.gas} of gas — finish it and you're square. Driving there now, ${quote.minutes} min.`;
      } else {
        player.projectId = p.id;
        travelNote = ` Not enough for gas ($${quote.gas}) — finish where you stand and get paid.`;
      }
    } else if (player && !held.some((h) => h.id === player.projectId)) {
      player.projectId = held[0]?.id ?? p.id;
    }
  } else {
    travelNote = " Dispatch a crew from the Site tab — the hop is quoted before anyone rolls.";
  }
  addLog(state, {
    kind: "info",
    title: careerStageOf(state) === "labourer" ? "Gig accepted" : "Service job accepted",
    body: `${p.name}: ${p.totalSqFt.toLocaleString()} sq ft at $${p.contractValue.toLocaleString()}, cash on completion, promised by end of day ${p.gig.promiseDay}. The ${gig.client.toLowerCase()} supplies the material.${travelNote}`,
  });
  return { ok: true, message: `Gig accepted — promised by day ${p.gig.promiseDay}.${travelNote}` };
}

/**
 * Accept today's founding-fathers daily contract (v1.23). The
 * player's funding share is escrowed now and refunded in full if
 * the day lapses; the founders pay their share on completion.
 * Own lane: no held-gig slot, no promise penalties, expires at
 * day end. Material is town-supplied, like service work.
 */
export function acceptDaily(state: GameState): ActionResult {
  const contract = ensureDaily(state);
  if (!contract) return fail("No founders' contract is waiting today.");
  const founder = founderById(contract.founderId);
  const playerPaid = Math.round(contract.value * (1 - contract.founderShare));
  const founderPays = contract.value - playerPaid;
  if (!canAfford(state, playerPaid))
    return fail(
      `Your share of the funding is $${playerPaid.toLocaleString()} — the town work waits until the firm can carry it. Declining costs nothing.`,
    );
  state.cash -= playerPaid;
  const gig: GigInfo = {
    archetype: contract.archetype,
    scope: [...contract.scope],
    client: founder.name,
    clientKind: contract.meter === "jobs" ? "shop" : "homeowner",
    urgency: "standard",
    materials: "client",
    x: contract.x,
    y: contract.y,
    pay: founderPays,
    promiseDays: 0,
    promiseDay: contract.day,
    penaltyStage: 0,
  };
  const tender: Tender = {
    id: -contract.day,
    name: contract.title,
    kind: "residential",
    totalSqFt: contract.totalSqFt,
    ceilingShare: contract.ceilingShare,
    estimatedCost: contract.value,
    quirk: { id: "open", label: "Town work, good access", stockMult: 1, extraLeadHours: 0 },
    town: contract.town,
    gcId: "harbourline",
    gcName: founder.name,
    gig,
  };
  const p = projectFromTender(state, tender, founderPays);
  p.solo = true;
  p.gcId = undefined;
  p.gcName = founder.name;
  p.daily = {
    founderId: contract.founderId,
    day: contract.day,
    value: contract.value,
    founderShare: contract.founderShare,
    playerPaid,
    meter: contract.meter,
    meterGain: contract.meterGain,
  };
  const total = p.totalSqFt;
  if (!contract.scope.includes("framing")) {
    p.framed = total;
    p.inspectedFramed = total;
  }
  if (!contract.scope.includes("insulation")) p.insulated = total;
  if (!contract.scope.includes("hang")) {
    p.hungWalls = total * (1 - p.ceilingShare);
    p.hungCeilings = total * p.ceilingShare;
    p.inspectedHung = total;
  }
  if (!contract.scope.includes("tape")) p.taped = total;
  ensureProjects(state).push(p);
  dailyOf(state).drafted = undefined;
  const player = state.workers.find((w) => w.isPlayer);
  let travelNote = " Dispatch a crew from the Site tab — the hop is quoted before anyone rolls.";
  if (player && !workerTravelling(state, player) && playerLocationOf(state).projectId !== p.id) {
    const quote = travelQuoteFor(state, playerLocationOf(state), projectLocation(p));
    if (canPayGas(state, quote.gas)) {
      startWorkerTravel(state, player, p);
      travelNote = ` Driving there now — ${quote.minutes} min, $${quote.gas} of gas.`;
    }
  }
  addLog(state, {
    kind: "info",
    title: "Founders' contract accepted",
    body: `${contract.title}, drafted by ${founder.name}: $${contract.value.toLocaleString()} of town work, funded ${Math.round(contract.founderShare * 100)}% by the founders and ${Math.round((1 - contract.founderShare) * 100)}% by you ($${playerPaid.toLocaleString()} escrowed, refunded if the day lapses). Done by tonight, or it quietly expires — a daily invites, never punishes.${travelNote}`,
  });
  return { ok: true, message: `Founders' contract accepted — done by tonight.${travelNote}` };
}

/** Decline today's founders' contract. No penalty, no opinion
 * movement, no second draft today — the founders understand a
 * full board when they see one. */
export function declineDaily(state: GameState): ActionResult {
  const contract = ensureDaily(state);
  if (!contract) return fail("No founders' contract is waiting today.");
  const daily = dailyOf(state);
  daily.drafted = undefined;
  daily.declinedDay = dayOf(state.time);
  return {
    ok: true,
    message: `${founderById(contract.founderId).name} nods and files it away. Another contract will be drafted tomorrow.`,
  };
}

/** Book the graded interview once the scouts have seen enough gigs. */
export function startInterview(state: GameState): ActionResult {
  if (careerStageOf(state) !== "labourer") return fail("Interviews are for the early days.");
  if (state.sponsorId) return fail("You already have a sponsor.");
  const gigs = state.gigRecord?.gigs ?? 0;
  const needed = state.interview?.retryAt ?? INTERVIEW_GIGS;
  if (gigs < needed) return fail(`The scouts want to see ${needed} completed gigs first (you have ${gigs}).`);
  const rng = createRng(state.rngState || state.seed);
  const pool = INTERVIEW_QUESTIONS.map((_, i) => i);
  const qlist: number[] = [];
  while (qlist.length < 3) qlist.push(pool.splice(rng.int(0, pool.length - 1), 1)[0]);
  state.rngState = rng.state();
  state.interview = { step: 0, correct: 0, qlist };
  return { ok: true, message: "Interview booked. Three questions." };
}

/** Answer one interview question. Two of three right and sponsors call. */
export function answerInterview(state: GameState, idx: number): ActionResult {
  const iv = state.interview;
  if (!iv || iv.step < 0 || iv.step >= 3 || !iv.qlist) return fail("No interview in progress.");
  const q = INTERVIEW_QUESTIONS[iv.qlist[iv.step]];
  const right = idx === q.answer;
  if (right) iv.correct++;
  iv.step++;
  if (iv.step >= 3) {
    if (iv.correct >= 2) return { ok: true, message: `Interview done: ${iv.correct}/3. The sponsors are interested.` };
    iv.retryAt = (state.gigRecord?.gigs ?? 0) + 2;
    return { ok: true, message: `Interview done: ${iv.correct}/3. Not yet — more gigs, then try again.` };
  }
  return { ok: true, message: right ? "Correct." : `Not quite. ${q.why}` };
}

/** Sign with a sponsor: signing cash, a little tool knowledge, and a
 * direction for the career. The union hall's card takes effect at
 * registration. */
export function chooseSponsor(state: GameState, id: string): ActionResult {
  if (careerStageOf(state) !== "labourer") return fail("Sponsors are for the early days.");
  if (state.sponsorId) return fail("You've already signed with a sponsor.");
  const iv = state.interview;
  if (!iv || iv.step < 3 || iv.correct < 2) return fail("Pass an interview first — two of three gets the sponsors calling.");
  const sp = sponsorById(id);
  if (!sp) return fail("Unknown sponsor.");
  state.sponsorId = id;
  state.cash += sp.bonus;
  const player = state.workers.find((w) => w.isPlayer);
  if (player) player.xp.boardHanging += 60; // a sponsor's tools and tricks of the trade
  addHistory(state, { kind: "sponsor", text: `Signed with ${sp.name}` });
  addLog(state, {
    kind: "info",
    title: "Sponsor signed",
    body: `${sp.name} is backing you: $${sp.bonus.toLocaleString()} signing cash and a head start with the tools.`,
  });
  return { ok: true, message: `Signed with ${sp.name}.` };
}

/**
 * Register the business: the prologue ends and the owner game begins —
 * starter crew hired, Cornerstone's first contract awarded, the plan
 * room open. A union-hall sponsor means the new firm starts union.
 */
export function registerBusiness(state: GameState): ActionResult {
  if (careerStageOf(state) !== "labourer") return fail("You're already running a registered business.");
  if (!state.sponsorId) return fail("Win a sponsor first — their backing gets the business registered.");
  if ((state.apprenticeHours ?? 0) < REGISTER_HOURS)
    return fail(`You need ${REGISTER_HOURS} logged hours to register (you have ${Math.floor(state.apprenticeHours ?? 0)}).`);
  if (state.cash < REGISTER_CASH)
    return fail(`Registration takes $${REGISTER_CASH.toLocaleString()} in the bank (you have $${Math.round(state.cash).toLocaleString()}).`);
  const rng = createRng(state.rngState || state.seed);
  const player = state.workers.find((w) => w.isPlayer)!;
  player.role = "foreman";
  const used = new Set(state.workers.map((w) => w.name));
  const pool = FIRST_NAMES.filter((n) => !used.has(n));
  const pickName = (slice: string[]): string => {
    const local = slice.filter((n) => !used.has(n));
    const name = local.length ? rng.pick(local) : (pool.shift() ?? `Worker ${state.nextId}`);
    used.add(name);
    return name;
  };
  const apprentice = makeWorker(state.nextId++, pickName(FIRST_NAMES.slice(0, 10)), "apprentice", "passionate", { time: state.time });
  // Same trap as the owner start: a card that expires five days in.
  apprentice.certs.workingAtHeights = dayOf(state.time) + 5;
  const labourer = makeWorker(state.nextId++, pickName(FIRST_NAMES.slice(10)), "labourer", "bullHeaded", { time: state.time });
  state.workers.push(apprentice, labourer);
  if (state.sponsorId === "unionHall") {
    state.labourModel = "union";
    for (const w of [apprentice, labourer]) w.wagePerHour = round2(w.wagePerHour * UNION_WAGE_MULT);
  }
  state.boardsYard = 30;
  state.boardsFloor = 10;
  state.lumberYard = 6;
  state.lumberFloor = 2;
  // The Founding (v1.24): in a settlement younger than a Town there
  // is no Cornerstone yet — the first contract is the founders'
  // hall, funded by the three names on the town's first stake.
  const youngFounding = !stageGateOpen(state, "town");
  const starter: Tender = {
    id: state.nextId++,
    name: youngFounding ? "The founders' hall, Lot 2" : "Basement finish, Riverside",
    kind: "residential",
    totalSqFt: 2400,
    ceilingShare: 0.35,
    estimatedCost: estimateCost(2400),
    quirk: SITE_QUIRKS[0],
    gcId: "cornerstone",
    gcName: youngFounding ? "The founding fathers" : "Cornerstone Homes",
  };
  const starterProject = projectFromTender(state, starter, starter.estimatedCost * 1.15);
  if (youngFounding) {
    starterProject.gcId = undefined;
    starterProject.payDelta = 0;
  }
  ensureProjects(state).push(starterProject);
  // The board survives registration (v1.14): held prologue gigs stay
  // held — promises keep ticking — and unaccepted postings move to
  // the owner service board beside the plan room. Nobody teleports:
  // if you're standing on (or driving to) a gig, you stay there and
  // the new crew starts the contract.
  const held = heldGigs(state);
  const boardCards = state.tenders.filter((t) => t.gig !== undefined);
  const playerBusyWithGig =
    held.length > 0 &&
    (workerTravelling(state, player) ||
      held.some((h) => h.id === player.projectId) ||
      held.some((h) => h.id === playerLocationOf(state).projectId));
  apprentice.projectId = starterProject.id;
  apprentice.siteId = starterProject.id;
  apprentice.travel = null;
  labourer.projectId = starterProject.id;
  labourer.siteId = starterProject.id;
  labourer.travel = null;
  if (!playerBusyWithGig) {
    state.travel = null;
    player.travel = null;
    state.playerSiteId = starterProject.id;
    player.siteId = starterProject.id;
    player.projectId = starterProject.id;
    player.task = "frameWalls";
  } else if (player.travel == null && state.travel) {
    player.travel = { ...state.travel };
  }
  apprentice.task = "frameWalls";
  labourer.task = "stockFloors";
  // No plan room in a young founding town (v1.24) — the board
  // opens when the settlement is a Town.
  state.tenders = youngFounding ? [] : generateTenders(state, rng);
  state.careerStage = "owner";
  state.serviceBoard = boardCards;
  topUpGigBoard(state, rng);
  state.rngState = rng.state();
  // Bev's ledger (v1.4): the prologue's work speaks for itself —
  // the quality of the gigs you ran becomes her opening opinion of
  // the new firm, on top of the respect she already had for you.
  if (state.gigRecord) {
    adjustOpinion(state, "bev", Math.round(state.gigRecord.quality / 8), "Ran clean gigs as a labourer");
  }
  addHistory(state, { kind: "milestone", text: "Registered the business" });
  // Milestone 1 (v1.6): registering is the career moment the
  // primary trait sets on, for the career path.
  setPrimaryTrait(state);
  addLog(state, {
    kind: "info",
    title: "Business registered",
    body: youngFounding
      ? `${state.companyName} is on the books — the first registered firm in a ${townStageOf(state)} still finding its feet. First contract: ${starterProject.name}, ${starterProject.totalSqFt.toLocaleString()} sq ft at $${starterProject.contractValue.toLocaleString()}, founder-funded. The service board opens when the settlement is a Village, the GC plan room at a Town; until then the founders' dailies and the street carry you.`
      : `${state.companyName} is on the books. First contract: ${starterProject.name}, ${starterProject.totalSqFt.toLocaleString()} sq ft at $${starterProject.contractValue.toLocaleString()}. The gig board comes with you — three service slots now, in their own lane beside the plan room, and your word of mouth (${wordOfMouthOf(state)}) shapes what the street posts.`,
  });
  return { ok: true, message: "Business registered. You're a contractor now." };
}

export const expiresInDays = (state: GameState, workerExpiry: number | undefined): number | null =>
  workerExpiry === undefined || workerExpiry === Infinity
    ? null
    : workerExpiry - (Math.floor(state.time / daysToMinutes(1)) + 1);

/* ---------- The Live Shift (v1.2) ---------- */

/**
 * The three objectives for a Live Shift on this project: safety and
 * flow always, plus the first applicable piece of real work — frame,
 * tape, inspect, or raw progress. Deterministic: the same project
 * state always deals the same objectives.
 */
export function generateObjectives(_state: GameState, p: Project): LiveObjective[] {
  const objectives: LiveObjective[] = [
    { id: "safe", label: "Zero incidents this shift", kind: "safe", target: 0, done: false },
    { id: "flow", label: "Reach 70 flow", kind: "flow", target: 70, done: false },
  ];
  const framedGap = p.totalSqFt - framedOf(p);
  const tapeGap = inspectedHungOf(p) - p.taped;
  if (framedGap > 0) {
    const n = Math.min(800, Math.round(framedGap));
    objectives.push({ id: "frame", label: `Frame ${n.toLocaleString()} sq ft this shift`, kind: "frame", target: n, done: false });
  } else if (tapeGap > 0) {
    const n = Math.min(600, Math.round(tapeGap));
    objectives.push({ id: "tape", label: `Tape ${n.toLocaleString()} sq ft this shift`, kind: "tape", target: n, done: false });
  } else if (
    p.inspectionDueAt !== undefined ||
    framedOf(p) > inspectedFramedOf(p) ||
    projectHung(p) > inspectedHungOf(p)
  ) {
    objectives.push({ id: "inspect", label: "Pass an inspection", kind: "inspect", target: 0, done: false });
  } else {
    objectives.push({ id: "progress", label: "Gain 15% completion", kind: "progress", target: 0.15, done: false });
  }
  return objectives;
}

/**
 * Start a Live Shift: a focused, opt-in session on the player's
 * project (or the first active one). Bonuses only — nothing here,
 * or anywhere in the mode, punishes ending early or walking away.
 */
export function startLiveShift(state: GameState): ActionResult {
  if (state.liveShift) return fail("A Live Shift is already running.");
  // One paid shift per day (v1.52.1): a shift that settled with a
  // bonus today can't be re-run for a second payout. A quiet,
  // unpaid walk-away sets no latch — leaving still loses nothing.
  if (state.liveShiftPaidDay === dayOf(state.time))
    return fail("You've already run today's Live Shift — the next one opens tomorrow.");
  const player = state.workers.find((w) => w.isPlayer);
  const p = (player ? workerProject(state, player) : null) ?? activeProjects(state)[0] ?? null;
  if (!p) return fail("No active project — win a contract first.");
  if (player && isGigProject(p) && (workerTravelling(state, player) || workerLocationOf(state, player).projectId !== p.id))
    return fail("You're not on that service site — drive there first, then run the shift.");
  state.liveShift = {
    projectId: p.id,
    objectives: generateObjectives(state, p),
    flow: 30,
    flowPeak: 30,
    prompt: null,
    promptCount: 0,
    nextPromptAt: state.time + 60,
    mgRounds: state.liveMgDay?.day === dayOf(state.time) ? state.liveMgDay.rounds : 0,
    mgBest: 0,
    startedAt: state.time,
    snapshot: {
      framed: framedOf(p),
      taped: p.taped,
      incidents: p.incidents,
      completion: projectCompletion(p),
    },
  };
  addLog(state, {
    kind: "info",
    title: "Live Shift",
    body: `You're on site at ${p.name} for this one. Toolbox talk first, then work. Leave whenever — quitting time is respected here.`,
  });
  return { ok: true, message: `Live Shift started: ${p.name}.` };
}

/** Give the morning toolbox talk. One per shift, before the stream starts. */
export function chooseTalk(state: GameState, talkId: string): ActionResult {
  const live = state.liveShift;
  if (!live) return fail("No Live Shift is running.");
  if (live.talkId) return fail("The talk's already been given.");
  const talk = liveTalkById(talkId);
  if (!talk) return fail("Unknown talk.");
  live.talkId = talkId;
  // The quality talk's effect lands at settlement after a real
  // stretch on site (v1.52.2) — talk-and-leave in seconds used to
  // halve deficiency chance on every project for free.
  return { ok: true, message: `${talk.label} given. The day is set.` };
}

/**
 * End the Live Shift — at 15:00, or whenever the player says so.
 * Settlement is identical either way: $150 per objective done, +1
 * standing with the project's GC for a clean sweep, and +40 XP to
 * the player's weakest field skill. No objective done still ends
 * clean: no penalty, ever.
 */
export function endLiveShift(state: GameState): ActionResult {
  const live = state.liveShift;
  if (!live) return fail("No Live Shift is running.");
  // Settlement is idempotent (v1.52.1): clear the session and set
  // the paid-day latch before any money moves, so a repeated call,
  // a reload, or the 15:00 auto-end racing a manual tap can never
  // pay the same objective twice.
  state.liveShift = null;
  const p = projectsOf(state).find((x) => x.id === live.projectId) ?? null;
  // The safety objective is scored now: it held if the project's
  // incident count never moved from the morning snapshot — and
  // only over a real stretch on site. Zero incidents in zero
  // minutes is not an objective earned; it was a $150 click farm
  // (Richard's playtest, 2026-12-11: start/end paid every time).
  const elapsed = state.time - live.startedAt;
  if (live.talkId === "quality" && p && elapsed >= 60) p.liveQuality = true;
  const safe = live.objectives.find((o) => o.kind === "safe");
  if (safe && p && elapsed >= 60 && p.incidents === live.snapshot.incidents) safe.done = true;
  const done = live.objectives.filter((o) => o.done);
  // Character signal (v1.6): showing up in person and getting
  // something done is the passionate habit.
  if (done.length >= 1) bumpSignal(state, "passionate", 3);
  const earned: string[] = [];
  if (done.length > 0) {
    state.liveShiftPaidDay = dayOf(live.startedAt);
    const bonus = done.length * 150;
    state.cash += bonus;
    earned.push(`$${bonus.toLocaleString()} in objective bonuses (${done.length} of ${live.objectives.length})`);
  }
  if (p && live.objectives.length > 0 && done.length === live.objectives.length) {
    if (isGigProject(p)) {
      // Service work is cash and name, not GC standing (v1.14).
      state.wordOfMouth = Math.min(100, wordOfMouthOf(state) + 2);
      earned.push("a clean sweep — word of mouth +2");
    } else {
      adjustGcRep(state, p.gcId, 1);
      earned.push(`a clean sweep — reputation with ${p.gcName ?? "the GC"} +1`);
    }
  }
  // The XP, like the bonus, is for a shift actually worked: an
  // objective earned, or an hour on site. Clicking in and out
  // teaches nothing.
  const player = state.workers.find((w) => w.isPlayer);
  if (player && (done.length > 0 || elapsed >= 60)) {
    const fieldSkills: SkillId[] = ["framing", "boardHanging", "taping"];
    let weakest: SkillId = fieldSkills[0];
    for (const s of fieldSkills) if (skillLevel(player, s) < skillLevel(player, weakest)) weakest = s;
    player.xp[weakest] += 40;
    earned.push(`+40 XP to ${SKILLS.find((s) => s.id === weakest)?.label ?? weakest}`);
  }
  const summary = earned.length
    ? `Shift over. Earned: ${earned.join("; ")}.`
    : elapsed < 60
      ? "Shift over. Too short to score — objectives pay for a shift worked, and leaving early still costs nothing."
      : "Shift over. Quiet day — no bonuses, and no penalties either. That's the deal.";
  addLog(state, { kind: "info", title: "Live Shift over", body: summary });
  return { ok: true, message: summary };
}

/** Answer the waiting Live Shift prompt. */
export function resolveLivePrompt(state: GameState, optionId: string): ActionResult {
  const live = state.liveShift;
  if (!live || !live.prompt) return fail("Nothing is waiting on an answer.");
  const prompt = live.prompt;
  if (!prompt.options.some((o) => o.id === optionId)) return fail("That isn't one of the options.");
  const rng = createRng(state.rngState || state.seed);
  const message = applyLivePromptOutcome(state, prompt, optionId, rng);
  state.rngState = rng.state();
  live.prompt = null;
  live.nextPromptAt = state.time + 60;
  return { ok: true, message: message || undefined };
}

/** Mini-game rounds allowed per Live Shift. */
export const MG_MAX_ROUNDS = 3;
/** Inspected-but-untaped board (sq ft) a round of box work needs. */
export const MG_MIN_GAP = 100;

/**
 * Play one round of "Run the box" (see minigame.ts): five strikes,
 * scored and averaged. The hand-worked area goes straight onto the
 * project's taped total at that quality — and a Clean-or-better
 * round marks the project hands-on, the only route to Finish
 * Level 5 at completion.
 */
export function playMiniGameRound(state: GameState, positions: number[]): ActionResult {
  const live = state.liveShift;
  if (!live) return fail("The box comes out during a Live Shift.");
  if (live.mgRounds >= MG_MAX_ROUNDS)
    return fail("That's the box work for this shift — three rounds is a day's worth of mud.");
  const p = projectsOf(state).find((x) => x.id === live.projectId);
  if (!p) return fail("The project is gone.");
  const gap = inspectedHungOf(p) - p.taped;
  if (gap < MG_MIN_GAP)
    return fail("Not enough inspected board waiting on tape — the box needs at least 100 sq ft ready.");
  if (positions.length === 0) return fail("No strikes recorded.");
  const avg = roundScore(positions);
  const applied = Math.min(gap, 120 + avg * 2);
  p.taped += applied;
  if (state.totals) state.totals.taped += applied;
  if (avg >= 40) p.handsOn = true;
  live.mgRounds++;
  state.liveMgDay = { day: dayOf(state.time), rounds: live.mgRounds };
  live.mgBest = Math.max(live.mgBest, avg);
  const player = state.workers.find((w) => w.isPlayer);
  if (player) player.xp.taping += Math.round(12 * (avg / 50));
  return {
    ok: true,
    message: `${roundGrade(avg)} — ${Math.round(applied).toLocaleString()} sq ft taped by hand (round ${live.mgRounds} of ${MG_MAX_ROUNDS}).${
      avg >= 40 ? " This job counts as hands-on: Finish Level 5 is on the table." : ""
    }`,
  };
}

/* ---------- Night school & COR (v1.4) ---------- */

/** What a course costs THIS time: base tuition, +25% per repeat. */
export const courseTuition = (state: GameState, course: CourseDef): number =>
  Math.round(course.tuition * Math.pow(1.25, state.courseRepeats?.[course.id] ?? 0));

/**
 * Enrol the player in a night-school course. Tuition is a company
 * expense for a registered business (cash or credit, like any
 * other company cost); in the prologue it comes out of the single
 * wallet. One course at a time — the evenings are spoken for
 * until it completes in the sim's daily gate.
 */
export function enrollCourse(state: GameState, courseId: string): ActionResult {
  const course = courseById(courseId);
  if (!course) return fail("Unknown course.");
  if (state.course) return fail("You're already mid-course — one set of evenings at a time.");
  const tuition = courseTuition(state, course);
  if (careerStageOf(state) === "owner") {
    if (!canAfford(state, tuition))
      return fail(`Tuition is $${tuition.toLocaleString()} — the company can't cover it right now.`);
  } else if (state.cash < tuition) {
    return fail(`Tuition is $${tuition.toLocaleString()} — you don't have it yet.`);
  }
  state.cash -= tuition;
  // Character signal (v1.6): night school is the skill-oriented
  // habit too — and it retires the Old school call.
  bumpSignal(state, "skillOriented", 2);
  state.trainedEver = true;
  state.course = { id: course.id, daysLeft: course.days };
  addLog(state, {
    kind: "info",
    title: "Night school",
    body: `Enrolled in ${course.name}: ${course.days} evenings of classes, $${tuition.toLocaleString()} of tuition. The days will feel longer; the work will get better.`,
  });
  return { ok: true, message: `Enrolled in ${course.name}.` };
}

/** The COR application fee. */
export const COR_FEE = 1200;
/** Days the COR auditors spend in your paperwork and on your sites. */
export const COR_AUDIT_DAYS = 10;

/**
 * Apply for COR certification: the audit-based credential the big
 * GCs gate their largest tenders behind. Needs a safety foundation
 * (player Safety 8, or the Safety Leadership course), a record
 * that can survive scrutiny (hidden risk under 35), and the fee.
 * The audit itself counts down in the sim's daily gate.
 */
export function applyForCor(state: GameState): ActionResult {
  if (careerStageOf(state) !== "owner")
    return fail("COR is a company certification — register the business first.");
  if (state.corCertified) return fail("You're already COR certified.");
  if (state.corAudit) return fail("Your COR application is already under audit.");
  const player = state.workers.find((w) => w.isPlayer);
  const safety = player ? skillLevel(player, "safety") : 0;
  const viaCourse = (state.courseRepeats?.safetyLead ?? 0) >= 1;
  if (safety < 8 && !viaCourse)
    return fail("COR needs a safety foundation: player Safety level 8, or the Safety Leadership course completed.");
  if (riskOf(state) >= 35)
    return fail("Your safety record won't survive an audit right now — bring the scrutiny down first.");
  if (!canAfford(state, COR_FEE)) return fail(`The COR application fee is $${COR_FEE.toLocaleString()}.`);
  state.cash -= COR_FEE;
  state.corAudit = { daysLeft: COR_AUDIT_DAYS };
  addLog(state, {
    kind: "info",
    title: "COR application filed",
    body: `The application is in, with the $${COR_FEE.toLocaleString()} fee. Auditors will spend the next ${COR_AUDIT_DAYS} days in your paperwork — and on your sites.`,
  });
  return { ok: true, message: "COR application filed — the audit begins." };
}

/* ---------- Towns, developments, legacy & retirement (v1.5) ---------- */

/**
 * Move the firm's base to another town. The plan room there posts
 * its own work; jobs already running are untouched — a contract
 * doesn't care where your office is this week.
 */
export function switchTown(state: GameState, town: string): ActionResult {
  if (town !== "halston" && town !== "portsable") return fail("No such town.");
  if (townOf(state) === town) return fail(`You're already working out of ${activeCity(state).name}.`);
  // The Founding (v1.24): you live within the town you're raising.
  // Until it's a Town, the founders' stake — and your home — are here.
  if (!stageGateOpen(state, "town"))
    return fail("You live in the town you're founding. Port Sable can wait until New Halston is a Town.");
  // v1.52.2 QA: each town keeps its own boards. Switching stashes
  // the boards you're leaving and restores the ones you left there
  // — toggling towns used to reroll both boards free, bypassing
  // the refresh economies. Held gigs ride along untouched.
  const boards = (state.townBoards ??= {});
  boards[townOf(state)] = { tenders: state.tenders, serviceBoard: state.serviceBoard };
  state.activeTown = town;
  const stashed = boards[town];
  if (stashed) {
    state.tenders = stashed.tenders;
    state.serviceBoard = stashed.serviceBoard;
  } else {
    const rng = createRng(state.rngState || state.seed);
    state.tenders =
      careerStageOf(state) === "labourer" ? generateGigs(state, rng, 3) : generateTenders(state, rng);
    if (careerStageOf(state) === "owner") {
      state.serviceBoard = generateGigs(state, serviceBoardRng(state), servicePostingCap(state));
    }
    state.rngState = rng.state();
  }
  const name = activeCity(state).name;
  addLog(state, {
    kind: "info",
    title: "On the road",
    body: `Working out of ${name} now. New town, new plan room — the crews there will learn your name the same way Halston did: one finished job at a time.`,
  });
  return { ok: true, message: `Working out of ${name} now.` };
}

/**
 * Buy a development parcel with company cash. Land is never bought
 * on the operating line — the one asset you can't hand back needs
 * money that's actually yours. Three builders then bid the job.
 */
export function buyLand(state: GameState, devId: number): ActionResult {
  const dev = (state.developments ?? []).find((d) => d.id === devId);
  if (!dev) return fail("That parcel is gone.");
  if (dev.stage !== "land") return fail("That parcel is already past the buying stage.");
  if (state.cash < dev.landCost)
    return fail(
      `Land is bought with cash, not credit — you need $${dev.landCost.toLocaleString()} in the bank (you have $${Math.round(state.cash).toLocaleString()}).`,
    );
  state.cash -= dev.landCost;
  dev.stage = "bidding";
  const rng = createRng(state.rngState || state.seed);
  const pool = [...RIVALS.map((r) => r.name), ...GCS.map((g) => g.name)];
  const firms: string[] = [];
  while (firms.length < 3 && pool.length > 0) firms.push(pool.splice(rng.int(0, pool.length - 1), 1)[0]);
  dev.bids = firms.map((firm) => {
    const price = Math.round(dev.buildSqFt * (2.9 + rng.next() * 0.7) * (0.92 + rng.next() * 0.2));
    return {
      firm,
      price,
      days: Math.max(10, Math.round(dev.buildSqFt / rng.int(260, 420))),
      reliability: Math.round((0.55 + rng.next() * 0.42) * 100) / 100,
    };
  });
  state.rngState = rng.state();
  addLog(state, {
    kind: "money",
    title: "Land bought",
    body: `${dev.name}: the parcel is yours for $${dev.landCost.toLocaleString()} — cash, no lender. Three builders are pricing the job.`,
  });
  return { ok: true, message: `Land bought for $${dev.landCost.toLocaleString()}. Three bids are coming in.` };
}

/**
 * Hire the builder for your development. From here the sim's daily
 * gate pays the draws and counts the days — choose on more than
 * price: a cheap, flaky builder bills you daily either way.
 */
export function chooseBid(state: GameState, devId: number, bidIndex: number): ActionResult {
  const dev = (state.developments ?? []).find((d) => d.id === devId);
  if (!dev) return fail("That parcel is gone.");
  if (dev.stage !== "bidding" || !dev.bids) return fail("That development isn't out for bids.");
  const bid = dev.bids[bidIndex];
  if (!bid) return fail("No such bid.");
  dev.chosenBid = bidIndex;
  dev.stage = "building";
  dev.progress = 0;
  dev.daysElapsed = 0;
  addLog(state, {
    kind: "info",
    title: "Builder hired",
    body: `${bid.firm} will build ${dev.name} for $${bid.price.toLocaleString()} over about ${bid.days} days, paid in daily draws. Now you know how the GCs felt.`,
  });
  return { ok: true, message: `${bid.firm} hired — construction starts tomorrow.` };
}

/* --- Subcontracting out (v1.9) --- */

/** Going rate per sq ft for a subbed phase, before the firm's
 * factor (0.85–1.25). "whole" is priced off the contract instead. */
export const SUB_PHASE_RATES: Record<SubPhase, number> = {
  framing: 1.05,
  hang: 1.15,
  taping: 0.95,
  whole: 0,
};

/** The area a phase sub covers: what's left of the phase right now. */
export const subRemaining = (p: Project, phase: SubPhase): number => {
  switch (phase) {
    case "framing":
      return Math.max(0, p.totalSqFt - framedOf(p));
    case "hang":
      return Math.max(0, p.totalSqFt - projectHung(p));
    case "taping":
      return Math.max(0, p.totalSqFt - p.taped);
    case "whole":
      return p.totalSqFt;
  }
};

/** Why this phase can't be subbed right now, or null if it can. */
export function subBlocker(state: GameState, p: Project, phase: SubPhase): string | null {
  if (p.completed) return "That job is finished.";
  if (p.solo) return "Service work is your own crew\u2019s — subs don\u2019t take partial scopes.";
  if (p.totalSqFt < 2500) return "Subcontractors won't quote under 2,500 sq ft.";
  if (activeSub(p, "whole")) return "A firm already holds the whole contract.";
  if (phase === "whole") {
    if (state.reputation < 20) return "Subbing a whole contract is GC work — it takes headline reputation 20.";
    if ((p.subs ?? []).length > 0) return "This job already has subcontract history.";
    if (
      framedOf(p) > 0 ||
      insulatedOf(p) > 0 ||
      projectHung(p) > 0 ||
      p.taped > 0 ||
      (p.requiresDig && dugOf(p) > 0)
    )
      return "The whole contract can only be subbed before your crew starts work.";
    return null;
  }
  if (activeSub(p, phase)) return "A sub is already working that phase.";
  if (subRemaining(p, phase) <= 0) return "That phase is already done.";
  return null;
}

/**
 * Price a phase out to three firms. Offers regenerate fresh on
 * every view (the development-bid rng pattern): price is the
 * phase's remaining area at the going rate, bent by the firm's
 * factor; the duration is the area at the firm's daily pace;
 * reliability is rolled raw (0.5–0.97) and shown only as a word.
 */
export function requestSubOffers(state: GameState, projectId: string, phase: SubPhase): ActionResult {
  const p = projectsOf(state).find((x) => x.id === projectId);
  if (!p) return fail("No such project.");
  const blocked = subBlocker(state, p, phase);
  if (blocked) return fail(blocked);
  const rng = createRng(state.rngState || state.seed);
  const pool = [...RIVALS.map((r) => r.name), ...GCS.map((g) => g.name)];
  const firms: string[] = [];
  while (firms.length < 3 && pool.length > 0) firms.push(pool.splice(rng.int(0, pool.length - 1), 1)[0]);
  const area = subRemaining(p, phase);
  const list = firms.map((firm) => {
    const reliability = Math.round((0.5 + rng.next() * 0.47) * 100) / 100;
    if (phase === "whole") {
      return {
        firm,
        price: Math.round(p.contractValue * 0.88 * (0.9 + rng.next() * 0.2)),
        days: Math.max(5, Math.round(p.totalSqFt / rng.int(220, 380))),
        reliability,
        areaSqFt: p.totalSqFt,
      };
    }
    return {
      firm,
      price: Math.round(area * SUB_PHASE_RATES[phase] * (0.85 + rng.next() * 0.4)),
      days: Math.max(2, Math.round(area / rng.int(220, 380))),
      reliability,
      areaSqFt: area,
    };
  });
  state.rngState = rng.state();
  p.subOffers = { phase, list };
  return { ok: true, message: `Three firms priced the ${phase === "whole" ? "whole contract" : phase}.` };
}

/**
 * Sign a subcontract. The price re-scales to the phase's remaining
 * area at signing (the crew may have moved it since the quote).
 * On the whole-contract path you keep a 12% GC margin off the
 * contract value, paid at award; the sub then executes every phase
 * under the daily machinery, and the job still carries your name.
 */
export function acceptSub(state: GameState, projectId: string, offerIndex: number): ActionResult {
  const p = projectsOf(state).find((x) => x.id === projectId);
  if (!p) return fail("No such project.");
  const offers = p.subOffers;
  if (!offers) return fail("No offers on the table — price the phase first.");
  const offer = offers.list[offerIndex];
  if (!offer) return fail("No such offer.");
  const phase = offers.phase;
  const blocked = subBlocker(state, p, phase);
  if (blocked) return fail(blocked);
  const remaining = subRemaining(p, phase);
  if (phase !== "whole" && remaining <= 0) return fail("Nothing left to sub.");
  const scale = phase === "whole" ? 1 : remaining / offer.areaSqFt;
  const sub: SubContract = {
    id: state.nextId++,
    phase,
    firm: offer.firm,
    priceTotal: Math.round(offer.price * scale),
    paidSoFar: 0,
    areaSqFt: phase === "whole" ? p.totalSqFt * (p.requiresDig ? 5 : 4) : remaining,
    doneSqFt: 0,
    startSqFt:
      phase === "framing"
        ? framedOf(p)
        : phase === "hang"
          ? projectHung(p)
          : phase === "taping"
            ? p.taped
            : 0,
    days: Math.max(1, Math.round(offer.days * scale)),
    reliability: offer.reliability,
    state: "active",
  };
  (p.subs ??= []).push(sub);
  delete p.subOffers;
  if (phase === "whole") {
    // The margin is the spread (v1.52.2): the contract bills in
    // full and the sub draws their price — banking 12% at award
    // on top paid the margin twice.
    const marginKept = Math.round(p.contractValue - sub.priceTotal);
    addLog(state, {
      kind: "money",
      title: "Whole contract subbed",
      body: `${offer.firm} takes the whole job on ${p.name} for $${sub.priceTotal.toLocaleString()}, paid in daily draws. The contract bills $${Math.round(p.contractValue).toLocaleString()} — your GC margin is the $${marginKept.toLocaleString()} spread, earned as the job bills. The job still carries your name.`,
    });
    return { ok: true, message: `Whole contract subbed to ${offer.firm}. Your margin is the $${marginKept.toLocaleString()} spread as it bills.` };
  }
  addLog(state, {
    kind: "info",
    title: "Phase subbed out",
    body: `${offer.firm} takes the ${phase} on ${p.name}: ${Math.round(remaining).toLocaleString()} sq ft for $${sub.priceTotal.toLocaleString()}, about ${sub.days} days, paid in daily draws. Your crew stands down on that phase.`,
  });
  return { ok: true, message: `${offer.firm} signed for the ${phase}.` };
}

/**
 * Fund a community project in the active town: company cash in
 * full, the town's needs move, the amenity stands with your name
 * on it, and the legacy grows. Once per project per town.
 */
export function fundLegacy(state: GameState, projectId: string): ActionResult {
  const project = legacyProjectById(projectId);
  if (!project) return fail("No such project.");
  const town = townOf(state);
  const done = (state.legacyProjects ??= []);
  if (done.some((e) => e.id === projectId && e.town === town))
    return fail(`${activeCity(state).name} already has its ${project.name.toLowerCase()} — you built it.`);
  if (state.cash < project.cost)
    return fail(
      `Community work is paid in cash — $${project.cost.toLocaleString()} needed (you have $${Math.round(state.cash).toLocaleString()}).`,
    );
  state.cash -= project.cost;
  const city = activeCity(state);
  if (project.effect.jobs) city.jobs = Math.min(100, city.jobs + project.effect.jobs);
  if (project.effect.housing) city.housing = Math.min(100, city.housing + project.effect.housing);
  (city.amenities ??= []).push(project.name);
  done.push({ id: projectId, town });
  state.legacyScore = legacyOf(state) + project.legacy;
  addHistory(state, { kind: "milestone", text: `Funded the ${project.name} in ${city.name}` });
  addLog(state, {
    kind: "info",
    title: "Give back",
    body: `${project.name} in ${city.name}: funded at $${project.cost.toLocaleString()}. No tender, no holdback — some jobs you do because the town is yours too.`,
  });
  return { ok: true, message: `${project.name} funded in ${city.name}. Legacy +${project.legacy}.` };
}

/**
 * Ask to retire: raises the confirmation choice. Below a legacy
 * of 40 there is nothing worth banking yet, and the game says so.
 */
export function requestRetire(state: GameState): ActionResult {
  if (legacyOf(state) < 40)
    return fail("A legacy of 40 is worth banking — yours is still being written.");
  offerChoice(state, {
    id: "retire",
    title: "Retire the company?",
    body: "Bank this career's legacy and start fresh: a new company under the same name, the starter contract, the first crew. Every retirement leaves its mark — +2% crew output (up to +10%) and +$1,500 starting cash per retirement, forever. The heirlooms in the display case carry over whole — a tool box handed down, nothing spent and nothing picked.",
    options: [
      { id: "confirm", label: "Retire and start fresh" },
      { id: "cancel", label: "Not yet" },
    ],
  });
  return { ok: true };
}

/**
 * Retire the company in place: build the fresh owner game (same
 * player, company, traits, difficulty; seed advanced by the
 * retirement count), carry the prestige record across, add the
 * per-retirement starting-cash bonus, and swap the state's
 * contents wholesale so every reference the UI holds stays valid.
 */
export function retireCompany(state: GameState): void {
  const retirements = state.prestige?.retirements ?? 0;
  const player = state.workers.find((w) => w.isPlayer);
  const fresh = newGame({
    playerName: player?.name ?? "You",
    companyName: state.companyName,
    trait: state.playerTrait ?? player?.trait ?? "safetyMinded",
    traitMinor: state.playerTraitMinor,
    difficulty: state.difficulty,
    seed: state.seed + retirements + 1,
    careerStart: false,
  });
  const newRetirements = retirements + 1;
  fresh.prestige = {
    retirements: newRetirements,
    bankedLegacy: (state.prestige?.bankedLegacy ?? 0) + legacyOf(state),
  };
  fresh.cash += 1500 * newRetirements;
  // Heirlooms (v1.34) carry across retirement whole — earned
  // day and condition intact, back in the display case for the
  // new crew's hands. Legacy in the literal sense; not the
  // tabled legacy shop, because nothing is spent or chosen.
  if (state.heirlooms) {
    fresh.heirlooms = {};
    for (const [id, record] of Object.entries(state.heirlooms)) {
      if (record)
        fresh.heirlooms[id as HeirloomId] = { ...record, workerId: null };
    }
    if (Object.keys(fresh.heirlooms).length === 0) fresh.heirlooms = undefined;
  }
  // The Aegis (v1.40): retirement is the only road back to the
  // calm, and the next career starts in Act I — but the memorial
  // carries. Names are not prestige currency; they are record.
  if (state.aegis?.memorial?.length) {
    fresh.aegis = { memorial: state.aegis.memorial.map((m) => ({ ...m })) };
  }
  // v1.52.2 QA: language and accessibility prefs are the player's,
  // not the career's — retirement must not reset them.
  if (state.prefs) fresh.prefs = { ...state.prefs };
  for (const key of Object.keys(state)) delete (state as unknown as Record<string, unknown>)[key];
  Object.assign(state, fresh);
}

/* ---------- Groundwork: the subdivision (v1.18) ---------- */

/**
 * Buy the small subdivision: eight raw lots, cash only, at Small
 * contractor (rep 5). This is the Full Build's front door — lots
 * advance survey → clear → excavate in order, each task logged on
 * the house-to-be. Nothing here is sellable or livable yet; that
 * gate is the whole point, and later slices climb toward it.
 * Generation draws from a derived stream so buying land never
 * reshuffles the sim's inspections or tenders.
 */
export function buySubdivision(state: GameState): ActionResult {
  if (careerStageOf(state) !== "owner") return fail("Register the business first — land is an owner's decision.");
  const existing = state.subdivision;
  // A second subdivision (v1.21) only once the first has sold
  // through and families are living in it — the street finished
  // before the next field opens. Track record talks the land down.
  const soldThrough =
    existing !== undefined &&
    existing.lots.every((l) => l.sale?.occupiedDay !== undefined);
  if (existing && !soldThrough)
    return fail("You already own a subdivision. Sell its houses through — families living in them — before buying more ground.");
  if (state.reputation < SUBDIVISION_MIN_REP)
    return fail(`A subdivision takes Small contractor standing (reputation ${SUBDIVISION_MIN_REP}). You're at ${state.reputation}.`);
  const generation = (existing?.generation ?? 0) + 1;
  const landCost = nextSubdivisionLandCost(state, SUBDIVISION_LAND_COST);
  if (state.cash < landCost)
    return fail(
      `Land is bought with cash, not credit — you need $${landCost.toLocaleString()} in the bank (you have $${Math.round(state.cash).toLocaleString()}).`,
    );
  const rng = createRng((state.seed ^ 0x9e3779b9 ^ (state.nextId * 40503) ^ (generation * 2654435761)) >>> 0);
  const name = `${rng.pick(SITE_NAMES)} Estates`;
  const lots: Lot[] = [];
  for (let i = 0; i < SUBDIVISION_LOTS; i++) {
    const plot = generatePlot(rng, "residential");
    plot.investigated = false; // the survey is what tells you the ground
    const footprintSqFt = rng.int(9, 15) * 100;
    lots.push({
      id: generation === 1 ? `lot${i + 1}` : `lot${generation}-${i + 1}`,
      number: i + 1,
      footprintSqFt,
      plot,
      required: lotRequired(footprintSqFt, plot),
      done: Object.fromEntries(GROUND_ORDER.map((t) => [t, 0])) as Lot["done"],
      log: [],
      invested: 0,
    });
  }
  state.cash -= landCost;
  state.subdivision = {
    name,
    town: townOf(state),
    boughtDay: Math.floor(state.time / 1440) + 1,
    landCost,
    lots,
    generation,
  };
  addLog(state, {
    kind: "money",
    title: generation > 1 ? "Next subdivision bought" : "Subdivision bought",
    body: `${name}: ${SUBDIVISION_LOTS} raw lots for $${landCost.toLocaleString()} cash.${generation > 1 ? " The last street sold through and families live there — this is the next field." : ""} Nothing digs until it's surveyed — the order of operations starts at the survey pin.`,
  });
  addHistory(state, { kind: "milestone", text: `Bought ${name} — ${SUBDIVISION_LOTS} lots to build from the ground up.` });
  return { ok: true, message: `${name} is yours — ${SUBDIVISION_LOTS} lots. Survey first.` };
}

/**
 * List a Complete house for sale (v1.21). The gate is Richard's:
 * every task complete and in order, final inspection walked,
 * deficiencies closed — only then is it sellable. Asking reads
 * finish level, build-log quality, housing demand, economy and
 * season (sales.ts), never blindly off WIP.
 */
export function listHouse(state: GameState, lotId: string): ActionResult {
  const lot = state.subdivision?.lots.find((l) => l.id === lotId);
  if (!lot) return fail("No such lot.");
  if (nextGroundTask(lot))
    return fail(`Lot ${lot.number} isn't sellable — every task must be complete and in order first. Next: ${GROUND_TASK_INFO[nextGroundTask(lot)!].label.toLowerCase()}.`);
  if (lot.sale?.soldDay !== undefined) return fail(`Lot ${lot.number} is already sold.`);
  if (lot.sale) return fail(`Lot ${lot.number} is already listed at $${lot.sale.askingPrice.toLocaleString()}.`);
  const askingPrice = askingPriceFor(state, lot);
  lot.sale = { listedDay: Math.floor(state.time / 1440) + 1, askingPrice };
  const q = logQuality(lot);
  addLog(state, {
    kind: "money",
    title: `Listed — Lot ${lot.number}`,
    body: `${state.subdivision!.name}, Lot ${lot.number} listed at $${askingPrice.toLocaleString()} — Finish Level ${lot.finishLevel ?? 2}, build-log quality ${q.score}/100${q.clean ? ", a clean log" : `, ${q.faults} fault${q.faults === 1 ? "" : "s"} in the book`}. Buyers read the log. Carrying $22/day until it sells.`,
  });
  return { ok: true, message: `Lot ${lot.number} listed at $${askingPrice.toLocaleString()}.` };
}

/** Accept a buyer's offer: firm sale, 5% deposit in hand, closing
 * in a week or two, family in days after that. Sold is not yet
 * livable — the sequence finishes in order too. */
export function acceptHouseOffer(state: GameState, lotId: string): ActionResult {
  const lot = state.subdivision?.lots.find((l) => l.id === lotId);
  if (!lot?.sale?.offer) return fail("No live offer on that lot.");
  const offer = lot.sale.offer;
  const today = Math.floor(state.time / 1440) + 1;
  if (today > offer.expiresDay) {
    lot.sale.offer = undefined;
    return fail(`The ${offer.family} family's offer expired. Buyers walk; the house carries on.`);
  }
  const rng = createRng((state.seed ^ (today * 40503) ^ (lot.number * 2654435761) ^ 0xc105) >>> 0);
  lot.sale.soldDay = today;
  lot.sale.salePrice = offer.amount;
  lot.sale.family = offer.family;
  lot.sale.closingDay = today + 7 + Math.floor(rng.next() * 8); // 7–14 days
  lot.sale.offer = undefined;
  const deposit = Math.round(offer.amount * DEPOSIT_RATE);
  state.cash += deposit;
  state.wordOfMouth = Math.min(100, wordOfMouthOf(state) + 1);
  addLog(state, {
    kind: "money",
    title: `Sold — Lot ${lot.number}`,
    body: `The ${offer.family} family buys Lot ${lot.number} at ${state.subdivision!.name} for $${offer.amount.toLocaleString()}. Deposit $${deposit.toLocaleString()} in hand; closing day ${lot.sale.closingDay}, keys and curtains after that.`,
  });
  addHistory(state, { kind: "milestone", text: `House sold: Lot ${lot.number} at ${state.subdivision!.name} to the ${offer.family} family ($${offer.amount.toLocaleString()}).` });
  return { ok: true, message: `Sold to the ${offer.family} family — $${offer.amount.toLocaleString()}, closing day ${lot.sale.closingDay}.` };
}

/** Turn an offer down and keep carrying the house. */
export function declineHouseOffer(state: GameState, lotId: string): ActionResult {
  const lot = state.subdivision?.lots.find((l) => l.id === lotId);
  if (!lot?.sale?.offer) return fail("No live offer on that lot.");
  const family = lot.sale.offer.family;
  lot.sale.offer = undefined;
  return { ok: true, message: `Turned down the ${family} family. The house carries at $22/day; the next buyer reads the same log.` };
}

/**
 * Build-needs lane, crew side (v1.21): put eligible idle hands on
 * the lot's next task — gig ordering by demand. Manual assignment
 * from the City panel still wins; this just musters who is free,
 * lead first where the task is licence-gated.
 */
export function crewBuildNeed(state: GameState, lotId: string): ActionResult {
  const lot = state.subdivision?.lots.find((l) => l.id === lotId);
  if (!lot) return fail("No such lot.");
  const task = nextGroundTask(lot);
  if (!task) return fail(`Lot ${lot.number} is complete — no build need left. List it.`);
  if (lot.sub?.task === task) return fail(`Lot ${lot.number}'s ${GROUND_TASK_INFO[task].label.toLowerCase()} is already subbed to ${lot.sub.firm}.`);
  const idle = state.workers.filter(
    (w) => w.role !== "pm" && !w.lotId && !w.travel && !(w.isPlayer && state.travel) && !groundBlocker(w, task),
  );
  if (idle.length === 0)
    return fail(`No eligible idle hands for ${GROUND_TASK_INFO[task].label.toLowerCase()} on Lot ${lot.number} — specialists stay specialists. Sub it out, or free a hand.`);
  const mustered = idle.slice(0, 3);
  for (const w of mustered) {
    w.lotId = lotId;
    w.task = GROUND_TASK_OF[task];
  }
  return {
    ok: true,
    message: `${mustered.map((w) => w.name).join(", ")} → Lot ${lot.number}: ${GROUND_TASK_INFO[task].label.toLowerCase()}.`,
  };
}

/**
 * Build-needs lane, sub side (v1.21): fixed price, daily draws,
 * the sub bears rework until the task verifies. Materials and
 * equipment still bill the lot as work accrues; framing/drywall
 * subs bring their own stock.
 */
export function subBuildNeed(state: GameState, lotId: string): ActionResult {
  const lot = state.subdivision?.lots.find((l) => l.id === lotId);
  if (!lot) return fail("No such lot.");
  const need = buildNeeds(state).find((n) => n.lotId === lotId);
  if (!need) return fail(`Lot ${lot.number} has no open build need on the lane.`);
  if (lot.sub?.task === need.task) return fail(`Already subbed to ${lot.sub.firm}.`);
  const rng = createRng((state.seed ^ (state.nextId * 40503) ^ (lot.number * 97)) >>> 0);
  const firm = rng.pick(RIVALS).name;
  lot.sub = {
    firm,
    task: need.task,
    price: need.subPrice,
    paid: 0,
    startedDay: Math.floor(state.time / 1440) + 1,
  };
  addLog(state, {
    kind: "money",
    title: `Subbed — Lot ${lot.number}`,
    body: `${firm} takes ${need.label.toLowerCase()} on Lot ${lot.number} at ${state.subdivision!.name} for $${need.subPrice.toLocaleString()} fixed, ~${need.subDays} days, draws daily. Rework is theirs until it verifies; materials still bill the lot.`,
  });
  return { ok: true, message: `${firm} subbed for ${need.label.toLowerCase()} — $${need.subPrice.toLocaleString()}, ~${need.subDays} days.` };
}

/**
 * Assign a worker to a lot's next task in order. Eligibility is
 * trade+stage (groundwork.ts): specialists stay specialists, and
 * lead-gated crews need a lead on the lot before progress accrues
 * — assignment itself is allowed so the crew can muster, the sim
 * simply won't move dirt without a lead, and the panel says why.
 * A curing foundation takes no crew at all: green concrete waits.
 */
export function assignGroundwork(state: GameState, workerId: number, lotId: string): ActionResult {
  const w = state.workers.find((x) => x.id === workerId);
  if (!w) return fail("No such worker");
  const lot = state.subdivision?.lots.find((l) => l.id === lotId);
  if (!lot) return fail("No such lot — buy the subdivision first.");
  const task = nextGroundTask(lot);
  if (!task) return fail(`Lot ${lot.number} is complete — awaiting sale. No crew needed until a buyer walks it.`);
  if (task === "backfill" && lotCuring(lot, state.time))
    return fail(`Lot ${lot.number} is curing — backfill waits until the foundation can take the load.`);
  const blocker = groundBlocker(w, task);
  if (blocker) return fail(blocker);
  w.lotId = lotId;
  w.task = GROUND_TASK_OF[task];
  notePlanWork(state, w);
  // Working at Heights (v1.26): roofing on an expired or missing
  // card is allowed and warned — the risk is priced in the sim,
  // and the warning is printed before anyone climbs.
  const heightWarn =
    task === "roofing" && !certValid(w, "workingAtHeights", state.time)
      ? ` Warning: ${w.name} has no current Working at Heights card — roofing risk more than doubles.`
      : "";
  return {
    ok: true,
    message: `${w.name} (${tradeStageLabel(w)}) → Lot ${lot.number}: ${GROUND_TASK_INFO[task].label.toLowerCase()}.${heightWarn}`,
  };
}

/** Pull a worker off groundwork back to idle. */
export function unassignGroundwork(state: GameState, workerId: number): ActionResult {
  const w = state.workers.find((x) => x.id === workerId);
  if (!w) return fail("No such worker");
  w.lotId = undefined;
  if (GROUND_ORDER.some((t) => GROUND_TASK_OF[t] === w.task)) w.task = "idle";
  return { ok: true, message: `${w.name} off the lot.` };
}


/**
 * Start a tech-tree research project (v1.27, The Magnate). Cash up
 * front, office days on the clock, one at a time — research is
 * bought with money and time, never with luck.
 */
export function startResearch(state: GameState, id: TechId): ActionResult {
  const blocker = researchBlocker(state, id);
  if (blocker) return fail(blocker);
  const def = techDef(id);
  const today = dayOf(state.time);
  state.cash -= def.cost;
  // Act III nodes (v1.43) are fed with exotic material, paid
  // up front like the cash — expedition-brought, never bought.
  if (def.exotic && state.aegis) {
    const [kind, need] = def.exotic;
    state.aegis.exotics ??= {};
    state.aegis.exotics[kind] = Math.max(0, (state.aegis.exotics[kind] ?? 0) - need);
  }
  magnateOf(state).research = { id, startedDay: today, doneDay: today + def.days };
  addLog(state, {
    kind: "info",
    title: `Research — ${def.name}`,
    body: `The office takes on ${def.name}: $${def.cost.toLocaleString()} committed, ${def.days} days of drawings, trials and supplier visits. Online day ${today + def.days}. ${def.lesson}`,
  });
  return {
    ok: true,
    message: `${def.name} research started — $${def.cost.toLocaleString()}${def.exotic ? ` and ${def.exotic[1]} exotic material` : ""}, online day ${today + def.days}.`,
  };
}

/**
 * Equip an heirloom to a worker, or return it to the display
 * case with workerId null (v1.34). One per worker: giving a
 * second heirloom to the same hands puts the first back in the
 * case — the swap is stated, never silent.
 */
export function equipHeirloom(
  state: GameState,
  id: HeirloomId,
  workerId: number | null,
): ActionResult {
  const record = heirloomRecord(state, id);
  if (!record) return fail("That heirloom hasn't been earned yet.");
  const def = heirloomDef(id);
  if (workerId === null) {
    record.workerId = null;
    return { ok: true, message: `${def.name} is back in the display case.` };
  }
  const w = state.workers.find((x) => x.id === workerId);
  if (!w) return fail("No such worker");
  let swapped = "";
  for (const [otherId, other] of Object.entries(state.heirlooms ?? {})) {
    if (other && otherId !== id && other.workerId === workerId) {
      other.workerId = null;
      swapped = ` ${heirloomDef(otherId as HeirloomId).name} returns to the case — one heirloom per pair of hands.`;
    }
  }
  record.workerId = workerId;
  return { ok: true, message: `${w.name} carries ${def.name} now.${swapped}` };
}

/**
 * Sharpen and oil an heirloom back to full condition (v1.34).
 * Light-touch maintenance: a flat $25, no downtime — the stone
 * comes out at lunch, not for a service week.
 */
export function maintainHeirloom(state: GameState, id: HeirloomId): ActionResult {
  const record = heirloomRecord(state, id);
  if (!record) return fail("That heirloom hasn't been earned yet.");
  const def = heirloomDef(id);
  if ((record.condition ?? 100) >= 100)
    return fail(`${def.name} is already sharp and oiled.`);
  if (!canAfford(state, HEIRLOOM_MAINTAIN_COST))
    return fail(`Not enough cash or credit ($${HEIRLOOM_MAINTAIN_COST} needed for the stone and oil)`);
  state.cash -= HEIRLOOM_MAINTAIN_COST;
  record.condition = 100;
  return {
    ok: true,
    message: `${def.name}: sharpened, oiled, wiped down ($${HEIRLOOM_MAINTAIN_COST}). Full strength again.`,
  };
}

/**
 * Bastion works (v1.41, Aegis Phase B): fortification tiers,
 * sealing pushes, fortification repair. Logic lives in
 * aegis.ts; these wrappers price the credit floor and log.
 * Act I answers plainly — the sky is still whole.
 */
export function startFortification(
  state: GameState,
  town: TownId,
  kind: FortKind,
): ActionResult {
  const r = beginFortification(state, town, kind, dayOf(state.time), -creditLimitFor(state.reputation));
  if (!r.ok) return fail(r.reason ?? "The work can't start.");
  addLog(state, { kind: "info", title: "Bastion work begins", body: r.message! });
  return { ok: true, message: r.message };
}

export function startSealing(state: GameState, town: TownId): ActionResult {
  const r = beginSealing(state, town, dayOf(state.time), -creditLimitFor(state.reputation));
  if (!r.ok) return fail(r.reason ?? "The work can't start.");
  addLog(state, { kind: "info", title: "Sealing work begins", body: r.message! });
  return { ok: true, message: r.message };
}

export function repairBastion(state: GameState, town: TownId): ActionResult {
  const r = repairFortifications(state, town, -creditLimitFor(state.reputation));
  if (!r.ok) return fail(r.reason ?? "Nothing to repair.");
  addLog(state, { kind: "money", title: "Fortifications made whole", body: r.message! });
  return { ok: true, message: r.message };
}

/** Bloomsteel sealing (v1.42): five tiles, living material. */
export function startBloomSealing(state: GameState, town: TownId): ActionResult {
  const r = beginSealing(state, town, dayOf(state.time), -creditLimitFor(state.reputation), true);
  if (!r.ok) return fail(r.reason ?? "The work can't start.");
  addLog(state, { kind: "info", title: "Bloomsteel sealing begins", body: r.message! });
  return { ok: true, message: r.message };
}

/**
 * Gate Expeditions (v1.42, Phase C): crew through the Gate for
 * exotic materials. Risk was printed before dispatch; the log
 * states who went and when they're due back.
 */
export function startExpedition(
  state: GameState,
  town: TownId,
  depth: 1 | 2 | 3,
  workerIds?: number[],
): ActionResult {
  const r = beginExpedition(
    state,
    town,
    depth,
    dayOf(state.time),
    -creditLimitFor(state.reputation),
    workerIds,
  );
  if (!r.ok) return fail(r.reason ?? "The Gate stays shut.");
  addLog(state, { kind: "warn", title: "Through the Gate", body: r.message! });
  return { ok: true, message: r.message };
}

/** Resonant tool upgrade (v1.42): exotics worked into a kit. */
export function upgradeTool(state: GameState, workerId: number): ActionResult {
  const r = upgradeResonantTool(state, workerId, -creditLimitFor(state.reputation));
  if (!r.ok) return fail(r.reason ?? "The working can't be done.");
  addLog(state, { kind: "money", title: "A stranger kit", body: r.message! });
  return { ok: true, message: r.message };
}

/**
 * Anchor Station zones (v1.43, Act III): the interstellar
 * large process, raised zone by zone in the bound world.
 * Logic lives in aegis.ts; this wrapper prices the credit
 * floor and logs. Before the Binding it answers plainly.
 */
export function startAnchorZone(state: GameState, zone: AnchorZoneId): ActionResult {
  const r = beginAnchorZone(state, zone, dayOf(state.time), -creditLimitFor(state.reputation));
  if (!r.ok) return fail(r.reason ?? "The zone can't start.");
  addLog(state, { kind: "info", title: "Anchor Station work begins", body: r.message! });
  return { ok: true, message: r.message };
}

/**
 * Answer the presented story beat (v1.35). Only the head of the
 * queue can be answered — scenes play in the order the career
 * earned them, one at a time. Consequences are bounded by the
 * definitions in story.ts: regard, word of mouth, a few hundred
 * dollars, a point or three of legacy. No RNG is drawn; a scene
 * is authored, not rolled.
 */
export function answerStoryBeat(
  state: GameState,
  beatId: string,
  optionId: string,
): ActionResult {
  const def = presentedBeat(state);
  if (!def || def.id !== beatId) return fail("That moment isn't waiting.");
  const option = def.options.find((o) => o.id === optionId);
  if (!option) return fail("That isn't one of the answers.");
  const story = state.story!;
  story.queue = (story.queue ?? []).slice(1);
  (story.answered ??= {})[def.id] = option.id;
  const fx = option.effect;
  for (const [who, delta, reason] of fx.opinion ?? [])
    adjustOpinion(state, who, delta, reason);
  if (fx.wom)
    state.wordOfMouth = Math.min(100, Math.max(0, wordOfMouthOf(state) + fx.wom));
  if (fx.cash) state.cash += fx.cash;
  if (fx.legacy) state.legacyScore = legacyOf(state) + fx.legacy;
  if (fx.loyalty)
    for (const w of state.workers)
      if (!w.isPlayer) w.loyalty = Math.min(100, Math.max(0, (w.loyalty ?? 70) + fx.loyalty));
  if (fx.signal) bumpSignal(state, fx.signal[0], fx.signal[1]);
  addLog(state, { kind: "info", title: def.title, body: option.outcome });
  return { ok: true, message: option.outcome };
}

/**
 * Dismiss the presented beat (v1.35): the default outcome stated
 * on the card applies, exactly as if chosen. A scene can wait,
 * but it is never a toll gate.
 */
export function dismissStoryBeat(state: GameState, beatId: string): ActionResult {
  const def = presentedBeat(state);
  if (!def || def.id !== beatId) return fail("That moment isn't waiting.");
  return answerStoryBeat(state, beatId, def.defaultOption);
}
