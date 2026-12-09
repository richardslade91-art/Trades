import {
  COMMERCIAL_PAYMENT_DAYS,
  HOLDBACK_RATE,
  HOLDBACK_RELEASE_DAYS,
  MINUTES_PER_DAY,
  RESIDENTIAL_PAYMENT_DAYS,
  SHIFT_START_HOUR,
  SQFT_PER_BOARD,
  WASTE_FACTOR,
  GCS,
  LIVE_PROMPTS,
  RIVALS,
  cardById,
  certById,
  scenarioById,
  seasonOfDay,
  taskById,
  toolTierOf,
} from "./content";
import { dayOf, daysToMinutes, formatClock, hourOf, isShiftTime } from "./clock";
import { createRng, type Rng } from "./rng";
import { skillLevel, totalLevel } from "./skills";
import {
  CREDIT_DAILY_RATE,
  OFFICE_OVERHEAD_PER_DAY,
  SQFT_PER_LUMBER_BUNDLE,
  UNION_DUES_PER_WORKER_DAY,
  activeProjects,
  addHistory,
  addRisk,
  adjustGcRep,
  careerStageOf,
  certExpired,
  certValid,
  cityOf,
  creditLimitFor,
  difficultyOf,
  ensureProjects,
  generateGigs,
  generateTenders,
  gcRepOf,
  labourModelOf,
  projectsOf,
  riskOf,
  tierIndexOf,
  traitModsFor,
  unlockCard,
  workerProject,
  workerTraitMods,
} from "./state";
import { isAvailable, isLead, supervisionReport, type SupervisionReport } from "./supervision";
import type { CertId, GameState, GcId, LivePrompt, LogEntry, Project, SkillId, ToolTier, Worker } from "./types";

const STEP_MINUTES = 15;
const MAX_LOG = 60;
/** Chance of an incident per worker per hour of work, before multipliers. */
const BASE_INCIDENT_RATE = 0.0004;
/** Workplace-insurance premium (v1.1): dollars per covered worker per
 * 30 days at a clean record, scaled by the hidden risk score. */
const PREMIUM_BASE_PER_WORKER = 48;
/** Certs whose completion counts as safety training for risk purposes. */
const SAFETY_CERTS: CertId[] = ["awareness", "whmis", "firstAid", "workingAtHeights", "supervisor"];

export interface AdvanceSummary {
  minutes: number;
  cashDelta: number;
  sqftHung: number;
  sqftTaped: number;
  sqftFramed: number;
  incidents: number;
}

export const projectHung = (p: Project): number => p.hungWalls + p.hungCeilings;

/**
 * Framing/inspection progress. Projects from pre-v0.5 saves have no framing
 * fields; they are grandfathered as fully framed and fully inspected so an
 * in-progress job is never sent backwards.
 */
export const framedOf = (p: Project): number => p.framed ?? p.totalSqFt;
/** Insulation progress. Pre-v0.10 saves have no insulation field; like
 * framing, they are grandfathered (already-framed counts as insulated). */
export const insulatedOf = (p: Project): number => p.insulated ?? framedOf(p);
export const inspectedFramedOf = (p: Project): number => p.inspectedFramed ?? framedOf(p);
export const inspectedHungOf = (p: Project): number => p.inspectedHung ?? projectHung(p);

/**
 * Excavation progress, in sq ft equivalents. Projects that don't dig
 * (residential, gigs, everything pre-v1.0) read as fully dug — the
 * framing gate below then costs them nothing.
 */
export const dugOf = (p: Project): number => p.dug ?? (p.requiresDig ? 0 : p.totalSqFt);

/** How the dirt fights back: digging rate multipliers by soil, before
 * the bedrock and water-table adjustments in the excavate branch. */
export const SOIL_DIG_MULT: Record<string, number> = { clay: 0.85, sand: 1.1, till: 0.95, silt: 1 };

export const projectCompletion = (p: Project): number =>
  p.requiresDig
    ? Math.min(1, (dugOf(p) + framedOf(p) + insulatedOf(p) + projectHung(p) + p.taped) / (5 * p.totalSqFt))
    : Math.min(1, (framedOf(p) + insulatedOf(p) + projectHung(p) + p.taped) / (4 * p.totalSqFt));

export const boardPrice = (state: GameState): number => {
  const scarcity = Math.max(0, (500 - state.supplier.stock) / 500);
  return Math.round(state.supplier.basePrice * (1 + scarcity * 0.3) * 100) / 100;
};

export const lumberPrice = (state: GameState): number => {
  const stock = state.supplier.lumberStock ?? 300;
  const scarcity = Math.max(0, (300 - stock) / 300);
  return Math.round((state.supplier.lumberBasePrice ?? 60) * (1 + scarcity * 0.3) * 100) / 100;
};

export function addLog(state: GameState, entry: Omit<LogEntry, "time">): void {
  state.log.unshift({ time: state.time, ...entry });
  if (state.log.length > MAX_LOG) state.log.length = MAX_LOG;
}

/** Unlock a learning card and log it the first time it is earned. */
export function maybeUnlock(state: GameState, id: string): void {
  if (unlockCard(state, id)) {
    addLog(state, { kind: "info", title: "Learning card unlocked", body: cardById(id)?.title ?? id });
  }
}

/** Accumulate a lifetime counter for the Record tab. */
function bumpTotals(
  state: GameState,
  key: "framed" | "hung" | "taped" | "billed" | "incidents" | "level5",
  v: number,
): void {
  if (v === 0) return;
  if (!state.totals) state.totals = { framed: 0, hung: 0, taped: 0, billed: 0, incidents: 0 };
  state.totals[key] = (state.totals[key] ?? 0) + v;
}

/**
 * A solo gig worker answers to the homeowner, not a supervision chain:
 * no efficiency penalty, no supervision risk. The prologue player works
 * alone and shouldn't be punished for having no foreman — they ARE the
 * crew.
 */
const SOLO_REPORT: SupervisionReport = {
  leads: 1,
  capacity: 99,
  supervised: 0,
  efficiency: 1,
  riskMult: 1,
  apprentices: 0,
  apprenticeLimit: 99,
  apprenticeEfficiency: 1,
};

