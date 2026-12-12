import { SQFT_PER_BOARD, WASTE_FACTOR, taskById } from "./content";
import { dayOf } from "./clock";
import { skillLevel } from "./skills";
import { TASK_DEMANDS, effectiveAttr } from "./attributes";
import { isAvailable, isLead, supervisionReport } from "./supervision";
import {
  activeProjects,
  addHistory,
  canPayGas,
  careerStageOf,
  contractProjects,
  gigBoardOf,
  gigPayOf,
  gigScopeOf,
  hasHvacLead,
  gigSlotCap,
  heldGigs,
  isBiddableTender,
  isGigProject,
  juggleStrain,
  maxProjects,
  projectLocation,
  SQFT_PER_LUMBER_BUNDLE,
  tierOf,
  travelQuoteFor,
  wordOfMouthOf,
  workerLocationOf,
  workerProject,
} from "./state";
import { acceptGig, assignGroundwork, assignProject, orderAggregate, orderMaterials, submitBid, taskBlocker } from "./actions";
import { AGGREGATE_LOAD_VALUE, AGGREGATE_PIT_PRICE, POUR_AGGREGATE_SHARE, aggregateOnOrder, aggregatePileOf } from "./materials";
import { GROUND_MATERIAL_PER_UNIT } from "./groundwork";
import { gradePriceMult, premiumStockOf } from "./iron";
import { notePlanWork, pinsOn, planBinding, planBonusFor } from "./calendar";
import { GROUND_TASK_OF, groundBlocker, nextGroundTask } from "./groundwork";
import {
  addLog,
  boardPrice,
  dugOf,
  framedOf,
  gigNextTask,
  inspectedFramedOf,
  inspectedHungOf,
  insulatedOf,
  lumberPrice,
  projectHung,
  subBlocksTask,
} from "./sim";
import type {
  DelegationState,
  GameState,
  GigArchetype,
  PolicyId,
  Project,
  TaskId,
  Tender,
  Worker,
} from "./types";

/**
 * Delegation (v1.17): automation as earned progression, never a
 * settings page. Four policies — standing orders, the foreman's
 * board, service dispatch, bid posture — each unlocked by tier /
 * reputation / staff / word of mouth, each defaulting OFF, each a
 * decision the player made in advance and the firm executes online
 * and in absence alike. This is the answer to the v1.15 caveat:
 * moonlighting every absence no longer stalls the firm, because the
 * standing orders were written before you left.
 *
 * Safety rails: cash guards are absolute, every action is logged,
 * a tripped guard pauses the policy and says why (once a day, not
 * once a step), manual assignment always wins over the foreman's
 * board, and cadence caps (one policy bid and one dispatch accept
 * per day) keep automation smoothing the game rather than playing
 * it faster than the player could.
 */

export interface PolicyDef {
  id: PolicyId;
  name: string;
  blurb: string;
  unlockTerms: string;
}

export const POLICY_DEFS: PolicyDef[] = [
  {
    id: "standingOrders",
    name: "Standing orders",
    blurb: "The yard reorders board and lumber at your floor-stock line, rush if you say so, never past your cash guard.",
    unlockTerms: "Earned at reputation 2 — Gord trusts a standing order from a firm with a name.",
  },
  {
    id: "foremanBoard",
    name: "The foreman's board",
    blurb: "Idle hands are put to the phase their specialty and body fit, respecting sub-blocks, supervision and promises. Your manual assignments always win.",
    unlockTerms: "Earned by putting a foreman or project manager on staff — somebody has to run the board.",
  },
  {
    id: "serviceDispatch",
    name: "Service dispatch",
    blurb: "Service gigs matching your rules — archetype, pay per hour, promise tightness, strain ceiling — are accepted for you, one a day.",
    unlockTerms: "Earned at word of mouth 55 or reputation 8 — the street has to know your name first.",
  },
  {
    id: "bidPolicy",
    name: "Bid policy",
    blurb: "A standing margin posture, submitted on fresh tenders within your cash guard and slot limit, one bid a day.",
    unlockTerms: "Earned as an Established contractor (reputation 12) — pricing is the last thing an owner lets go of.",
  },
];

