import { dayOf } from "./clock";
import type { BooksState, DaySnapshot, GameState, HelpId } from "./types";

/**
 * The Ledger (v1.28): trajectory statistics, number compacting,
 * and first-encounter help. Presentation + tracking only — no
 * function here touches cash, RNG, or any sim input. The snapshot
 * ring is written at the day rollover and read by the Record tab;
 * deleting it would change nothing but the graph.
 */

/** Bounded storage: a little over a game year of day-end readings.
 * At ~70 bytes a snapshot in JSON the whole ring is ~28 KB worst
 * case — measured in docs/balance.md. */
export const SNAPSHOT_CAP = 400;

export function booksOf(state: GameState, sinceDay = dayOf(state.time)): BooksState {
  if (!state.books) state.books = { snapshots: [], sinceDay };
  return state.books;
}

/** Population without lazy-creating a city: reading the books must
 * never mutate the town it is only measuring. */
function populationOf(state: GameState): number {
  const city = state.activeTown === "portsable" ? state.portCity : state.city;
  if (city) return Math.round(city.population);
  return state.foundingStart ? 36 : state.activeTown === "portsable" ? 620 : 900;
}

/**
 * Record the day-end reading for `day` (the day that just ended).
 * Idempotent per day: a second call for the same or an older day
 * is a no-op, so offline catch-up crossing many rollovers fills
 * the ring day by day and a repeated rollover cannot double-count.
 */
export function recordSnapshot(state: GameState, day: number): void {
  const books = booksOf(state, day);
  const last = books.snapshots[books.snapshots.length - 1];
  if (last && last.day >= day) return;
  books.snapshots.push({
    day,
    cash: Math.round(state.cash),
    billed: Math.round(state.totals?.billed ?? 0),
    reputation: state.reputation,
    population: populationOf(state),
    legacy: Math.round(state.legacyScore ?? 0),
  });
  if (books.snapshots.length > SNAPSHOT_CAP)
    books.snapshots.splice(0, books.snapshots.length - SNAPSHOT_CAP);
}

export type LedgerMetric = "cash" | "billedPerDay" | "reputation" | "population" | "legacy";

export const LEDGER_METRICS: { id: LedgerMetric; label: string; money?: boolean }[] = [
  { id: "cash", label: "Cash", money: true },
  { id: "billedPerDay", label: "Billed / day", money: true },
  { id: "reputation", label: "Reputation" },
  { id: "population", label: "Population" },
  { id: "legacy", label: "Legacy" },
];

/** The series for one metric. Billed-per-day is the day-over-day
 * difference of the lifetime counter; the first recorded day has
 * no predecessor and reads 0 rather than inventing a history. */
export function metricSeries(
  snapshots: DaySnapshot[],
  metric: LedgerMetric,
): { day: number; value: number }[] {
  return snapshots.map((s, i) => ({
    day: s.day,
    value:
      metric === "billedPerDay"
        ? i === 0
          ? 0
          : Math.max(0, s.billed - snapshots[i - 1].billed)
        : s[metric],
  }));
}

/* ---------- Number compacting ---------- */

/**
 * K/M/B compacting, opt-in. Below 10,000 the full number always
 * shows (a $4,500 invoice is not "$4.5K" in this trade); at and
 * above it, one decimal, trailing .0 trimmed. With compacting off
 * this is exactly the old toLocaleString rendering.
 */
export function compactNumber(n: number, compact: boolean): string {
  const rounded = Math.round(n);
  if (!compact || Math.abs(rounded) < 10_000) return rounded.toLocaleString();
  const units: [number, string][] = [
    [1_000_000_000, "B"],
    [1_000_000, "M"],
    [1_000, "K"],
  ];
  for (const [size, suffix] of units) {
    if (Math.abs(rounded) >= size) {
      const v = rounded / size;
      const text = Math.abs(v) >= 100 ? String(Math.round(v)) : v.toFixed(1).replace(/\.0$/, "");
      return `${text}${suffix}`;
    }
  }
  return rounded.toLocaleString();
}

export function formatMoney(n: number, compact: boolean): string {
  return `${n < 0 ? "-" : ""}$${compactNumber(Math.abs(n), compact)}`;
}

export const compactOn = (state: GameState): boolean => state.books?.compactNumbers === true;

/* ---------- First-encounter help ---------- */

export interface Explainer {
  id: HelpId;
  title: string;
  body: string;
}