/** Advance the world by a number of game minutes. Mutates state. */
export function advance(state: GameState, minutes: number): AdvanceSummary {
  const rng = createRng(state.rngState || state.seed);
  const startCash = state.cash;
  const summary: AdvanceSummary = { minutes, cashDelta: 0, sqftHung: 0, sqftTaped: 0, sqftFramed: 0, incidents: 0 };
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
  const season = seasonOfDay(dayOf(state.time));

  // Interest on the operating line of credit. Negative cash is a loan, so
  // it accrues every step — even overnight and between projects — with a
  // single reminder in the log per game day.
  if (state.cash < 0) {
    state.cash -= -state.cash * CREDIT_DAILY_RATE * (hours / 24);
    const today = dayOf(state.time);
    if (state.lastInterestDay !== today) {
      state.lastInterestDay = today;
      addLog(state, {
        kind: "warn",
        title: "Line of credit",
        body: `You're carrying a credit balance of $${Math.round(-state.cash).toLocaleString()}. Interest accrues at 0.15% per day.`,
      });
    }
  }

  // Union dues come off the top every day, project or not.
  if (labourModelOf(state) === "union") {
    state.cash -= state.workers.length * UNION_DUES_PER_WORKER_DAY * (hours / 24);
  }

  // Once a day: office overhead (once the firm rates an office) and the
  // bankruptcy check — end a day overrunning the credit line and the
  // firm collapses (see runBankruptcy).
  {
    const today = dayOf(state.time);
    if (state.lastOverheadDay !== today) {
      state.lastOverheadDay = today;
      if (tierIndexOf(state) >= 1) state.cash -= OFFICE_OVERHEAD_PER_DAY;
      if (state.cash < -creditLimitFor(state.reputation)) runBankruptcy(state);
      checkScenario(state);
      driftLoyalty(state, rng);
      dailyLiability(state, today, rng);
      // The town's grid and water system age a little every day;
      // building is what pushes back.
      const city = cityOf(state);
      city.power = Math.max(10, city.power - 0.2);
      city.water = Math.max(10, city.water - 0.2);
    }
  }

  // Deliveries arrive in the yard. Orders from old saves have no kind: boards.
  for (const o of state.orders.filter((o) => o.arrivesAt <= state.time)) {
    if (o.kind === "lumber") {
      state.lumberYard = (state.lumberYard ?? 0) + o.boards;
      addLog(state, {
        kind: "info",
        title: "Delivery arrived",
        body: `${o.boards} bundles of lumber dropped in the yard.`,
      });
    } else {
      state.boardsYard += o.boards;
      addLog(state, { kind: "info", title: "Delivery arrived", body: `${o.boards} boards dropped in the yard.` });
    }
  }
  state.orders = state.orders.filter((o) => o.arrivesAt > state.time);

  // The supplier restocks slowly.
  state.supplier.stock = Math.min(2000, state.supplier.stock + 30 * hours);
  state.supplier.lumberStock = Math.min(300, (state.supplier.lumberStock ?? 300) + 30 * hours);

  // Payments come in when due.
  for (const r of state.receivables.filter((r) => r.dueAt <= state.time)) {
    state.cash += r.amount;
    addLog(state, { kind: "money", title: "Payment received", body: `${r.label}: $${Math.round(r.amount).toLocaleString()}` });
    // Commercial money teaches its own lessons: prompt payment when an
    // invoice lands, and holdback law when the holdback finally comes back.
    if (r.label.includes("progress invoice") || r.label.includes("holdback release")) maybeUnlock(state, "promptPay");
    if (r.label.includes("holdback release")) {
      maybeUnlock(state, "holdback");
      maybeUnlock(state, "lien");
    }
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
        // Investing in people is remembered: trained workers are loyaler.
        if (!w.isPlayer) w.loyalty = Math.min(100, (w.loyalty ?? 70) + 8);
        // Training is the cheap end of the liability chain: safety
        // courses pull the hidden risk score down the most, any
        // completed training helps a little.
        addRisk(state, SAFETY_CERTS.includes(cert) ? -5 : -2);
      }
    }
    if (w.injuredUntil !== undefined && w.injuredUntil <= state.time) {
      w.injuredUntil = undefined;
      addLog(state, { kind: "info", title: "Back on the crew", body: `${w.name} is cleared to work again.` });
    }
  }

  // Booked inspections resolve when their time comes, before crews start.
  for (const ip of activeProjects(state)) {
    if (ip.inspectionDueAt !== undefined && ip.inspectionDueAt <= state.time) {
      resolveInspection(state, ip, rng);
    }
  }

  const act = activeProjects(state);
  const player = state.workers.find((w) => w.isPlayer);
  const crewFatigueMult = player ? traitModsFor(player.trait, state.playerTraitMinor).crewFatigueMult : 1;
  // Union training culture: field skills and safety both come 10% faster.
  const xpLabourMult = labourModelOf(state) === "union" ? 1.1 : 1;

  if (!isShiftTime(state.time)) {
    for (const w of state.workers) w.fatigue = Math.max(0, w.fatigue - 9 * hours);
    updateLiveShift(state, step, 0, rng);
    if (state.cash < 0) maybeUnlock(state, "creditCard");
    return;
  }

  // Yard practice runs whether or not a contract does: a worker set to
  // it trains their weakest field skill (framing, hanging, taping) at
  // 6 XP per hour, wages as usual, lighter fatigue than real work.
  for (const w of state.workers) {
    if (!isAvailable(w, state.time) || w.role === "pm" || w.task !== "practice") continue;
    state.cash -= w.wagePerHour * hours;
    const mods = workerTraitMods(state, w);
    const fieldSkills: SkillId[] = ["framing", "boardHanging", "taping"];
    let weakest: SkillId = fieldSkills[0];
    for (const s of fieldSkills) if (skillLevel(w, s) < skillLevel(w, weakest)) weakest = s;
    w.xp[weakest] += 6 * hours * mods.xpMult * xpLabourMult;
    w.xp.safety += 1 * hours * mods.xpMult * xpLabourMult;
    w.fatigue = Math.min(100, w.fatigue + 3 * hours * (w.isPlayer ? 1 : crewFatigueMult));
  }

  if (act.length === 0) {
    // Nothing to run: the field crew isn't paid, but project managers are
    // salaried — their wages run through shifts regardless.
    for (const w of state.workers) {
      if (isAvailable(w, state.time) && w.role === "pm") state.cash -= w.wagePerHour * hours;
      if (w.task !== "practice") w.fatigue = Math.max(0, w.fatigue - 9 * hours);
    }
    updateLiveShift(state, step, 0, rng);
    if (state.cash < 0) maybeUnlock(state, "creditCard");
    return;
  }

  // Solo gigs have no supervision chain to report on (see SOLO_REPORT).
  const reports = new Map(
    act.filter((p) => !p.solo).map((p) => [p.id, supervisionReport(state, p)]),
  );
  // Running a crew past its supervision or apprentice limits teaches a lesson.
  for (const r of reports.values()) {
    if (r.supervised > r.capacity || r.apprentices > r.apprenticeLimit) {
      maybeUnlock(state, "supervisionCard");
      break;
    }
  }

  const liveShift = state.liveShift ?? null;
  let liveProgress = 0;
  for (const w of state.workers) {
    if (!isAvailable(w, state.time)) continue;

    if (w.role === "pm") {
      // Salaried coordination: wages only — no task work, no XP.
      state.cash -= w.wagePerHour * hours;
      w.fatigue = Math.max(0, w.fatigue - 4 * hours);
      continue;
    }
    if (w.task === "practice") continue; // handled above

    const p = workerProject(state, w);
    if (!p) continue;
    if (p.stopWorkUntil > state.time) {
      // Their site is shut down; the crew is sent home unpaid.
      w.fatigue = Math.max(0, w.fatigue - 4 * hours);
      continue;
    }

    const report = p.solo ? SOLO_REPORT : reports.get(p.id)!;
    const task = taskById(w.task);
    const lead = isLead(w, state.time);
    const mods = workerTraitMods(state, w);

    if (lead) w.xp.supervision += 4 * hours * mods.xpMult;
    if (w.task === "idle") {
      w.fatigue = Math.max(0, w.fatigue - 4 * hours);
      continue;
    }

    const fatigueMult = Math.max(0.6, 1 - w.fatigue / 250);
    const supEff = lead ? 1 : report.efficiency * (w.role === "apprentice" ? report.apprenticeEfficiency : 1);
    const level = task.skill ? skillLevel(w, task.skill) : 1;
    // A project manager coordinating this job lifts the whole crew's output.
    const pmBonus = state.workers.some(
      (x) => x.role === "pm" && isAvailable(x, state.time) && workerProject(state, x) === p,
    )
      ? 1.05
      : 1;
    // Good tools are good output: the kit multiplies every field task.
    const FIELD_TASKS = ["stockFloors", "frameWalls", "insulate", "hangWalls", "hangCeilings", "tape"];
    const toolMult = FIELD_TASKS.includes(w.task) ? toolTierOf(w.toolTier).mult : 1;
    // Live Shift (v1.2): on the focused project, the production talk
    // lifts rates, and a crew in flow (50+) lifts them further.
    const liveMult =
      liveShift && liveShift.projectId === p.id
        ? (liveShift.talkId === "production" ? 1.1 : 1) * (liveShift.flow >= 50 ? 1.25 : 1)
        : 1;
    const rate = task.baseRate * (1 + level * 0.02) * mods.rateMult * fatigueMult * supEff * pmBonus * toolMult * liveMult;

    let did = 0;
    if (w.task === "stockFloors") {
      // A current forklift card speeds up stocking; a rain delay stops it cold.
      // Winter cold and spring mud slow every trip across the yard.
      const forkliftMult = certValid(w, "forklift", state.time) ? 1.3 : 1;
      const seasonMult = season === "Winter" ? 0.8 : season === "Spring" ? 0.9 : 1;
      const weatherBlocked = state.weatherUntil !== undefined && state.time < state.weatherUntil;
      did = weatherBlocked
        ? 0
        : Math.min(state.boardsYard, rate * p.quirk.stockMult * seasonMult * forkliftMult * hours);
      state.boardsYard -= did;
      state.boardsFloor += did;
      // The same trip moves lumber, a few bundles at a time (no forklift bonus).
      const didLumber = weatherBlocked
        ? 0
        : Math.min(state.lumberYard ?? 0, rate * 0.04 * p.quirk.stockMult * seasonMult * hours);
      state.lumberYard = (state.lumberYard ?? 0) - didLumber;
      state.lumberFloor = (state.lumberFloor ?? 0) + didLumber;
    } else if (w.task === "excavate") {
      // Digging is priced in sq ft equivalents of footprint. The dirt
      // sets the pace: sand flies, clay fights, shallow rock and a high
      // water table both slow the machines down.
      const soilMult =
        (p.plot ? (SOIL_DIG_MULT[p.plot.soil] ?? 1) : 1) *
        (p.plot?.bedrock === "shallow" ? 0.7 : 1) *
        (p.plot?.water === "high" ? 0.85 : 1);
      const before = dugOf(p);
      did = Math.max(0, Math.min(rate * soilMult * hours, p.totalSqFt - before));
      p.dug = before + did;
      if (did > 0 && before < p.totalSqFt && p.dug >= p.totalSqFt - 1e-6) {
        p.dug = p.totalSqFt;
        addLog(state, {
          kind: "info",
          title: "Excavation complete",
          body: `${p.name}: the hole is dug and the site is ready to frame.`,
        });
        // Excess soil has to go somewhere — clean sand fill is worth
        // money, and a demolished site's rubble sometimes hides salvage.
        if (p.plot?.soil === "sand") {
          state.cash += 250;
          addLog(state, { kind: "money", title: "Excess fill sold", body: "The clean sand came out easy and sold as fill: +$250." });
        } else if (!state.pendingChoice) {
          // Any other dirt has to be disposed of, and disposal is a
          // decision: the licensed, manifested way costs money; the
          // empty lot across the road doesn't. (Skipped entirely if
          // another choice is already waiting on the player.)
          state.pendingChoice = {
            id: "dumping",
            title: "Excess soil",
            body: `${p.name} has a hole's worth of excess soil. Proper disposal — manifest, licensed carrier, clean-fill site — costs $450. The empty lot across the road costs nothing.`,
            options: [
              { id: "proper", label: "Pay $450 — dispose of it properly" },
              { id: "dump", label: "Dump it in the lot — free" },
            ],
            projectId: p.id,
          };
        }
        if (p.plot?.pastUse === "demolished" && rng.chance(0.3)) {
          state.cash += 300;
          addLog(state, { kind: "money", title: "Salvage", body: "Buried scrap and reusable material from the old structure sold for $300." });
        }
      }
    } else if (w.task === "frameWalls") {
      // Framing eats lumber off the floor: one bundle per 100 sq ft.
      // On a solo gig the homeowner supplies material, so there's no cap.
      // A framer who can lay out well works faster and wastes less lumber.
      // On a dig site, framing also can't outrun the excavation —
      // dugOf reads as the full scope everywhere else, so this cap is
      // invisible to residential work.
      const layoutLvl = skillLevel(w, "layout");
      const lumberLimit = p.solo ? Infinity : (state.lumberFloor ?? 0) * SQFT_PER_LUMBER_BUNDLE;
      did = Math.max(
        0,
        Math.min(rate * (1 + layoutLvl * 0.01) * hours, p.totalSqFt - framedOf(p), lumberLimit, dugOf(p) - framedOf(p)),
      );
      p.framed = framedOf(p) + did;
      if (!p.solo) {
        const wasteMult = 1 - Math.min(0.3, layoutLvl * 0.01);
        state.lumberFloor = (state.lumberFloor ?? 0) - (did / SQFT_PER_LUMBER_BUNDLE) * wasteMult;
      }
      summary.sqftFramed += did;
      bumpTotals(state, "framed", did);
    } else if (w.task === "insulate") {
      // Batt insulation and vapour barrier go in after framing and before
      // board — no separate material stock is tracked for it (the scope
      // abstraction prices it into the estimate), so the only gate is
      // framed area that isn't insulated yet.
      did = Math.max(0, Math.min(rate * hours, framedOf(p) - insulatedOf(p)));
      p.insulated = insulatedOf(p) + did;
    } else if (w.task === "hangWalls" || w.task === "hangCeilings") {
      // Board can only hang on framing that exists, has passed inspection,
      // AND is insulated — drywall over an empty cavity is a callback.
      const isCeiling = w.task === "hangCeilings";
      const share = isCeiling ? p.ceilingShare : 1 - p.ceilingShare;
      const scope = p.totalSqFt * share;
      const cap = Math.min(scope, framedOf(p) * share, inspectedFramedOf(p) * share, insulatedOf(p) * share);
      const done = isCeiling ? p.hungCeilings : p.hungWalls;
      const boardsLimit = p.solo ? Infinity : (state.boardsFloor * SQFT_PER_BOARD) / WASTE_FACTOR;
      did = Math.max(0, Math.min(rate * hours, cap - done, boardsLimit));
      if (!p.solo) state.boardsFloor -= (did / SQFT_PER_BOARD) * WASTE_FACTOR;
      if (isCeiling) p.hungCeilings += did;
      else p.hungWalls += did;
      summary.sqftHung += did;
      bumpTotals(state, "hung", did);
    } else if (w.task === "tape") {
      // Taping waits for the close-in inspection: you can't finish board
      // the inspector hasn't approved yet.
      did = Math.max(0, Math.min(rate * hours, inspectedHungOf(p) - p.taped));
      p.taped += did;
      summary.sqftTaped += did;
      bumpTotals(state, "taped", did);
    }

    if (liveShift && liveShift.projectId === p.id && did > 0) liveProgress += did;
    if (did > 0 && task.skill) w.xp[task.skill] += 10 * hours * mods.xpMult * xpLabourMult;
    w.xp.safety += 1 * hours * mods.xpMult * xpLabourMult;
    // Gig hours are apprenticeship hours: logged, and they count.
    if (p.solo && w.isPlayer) state.apprenticeHours = (state.apprenticeHours ?? 0) + hours;
    w.fatigue = Math.min(100, w.fatigue + 5 * hours * (w.isPlayer ? 1 : crewFatigueMult));
    state.cash -= w.wagePerHour * hours;

    rollIncident(state, w, p, hours, lead ? 1 : report.riskMult, rng, summary);
    // A stop-work order halts only that worker's site (handled at the top
    // of the loop); other projects keep working.
  }

  maybeFireDailyEvent(state, rng);
  for (const p of [...activeProjects(state)]) checkBilling(state, p, rng);
  for (const p of activeProjects(state)) scheduleInspection(state, p);
  updateLiveShift(state, step, liveProgress, rng);

  // Ending a step in the red means the credit line is doing its job.
  if (state.cash < 0) maybeUnlock(state, "creditCard");
}