export const policyDef = (id: PolicyId): PolicyDef => POLICY_DEFS.find((p) => p.id === id)!;

export function defaultDelegation(): DelegationState {
  return {
    unlocked: {},
    standingOrders: { enabled: false, boardFloor: 40, lumberFloor: 6, rush: false, cashReserve: 0 },
    foremanBoard: { enabled: false },
    serviceDispatch: {
      enabled: false,
      archetypes: ["repair", "service", "board", "reno", "hvac"],
      minPayPerHour: 60,
      allowRush: false,
      minPromiseDays: 2,
      strainCap: 1,
    },
    bidPolicy: { enabled: false, margin: "fair", cashReserve: 0 },
    stats: { orders: 0, orderSpend: 0, assignments: 0, gigsAccepted: 0, bidsSubmitted: 0, bidsWon: 0 },
    paused: {},
    lastPauseLogDay: {},
  };
}

/** The delegation plan, lazy-created so old saves grow it on first
 * touch — everything off, nothing earned retroactively announced
 * until the next unlock check runs. */
export const delegationOf = (state: GameState): DelegationState => {
  const d = (state.delegation ??= defaultDelegation());
  const def = defaultDelegation();
  d.unlocked ??= {};
  d.standingOrders ??= def.standingOrders;
  d.foremanBoard ??= def.foremanBoard;
  d.serviceDispatch ??= def.serviceDispatch;
  d.bidPolicy ??= def.bidPolicy;
  d.stats ??= def.stats;
  d.paused ??= {};
  d.lastPauseLogDay ??= {};
  return d;
};

const statsOf = (state: GameState): NonNullable<DelegationState["stats"]> =>
  delegationOf(state).stats!;

export const policyUnlocked = (state: GameState, id: PolicyId): boolean =>
  state.delegation?.unlocked?.[id] !== undefined;

export const policyEnabled = (state: GameState, id: PolicyId): boolean =>
  policyUnlocked(state, id) && delegationOf(state)[id].enabled === true;

function unlockMet(state: GameState, id: PolicyId): boolean {
  if (careerStageOf(state) !== "owner") return false;
  switch (id) {
    case "standingOrders":
      return state.reputation >= 2;
    case "foremanBoard":
      return state.workers.some((w) => !w.isPlayer && (w.role === "foreman" || w.role === "pm"));
    case "serviceDispatch":
      return wordOfMouthOf(state) >= 55 || state.reputation >= 8;
    case "bidPolicy":
      return state.reputation >= 12;
  }
}

/**
 * Earn what the career has earned. Announced as a milestone —
 * history, log, and (online) a toast from the main loop watching
 * the unlocked set. Returns newly unlocked policy ids.
 */
export function checkPolicyUnlocks(state: GameState): PolicyId[] {
  if (careerStageOf(state) !== "owner") return [];
  const d = delegationOf(state);
  const fresh: PolicyId[] = [];
  for (const def of POLICY_DEFS) {
    if (d.unlocked![def.id] !== undefined) continue;
    if (!unlockMet(state, def.id)) continue;
    d.unlocked![def.id] = dayOf(state.time);
    fresh.push(def.id);
    const voice =
      def.id === "standingOrders"
        ? "Gord will keep the yard stocked to your line — set the floor on the Crew tab."
        : def.id === "foremanBoard"
          ? "Your foreman can run the assignment board now — switch it on when you trust the rules you've set."
          : def.id === "serviceDispatch"
            ? "The street calls often enough that dispatch can answer by your rules."
            : "The plan room knows your pricing. A standing posture can bid while you build.";
    addHistory(state, { kind: "milestone", text: `Delegation earned: ${def.name}.` });
    addLog(state, { kind: "info", title: "Delegation earned", body: `${def.name}. ${voice}` });
  }
  return fresh;
}

function pause(state: GameState, id: PolicyId, reason: string): void {
  const d = delegationOf(state);
  const today = dayOf(state.time);
  if (d.paused![id] !== reason) d.paused![id] = reason;
  if (d.lastPauseLogDay![id] !== today) {
    d.lastPauseLogDay![id] = today;
    addLog(state, {
      kind: "warn",
      title: `Policy paused: ${policyDef(id).name}`,
      body: reason,
    });
  }
}

