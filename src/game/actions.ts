import { FIRST_NAMES, RIVALS, ROLE_INFO, certById, seasonOfDay, taskById, traitById } from "./content";
import { dayOf, daysToMinutes } from "./clock";
import { createRng } from "./rng";
import { skillLevel, xpForLevel } from "./skills";
import {
  MARGINS,
  UNION_WAGE_MULT,
  activeProjects,
  canAfford,
  certValid,
  ensureProjects,
  generateTenders,
  grantCert,
  labourModelOf,
  makeWorker,
  maxProjects,
  projectFromTender,
  tierOf,
} from "./state";
import { addLog, boardPrice, lumberPrice, maybeUnlock } from "./sim";
import { TRAITS } from "./content";
import type { CertId, GameState, Margin, Role, TaskId } from "./types";

export type ActionResult = { ok: true; message?: string } | { ok: false; reason: string };

const fail = (reason: string): ActionResult => ({ ok: false, reason });

/** Why a worker can't take a task, or null if they can. */
export function taskBlocker(state: GameState, workerId: number, taskId: TaskId): string | null {
  const w = state.workers.find((x) => x.id === workerId);
  if (!w) return "No such worker";
  const task = taskById(taskId);
  if (!task.roles.includes(w.role)) return `${ROLE_INFO[w.role].label}s can't do this`;
  if (task.requiresCert && w.certs[task.requiresCert] === undefined)
    return `Locked: needs ${certById(task.requiresCert).name}`;
  return null;
}