/**
 * Apply a Live Shift prompt's outcome (v1.2). Shared by the player's
 * answer (resolveLivePrompt in actions.ts) and the sim's timeout
 * path, which applies the template's default option. Returns a short
 * summary line. Does NOT clear the prompt — callers own the prompt
 * lifecycle (clearing, rescheduling, the timeout's flow penalty).
 */
export function applyLivePromptOutcome(state: GameState, prompt: LivePrompt, optionId: string, rng: Rng): string {
  const live = state.liveShift;
  if (!live) return "";
  const p = projectsOf(state).find((x) => x.id === live.projectId) ?? null;
  const flow = (delta: number): void => {
    live.flow = Math.min(100, Math.max(0, live.flow + delta));
    live.flowPeak = Math.max(live.flowPeak, live.flow);
  };

  switch (prompt.id) {
    case "delivery": {
      if (optionId === "inspect") {
        if (rng.chance(0.3)) {
          state.cash += 120;
          addLog(state, {
            kind: "money",
            title: "Short load caught",
            body: "The count at the gate came up short against the slip. Supplier credit: $120.",
          });
          return "Short load caught at the gate — supplier credit $120.";
        }
        flow(3);
        return "Load's clean. Ten minutes well spent.";
      }
      flow(5);
      return "Signed. The day keeps moving.";
    }
    case "walkthrough": {
      if (optionId === "tidy") {
        flow(-5);
        if (p) adjustGcRep(state, p.gcId, 1);
        return `Tidy floor, impressed super.${p?.gcName ? ` Reputation with ${p.gcName} +1.` : " Reputation +1."}`;
      }
      if (p && rng.chance(0.5)) {
        adjustGcRep(state, p.gcId, 1);
        return `The super watched the pace and nodded.${p.gcName ? ` Reputation with ${p.gcName} +1.` : " Reputation +1."}`;
      }
      return "The super walked through. No news is good news.";
    }
    case "overtime": {
      if (optionId === "approve") {
        state.cash -= 120;
        flow(12);
        return "Overtime approved. The crew leans in.";
      }
      flow(-6);
      return "Quitting time stands.";
    }
    case "weather": {
      if (optionId === "stock") {
        const moved = Math.min(state.boardsYard, 20);
        if (moved > 0) {
          state.boardsYard -= moved;
          state.boardsFloor += moved;
          return `${Math.floor(moved)} boards under cover before the sky opened.`;
        }
        flow(4);
        return "Nothing left in the yard to save — the crew hustles anyway.";
      }
      if (rng.chance(0.3)) {
        state.weatherUntil = state.time + 2 * 60;
        addLog(state, {
          kind: "warn",
          title: "Weather delay",
          body: "It didn't blow over. Stocking is shut down for two hours while it passes.",
          realWorld:
            "Weather delays are a fact of site life: wet board is ruined board, so material stays under cover until the weather passes.",
        });
        return "It didn't blow over. Stocking is shut down for two hours.";
      }
      return "It blew over. This time.";
    }
    case "question": {
      const hand = p
        ? (state.workers.find((w) => !w.isPlayer && w.role === "apprentice" && workerProject(state, w) === p) ??
          state.workers.find((w) => !w.isPlayer && workerProject(state, w) === p))
        : undefined;
      if (optionId === "teach") {
        if (hand) {
          const fieldSkills: SkillId[] = ["framing", "boardHanging", "taping"];
          let weakest: SkillId = fieldSkills[0];
          for (const s of fieldSkills) if (skillLevel(hand, s) < skillLevel(hand, weakest)) weakest = s;
          hand.xp[weakest] += 30;
        }
        flow(4);
        return "Answered properly. It'll be done right the first time now.";
      }
      if (hand) hand.loyalty = Math.max(0, (hand.loyalty ?? 70) - 3);
      return "Brushed off. The question comes back later, as a mistake or as a silence.";
    }
    case "coffee": {
      if (optionId === "buy") {
        state.cash -= 25;
        flow(8);
        if (p) {
          for (const w of state.workers) {
            if (workerProject(state, w) === p) w.fatigue = Math.max(0, w.fatigue - 10);
          }
        }
        return "Coffee round bought. Shoulders drop an inch all down the line.";
      }
      return "No coffee. The day is the day.";
    }
  }
  return "";
}

/**
 * Per-step Live Shift bookkeeping (v1.2), called from every exit path
 * of stepWorld: flow gains while the focused crew makes progress,
 * prompt expiry (default outcome + flow penalty), prompt generation
 * (templates cycle, at most one per ~hour, six per shift, and only
 * after the toolbox talk), and objective scoring against the
 * snapshot. The "safe" objective is scored in endLiveShift; the
 * "inspect" objective is latched in resolveInspection.
 */