function unpause(state: GameState, id: PolicyId): void {
  const d = delegationOf(state);
  if (d.paused![id] !== undefined) delete d.paused![id];
}

/* ---------- 1. Standing orders ---------- */

function runStandingOrders(state: GameState): void {
  const cfg = delegationOf(state).standingOrders;
  const contracts = contractProjects(state);
  if (contracts.length === 0 && !(cfg.aggregateFloor ?? 0)) return; // no contract work, no yard burn
  // Remaining material demand across live contracts caps the order:
  // the policy stocks the work that exists, plus the floor.
  let boardsNeeded = 0;
  let lumberNeeded = 0;
  for (const p of contracts) {
    boardsNeeded += Math.max(0, (p.totalSqFt - projectHung(p)) / SQFT_PER_BOARD) * WASTE_FACTOR;
    lumberNeeded += Math.max(0, (p.totalSqFt - framedOf(p)) / SQFT_PER_LUMBER_BUNDLE);
  }
  const onOrder = (kind: "boards" | "lumber"): number =>
    state.orders.filter((o) => (o.kind ?? "boards") === kind).reduce((s, o) => s + o.boards, 0);

  const tryOrder = (kind: "boards" | "lumber", floor: number, have: number, needed: number): void => {
    if (needed <= 0 || have >= floor) return;
    const target = Math.min(needed + floor, floor * 3);
    let amount = Math.ceil(target - have);
    const supplierStock = kind === "boards" ? state.supplier.stock : (state.supplier.lumberStock ?? 300);
    amount = Math.min(amount, Math.floor(supplierStock));
    // Standing-order grade (v1.29): premium draws the scarce shelf.
    const grade = cfg.grade ?? "standard";
    if (grade === "premium") {
      const premium = premiumStockOf(state);
      amount = Math.min(amount, Math.floor(kind === "boards" ? premium.boards : premium.lumber));
    }
    if (amount <= 0) {
      pause(state, "standingOrders", `The supplier is out of ${kind === "boards" ? "board" : "lumber"} — standing orders wait for the yard to restock.`);
      return;
    }
    const unit = (kind === "boards" ? boardPrice(state) : lumberPrice(state)) * gradePriceMult(grade, kind) * (cfg.rush ? 1.25 : 1);
    const cost = Math.round(unit * amount);
    if (state.cash - cost < cfg.cashReserve) {
      pause(
        state,
        "standingOrders",
        `Standing order held: ${amount} ${kind === "boards" ? "boards" : "bundles"} would cost $${cost.toLocaleString()} and breach your cash guard (keep $${cfg.cashReserve.toLocaleString()}). The crew works what is on the floor.`,
      );
      return;
    }
    const cashBefore = state.cash;
    const result = orderMaterials(state, kind, amount, { rush: cfg.rush, grade });
    if (!result.ok) {
      pause(state, "standingOrders", `Standing order held: ${result.reason}.`);
      return;
    }
    unpause(state, "standingOrders");
    const stats = statsOf(state);
    stats.orders += 1;
    stats.orderSpend += Math.round(cashBefore - state.cash);
    addLog(state, {
      kind: "info",
      title: "Policy: standing order",
      body: `${amount} ${kind === "boards" ? "boards" : "bundles of lumber"} ordered${cfg.rush ? " rush" : ""} for $${Math.round(cashBefore - state.cash).toLocaleString()} — stock fell below your floor of ${floor}.`,
    });
  };

  tryOrder(
    "boards",
    cfg.boardFloor,
    state.boardsYard + state.boardsFloor + onOrder("boards"),
    boardsNeeded,
  );
  tryOrder(
    "lumber",
    cfg.lumberFloor,
    (state.lumberYard ?? 0) + (state.lumberFloor ?? 0) + onOrder("lumber"),
    lumberNeeded,
  );

  // Aggregate floor (v1.51): count pile + on-order before ordering,
  // so kept fill and pit deliveries never double-buy. Demand is the
  // lots' remaining backfill/pour aggregate share, in loads.
  const aggFloor = cfg.aggregateFloor ?? 0;
  if (aggFloor > 0) {
    let aggNeeded = 0;
    for (const lot of state.subdivision?.lots ?? []) {
      const backfillLeft = Math.max(0, lot.required.backfill - lot.done.backfill);
      const pourLeft = Math.max(0, lot.required.pouring - lot.done.pouring);
      aggNeeded +=
        (backfillLeft * GROUND_MATERIAL_PER_UNIT.backfill +
          pourLeft * GROUND_MATERIAL_PER_UNIT.pouring * POUR_AGGREGATE_SHARE) /
        AGGREGATE_LOAD_VALUE;
    }
    const have = aggregatePileOf(state) + aggregateOnOrder(state);
    if (aggNeeded > 0 && have < aggFloor) {
      const target = Math.min(aggNeeded + aggFloor, aggFloor * 3, 30);
      const amount = Math.ceil(target - have);
      if (amount > 0) {
        const cost = Math.round(amount * AGGREGATE_PIT_PRICE * (cfg.rush ? 1.25 : 1));
        if (state.cash - cost < cfg.cashReserve) {
          pause(
            state,
            "standingOrders",
            `Standing order held: ${amount} aggregate loads would cost $${cost.toLocaleString()} and breach your cash guard (keep $${cfg.cashReserve.toLocaleString()}). The pile draws down first.`,
          );
        } else {
          const cashBefore = state.cash;
          const result = orderAggregate(state, amount, { rush: cfg.rush });
          if (!result.ok) {
            pause(state, "standingOrders", `Standing order held: ${result.reason}.`);
          } else {
            unpause(state, "standingOrders");
            const stats = statsOf(state);
            stats.orders += 1;
            stats.orderSpend += Math.round(cashBefore - state.cash);
            addLog(state, {
              kind: "info",
              title: "Policy: standing order",
              body: `${amount} loads of aggregate ordered${cfg.rush ? " rush" : ""} for $${Math.round(cashBefore - state.cash).toLocaleString()} — pile fell below your floor of ${aggFloor} loads.`,
            });
          }
        }
      }
    }
  }
}

