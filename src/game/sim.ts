import {
  COMMERCIAL_PAYMENT_DAYS,
  HOLDBACK_RATE,
  HOLDBACK_RELEASE_DAYS,
  RESIDENTIAL_PAYMENT_DAYS,
  SQFT_PER_BOARD,
  WASTE_FACTOR,
  certById,
  taskById,
  traitById,
} from "./content";
import { daysToMinutes, formatClock, isShiftTime } from "./clock";
import { createRng, type Rng } from "./rng";
import { skillLevel } from "./skills";
import { certExpired, generateTenders } from "./state";
import { isAvailable, isLead, supervisionReport } from "./supervision";
import type { GameState, LogEntry, Project, Worker } from "./types";

const STEP_MINUTES = 15;
const MAX_LOG = 60;
/** Chance of an incident per worker per hour of work, before multipliers. */
const BASE_INCIDENT_RATE = 0.0004;

export interface AdvanceSummary {
  minutes: number;
  cashDelta: number;
  sqftHung: number;
  sqftTaped: number;
  incidents: number;
}

export const projectHung = (p: Project): number => p.hungWalls + p.hungCeilings;
export const projectCompletion = (p: Project): number =>
  Math.min(1, (projectHung(p) + p.taped) / (2 * p.totalSqFt));

export const boardPrice = (state: GameState): number => {
  const scarcity = Math.max(0, (500 - state.supplier.stock) / 500);
  return Math.round(state.supplier.basePrice * (1 + scarcity * 0.3) * 100) / 100;
};

export function addLog(state: GameState, entry: Omit<LogEntry, "time">): void {
  state.log.unshift({ time: state.time, ...entry });
  if (state.log.length > MAX_LOG) state.log.length = MAX_LOG;
}

/** Advance the world by a number of game minutes. Mutates state. */
export function advance(state: GameState, minutes: number): AdvanceSummary {
  const rng = createRng(state.rngState || state.seed);
  const startCash = state.cash;
  const summary: AdvanceSummary = { minutes, cashDelta: 0, sqftHung: 0, sqftTaped: 0, incidents: 0 };
  let remaining = Math.max(0, minutes);
  while (remaining > 0) {
    const step = Math.min(STEP_MINUTES, remaining);
    stepWorld(state, step, rng, summary);
    state.time += step;
    remaining -= step;
  }
  state.rngState = rng.state();
  summary.cashDelta = state.cash - startCash;
  return summary;
}

function stepWorld(state: GameState, step: number, rng: Rng, summary: AdvanceSummary): void {
  const hours = step / 60;

  // Deliveries arrive in the yard.
  for (const o of state.orders.filter((o) => o.arrivesAt <= state.time)) {
    state.boardsYard += o.boards;
    addLog(state, { kind: "info", title: "Delivery arrived", body: `${o.boards} boards dropped in the yard.` });
  }
  state.orders = state.orders.filter((o) => o.arrivesAt > state.time);

  // The supplier restocks slowly.
  state.supplier.stock = Math.min(2000, state.supplier.stock + 30 * hours);

  // Payments come in when due.
  for (const r of state.receivables.filter((r) => r.dueAt <= state.time)) {
    state.cash += r.amount;
    addLog(state, { kind: "money", title: "Payment received", body: `${r.label}: $${Math.round(r.amount).toLocaleString()}` });
  }
  state.receivables = state.receivables.filter((r) => r.dueAt > state.time);

  // Back from training or injury.
  for (const w of state.workers) {
    if (w.trainingUntil !== undefined && w.trainingUntil <= state.time) {
      const cert = w.trainingCert;
      w.trainingUntil = undefined;
      w.trainingCert = undefined;
      if (cert) {
        addLog(state, { kind: "info", title: "Training complete", body: `${w.name} earned ${certById(cert).name}.` });
        w.record.push(`${formatClock(state.time)}: earned ${certById(cert).name}`);
      }
    }
    if (w.injuredUntil !== undefined && w.injuredUntil <= state.time) {
      w.injuredUntil = undefined;
      addLog(state, { kind: "info", title: "Back on the crew", body: `${w.name} is cleared to work again.` });
    }
  }

  const p = state.project;
  if (!p || p.completed || !isShiftTime(state.time) || p.stopWorkUntil > state.time) {
    for (const w of state.workers) w.fatigue = Math.max(0, w.fatigue - 9 * hours);
    return;
  }

  const report = supervisionReport(state);
  const player = state.workers.find((w) => w.isPlayer);
  const crewFatigueMult = player ? traitById(player.trait).crewFatigueMult : 1;

  for (const w of state.workers) {
    if (!isAvailable(w, state.time)) continue;
    const task = taskById(w.task);
    const lead = isLead(w, state.time);

    if (lead) w.xp.supervision += 4 * hours * traitById(w.trait).xpMult;
    if (w.task === "idle") {
      w.fatigue = Math.max(0, w.fatigue - 4 * hours);
      continue;
    }

    const trait = traitById(w.trait);
    const fatigueMult = Math.max(0.6, 1 - w.fatigue / 250);
    const supEff = lead ? 1 : report.efficiency * (w.role === "apprentice" ? report.apprenticeEfficiency : 1);
    const level = task.skill ? skillLevel(w, task.skill) : 1;
    const rate = task.baseRate * (1 + level * 0.02) * trait.rateMult * fatigueMult * supEff;

    let did = 0;
    if (w.task === "stockFloors") {
      did = Math.min(state.boardsYard, rate * p.quirk.stockMult * hours);
      state.boardsYard -= did;
      state.boardsFloor += did;
    } else if (w.task === "hangWalls" || w.task === "hangCeilings") {
      const isCeiling = w.task === "hangCeilings";
      const scope = p.totalSqFt * (isCeiling ? p.ceilingShare : 1 - p.ceilingShare);
      const done = isCeiling ? p.hungCeilings : p.hungWalls;
      const boardsLimit = (state.boardsFloor * SQFT_PER_BOARD) / WASTE_FACTOR;
      did = Math.max(0, Math.min(rate * hours, scope - done, boardsLimit));
      state.boardsFloor -= (did / SQFT_PER_BOARD) * WASTE_FACTOR;
      if (isCeiling) p.hungCeilings += did;
      else p.hungWalls += did;
      summary.sqftHung += did;
    } else if (w.task === "tape") {
      did = Math.max(0, Math.min(rate * hours, projectHung(p) - p.taped));
      p.taped += did;
      summary.sqftTaped += did;
    }

    if (did > 0 && task.skill) w.xp[task.skill] += 10 * hours * trait.xpMult;
    w.xp.safety += 1 * hours * trait.xpMult;
    w.fatigue = Math.min(100, w.fatigue + 5 * hours * (w.isPlayer ? 1 : crewFatigueMult));
    state.cash -= w.wagePerHour * hours;

    rollIncident(state, w, hours, lead ? 1 : report.riskMult, rng, summary);
    if (p.stopWorkUntil > state.time) break; // a stop-work order halts the site
  }

  // Quality control catches nothing yet: it's a placeholder skill for deficiencies.
  checkBilling(state, rng);
}