function updateLiveShift(state: GameState, stepMinutes: number, progressSqFt: number, rng: Rng): void {
  const live = state.liveShift;
  if (!live) return;
  const p = projectsOf(state).find((x) => x.id === live.projectId);
  if (!p) {
    // The project is gone (terminated mid-shift): the stream stops.
    live.prompt = null;
    return;
  }

  if (progressSqFt > 0) {
    live.flow = Math.min(100, live.flow + stepMinutes * 0.12);
    live.flowPeak = Math.max(live.flowPeak, live.flow);
  }

  if (live.prompt && state.time > live.prompt.expiresAt) {
    const template = LIVE_PROMPTS.find((t) => t.id === live.prompt!.id);
    applyLivePromptOutcome(state, live.prompt, template?.defaultOption ?? live.prompt.options[0]?.id ?? "", rng);
    live.flow = Math.max(0, live.flow - 10);
    live.prompt = null;
    live.nextPromptAt = state.time + 60;
  }

  if (live.talkId && !live.prompt && live.promptCount < LIVE_PROMPTS.length && state.time >= live.nextPromptAt) {
    const template = LIVE_PROMPTS[live.promptCount % LIVE_PROMPTS.length];
    live.prompt = {
      id: template.id,
      title: template.title,
      body: template.body,
      options: template.options.map((o) => ({ ...o })),
      expiresAt: state.time + 45,
    };
    live.promptCount++;
  }

  for (const o of live.objectives) {
    if (o.done) continue;
    if (o.kind === "frame" && framedOf(p) - live.snapshot.framed >= o.target) o.done = true;
    else if (o.kind === "tape" && p.taped - live.snapshot.taped >= o.target) o.done = true;
    else if (o.kind === "flow" && live.flowPeak >= o.target) o.done = true;
    else if (o.kind === "progress" && projectCompletion(p) - live.snapshot.completion >= o.target) o.done = true;
  }
}

/**
 * Once a day, owner stage only (v1.1): the liability machinery.
 * Insurance premiums every 30 days, hidden-risk decay (faster inside a
 * recovery program), expired-cert risk creep, discovery rolls for past
 * integrity choices, the recovery program's clean close, and the
 * "Watched" telegraph when scrutiny crosses into audit territory.
 */
function dailyLiability(state: GameState, today: number, rng: Rng): void {
  if (careerStageOf(state) !== "owner") return;

  // Workplace insurance premium, every 30 days. The rate follows the
  // record: the hidden risk score drives the experience-rating factor.
  if (today % 30 === 0 && state.lastPremiumDay !== today) {
    state.lastPremiumDay = today;
    const covered = state.workers.filter((w) => !w.isPlayer && w.role !== "pm" && w.wagePerHour > 0);
    if (covered.length > 0) {
      const risk = riskOf(state);
      const premium = Math.round(covered.length * PREMIUM_BASE_PER_WORKER * (1 + risk / 60));
      state.cash -= premium;
      addLog(state, {
        kind: "money",
        title: "Workplace insurance premium",
        body: `The Board billed $${premium.toLocaleString()} for ${covered.length} covered workers this month.${
          risk < 20
            ? " Your clean record earned the low rate."
            : risk > 50
              ? " Your claims record is driving the rate up."
              : " The rate follows your claims record."
        }`,
        realWorld:
          "WSIB premiums in Ontario are experience-rated: an employer's own injury and claims history moves its rate, in some cases for years.",
      });
    }
  }

  // An expired card held by anyone on an active site creeps the score
  // up, a point a day — the paperwork is part of the risk.
  const act = activeProjects(state);
  if (
    act.length > 0 &&
    state.workers.some((w) => {
      const p = workerProject(state, w);
      return (
        p !== null &&
        act.includes(p) &&
        (Object.keys(w.certs) as CertId[]).some((c) => certExpired(w, c, state.time))
      );
    })
  ) {
    addRisk(state, 1);
  }

  // Decay: a day with no incident yesterday eases the score. Inside a
  // recovery program the audits and retraining work faster.
  const inRecovery = state.recoveryUntil !== undefined && state.time < state.recoveryUntil;
  const incidentYesterday = state.lastIncidentTime > 0 && dayOf(state.lastIncidentTime) === today - 1;
  if (inRecovery) addRisk(state, -1.5);
  else if (!incidentYesterday) addRisk(state, -0.5);

  // Discovery rolls for past choices. A paid bribe can surface for 20
  // days; dumped soil for 15. The odds are the lesson: both are bad
  // bets, and when they land, the record is permanent.
  if (state.bribeRiskDay !== undefined) {
    const age = today - state.bribeRiskDay;
    if (age > 20) {
      state.bribeRiskDay = undefined;
    } else if (age >= 1 && rng.chance(0.2)) {
      state.bribeRiskDay = undefined;
      state.cash -= 2000;
      const gc = rng.pick(GCS);
      adjustGcRep(state, gc.id, -3);
      addHistory(state, {
        kind: "incident",
        fault: "self",
        text: "Bribery uncovered — a $300 'facilitation' payment was traced back to the company",
      });
      addLog(state, {
        kind: "incident",
        title: "Bribery uncovered",
        body: `The $300 "facilitation" payment came out in an internal review. Fine: $2,000, and word reached ${gc.name}. Reputation -3.`,
        realWorld:
          "Bribery in procurement can mean criminal charges, contract termination and debarment. The short queue is never worth it.",
      });
    }
  }
  if (state.dumpRiskDay !== undefined) {
    const age = today - state.dumpRiskDay;
    if (age > 15) {
      state.dumpRiskDay = undefined;
      state.dumpProjectId = undefined;
    } else if (age >= 1 && rng.chance(0.3)) {
      const name = projectsOf(state).find((x) => x.id === state.dumpProjectId)?.name ?? "a recent project";
      state.dumpRiskDay = undefined;
      state.dumpProjectId = undefined;
      state.cash -= 1800;
      addHistory(state, { kind: "incident", fault: "self", text: `Illegal dumping traced back to ${name}` });
      addLog(state, {
        kind: "incident",
        title: "Illegal dumping",
        body: `Hauling records and a neighbour's camera tied the dumped soil to ${name}. Fine: $1,800, plus cleanup — and it stays on the record.`,
        realWorld:
          "Ontario's excess-soil rules track where excavated soil goes. Illegal dumping brings fines and cleanup orders, and hauling records are how it gets traced.",
      });
    }
  }

  // The recovery program concludes: a clean run closes the file and
  // earns real ground back.
  if (state.recoveryUntil !== undefined && state.time >= state.recoveryUntil) {
    const clean = !state.recoveryInjury;
    state.recoveryUntil = undefined;
    state.recoveryInjury = undefined;
    if (clean) {
      addRisk(state, -15);
      maybeUnlock(state, "liability");
      addLog(state, {
        kind: "info",
        title: "File closed",
        body: "The recovery program is complete: audits passed, retraining done, no new injuries. The Ministry closes the file, and the GCs hear about that too.",
      });
    }
  }

  // Telegraph: scrutiny crossing 40 is felt before it is understood.
  const risk = riskOf(state);
  if (risk >= 40 && (state.riskBand ?? 0) < 40) {
    state.riskBand = 40;
    addLog(state, {
      kind: "warn",
      title: "Watched",
      body: "The GC's safety officer has been walking your sites more often lately.",
    });
  } else if (risk < 40) {
    state.riskBand = 0;
  }
}

/** Daily scenario progress check: win on the goal, lose on the deadline. */
function checkScenario(state: GameState): void {
  const sc = state.scenario;
  if (!sc || sc.status !== "active") return;
  const def = scenarioById(sc.id);
  if (!def) return;
  const progress =
    def.goal.kind === "cash"
      ? state.cash
      : def.goal.kind === "projects"
        ? (state.projectsCompletedTotal ?? 0)
        : state.reputation;
  if (progress >= def.goal.target) {
    sc.status = "won";
    addLog(state, { kind: "info", title: "Scenario complete", body: `${def.name}: ${def.goalLabel}` });
  } else if (dayOf(state.time) - sc.startedDay >= def.goal.days) {
    sc.status = "lost";
    addLog(state, {
      kind: "warn",
      title: "Scenario failed",
      body: `${def.name} slipped away. The sandbox continues — no shame in it.`,
    });
  }
}

/**
 * The firm collapses: contracts terminated, materials seized, most of
 * the crew laid off. The owner restarts on a $1,500 fresh-start loan,
 * with every GC who lost a contract holding it against them.
 */
function runBankruptcy(state: GameState): void {
  for (const p of activeProjects(state)) adjustGcRep(state, p.gcId, -3);
  ensureProjects(state).length = 0;
  state.project = null;
  state.receivables = [];
  state.orders = [];
  state.boardsYard = Math.floor(state.boardsYard * 0.25);
  state.boardsFloor = 0;
  state.lumberYard = Math.floor((state.lumberYard ?? 0) * 0.25);
  state.lumberFloor = 0;
  // Keep the player and the two most experienced hands. On a tie the
  // project managers go first — salary is the first thing a trustee cuts.
  const player = state.workers.find((w) => w.isPlayer);
  const others = state.workers
    .filter((w) => !w.isPlayer)
    .sort(
      (a, b) =>
        totalLevel(a) - totalLevel(b) || (a.role === "pm" ? -1 : b.role === "pm" ? 1 : 0),
    );
  const keep = others.slice(-2);
  const laidOff = others.filter((w) => !keep.includes(w));
  state.workers = player ? [player, ...keep] : keep;
  for (const w of state.workers) w.projectId = undefined;
  // On Apprentice difficulty the fresh-start loan is bigger: bankruptcy
  // there can't wipe the owner's restart stake entirely.
  const restartCash = difficultyOf(state).bankruptcyCash;
  state.cash = restartCash;
  state.bankruptcies = (state.bankruptcies ?? 0) + 1;
  // The crew's records tell the second story: it wasn't their mistake.
  for (const w of laidOff) {
    addHistory(state, { kind: "bankruptcy", fault: "employer", text: `${w.name} lost their job when the company folded` });
  }
  addHistory(state, { kind: "bankruptcy", fault: "company", text: "The company folded. Skills and credentials carry on." });
  maybeUnlock(state, "bankruptcyCard");
  addLog(state, {
    kind: "incident",
    title: "Bankruptcy",
    body: `The line of credit ran dry. Contracts were terminated, materials seized, and most of the crew laid off. A $${restartCash.toLocaleString()} fresh-start loan keeps the doors open.`,
    realWorld:
      "When a contractor assigns into bankruptcy in Ontario, GCs can terminate contracts and bonding companies step in. Rebuilding starts with reputation.",
  });
}