/* ---------- 2. The foreman's board ---------- */

/** Tasks that can produce something on this project right now. */
export function productiveTasks(state: GameState, p: Project): TaskId[] {
  if (p.completed || p.stopWorkUntil > state.time) return [];
  if (isGigProject(p)) {
    const next = gigNextTask(p);
    return next ? [next] : [];
  }
  const total = p.totalSqFt;
  const tasks: TaskId[] = [];
  const add = (t: TaskId, ok: boolean): void => {
    if (ok && !subBlocksTask(p, t)) tasks.push(t);
  };
  add("fixFaults", (p.inspectionFaults?.length ?? 0) > 0);
  add("excavate", p.requiresDig === true && dugOf(p) < total - 0.001);
  const framingLeft = Math.min(total, dugOf(p)) - framedOf(p);
  add("frameWalls", framingLeft > 0.001 && (state.lumberFloor ?? 0) > 0.01);
  // Insulating past inspected framing tears out at inspection —
  // the board never manufactures that fault (v1.52.2).
  add("insulate", inspectedFramedOf(p) - insulatedOf(p) > 0.001);
  const hangCap = Math.min(inspectedFramedOf(p), insulatedOf(p));
  const wallsLeft = hangCap * (1 - p.ceilingShare) - p.hungWalls;
  const ceilingsLeft = hangCap * p.ceilingShare - p.hungCeilings;
  add("hangWalls", wallsLeft > 0.001 && state.boardsFloor > 0.01);
  add("hangCeilings", ceilingsLeft > 0.001 && state.boardsFloor > 0.01);
  add("tape", inspectedHungOf(p) - p.taped > 0.001);
  // Stocking is productive when the yard holds what the floor lacks.
  const floorShort =
    (state.boardsYard > 1 && state.boardsFloor < 60 && projectHung(p) < total - 0.001) ||
    ((state.lumberYard ?? 0) > 0.5 && (state.lumberFloor ?? 0) < 3 && framingLeft > 0.001);
  add("stockFloors", floorShort);
  return tasks;
}

