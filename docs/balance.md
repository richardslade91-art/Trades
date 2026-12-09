# Balance sheet — v0.2

The key numbers that drive the economy, where they live, and how the v0.2
balance pass was tuned. Rules are modelled on Ontario practice (prompt
payment, 10% holdback, Working at Heights renewal) for teaching value.

## Key numbers

| Number | Value | Where |
| --- | --- | --- |
| Wage — labourer | $21/h | `src/game/content.ts` (`ROLE_INFO`) |
| Wage — apprentice | $24/h | `ROLE_INFO` |
| Wage — journeyperson | $38/h | `ROLE_INFO` |
| Wage — foreman | $46/h (the player is unpaid) | `ROLE_INFO` |
| Board price | $16 per 4x8 board at base, up to +30% when supplier stock runs low | `newGame` supplier `basePrice`; `boardPrice` in `src/game/sim.ts` |
| Real material cost | $0.55 per sq ft hung (1 board per 32 sq ft × 1.1 waste factor × $16) | `SQFT_PER_BOARD`, `WASTE_FACTOR` in `content.ts` |
| Estimate cost — material | $0.90 per sq ft | `MATERIAL_COST_PER_SQFT` in `src/game/state.ts` |
| Estimate cost — labour | $1.17 per sq ft | `LABOUR_COST_PER_SQFT` |
| Estimate cost — total | $2.07 per sq ft (contract = estimate × (1 + markup)) | `estimateCost` |
| Margin — Tight | 5% markup, 0.78 base win chance | `MARGINS` |
| Margin — Fair | 15% markup, 0.58 base win chance | `MARGINS` |
| Margin — Rich | 32% markup, 0.28 base win chance | `MARGINS` |
| Base incident rate | 0.0004 per worker-hour, before task/trait/supervision/fatigue/safety multipliers | `BASE_INCIDENT_RATE` in `src/game/sim.ts` |
| Incident backcharge | max($1,500, 5% of contract value), plus reputation −2, a 2-day stop-work order and a 10-day injury | `rollIncident` |
| Deficiency rule | At completion: chance = clamp(0.30 − 0.02 × best Quality control level, 0.03, 0.30); cost 3% of contract value | `checkBilling` |
| Starting cash | $6,000 (plus 30 boards in the yard, 10 on the floor) | `newGame` |
| Supplier | 2,000 boards in stock, 24 h base lead (less with Ordering skill, more on awkward sites) | `newGame`, `orderBoards` |
| Payment terms | Residential: full contract 3 days after completion. Commercial: 10% progress invoices, 10% holdback, paid 35 days after billing; holdback released 45 days after completion | `content.ts` |

Win chances above are the base rates; reputation (+1% per point), the
player's Bidding level and trait bid bonuses are added on top, clamped to
5–95%.

## Playtest simulation

An autopilot (safety-minded player, bids the smallest tender at Fair, keeps
board supply ahead of the hanging scope, never hires) played seeds 1–8 for
90 game days each against the final v0.2 numbers:

| Seed | Starter done | Projects done | Final cash | Min cash | Incidents | Rep ≥3 | Rep ≥8 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | day 5 | 12 | $38,931 | $187 | 0 | day 8 | day 16 |
| 2 | day 6 | 11 | $23,912 | −$1,657 | 0 | day 12 | day 25 |
| 3 | day 6 | 6 | $36,958 | −$2,562 | 1 | day 6 | day 28 |
| 4 | day 5 | 8 | $32,703 | −$3,739 | 0 | day 8 | day 17 |
| 5 | day 6 | 12 | $33,128 | $874 | 1 | day 6 | day 15 |
| 6 | day 6 | 15 | $61,555 | −$1,297 | 0 | day 8 | day 21 |
| 7 | day 6 | 6 | $17,685 | −$3,709 | 0 | day 6 | day 22 |
| 8 | day 6 | 8 | $28,293 | −$3,829 | 0 | day 6 | day 39 |

Against the design targets: the starter job lands by day 6 (median day 6);
every seed completes at least 3 projects by day 60; reputation 3 arrives by
day 12 at the latest (median day 7); total incidents across all seeds is 2,
inside the intended 1–16 band. Every seed ends comfortably profitable
(median final cash ≈ $30,000).

The one target not met: minimum cash. Only 2 of 8 seeds stay above −$500;
the rest bottom out between −$1,300 and −$3,800 around days 42–56 before
recovering. The trough is the working-capital crunch the game is modelling:
once reputation unlocks 15,000–38,000 sq ft commercial packages, a
three-person crew spends $20,000+ on board and wages over a 30–45 day job
while progress payments lag 35 days behind billing. The knobs available to
this pass (estimate rates, board price, win chances, supplier terms) were
taken to their intended limits and close roughly two-thirds of the gap; the
rest is structural. A human player bridges it the way real subs do — hiring
to finish big jobs faster, keeping a residential job in rotation for quick
payment, or declining oversized tenders. A future pass could add a line of
credit or progress-billing interest if the crunch proves unfun in human
playtests.

## Tuning notes

Changes made from the first v0.2 draft numbers, all within the intended
ranges for this pass:

- Estimate rates raised to the top of the range (material $0.78 → $0.90,
  labour $1.05 → $1.17 per sq ft): contract values were not covering the
  real cost of crewing big commercial jobs through the 35-day payment lag.
- Board base price lowered $17 → $16: board is the largest single cash
  outflow mid-job.
- Fair margin base win chance raised 0.52 → 0.58: fewer dead days between
  jobs at the game's most-used margin.
- Supplier starting stock raised 800 → 2,000 boards: no effect on the
  autopilot (restocking outpaces its orders), but it removes scarcity
  price spikes for human players who order in bulk.

One engine fix shipped with this pass: project completion now uses an
epsilon (`completion >= 1 - 1e-6`, the same treatment the billing tenths
already had). Without it, floating-point dust on the wall/ceiling scope
caps could leave a job at 99.9999% forever — hung, taped, and unfinishable
while wages kept running.

## v0.3 — line of credit and delivery terms

**Line of credit.** Limit = $4,000 + $3,000 per reputation level, capped at
$40,000 (`creditLimitFor` in `src/game/state.ts`). There is no separate loan
balance — debt is negative cash — and interest accrues at 0.15% per day
(`CREDIT_DAILY_RATE`) on the used balance, every step, project or not.
Rationale: the v0.2 playtest showed the economy's one real crunch is
working capital — big commercial jobs burn board and wages for weeks while
progress payments lag 35 days. A reputation-scaled facility bridges that
gap the way a real sub's operating line does, and it gets more useful
exactly as the jobs (and the crunches) get bigger. Every purchase action
(boards, hiring, training, plan-room refresh) now checks cash plus
available credit.

**Deliveries.** Standard lead time is now based on an 8 h supplier lead
(down from 24 h): lead = max(4 h, 8 − 0.5 × Ordering level) + site-quirk
hours, so a typical order lands in about 4–8 h. A rush option cuts the
lead to a quarter (minimum 1 h) for a 25% price premium. Rationale: a
full game day of lead time stalled the early loop — hangers stood idle
waiting on board — while next-day delivery is slower than the same-day
and next-morning drops subs actually schedule. The rush premium prices
urgency instead of making players simply wait longer.