/** 07:00 at or after the given time: inspections resolve at shift start. */
function nextShiftStart(time: number): number {
  const dayStart = Math.floor(time / MINUTES_PER_DAY) * MINUTES_PER_DAY;
  const candidate = dayStart + SHIFT_START_HOUR * 60;
  return time >= candidate ? candidate + MINUTES_PER_DAY : candidate;
}

const INSPECTION_REAL_WORLD =
  "Ontario Building Code inspections must pass before work is covered up. Failed inspections mean opening the work back up and booking again.";

/**
 * Book the next inspection once a phase crosses 60% of scope, and again
 * whenever further uninspected work exists past that threshold. At most
 * one is booked at a time; after a failure the same rule naturally
 * rebooks once the rework is redone.
 */
/**
 * When the inspector comes. Small scopes — homeowner gigs and anything under
 * 1,200 sq ft — get a same-day visit (about 3 hours out): two next-day gates
 * would otherwise triple the length of a tiny job. Big scopes book for the
 * next shift start, like a city inspection queue.
 */
function inspectionDue(state: GameState, p: Project, scope: number): number {
  if (p.solo || scope < 1200) return state.time + 180;
  return nextShiftStart(state.time);
}

function scheduleInspection(state: GameState, p: Project): void {
  if (p.completed || p.inspectionDueAt !== undefined) return;
  const total = p.totalSqFt;

  // Book whenever uninspected work exists past the 60% threshold.
  // An earlier rule only rebooked below 60% inspected or at exact full
  // scope (the 1e-6 epsilon in checkBilling) — but framing that stalls
  // a hair under full scope (a lumber delivery short, a crew pulled
  // away) with 60%+ already inspected fell into the gap: no rebook,
  // hanging capped at the inspected area forever — a soft-lock that
  // leaves the job at 89% while wages keep running. Found by the v1.1
  // autopilot; the close-in gate had the identical gap.
  const framed = framedOf(p);
  const inspFramed = inspectedFramedOf(p);
  if (inspFramed < framed && framed >= 0.6 * total) {
    p.inspectionKind = "framing";
    p.inspectionDueAt = inspectionDue(state, p, framed);
    return;
  }

  const hung = projectHung(p);
  const inspHung = inspectedHungOf(p);
  if (inspHung < hung && hung >= 0.6 * total) {
    p.inspectionKind = "closein";
    p.inspectionDueAt = inspectionDue(state, p, hung);
  }
}

/**
 * The inspector walks the phase as it stands. Pass chance grows with the
 * player's Quality control and the crew's best trade skill; a failure sends
 * 6% of the attempted scope back as rework.
 */
function resolveInspection(state: GameState, p: Project, rng: Rng): void {
  const kind = p.inspectionKind ?? "framing";
  const attempted = kind === "framing" ? framedOf(p) : projectHung(p);
  p.inspectionDueAt = undefined;
  p.inspectionKind = undefined;

  const player = state.workers.find((w) => w.isPlayer);
  const qc = player ? skillLevel(player, "qualityControl") : 0;
  const skillBonus = state.workers.reduce(
    (max, w) => Math.max(max, skillLevel(w, kind === "framing" ? "framing" : "boardHanging")),
    0,
  );
  const passChance = Math.min(0.95, Math.max(0.5, 0.7 + 0.01 * qc + 0.01 * skillBonus));
  const label = kind === "framing" ? "Framing" : "Close-in";
  maybeUnlock(state, "inspectionCard");

  if (rng.chance(passChance)) {
    if (kind === "framing") p.inspectedFramed = attempted;
    else p.inspectedHung = attempted;
    // Live Shift (v1.2): a passed inspection on the focused project
    // latches the "inspect" objective.
    const live = state.liveShift;
    if (live && live.projectId === p.id) {
      const objective = live.objectives.find((o) => o.kind === "inspect");
      if (objective) objective.done = true;
    }
    addLog(state, {
      kind: "info",
      title: `${label} inspection passed`,
      body: `${Math.round(attempted).toLocaleString()} sq ft approved. Work can proceed.`,
    });
    return;
  }

  p.inspectionsFailed = (p.inspectionsFailed ?? 0) + 1;
  const rework = Math.round(attempted * 0.06);
  if (kind === "framing") {
    p.framed = framedOf(p) - rework;
  } else {
    p.hungWalls = Math.max(0, p.hungWalls - rework * (1 - p.ceilingShare));
    p.hungCeilings = Math.max(0, p.hungCeilings - rework * p.ceilingShare);
  }
  addLog(state, {
    kind: "warn",
    title: `${label} inspection failed`,
    body: `The inspector flagged deficiencies: ${rework.toLocaleString()} sq ft must be redone before re-inspection.`,
    realWorld: INSPECTION_REAL_WORLD,
  });
}