/** Fit of a worker to a task: skill first, the body second (v1.16). */
function taskFit(w: Worker, task: TaskId): number {
  const skill = taskById(task).skill;
  const level = skill ? skillLevel(w, skill) : 1;
  return level * 2 + (effectiveAttr(w, TASK_DEMANDS[task]) - 10) * 0.6 - w.fatigue * 0.02;
}

function runForemanBoard(state: GameState, away: ReadonlySet<number>): void {
  const lead = state.workers.find(
    (w) => !w.isPlayer && (w.role === "foreman" || w.role === "pm") && !away.has(w.id) && isAvailable(w, state.time),
  );
  if (!lead) {
    pause(state, "foremanBoard", "The foreman's board is dark — no foreman or project manager is on site to run it.");
    return;
  }
  unpause(state, "foremanBoard");
  const projects = activeProjects(state);

  // The Calendar (v1.25): a binding plan is policy. Lot pins due
  // today muster idle eligible hands first — manual productive
  // assignments are never yanked, the plan only fills free hands.
  if (planBinding(state)) {
    for (const pin of pinsOn(state, dayOf(state.time))) {
      if (pin.kind !== "lot" || !pin.lotId || !pin.groundTask) continue;
      const lot = state.subdivision?.lots.find((l) => l.id === pin.lotId);
      if (!lot || nextGroundTask(lot) !== pin.groundTask) continue;
      if (state.workers.some((w) => w.lotId === lot.id)) continue; // already crewed
      const hands = state.workers
        .filter(
          (w) =>
            !w.isPlayer &&
            !away.has(w.id) &&
            isAvailable(w, state.time) &&
            w.role !== "pm" &&
            !w.lotId &&
            !w.travel &&
            w.fatigue < 85 &&
            (w.task === "idle" || w.task === "practice") &&
            !groundBlocker(w, pin.groundTask!),
        )
        .slice(0, 2);
      for (const w of hands) {
        if (assignGroundwork(state, w.id, lot.id).ok) {
          statsOf(state).assignments += 1;
          addLog(state, {
            kind: "info",
            title: "Plan: binding",
            body: `${lead.name} put ${w.name} on ${taskById(GROUND_TASK_OF[pin.groundTask]).label.toLowerCase()} at Lot ${lot.number} as planned — it was pinned for today.`,
          });
        }
      }
    }
  }
  if (projects.length === 0) return;

  for (const w of state.workers) {
    if (w.isPlayer || away.has(w.id) || !isAvailable(w, state.time) || w.role === "pm") continue; // the owner assigns themselves
    notePlanWork(state, w); // already standing on today's pin counts as kept
    if (w.lotId) continue; // groundwork crew are placed by hand (v1.18); the board never yanks a lot
    if (w.travel || (w.isPlayer && state.travel)) continue;
    if (w.fatigue >= 85) continue; // a wrecked hand rests; the board doesn't spend bodies
    const current = workerProject(state, w);
    const currentTasks = current ? productiveTasks(state, current) : [];
    // Manual assignment wins: a worker productively on a task the
    // player chose (or the board chose earlier) is never yanked.
    // The board only fills idle hands and hands whose phase is done,
    // sub-blocked or inspection-parked — intent exhausted, not defied.
    const standingOnGig =
      current && isGigProject(current) && workerLocationOf(state, w).projectId === current.id;
    if (w.task !== "idle" && w.task !== "practice" && current && currentTasks.includes(w.task)) continue;
    if (w.task === "practice" && projects.every((p) => productiveTasks(state, p).length === 0)) continue;
    // A hand standing on a promise-critical gig whose next phase is
    // parked on inspection stays put — the promise is theirs.
    if (
      standingOnGig &&
      current!.gig?.promiseDay !== undefined &&
      current!.gig.promiseDay <= dayOf(state.time) + 1 &&
      currentTasks.length === 0
    )
      continue;

    // Score every (project, task) the hand could take.
    let best: { p: Project; task: TaskId; score: number } | null = null;
    for (const p of projects) {
      const tasks = productiveTasks(state, p).filter(
        (t) =>
          taskBlocker(state, w.id, t) === null &&
          // The board never puts an expired heights card on ceilings
          // (the player may gamble it by hand, with the warning).
          !(t === "hangCeilings" && (w.certs.workingAtHeights ?? Infinity) <= dayOf(state.time)),
      );
      if (tasks.length === 0) continue;
      const here = workerLocationOf(state, w);
      const needsDrive = isGigProject(p) || (current !== null && isGigProject(current) && here.projectId !== p.id);
      let travelPenalty = 0;
      if (needsDrive && here.projectId !== p.id) {
        const quote = travelQuoteFor(state, here, projectLocation(p));
        if (!canPayGas(state, quote.gas)) continue; // gas gate binds the board too
        travelPenalty = quote.minutes / 30 + quote.gas / 10;
      }
      // Supervision: prefer crews with capacity; a hand beyond the
      // lead's span still works (at the penalty) only if nothing
      // better exists — respecting capacity means preferring it,
      // not idling a crew because the lead is away.
      const report = supervisionReport(state, p, away);
      const alreadyThere = current === p;
      const overCapacity =
        !isLead(w, state.time) && !alreadyThere && report.supervised >= report.capacity;
      const apprenticeOver =
        w.role === "apprentice" && !alreadyThere && report.apprentices >= report.apprenticeLimit;
      const promiseBonus =
        isGigProject(p) && p.gig?.promiseDay !== undefined
          ? Math.max(0, 6 - (p.gig.promiseDay - dayOf(state.time)) * 2)
          : 0;
      for (const task of tasks) {
        const score =
          taskFit(w, task) +
          promiseBonus +
          planBonusFor(state, p, task) -
          travelPenalty -
          (overCapacity ? 8 : 0) -
          (apprenticeOver ? 4 : 0) +
          (alreadyThere ? 1.5 : 0);
        if (!best || score > best.score) best = { p, task, score };
      }
    }
    if (!best) continue;
    const { p, task } = best;
    if (current !== p || workerLocationOf(state, w).projectId !== p.id) {
      const moved = assignProject(state, w.id, p.id);
      if (!moved.ok) continue;
    }
    if (w.task !== task) {
      w.task = task;
      notePlanWork(state, w);
      statsOf(state).assignments += 1;
      // Log legibly, not endlessly: one line per hand per day; the
      // counter and return report carry the full count.
      const d = delegationOf(state);
      d.lastAssignLogDay ??= {};
      if (d.lastAssignLogDay[w.id] !== dayOf(state.time)) {
        d.lastAssignLogDay[w.id] = dayOf(state.time);
        addLog(state, {
          kind: "info",
          title: "Policy: foreman's board",
          body: `${lead.name} put ${w.name} on ${taskById(task).label.toLowerCase()} at ${p.name}.`,
        });
      }
    }
  }
}