/** One honest note per later system, shown where the system first
 * appears and dismissed for good. Real terms, plain language —
 * the learning mandate at the moment of first contact. */
export const EXPLAINERS: Explainer[] = [
  {
    id: "credit",
    title: "The operating line",
    body: "Negative cash is a loan, not a game over. Your line of credit grows with reputation and charges 0.15% a day on what you use. End a day past the limit and the firm collapses — so the line is a bridge over slow-paying GCs, not a wage fund.",
  },
  {
    id: "holdback",
    title: "Holdback",
    body: "Commercial work bills in 10% progress steps, and the GC holds back 10% of every bill. In Ontario that holdback is statutory: it's security that subtrades and suppliers get paid, released after the job is complete and the lien period runs. Your cash arrives on the GC's schedule — residential pays in days, commercial in weeks.",
  },
  {
    id: "supervision",
    title: "Supervision capacity",
    body: "Apprentices need a lead's eyes. Each journeyperson, foreman or PM can properly supervise only so many hands (union shops run a tighter ratio). Over capacity, non-lead output drops and incident risk climbs — the fix is another lead, or fewer apprentices on one site.",
  },
  {
    id: "strain",
    title: "Strain",
    body: "Held gigs and contracts share one pair of hands — yours. Promises crowding each other raise strain: fatigue climbs faster, inspections and grades suffer. The appetite dial in Dispatch sets how hard the foreman stacks the work; Loaded is a deliberate gamble, not a free slot. Buffer is not laziness.",
  },
  {
    id: "wordOfMouth",
    title: "Word of mouth",
    body: "Homeowners talk. Kept promises raise your word of mouth and draw richer service scopes and rush premiums; slips and walk-offs thin it out until the board offers lowball patch work. It is a reputation you can spend but not buy.",
  },
  {
    id: "breakPolicy",
    title: "Break policy",
    body: "Coffee, lunch and the afternoon break are paid shift beats, and your policy sets the crew's rhythm. Strict pleases the safety-minded and the union; push buys deadline minutes with loyalty and incident risk. Traits vote either way — the bull-headed hand skips, the old-school hand takes his full lunch.",
  },
  {
    id: "offline",
    title: "While you're away",
    body: "Absence is hired-hand work, not the firm running itself. Set a focus trade and assign each hand — home, side work, or a mega-project — before you leave. Whoever goes isn't home: promises and strain still run, and the return report headlines what slipped before it counts what the absence earned. Your own side-work wages bank whole; crew hands are paid by the outfit or project, and the firm keeps a 15% labour margin. Absences simulate up to 14 game days.",
  },
  {
    id: "funding",
    title: "Who funds the town",
    body: "Starting a city is expensive, so the founding fathers draft and mostly fund one piece of town work a day. As the town and your name grow, your share of the funding grows with it — until the torch passes and the daily work is funded by you. Declining costs nothing; a daily invites, never punishes.",
  },
  {
    id: "townStage",
    title: "Town stages",
    body: "The settlement evolves Field → Hamlet → Village → Town → City → Metropolis as population and standing grow. Systems unlock as the place can support them — service board at Village, the GC plan room at Town. You live in the town you're raising; its stage is your career at a second scale.",
  },
  {
    id: "lifeDraw",
    title: "The owner's draw",
    body: "Every 30 days the company pays you a $3,200 draw, and the month's bills come out of it: rent $1,100, food $550, lifestyle on top. Trucks and physio come out of this pocket — never the company's, and never on its credit line. Careful: success creeps. At reputation 16 a standard life quietly becomes a large one, unless Lean is set and locked.",
  },
  {
    id: "lifeTruck",
    title: "Wheels and wear",
    body: "Any truck softens the commute (fatigue ×0.85); no truck grinds it (×1.08). Reliable wheels (tier 2+) add ×1.05 in the field. Worked weeks wear the condition down; under 35 it can strand you for two days.",
  },
  {
    id: "lifeBody",
    title: "Wear on the body",
    body: "Field work adds wear (+0.55 a day); days off the tools shed it (−2 a day). At 60 you work at ×0.9; at 80, ×0.8 — and injuries come a third easier. Physio takes 16 points off, once a week.",
  },
  {
    id: "lifeHome",
    title: "The home front",
    body: "Worked days cost the home front 1.6; days off the tools give back 5. A supported home (65+) sharpens you — your XP comes ×1.05. A strained one (30 or under) dulls everything to ×0.92, and budget day gets hard.",
  },
  {
    id: "bidsTenders",
    title: "Reading the plan room",
    body: "Win bids only up to your contract limit — service gigs are their own lane. Tighter bids win more often but leave less margin for surprises. Commercial work bills in 10% steps with 10% holdback, paid on each GC's own schedule; residential pays in days, commercial in weeks.",
  },
  {
    id: "crewLabour",
    title: "Union or open shop",
    body: "Union: wages +25%, dues $2/worker/day, incident risk −15%, XP +10%, apprentices 3 per mentor. Open shop: standard wages, no dues, apprentices 2 per mentor. Switch any time between jobs — never mid-project, the crew signed on under one agreement.",
  },
];