function rollIncident(
  state: GameState,
  w: Worker,
  hours: number,
  supervisionRisk: number,
  rng: Rng,
  summary: AdvanceSummary,
): void {
  const p = state.project!;
  const task = taskById(w.task);
  let mult = task.risk * supervisionRisk * traitById(w.trait).riskMult;
  if (task.requiresCert && certExpired(w, task.requiresCert, state.time)) mult *= 20;
  if (w.fatigue > 70) mult *= 2;
  mult *= 1 - Math.min(0.5, skillLevel(w, "safety") * 0.01);
  if (!rng.chance(BASE_INCIDENT_RATE * mult * hours)) return;

  summary.incidents++;
  p.incidents++;
  state.lastIncidentTime = state.time;
  const expired = task.requiresCert && certExpired(w, task.requiresCert, state.time);
  const backcharge = Math.max(1500, Math.round(p.contractValue * 0.05));
  state.cash -= backcharge;
  state.reputation = Math.max(0, state.reputation - 2);
  p.stopWorkUntil = state.time + daysToMinutes(2);
  w.injuredUntil = state.time + daysToMinutes(10);
  w.task = "idle";
  const cause = expired
    ? `${w.name}'s ${certById(task.requiresCert!).name} card had expired.`
    : w.fatigue > 70
      ? `${w.name} was exhausted.`
      : "A slip on a busy floor.";
  w.record.push(`${formatClock(state.time)}: injured during ${task.label.toLowerCase()}`);
  addLog(state, {
    kind: "incident",
    title: `Incident: ${w.name} hurt during ${task.label.toLowerCase()}`,
    body: `${cause} Stop-work order for 2 days. GC backcharge $${backcharge.toLocaleString()}. Reputation -2.`,
    realWorld: expired ? certById(task.requiresCert!).realWorld : certById("awareness").realWorld,
  });
}

function checkBilling(state: GameState, rng: Rng): void {
  const p = state.project;
  if (!p || p.completed) return;
  const completion = projectCompletion(p);

  if (p.kind === "commercial") {
    const tenths = Math.floor(completion * 10 + 1e-9);
    if (tenths > p.billedTenths) {
      const gross = p.contractValue * 0.1 * (tenths - p.billedTenths);
      p.billedTenths = tenths;
      state.receivables.push({
        label: `${p.name} progress invoice (${tenths * 10}%)`,
        amount: gross * (1 - HOLDBACK_RATE),
        dueAt: state.time + daysToMinutes(COMMERCIAL_PAYMENT_DAYS),
      });
      addLog(state, {
        kind: "money",
        title: "Invoice sent",
        body: `$${Math.round(gross).toLocaleString()} billed. 10% holdback kept back; the rest is due in ${COMMERCIAL_PAYMENT_DAYS} days.`,
        realWorld: "Ontario's Construction Act requires 10% holdback on each payment, released after the work is substantially done.",
      });
    }
  }

  if (completion >= 1) {
    p.completed = true;
    if (p.kind === "residential") {
      state.receivables.push({
        label: `${p.name} final payment`,
        amount: p.contractValue,
        dueAt: state.time + daysToMinutes(RESIDENTIAL_PAYMENT_DAYS),
      });
    } else {
      state.receivables.push({
        label: `${p.name} holdback release`,
        amount: p.contractValue * HOLDBACK_RATE,
        dueAt: state.time + daysToMinutes(HOLDBACK_RELEASE_DAYS),
      });
    }
    const repGain = p.incidents === 0 ? 2 : 1;
    state.reputation += repGain;
    for (const w of state.workers) {
      w.task = "idle";
      w.record.push(`${formatClock(state.time)}: completed ${p.name}`);
    }
    addLog(state, {
      kind: "info",
      title: "Project complete",
      body: `${p.name} is done. Reputation +${repGain}. Pick your next tender from the Bids tab.`,
    });
    state.tenders = generateTenders(state, rng);
  }
}