/* ---------- 3. Service dispatch ---------- */

/** Estimated crew-hours a gig scope takes at base rates. */
export const gigHoursEstimate = (t: Tender): number => {
  const scope = gigScopeOf(t);
  return Math.max(1, (t.totalSqFt * scope.length) / 110);
};

export const gigPayPerHour = (t: Tender): number => gigPayOf(t) / gigHoursEstimate(t);

function runServiceDispatch(state: GameState): void {
  const d = delegationOf(state);
  const cfg = d.serviceDispatch;
  const today = dayOf(state.time);
  if (d.lastDispatchDay === today) return;
  if (heldGigs(state).length >= gigSlotCap(state)) return;
  const strain = juggleStrain(state).level;
  if (strain > cfg.strainCap) {
    pause(
      state,
      "serviceDispatch",
      `Dispatch held: strain is ${juggleStrain(state).label.toLowerCase()} (level ${strain}), above your ceiling of ${cfg.strainCap}. No new promises until the calendar breathes.`,
    );
    return;
  }
  const candidates = gigBoardOf(state)
    .filter((t) => t.gig !== undefined)
    .filter((t) => cfg.archetypes.includes(t.gig!.archetype as GigArchetype))
    .filter((t) => cfg.allowRush || t.gig!.urgency === "standard")
    .filter((t) => t.gig!.promiseDays >= cfg.minPromiseDays)
    .filter((t) => gigPayPerHour(t) >= cfg.minPayPerHour)
    .filter((t) => t.gig!.archetype !== "hvac" || hasHvacLead(state))
    .sort((a, b) => gigPayPerHour(b) - gigPayPerHour(a));
  const pick = candidates[0];
  if (!pick) return;
  // Strain after accepting must still respect the ceiling: simulate
  // the promise landing against the current calendar.
  const result = acceptGig(state, pick.id);
  if (!result.ok) {
    pause(state, "serviceDispatch", `Dispatch held: ${result.reason}`);
    return;
  }
  d.lastDispatchDay = today;
  unpause(state, "serviceDispatch");
  statsOf(state).gigsAccepted += 1;
  addLog(state, {
    kind: "info",
    title: "Policy: service dispatch",
    body: `Accepted ${pick.name} by your rules — $${gigPayOf(pick).toLocaleString()} for ~${Math.round(gigHoursEstimate(pick))} crew-hours ($${Math.round(gigPayPerHour(pick))}/h), promised in ${pick.gig!.promiseDays} days.`,
  });
}