export function assignTask(state: GameState, workerId: number, taskId: TaskId): ActionResult {
  const blocker = taskBlocker(state, workerId, taskId);
  if (blocker) return fail(blocker);
  const w = state.workers.find((x) => x.id === workerId)!;
  w.task = taskId;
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
export function orderMaterials(
  state: GameState,
  kind: MaterialKind,
  amount: number,
  opts?: { rush?: boolean },
): ActionResult {
  const isLumber = kind === "lumber";
  const stock = isLumber ? (state.supplier.lumberStock ?? 300) : state.supplier.stock;
  if (amount <= 0) return fail(isLumber ? "Order at least one bundle" : "Order at least one board");
  if (stock < amount)
    return fail(
      isLumber
        ? `Supplier only has ${Math.floor(stock)} bundles of lumber`
        : `Supplier only has ${Math.floor(stock)} boards`,
    );
  const player = state.workers.find((w) => w.isPlayer);
  const orderingLevel = player ? skillLevel(player, "ordering") : 1;
  const quirkHours = activeProjects(state)[0]?.quirk.extraLeadHours ?? 0;
  // Winter roads and yard conditions add a couple of hours to every drop.
  const winterHours = seasonOfDay(dayOf(state.time)) === "Winter" ? 2 : 0;
  const standardLeadHours = Math.max(4, state.supplier.leadHours - orderingLevel * 0.5) + quirkHours + winterHours;
  const rush = opts?.rush === true;
  const leadHours = rush ? Math.max(1, Math.ceil(standardLeadHours / 4)) : standardLeadHours;
  const basePrice = isLumber ? lumberPrice(state) : boardPrice(state);
  const unitPrice = rush ? basePrice * 1.25 : basePrice;
  const cost = Math.round(unitPrice * amount);
  if (!canAfford(state, cost)) return fail(`Not enough cash or credit ($${cost.toLocaleString()} needed)`);
  state.cash -= cost;
  if (isLumber) state.supplier.lumberStock = stock - amount;
  else state.supplier.stock -= amount;
  state.orders.push({ kind, boards: amount, arrivesAt: state.time + Math.round(leadHours * 60) });
  if (player) player.xp.ordering += 15;
  const noun = isLumber ? `${amount} bundles of lumber` : `${amount} boards`;
  return {
    ok: true,
    message: rush
      ? `${noun} ordered for $${cost.toLocaleString()}, rush delivery in ~${Math.round(leadHours)} h.`
      : `${noun} ordered for $${cost.toLocaleString()}, arriving in ${Math.round(leadHours)} h.`,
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
  const w = makeWorker(state.nextId++, name, role, trait, { time: state.time });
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
  state.rngState = rng.state();
  state.cash -= cost;
  state.workers.push(w);
  const player = state.workers.find((x) => x.isPlayer);
  if (player) player.xp.hiring += 20;
  addLog(state, {
    kind: "info",
    title: "New hire",
    body: `${w.name} joins as ${ROLE_INFO[role].label.toLowerCase()} (${traitById(trait).label.toLowerCase()}).`,
  });
  return { ok: true, message: `${w.name} hired.` };
}

export function train(state: GameState, workerId: number, certId: CertId): ActionResult {
  const w = state.workers.find((x) => x.id === workerId);
  if (!w) return fail("No such worker");
  if (w.trainingUntil !== undefined && w.trainingUntil > state.time) return fail(`${w.name} is already in training`);
  const def = certById(certId);
  if (certValid(w, certId, state.time) && def.validityDays === Infinity) return fail("Already certified");
  if (certId === "tradeCert" && w.role === "labourer") return fail("Labourers need an apprenticeship first");
  if (!canAfford(state, def.cost)) return fail(`Not enough cash or credit ($${def.cost} needed for training)`);
  state.cash -= def.cost;
  grantCert(w, certId, state.time + Math.round(def.hours * 60));
  w.trainingUntil = state.time + Math.round(def.hours * 60);
  w.trainingCert = certId;
  maybeUnlock(state, "heights");
  return { ok: true, message: `${w.name} is off the crew for ${def.hours} h of ${def.name}.` };
}

export function winChance(state: GameState, margin: Margin): number {
  const player = state.workers.find((w) => w.isPlayer);
  const bidding = player ? skillLevel(player, "bidding") : 1;
  const bonus = player ? traitById(player.trait).bidBonus : 0;
  const c = MARGINS[margin].winChance + state.reputation * 0.01 + bidding * 0.004 + bonus;
  return Math.max(0.05, Math.min(0.95, c));
}

export function submitBid(state: GameState, tenderId: number, margin: Margin): ActionResult {
  const running = activeProjects(state).length;
  const limit = maxProjects(state);
  if (running >= limit)
    return fail(
      `You're running ${running} projects — your limit as ${tierOf(state).name} is ${limit}. Finish one, grow reputation, or hire a project manager.`,
    );
  const tender = state.tenders.find((t) => t.id === tenderId);
  if (!tender) return fail("That tender has closed");
  const rng = createRng(state.rngState || state.seed);
  // Rival subs chasing the same tender drag the win chance down.
  const chance = Math.max(0.05, Math.min(0.95, winChance(state, margin) - (tender.rivalPressure ?? 0)));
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
    addLog(state, { kind: "warn", title: "Bid lost", body: `${tender.name} went to ${winner.name}.` });
    return { ok: true, message: `Lost to ${winner.name}. Try another tender.` };
  }
  state.rngState = rng.state();
  const marginBonus = player ? traitById(player.trait).marginBonus : 0;
  const value = tender.estimatedCost * (1 + MARGINS[margin].markup + marginBonus);
  const project = projectFromTender(state, tender, value);
  ensureProjects(state).push(project);
  // The owner personally oversees the newest job; everyone else stays put.
  if (player) player.projectId = project.id;
  addLog(state, {
    kind: "money",
    title: "Contract won",
    body: `${tender.name} at $${project.contractValue.toLocaleString()}. Site: ${tender.quirk.label.toLowerCase()}.`,
  });
  return { ok: true, message: "Contract won!" };
}

/** Move a worker (or project manager) onto another active project. */
export function assignProject(state: GameState, workerId: number, projectId: string): ActionResult {
  const w = state.workers.find((x) => x.id === workerId);
  if (!w) return fail("No such worker");
  const p = activeProjects(state).find((x) => x.id === projectId);
  if (!p) return fail("That project isn't running");
  w.projectId = projectId;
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
  const fee = 150;
  if (!canAfford(state, fee)) return fail(`Not enough cash or credit ($${fee} needed for plan room access)`);
  state.cash -= fee;
  const rng = createRng(state.rngState || state.seed);
  state.tenders = generateTenders(state, rng);
  state.rngState = rng.state();
  return { ok: true, message: "New tenders posted." };
}

export const expiresInDays = (state: GameState, workerExpiry: number | undefined): number | null =>
  workerExpiry === undefined || workerExpiry === Infinity
    ? null
    : workerExpiry - (Math.floor(state.time / daysToMinutes(1)) + 1);
