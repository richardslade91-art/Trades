import { dayOf } from "./clock";
import type { GameState } from "./types";

/**
 * Material Gains phases 0–1 (v1.51): name the piece, give rock a pile.
 *
 * Phase 0 surfaces the piece rates gigs already pay and adds per-load
 * town haul contracts — income with no new stockpile. Phase 1 adds the
 * one new stockpile the Material Gains proposal calls for: aggregate
 * loads (a load ≈ a tandem dump box of Granular A / washed stone),
 * bought at a posted pit price, drawn by backfill and pouring before
 * the invisible consumable bill. An empty pile changes nothing: a
 * career that never orders a load bills exactly as v1.50 did.
 *
 * Economy guardrails (consult audit, 2026-12-11): pile caps at 30
 * loads; a bought load costs 84% of the billing it replaces (inside
 * the 80–95% all-in target — the win is planning and kept fill, not
 * margin); concrete stays bought by the load, aggregate only trims
 * the pour bill (40% aggregate share); standing orders count pile +
 * on-order before reordering, so automation never double-buys.
 */

/** Site pile cap, in loads. A full pile stops ordering/keeping. */
export const AGGREGATE_PILE_CAP = 30;
/** Posted pit price per load, delivered to the yard pile. */
export const AGGREGATE_PIT_PRICE = 42;
/** Consumable billing one load replaces when drawn. */
export const AGGREGATE_LOAD_VALUE = 50;
/** Share of the pour bill that is aggregate (the rest is cement,
 * admixture and the ready-mix truck — still bought by the load). */
export const POUR_AGGREGATE_SHARE = 0.4;
/** Loads of clean sand excess one excavation yields if kept. */
export const KEPT_FILL_LOADS = 6;
/** What that same excess sells for when not kept (v1.18 figure). */
export const EXCESS_FILL_SALE = 250;

export const aggregatePileOf = (state: GameState): number =>
  Math.max(0, state.aggregateLoads ?? 0);

export const aggregateOnOrder = (state: GameState): number =>
  state.orders
    .filter((o) => o.kind === "aggregate")
    .reduce((s, o) => s + o.boards, 0);

/**
 * Draw the pile against a backfill/pour consumable bill. Returns the
 * billing offset; mutates the pile and the lifetime counters only
 * when a draw actually happens, so untouched careers stay identical.
 */
export function drawAggregate(
  state: GameState,
  task: "backfill" | "pouring",
  bill: number,
): number {
  const pile = aggregatePileOf(state);
  if (pile <= 0 || bill <= 0) return 0;
  const replaceable = task === "pouring" ? bill * POUR_AGGREGATE_SHARE : bill;
  const offset = Math.min(replaceable, pile * AGGREGATE_LOAD_VALUE);
  if (offset <= 0) return 0;
  const loads = offset / AGGREGATE_LOAD_VALUE;
  state.aggregateLoads = Math.max(0, pile - loads);
  const stats = (state.aggregateStats ??= { bought: 0, kept: 0, drawnLoads: 0, saved: 0 });
  stats.drawnLoads += loads;
  stats.saved += offset;
  return offset;
}

/* ---------- Phase 0: town haul contracts (piece work) ---------- */

/** Minutes of shift time one hauled load takes (load, haul, dump). */
export const HAUL_MINUTES_PER_LOAD = 90;
/** Gas burned per load, charged as each load lands. */
export const HAUL_GAS_PER_LOAD = 8;

export interface HaulOffer {
  day: number;
  loads: number;
  payPerLoad: number;
  /** Days from acceptance to finish before pay docks. */
  promiseDays: number;
  label: string;
}

const HAUL_LABELS = [
  "Granular A to the arena lot",
  "Washed stone to the water plant",
  "Crusher run for the township yard",
  "Fill for the fairground grading",
  "Granular B to the new sidewalk bed",
  "Riprap for the creek bank",
];

/**
 * Today's town haul posting, derived from seed + day — no RNG state
 * touched, so careers that never look at the board are untouched.
 * One posting a day; it expires at midnight, unaccepted or not.
 */
export function haulOfferOf(state: GameState): HaulOffer {
  const day = dayOf(state.time);
  let h = (state.seed ^ (day * 2654435761)) >>> 0;
  const next = (): number => {
    h = (h * 1664525 + 1013904223) >>> 0;
    return h / 4294967296;
  };
  const loads = 4 + Math.floor(next() * 5); // 4–8 loads
  const payPerLoad = 52 + Math.floor(next() * 13); // $52–64 / load
  const label = HAUL_LABELS[Math.floor(next() * HAUL_LABELS.length)];
  return { day, loads, payPerLoad, promiseDays: 3, label };
}