/** At most one random site event per game day, on the first live project. */
function maybeFireDailyEvent(state: GameState, rng: Rng): void {
  // The prologue is homeowner work: no GC walkthroughs or site inspectors
  // wandering a bathroom reno. Events start with the owner game.
  if (careerStageOf(state) === "labourer") return;
  // While an integrity choice waits, no new daily events are generated
  // (the choice was the day's event). The sim never blocks on it.
  if (state.pendingChoice) return;
  const p = activeProjects(state)[0];
  if (!p) return;
  if (hourOf(state.time) < 9) return;
  const today = dayOf(state.time);
  if (state.lastEventDay === today) return;
  state.lastEventDay = today;
  if (!rng.chance(0.4)) return;

  // Sabotage (v1.1): a hard-chased job in mid-flight can be hit —
  // schedule and property damage only, never people, never the same
  // project twice, and the evidence is always there. Effective rate
  // ≈ 0.02/day (5% of the days an event fires at all).
  const target = activeProjects(state).find((x) => {
    if (x.solo || x.sabotaged || (x.rivalPressure ?? 0) < 0.1) return false;
    const c = projectCompletion(x);
    return c >= 0.2 && c <= 0.8;
  });
  if (target && rng.chance(0.05)) {
    const rival = rng.pick(RIVALS);
    target.sabotaged = true;
    target.stopWorkUntil = Math.max(target.stopWorkUntil, state.time + daysToMinutes(1));
    state.cash -= 350;
    adjustGcRep(state, target.gcId, 1);
    addHistory(state, {
      kind: "incident",
      text: `Sabotage at ${target.name} — a ${rival.name} van was caught on the site camera`,
    });
    addLog(state, {
      kind: "incident",
      title: "Sabotage",
      body: `Overnight at ${target.name}: a delivery was cut loose and materials damaged — $350 and a day lost. The site camera caught a ${rival.name} van leaving. You showed ${target.gcName ?? "the GC"} the footage and handled it straight. Reputation +1.`,
      realWorld:
        "Site sabotage is a property crime; camera evidence and a paper trail are what turn suspicion into charges — and into a GC's trust.",
    });
    return;
  }

  // Integrity choices (v1.1): occasionally the day's event is a
  // decision instead of a happening. Low weight, and never generated
  // while another choice is already waiting.
  const inspectionPending = activeProjects(state).some((x) => x.inspectionDueAt !== undefined);
  if ((inspectionPending || riskOf(state) > 30) && rng.chance(0.1)) {
    state.pendingChoice = {
      id: "bribe",
      title: "A quiet word",
      body: "The clerk at the inspections desk lowers his voice: for $300, your re-inspection could move to the front of the queue. Nobody would know. Probably.",
      options: [
        { id: "refuse", label: "Refuse — we wait our turn" },
        { id: "pay", label: "Pay the $300" },
      ],
    };
    return;
  }
  const candidate = activeProjects(state).find((x) => !x.solo);
  if (candidate && rng.chance(0.1)) {
    state.pendingChoice = {
      id: "shortcut",
      title: "The undocumented shortcut",
      body: `Your project manager suggests skipping the vapour-barrier photo documentation on ${candidate.name}. Nobody ever asks for the photos, he says, and it saves $600 in time.`,
      options: [
        { id: "refuse", label: "Refuse — document everything" },
        { id: "accept", label: "Accept — save the $600" },
      ],
      projectId: candidate.id,
    };
    return;
  }

  const completion = projectCompletion(p);
  const pool: (() => void)[] = [];

  // Inspector: an expired card on ceiling work costs a fine; a clean site earns respect.
  pool.push(() => {
    const offender = state.workers.find(
      (w) =>
        isAvailable(w, state.time) &&
        w.task === "hangCeilings" &&
        certExpired(w, "workingAtHeights", state.time),
    );
    if (offender) {
      state.cash -= 400;
      addLog(state, {
        kind: "warn",
        title: "Inspector visit",
        body: `The inspector caught ${offender.name} hanging ceilings on an expired Working at Heights card. $400 fine.`,
        realWorld: certById("workingAtHeights").realWorld,
      });
    } else {
      adjustGcRep(state, p.gcId, 1);
      addLog(state, {
        kind: "info",
        title: "Inspector visit",
        body: `The inspector walked the site and left happy. ${p.gcName ? `Reputation with ${p.gcName} +1.` : "Reputation +1."}`,
      });
    }
  });

  if (state.cash > 300) {
    pool.push(() => {
      state.cash -= 60;
      for (const w of state.workers) w.fatigue = Math.max(0, w.fatigue - 25);
      addLog(state, {
        kind: "info",
        title: "Crew lunch",
        body: "You sprang for lunch. The crew comes back fresher.",
      });
    });
  }

  if (completion < 0.8) {
    pool.push(() => {
      // A negotiator documents the extra work and gets paid for all of it.
      const player = state.workers.find((w) => w.isPlayer);
      const negLvl = player ? skillLevel(player, "negotiation") : 1;
      const valuePct = 8 + negLvl * 0.5;
      p.totalSqFt = Math.round(p.totalSqFt * 1.05);
      p.contractValue = Math.round(p.contractValue * (1 + valuePct / 100));
      addLog(state, {
        kind: "money",
        title: "Change order",
        body: `The GC added scope: +5% more board, +${Math.round(valuePct)}% on the contract value.`,
      });
    });
  }

  // Unforeseen conditions: an uninvestigated dig site keeps its secrets
  // until the bucket finds them. Bad ground you didn't price costs you;
  // a documented risk the tender allowed for becomes a paid change
  // order. Investigated plots never fire this — that's the point of
  // the boreholes.
  const risky = activeProjects(state).find((x) => x.requiresDig && x.plot && !x.plot.investigated);
  if (risky?.plot) {
    const plot = risky.plot;
    pool.push(() => {
      if (plot.bedrock === "shallow" || plot.water === "high" || plot.servicesRisk) {
        state.cash -= 900;
        const found =
          plot.bedrock === "shallow"
            ? "bedrock two feet down"
            : plot.water === "high"
              ? "groundwater pouring into the excavation"
              : "an unmarked service line across the dig";
        addLog(state, {
          kind: "warn",
          title: "Unforeseen conditions",
          body: `${risky.name}: the excavator found ${found}. Nobody had drilled, so nobody had priced it — the $900 fix comes out of your margin.`,
          realWorld:
            "Unforeseen ground conditions are the classic change-order fight: the tender documents decide who pays. A geotechnical report before bidding is how a sub prices the risk instead of eating it.",
        });
      } else {
        risky.contractValue = Math.round(risky.contractValue * 1.06);
        addLog(state, {
          kind: "money",
          title: "Unforeseen conditions",
          body: `${risky.name}: a surprise in the ground — old footings — became a paid change order (+6% contract value). The risk was documented in the tender.`,
          realWorld:
            "When ground risk is identified and documented in the tender, surprises become change orders the owner pays for. Undocumented risk is the sub's problem.",
        });
      }
    });
  }

  if (state.supplier.stock > 100) {
    pool.push(() => {
      state.boardsYard += 15;
      addLog(state, {
        kind: "info",
        title: "Supplier clearout",
        body: "Your supplier dropped 15 free boards in the yard on a clearout.",
      });
    });
  }

  if (p.quirk.stockMult >= 0.9) {
    pool.push(() => {
      // Precipitation until the start of the next game day: rain in the
      // warm months, a snow day in winter — either way, no stocking.
      state.weatherUntil = dayOf(state.time) * MINUTES_PER_DAY;
      if (seasonOfDay(dayOf(state.time)) === "Winter") {
        addLog(state, {
          kind: "warn",
          title: "Snow day",
          body: "Snow has the site shut down and the yard buried. No stocking for the rest of the day.",
          realWorld:
            "Weather delays are a fact of site life: wet board is ruined board, so material stays under cover until the weather passes.",
        });
      } else {
        addLog(state, {
          kind: "warn",
          title: "Rain delay",
          body: "Rain has the yard a mess. No stocking for the rest of the day.",
          realWorld:
            "Weather delays are a fact of site life: wet board is ruined board, so material stays under cover until the rain stops.",
        });
      }
    });
  }

  if (completion > 0.25) {
    pool.push(() => {
      if (p.incidents === 0) {
        adjustGcRep(state, p.gcId, 1);
        addLog(state, {
          kind: "info",
          title: "GC walkthrough",
          body: `The GC's super walked the job and liked what he saw. ${p.gcName ? `Reputation with ${p.gcName} +1.` : "Reputation +1."}`,
        });
      } else {
        addLog(state, {
          kind: "info",
          title: "GC walkthrough",
          body: "The GC's super walked the job. No news is good news.",
        });
      }
    });
  }

  // Tools live a hard life: they wear out, and the good ones walk away.
  const tiered = state.workers.filter((w) => (w.toolTier ?? 0) >= 1);
  if (tiered.length) {
    pool.push(() => {
      const w = rng.pick(tiered);
      w.toolTier = ((w.toolTier ?? 1) - 1) as ToolTier;
      addLog(state, {
        kind: "warn",
        title: "Tool breakdown",
        body: `${w.name}'s kit gave up mid-job — a drill burned out and the backup was worse. They're back to ${toolTierOf(w.toolTier).name.toLowerCase()} until it's replaced.`,
        realWorld: "Tool downtime is a real productivity cost: crews budget for replacement and keep critical tools duplicated.",
      });
    });
  }
  const premium = state.workers.filter((w) => (w.toolTier ?? 0) === 2);
  if (premium.length) {
    pool.push(() => {
      const w = rng.pick(premium);
      w.toolTier = 1;
      addLog(state, {
        kind: "warn",
        title: "Tool theft",
        body: `${w.name}'s premium kit was lifted from the site overnight. The lockup gets a new chain, and the loss goes on the record.`,
        realWorld: "Tool theft is one of the most common site crimes; engraving, tracking and locked storage are the standard defences.",
      });
    });
  }

  const event = pool[Math.floor(rng.next() * pool.length)];
  event();
}

/**
 * Defining moments change people. A bull-headed hand who gets hurt may
 * come back safety-minded; a money-chaser burned by a deficiency list
 * may start caring about the work itself. Factored out of the trigger
 * points so tests can invoke it directly. When no rng is passed, one is
 * drawn from (and written back to) the state's stream.
 */
export function driftCheck(
  state: GameState,
  w: Worker,
  trigger: "incident" | "deficiency",
  rngArg?: Rng,
): void {
  if (w.isPlayer) return;
  const rng = rngArg ?? createRng(state.rngState || state.seed);
  const finish = (): void => {
    if (!rngArg) state.rngState = rng.state();
  };
  if (trigger === "incident" && w.trait === "bullHeaded" && rng.chance(0.5)) {
    w.trait = "safetyMinded";
    addHistory(state, { kind: "milestone", text: `${w.name} has been different since the incident — safety-minded now` });
    addLog(state, {
      kind: "info",
      title: "A change of heart",
      body: `${w.name} has been different since the incident. (Trait: Safety-minded)`,
    });
  } else if (trigger === "deficiency" && w.trait === "moneyMotivated" && rng.chance(0.25)) {
    w.trait = "skillOriented";
    addHistory(state, { kind: "milestone", text: `${w.name} started sweating the details after a deficiency list — skill-oriented now` });
    addLog(state, {
      kind: "info",
      title: "A change of heart",
      body: `${w.name} took the deficiency list personally — in the good way. (Trait: Skill-oriented)`,
    });
  }
  finish();
}

/**
 * The full incident-risk multiplier for a worker right now: task,
 * supervision, traits, difficulty, labour model, season, cert state,
 * fatigue and safety skill — and, during a post-investigation recovery
 * program, the ×0.6 of watched, audited work. Exported for tests.
 */
export function incidentMult(state: GameState, w: Worker, supervisionRisk: number): number {
  const task = taskById(w.task);
  let mult = task.risk * supervisionRisk * workerTraitMods(state, w).riskMult;
  // Difficulty sets the weather of the whole career.
  mult *= difficultyOf(state).incidentMult;
  // Union safety culture: toolbox talks and enforced breaks cut risk.
  if (labourModelOf(state) === "union") mult *= 0.85;
  // Seasons bite: winter footing and ice, summer heat.
  const season = seasonOfDay(dayOf(state.time));
  if (season === "Winter") mult *= 1.15;
  else if (season === "Summer") mult *= 1.1;
  if (task.requiresCert && certExpired(w, task.requiresCert, state.time)) mult *= 20;
  // A current EWP card makes ceiling work off a lift meaningfully safer.
  if (w.task === "hangCeilings" && certValid(w, "ewp", state.time)) mult *= 0.7;
  if (w.fatigue > 70) mult *= 2;
  mult *= 1 - Math.min(0.5, skillLevel(w, "safety") * 0.01);
  // Recovery program: retraining and supervision audits make the same
  // work measurably safer while it runs.
  if (state.recoveryUntil !== undefined && state.time < state.recoveryUntil) mult *= 0.6;
  // Live Shift safety talk (v1.2): hazards named out loud at the
  // trailer door are hazards reduced — on the focused project only.
  const live = state.liveShift;
  if (live && live.talkId === "safety" && workerProject(state, w)?.id === live.projectId) mult *= 0.65;
  return mult;
}