export const explainerById = (id: HelpId): Explainer => EXPLAINERS.find((e) => e.id === id)!;

export const helpSeen = (state: GameState, id: HelpId): boolean =>
  state.books?.seenHelp?.[id] !== undefined;

/** Dismiss an explainer for good. Seen-state is saved; the note
 * never blocks play and never comes back. */
export function dismissHelp(state: GameState, id: HelpId): void {
  const books = booksOf(state);
  books.seenHelp = { ...(books.seenHelp ?? {}), [id]: dayOf(state.time) };
}

/* ---------- Glossary (codex) ---------- */

export interface GlossaryTerm {
  term: string;
  def: string;
}

/** Real trades terms, defined the way a foreman would on the
 * tailgate. The codex keeps them; explainers point here. */
export const GLOSSARY: GlossaryTerm[] = [
  { term: "Holdback", def: "The 10% a payer retains from each progress bill as security for subtrades and suppliers, released after completion and the lien period. Statutory in Ontario under the Construction Act." },
  { term: "Progress billing", def: "Billing in steps as work completes — here, every 10% of a commercial contract — instead of one invoice at the end." },
  { term: "Operating line", def: "A revolving credit facility a business draws on to bridge slow receivables. Interest accrues on the drawn balance only." },
  { term: "Receivable", def: "Money billed and owed to you, not yet paid. A busy firm can still starve on receivables." },
  { term: "Tender", def: "A package of work put out for competitive bids. The plan room is where tenders are posted and read." },
  { term: "Scope", def: "Exactly what work is included in a price. Partial scopes — a reno finish, a plumbing call — are normal trade work, not half a job." },
  { term: "Rough-in", def: "The hidden systems installed before walls close: plumbing supply/drain/vents, electrical circuits and boxes, ductwork. Inspected before cover, always." },
  { term: "Close-in inspection", def: "The inspection that must pass before insulation and board cover the framing and rough-ins. Covering uninspected work means tear-out." },
  { term: "Deficiency list", def: "The named faults found at final inspection that must be corrected before the job is accepted — and before holdback releases." },
  { term: "Finish level", def: "How smooth drywall must be, Level 0 (no finish) to Level 5 (skim coat everywhere, glass-smooth under raking light)." },
  { term: "Red Seal", def: "The interprovincial endorsement on a trade certificate — earned through apprenticeship hours and a national exam, recognized across Canada. Bled for, not picked." },
  { term: "Journeyperson", def: "A certified tradesperson who works unsupervised and supervises apprentices. The ratio of apprentices to journeypersons is set by trade and, in union shops, by the collective agreement." },
  { term: "Working at Heights", def: "Ontario's required training for work where a fall hazard exists. It expires; expired cards are a real liability on a real site." },
  { term: "COR", def: "Certificate of Recognition — a health-and-safety management accreditation large GCs require before they'll shortlist a sub for big work." },
  { term: "WSIB", def: "Ontario's Workplace Safety and Insurance Board. Premiums are experience-rated: injuries today bill the firm for years." },
  { term: "Backcharge", def: "A cost one party bills back to another for damage or rework their work caused — other-trade damage, a flooded trench, a failed pressure test." },
  { term: "Change order", def: "A documented change to the agreed scope, priced and signed before the extra work proceeds. Undocumented extras are donations." },
  { term: "RFI", def: "Request for Information — the formal question a sub sends when drawings and site disagree. Clean RFIs build a reputation; guessing builds deficiencies." },
  { term: "Subcontractor", def: "A firm hired to perform part of a contract. The GC keeps responsibility for the whole job, including the sub's stalls and shortcuts." },
  { term: "Strain", def: "In this game: the cost of promises crowding one pair of hands. In the trade: the same thing, felt in the body and the schedule." },
];