/* ---------- 4. Bid policy ---------- */

function runBidPolicy(state: GameState): void {
  const d = delegationOf(state);
  const cfg = d.bidPolicy;
  const today = dayOf(state.time);
  if (d.lastBidDay === today) return;
  if (contractProjects(state).length >= maxProjects(state)) return;
  if (state.cash < cfg.cashReserve) {
    pause(
      state,
      "bidPolicy",
      `Bid policy held: cash $${Math.round(state.cash).toLocaleString()} is below your guard of $${cfg.cashReserve.toLocaleString()}. No envelopes until the account breathes.`,
    );
    return;
  }
  const candidates = state.tenders
    .filter((t) => isBiddableTender(state, t))
    .sort((a, b) => a.totalSqFt - b.totalSqFt);
  const pick = candidates[0];
  if (!pick) return;
  const margin = pick.kind === "commercial" && cfg.commercialMargin ? cfg.commercialMargin : cfg.margin;
  const contractsBefore = contractProjects(state).length;
  const result = submitBid(state, pick.id, margin);
  if (!result.ok) {
    pause(state, "bidPolicy", `Bid policy held: ${result.reason}`);
    return;
  }
  d.lastBidDay = today;
  unpause(state, "bidPolicy");
  const stats = statsOf(state);
  stats.bidsSubmitted += 1;
  const won = contractProjects(state).length > contractsBefore;
  if (won) stats.bidsWon += 1;
  addLog(state, {
    kind: "info",
    title: "Policy: bid submitted",
    body: `${pick.name} bid at your ${margin} posture (${tierOf(state).name}) — ${won ? "won." : "lost; the board will offer another tomorrow."}`,
  });
}

/* ---------- The tick ---------- */

/**
 * Run every earned, enabled policy once. Called from the sim step
 * (online and offline alike — pre-made decisions don't care whether
 * the player is watching). With nothing enabled this is unlock
 * bookkeeping only: no RNG, no cash, no assignments — old saves
 * play identically until the player opts in.
 */
export function runPolicies(state: GameState, away: ReadonlySet<number> = new Set()): void {
  if (careerStageOf(state) !== "owner") return;
  checkPolicyUnlocks(state);
  const d = delegationOf(state);
  if (policyEnabled(state, "bidPolicy")) runBidPolicy(state);
  if (policyEnabled(state, "serviceDispatch")) runServiceDispatch(state);
  if (policyEnabled(state, "standingOrders")) runStandingOrders(state);
  // A binding calendar (v1.25) runs the board even if the general
  // foreman's-board policy is off: the plan itself is the policy
  // the player wrote, and it executes in absence like the rest.
  if (policyEnabled(state, "foremanBoard") || planBinding(state)) runForemanBoard(state, away);
  void d;
}