function rollIncident(
  state: GameState,
  w: Worker,
  p: Project,
  hours: number,
  supervisionRisk: number,
  rng: Rng,
  summary: AdvanceSummary,
): void {
  const task = taskById(w.task);
  const mult = incidentMult(state, w, supervisionRisk);
  if (!rng.chance(BASE_INCIDENT_RATE * mult * hours)) return;

  summary.incidents++;
  p.incidents++;
  // Live Shift (v1.2): an incident on the focused project breaks the
  // crew's flow hard.
  const live = state.liveShift;
  if (live && live.projectId === p.id) live.flow = Math.max(0, live.flow - 25);
  bumpTotals(state, "incidents", 1);
  state.lastIncidentTime = state.time;
  maybeUnlock(state, "incidentCard");
  maybeUnlock(state, "wsib");
  const expired = task.requiresCert && certExpired(w, task.requiresCert, state.time);
  // Being hurt at work is remembered — by the record and by the worker.
  if (!w.isPlayer) w.loyalty = Math.max(0, (w.loyalty ?? 70) - 10);
  addHistory(state, {
    kind: "incident",
    // The fault story matters: an expired card of your own is your own
    // mistake; anything else is the company's working conditions.
    fault: expired ? "self" : "company",
    text: `${w.name} was injured during ${task.label.toLowerCase()}`,
  });
  const backcharge = Math.max(1500, Math.round(p.contractValue * 0.05));
  state.cash -= backcharge;
  adjustGcRep(state, p.gcId, -2);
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
    body: `${cause} Stop-work order for 2 days. GC backcharge $${backcharge.toLocaleString()}. ${p.gcName ? `Reputation with ${p.gcName} -2.` : "Reputation -2."}`,
    realWorld: expired ? certById(task.requiresCert!).realWorld : certById("awareness").realWorld,
  });

  // The liability chain (v1.1): every injury moves the hidden risk
  // score — the injury itself, and the stop-work order that follows
  // it. What happens next depends on where the score stood.
  const prevRisk = riskOf(state);
  addRisk(state, 10); // the injury
  addRisk(state, 6); // the stop-work order
  if (state.recoveryUntil !== undefined && state.time < state.recoveryUntil) {
    state.recoveryInjury = true;
  }
  const investigationCooldownOk =
    state.lastInvestigationDay === undefined || dayOf(state.time) - state.lastInvestigationDay >= 60;
  if (riskOf(state) >= 65 && investigationCooldownOk) {
    runInvestigation(state, p, w);
  } else if (prevRisk < 40 && riskOf(state) >= 40) {
    // Crossing into audit territory: the GC's safety officer comes.
    state.cash -= 400;
    adjustGcRep(state, p.gcId, -1);
    addLog(state, {
      kind: "warn",
      title: "Safety audit",
      body: `After the incident, ${p.gcName ?? "the GC"}'s safety officer audited ${p.name}. Corrective actions cost $400. ${p.gcName ? `Reputation with ${p.gcName} -1.` : "Reputation -1."}`,
      realWorld:
        "GCs audit sub-trade safety programs because, as constructors, they share legal exposure for what happens on their sites.",
    });
  }

  // Getting hurt is exactly the kind of moment that changes a person.
  driftCheck(state, w, "incident", rng);
}

/**
 * The top of the liability chain (v1.1): a Ministry investigation.
 * The site stops, fines and legal costs land, the site lead is charged
 * personally, and the GC — wearing constructor exposure — either
 * absorbs the hit to their standing or terminates the contract. The
 * firm then enters a 14-day recovery program, and the risk score
 * resets to the post-investigation point (45).
 */
function runInvestigation(state: GameState, p: Project, injured: Worker): void {
  state.lastInvestigationDay = dayOf(state.time);
  p.stopWorkUntil = state.time + daysToMinutes(2);
  state.cash -= 1500;

  // The site lead answers for the site: a hired foreman assigned to
  // this project, else the player themselves.
  const player = state.workers.find((x) => x.isPlayer);
  const lead =
    state.workers.find((x) => !x.isPlayer && x.role === "foreman" && workerProject(state, x) === p) ??
    player;
  state.cash -= 800; // legal costs, whoever leads
  if (lead && !lead.isPlayer) {
    lead.chargedUntil = state.time + daysToMinutes(3);
    lead.record.push(`${formatClock(state.time)}: charged after the Ministry investigation at ${p.name}`);
  }
  const leadName = lead ? (lead.isPlayer ? `${lead.name} (${state.companyName})` : lead.name) : state.companyName;

  addHistory(state, {
    kind: "incident",
    fault: "company",
    text: `Ministry investigation at ${p.name} after ${injured.name}'s injury — ${lead?.name ?? "the site lead"} charged`,
  });
  maybeUnlock(state, "liability");
  addLog(state, {
    kind: "incident",
    title: "Ministry investigation",
    body: `After ${injured.name}'s injury, Ministry inspectors descended on ${p.name}. Orders were written and the site is stopped for 2 days. ${leadName}, the site supervisor, was charged. Fine $1,500; legal costs $800.`,
    realWorld:
      "Under Ontario's Occupational Health and Safety Act, constructors and supervisors carry personal legal duties for site safety. A serious incident can mean stop-work orders, fines, and charges against the supervisor personally — not just the company.",
  });

  // Constructor exposure: the GC wears part of it too. If their
  // standing collapses under the hit, they terminate instead.
  adjustGcRep(state, p.gcId, -3);
  if (p.gcId !== undefined && gcRepOf(state, p.gcId) < 1) {
    state.receivables = state.receivables.map((r) =>
      r.label.startsWith(p.name) ? { ...r, amount: Math.round(r.amount / 2) } : r,
    );
    const list = ensureProjects(state);
    const idx = list.indexOf(p);
    if (idx >= 0) list.splice(idx, 1);
    for (const w of state.workers) {
      if (w.projectId === p.id) {
        w.projectId = undefined;
        w.task = "idle";
      }
    }
    addHistory(state, {
      kind: "incident",
      fault: "company",
      text: `${p.gcName ?? "The GC"} terminated the contract for ${p.name} after the Ministry investigation`,
    });
    addLog(state, {
      kind: "incident",
      title: "Contract terminated",
      body: `${p.gcName ?? "The GC"} terminated the contract for ${p.name}. As constructor, the investigation lands on their desk too — and their confidence is gone. Outstanding receivables for the job were cut in half.`,
    });
  }

  // Recovery program: two weeks of audits, retraining and watched
  // work — incidents get rarer and the score decays faster inside it.
  state.recoveryUntil = state.time + daysToMinutes(14);
  state.recoveryInjury = false;
  state.riskScore = 45;
}

/**
 * Word travels: word of good work reaches beyond the GC involved —
 * every OTHER GC's standing rises by 1 as well. Global reputation is
 * the mean of the four standings, so a spread event grows it by
 * roughly the full point instead of a quarter of one. Legacy projects
 * with no recorded GC spread nothing.
 */
const spreadWord = (state: GameState, id: GcId | undefined): void => {
  if (id === undefined) return;
  for (const g of GCS) {
    if (g.id !== id) adjustGcRep(state, g.id, 1);
  }
};

function checkBilling(state: GameState, p: Project, rng: Rng): void {
  if (p.completed) return;
  const completion = projectCompletion(p);

  if (p.kind === "commercial") {
    const tenths = Math.floor(completion * 10 + 1e-9);
    if (tenths > p.billedTenths) {
      const gross = p.contractValue * 0.1 * (tenths - p.billedTenths);
      p.billedTenths = tenths;
      bumpTotals(state, "billed", gross);
      // Each GC pays on its own schedule around the standard terms, and
      // difficulty shifts every payer's clock by the same grace.
      const payDays = Math.max(14, COMMERCIAL_PAYMENT_DAYS + (p.payDelta ?? 0) + difficultyOf(state).payGraceDays);
      state.receivables.push({
        label: `${p.name} progress invoice (${tenths * 10}%)`,
        amount: gross * (1 - HOLDBACK_RATE),
        dueAt: state.time + daysToMinutes(payDays),
      });
      addLog(state, {
        kind: "money",
        title: "Invoice sent",
        body: `$${Math.round(gross).toLocaleString()} billed. 10% holdback kept back; the rest is due in ${payDays} days.`,
        realWorld: "Ontario's Construction Act requires 10% holdback on each payment, released after the work is substantially done.",
      });
    }
  }

  // Epsilon, like the billing tenths above: float dust on the scope caps can
  // otherwise leave completion a hair under 1 forever and soft-lock the job.
  if (completion >= 1 - 1e-6) {
    if (p.solo) {
      completeGig(state, p, rng);
      return;
    }
    p.completed = true;
    state.projectsCompletedTotal = (state.projectsCompletedTotal ?? 0) + 1;
    // A finished building changes the town: homes house people, workplaces
    // employ them, and both draw on the grid and the water system. The
    // building also takes its place on the city map for good.
    {
      const city = cityOf(state);
      if (p.kind === "residential") {
        city.housing = Math.min(100, city.housing + 4);
        city.population += Math.round(p.totalSqFt / 300);
      } else {
        city.jobs = Math.min(100, city.jobs + 4);
        city.population += Math.round(p.totalSqFt / 600);
        if (p.totalSqFt >= 4500) {
          city.power = Math.max(10, city.power - 2);
          city.water = Math.max(10, city.water - 2);
        }
      }
      city.buildings.push({ name: p.name, kind: p.kind, sqFt: p.totalSqFt, day: dayOf(state.time) });
      if (city.buildings.length > 60) city.buildings.splice(0, city.buildings.length - 60);
    }
    maybeUnlock(state, "firstPunch");
    // The GC's deficiency list: callback repairs cost money unless someone
    // on the crew has a sharp eye for quality control.
    const qcLevel = state.workers.reduce((max, w) => Math.max(max, skillLevel(w, "qualityControl")), 0);
    const baseDeficiencyChance = Math.min(0.3, Math.max(0.03, 0.3 - 0.02 * qcLevel));
    // A project where documentation was skipped (v1.1 shortcut choice)
    // gets found out at walk-through time twice as often.
    let deficiencyChance = p.shortcut ? Math.min(0.6, baseDeficiencyChance * 2) : baseDeficiencyChance;
    // A quality toolbox talk (v1.2 Live Shift) halves this job's
    // deficiency chance — once. The flag is consumed here.
    if (p.liveQuality) {
      deficiencyChance *= 0.5;
      p.liveQuality = false;
    }
    let deficiencyCharged = false;
    if (rng.chance(deficiencyChance)) {
      deficiencyCharged = true;
      const backcharge = Math.round(p.contractValue * 0.03);
      state.cash -= backcharge;
      addLog(state, {
        kind: "warn",
        title: "Deficiency list",
        body: `The GC's deficiency list on ${p.name} cost $${backcharge.toLocaleString()} in callback repairs before the job could close out.`,
        realWorld:
          "Before holdback is released, the GC walks the job and issues a deficiency list. Every item has to be fixed at the sub's cost, which is why catching problems early with your own quality checks is cheaper.",
      });
      // Paying for your own mistakes is a teacher too.
      for (const w of state.workers) {
        if (workerProject(state, w) === p) driftCheck(state, w, "deficiency", rng);
      }
    }
    // Every finished job is graded on the industry's finish scale, 0–5.
    // A sharp QC eye and a clean safety record pull it up; a deficiency
    // list drags it down. Level 5 is the rarest result in the trade —
    // and since v1.2 it is hands-on only: the raw roll can reach 5,
    // but a job nobody worked by hand (Live Shift mini-game) caps at
    // Level 4. Glass-smooth is a thing hands do, not a thing dice do.
    const rawFinishLevel = Math.max(
      0,
      Math.min(
        5,
        Math.round(
          2 + qcLevel * 0.08 + (p.incidents === 0 ? 1 : 0) - (deficiencyCharged ? 1.5 : 0) + (rng.next() - 0.5),
        ),
      ),
    );
    const finishLevel = rawFinishLevel === 5 && !p.handsOn ? 4 : rawFinishLevel;
    p.finishLevel = finishLevel;
    if (finishLevel === 5) bumpTotals(state, "level5", 1);
    const grace = difficultyOf(state).payGraceDays;
    if (p.kind === "residential") {
      bumpTotals(state, "billed", p.contractValue);
      state.receivables.push({
        label: `${p.name} final payment`,
        amount: p.contractValue,
        dueAt: state.time + daysToMinutes(Math.max(1, RESIDENTIAL_PAYMENT_DAYS + (p.payDelta ?? 0) + grace)),
      });
    } else {
      state.receivables.push({
        label: `${p.name} holdback release`,
        amount: p.contractValue * HOLDBACK_RATE,
        dueAt: state.time + daysToMinutes(Math.max(1, HOLDBACK_RELEASE_DAYS + grace)),
      });
    }
    // v0.10 pacing knob: a clean BIG commercial completion (15,000+ sq ft)
    // carries +3 — the road to reputation 20 runs through big clean work.
    const bigCommercial = p.kind === "commercial" && p.totalSqFt >= 15000;
    const repGain = p.incidents === 0 ? (bigCommercial ? 3 : 2) : 1;
    adjustGcRep(state, p.gcId, repGain);
    // Word travels: a finished job is talked about beyond the GC who
    // hired you (see spreadWord). Legacy projects with no recorded GC
    // keep the old single-adjustment behaviour above.
    spreadWord(state, p.gcId);
    for (const w of state.workers) {
      if (workerProject(state, w) !== p) continue;
      w.task = "idle";
      w.record.push(`${formatClock(state.time)}: completed ${p.name}`);
    }
    addHistory(state, { kind: "milestone", text: `Completed ${p.name} for ${p.gcName ?? "an independent GC"} — Level ${finishLevel} finish` });
    addLog(state, {
      kind: "info",
      title: "Project complete",
      body: `${p.name} is done. Finish: Level ${finishLevel}${finishLevel === 5 ? " — glass-smooth, done by hand" : ""}. ${p.gcName ? `Reputation with ${p.gcName} +${repGain}.` : `Reputation +${repGain}.`} Pick your next tender from the Bids tab.`,
    });
    // A genuinely fine finish sometimes pays in more than money: the
    // quality roll is one of the game's five loot sources.
    if (finishLevel >= 4 && rng.chance(0.35)) {
      const player = state.workers.find((w) => w.isPlayer);
      const loot: ("salvage" | "tools" | "reputation")[] = ["salvage", "reputation"];
      if (player && (player.toolTier ?? 0) < 2) loot.push("tools");
      const roll = rng.pick(loot);
      // The heirloom is the top of the quality table, and like Level
      // 5 itself (v1.2) it belongs to hands-on work: without hands-on,
      // an heirloom roll pays out as goodwill instead.
      const finalRoll = roll === "tools" && !p.handsOn ? "reputation" : roll;
      if (finalRoll === "tools" && player) {
        player.toolTier = 2;
        addLog(state, {
          kind: "info",
          title: "Heirloom tools",
          body: `The GC's retiring foreman pressed his premium kit into ${player.name}'s hands: "Take care of them and they'll take care of you." (Premium kit equipped)`,
        });
      } else if (roll === "salvage") {
        state.cash += 400;
        addLog(state, {
          kind: "info",
          title: "Quality bonus",
          body: "Salvage sold: the clean offcuts and surplus from a tidy job fetched $400.",
        });
      } else {
        adjustGcRep(state, p.gcId, 1);
        addLog(state, {
          kind: "info",
          title: "Quality bonus",
          body: `${p.gcName ?? "The GC"} noticed the finish. Reputation +1 on top of the completion gain.`,
        });
      }
    }
    state.tenders = generateTenders(state, rng);
  }
}

/**
 * Grade a finished gig on the four measures every tradesperson is
 * judged on. Quality leans on the player's QC eye and taping hand;
 * speed compares calendar time against a brisk solo par (250 sq ft of
 * total scope per day); safety is binary in a homeowner's eyes; waste
 * is judged by how much rework the inspections forced.
 */
function gradeFor(state: GameState, p: Project, rng: Rng): { quality: number; speed: number; safety: number; waste: number } {
  const clamp100 = (n: number): number => Math.round(Math.max(0, Math.min(100, n)));
  const player = state.workers.find((w) => w.isPlayer);
  const qc = player ? skillLevel(player, "qualityControl") : 1;
  const taping = player ? skillLevel(player, "taping") : 1;
  const quality = clamp100(70 + (rng.next() * 2 - 1) * 10 + (qc - 3) + (taping - 5));
  const daysTaken = Math.max(0.25, (state.time - (p.startedAt ?? state.time)) / MINUTES_PER_DAY);
  const parDays = p.totalSqFt / 250;
  const speed = clamp100(100 - (daysTaken / parDays - 0.5) * 60);
  const safety = p.incidents === 0 ? 95 : 45;
  const waste = clamp100(85 + (rng.next() * 2 - 1) * 5 - (p.inspectionsFailed ?? 0) * 20);
  return { quality, speed, safety, waste };
}

/**
 * A gig closes the way freelance work really closes: cash in hand, no
 * holdback, no receivables — and a grade that follows you. The visible
 * record is what the scouts judge at interview time.
 */
function completeGig(state: GameState, p: Project, rng: Rng): void {
  p.completed = true;
  state.projectsCompletedTotal = (state.projectsCompletedTotal ?? 0) + 1;
  state.cash += p.contractValue;
  bumpTotals(state, "billed", p.contractValue);
  maybeUnlock(state, "firstPunch");
  const g = gradeFor(state, p, rng);
  if (!state.gigRecord) state.gigRecord = { gigs: 0, quality: 0, speed: 0, safety: 0, waste: 0 };
  state.gigRecord.gigs++;
  state.gigRecord.quality += g.quality;
  state.gigRecord.speed += g.speed;
  state.gigRecord.safety += g.safety;
  state.gigRecord.waste += g.waste;
  for (const w of state.workers) {
    if (workerProject(state, w) !== p) continue;
    w.task = "idle";
    w.record.push(`${formatClock(state.time)}: completed gig ${p.name}`);
  }
  addHistory(state, {
    kind: "milestone",
    text: `Gig complete: ${p.name} — quality ${g.quality}, speed ${g.speed}, safety ${g.safety}, waste ${g.waste}`,
  });
  addLog(state, {
    kind: "money",
    title: "Gig complete",
    body: `${p.name}: $${p.contractValue.toLocaleString()} cash on the spot. Grades — quality ${g.quality}, speed ${g.speed}, safety ${g.safety}, waste ${g.waste}.`,
  });
  if (careerStageOf(state) === "labourer") state.tenders = generateGigs(state, rng, 3);
}

/**
 * Once a day, loyalty drifts: a firm that's paying its way keeps its
 * people (up to a contented 90); a firm in real distress — past half
 * its credit line — wears them down. Merely running negative is the
 * normal progress-billing lag of commercial work, and crews know it:
 * loyalty holds steady there. Anyone at rock bottom may walk — 20%
 * per day — and the record says why. How people are treated is
 * remembered.
 */
function driftLoyalty(state: GameState, rng: Rng): void {
  for (const w of [...state.workers]) {
    if (w.isPlayer) continue;
    if (w.loyalty === undefined) w.loyalty = 70;
    if (state.cash > 0) w.loyalty = Math.min(90, w.loyalty + 1);
    else if (state.cash < -0.5 * creditLimitFor(state.reputation))
      w.loyalty = Math.max(0, w.loyalty - 2);
    if (w.loyalty <= 15 && rng.chance(0.2)) {
      state.workers = state.workers.filter((x) => x !== w);
      addHistory(state, { kind: "quit", fault: "company", text: `${w.name} quit — loyalty ran out` });
      addLog(state, {
        kind: "warn",
        title: `${w.name} quit`,
        body: "Loyalty ran out. How people are treated is remembered.",
      });
    }
  }
}
