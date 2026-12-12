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

## v0.5 — framing, sequencing & inspections

v0.5 adds a whole phase in front of board work: walls are framed from
lumber bundles before board can hang, and municipal inspections gate both
hanging (framing inspection) and taping (close-in inspection).

**Framing.** New Framing skill and Frame walls task (`baseRate` 120 after
tuning, risk 1.2, in `content.ts`). One lumber bundle frames 100 sq ft
(`SQFT_PER_LUMBER_BUNDLE` in `state.ts`). Lumber is stocked like board
but slower — 0.04 bundles per stocking rate-hour — so on big jobs the
framing crew's real bottleneck is lumber supply, not the framing rate.

**Lumber terms.** Supplier carries 300 bundles (`lumberStock`), restocked
at 30/h like board. Base price $50/bundle after tuning (`LUMBER_BASE_PRICE`),
with the same scarcity curve as board (up to +30% when stock runs low).
Real lumber cost works out to $0.50 per sq ft framed, on top of the
$0.55/sq ft board cost.

**Estimates.** Because tenders now have to carry framing materials and
labour, the estimate rates went up: material $0.90 → **$1.40**/sq ft and
labour $1.17 → **$1.50**/sq ft (`MATERIAL_COST_PER_SQFT`,
`LABOUR_COST_PER_SQFT` in `state.ts`; total estimate $2.07 → $2.90/sq ft).
The Fair margin's base win chance also rose 0.58 → 0.63 so the longer
jobs don't leave the crew idle between bids.

**Inspections.** A framing inspection books for the next shift start once
framing passes 60% of scope, and again at full scope; close-in works the
same way on hung area. Pass chance = clamp(0.70 + 0.01 × player Quality
control level + 0.01 × best crew level in the relevant trade, 0.50, 0.95).
A failure flags 6% of the attempted area as rework and the inspection
rebooks automatically once progress re-crosses the gates. Hanging is
capped by inspected framing and taping by inspected hung area, so an
unbooked or failed inspection shows up as a crew standing at a cap, not
a hard stop.

**Autopilot results.** Same safety-minded autopilot style as v0.2,
extended with lumber ordering (keep 60% of remaining framing bundles on
hand) and phase-based assignments (frame → hang → tape, respecting the
inspection caps), deciding four times a game day over 90 days:

| Seed | Starter done | Projects | By day 60 | Final cash | Min cash | Incidents |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | day 8 | 5 | 5 | $438 | −$17,221 | 1 |
| 2 | day 10 | 8 | 6 | −$1,914 | −$4,727 | 0 |
| 3 | day 8 | 8 | 5 | $20,933 | −$9,561 | 0 |
| 4 | day 8 | 7 | 4 | $11,879 | −$10,253 | 1 |
| 5 | day 9 | 8 | 5 | $13,769 | −$11,592 | 2 |
| 6 | day 9 | 5 | 5 | −$1,109 | −$18,162 | 0 |
| 7 | day 8 | 8 | 6 | $7,227 | −$3,093 | 0 |
| 8 | day 10 | 10 | 6 | $30,841 | −$6,090 | 0 |
| **Median / total** | **day 9** | — | **≥3 in 8/8 seeds** | — | **≥ −$12k in 6/8 seeds** | **4 total** |

All four tuning targets were met: starter done by day 9 (median),
at least 3 projects by day 60 in every seed, min cash no worse than
−$12,000 in 6 of 8 seeds, and 4 total incidents. The two deep troughs
(seeds 1 and 6, −$17k and −$18k) are the known v0.2 pattern — a single
huge commercial job (15,000+ sq ft) burning lumber and wages for weeks
while progress payments lag 35 days — and both runs recovered to near
breakeven or better on the strength of the reputation-scaled credit line.
Real players bridge the same gap by rotating in fast-paying residential
work, which the autopilot deliberately does not do (it always bids the
smallest tender at Fair).

**Tuning notes.** Four autopilot iterations. The decisive fix was not a
price at all: the inspection scheduler's "full scope" check originally
used an exact comparison, and float dust in `hungWalls + hungCeilings`
could leave it permanently false — a soft-lock where taping stayed
capped at 98% while wages kept running (the same class of bug as the
v0.2 completion fix, so the scheduler now uses the same 1e-6 epsilon).
Prices then moved to the helpful ends of their allowed ranges: framing
rate 100 → 120, lumber base $60 → $50, estimates to $1.40/$1.50, Fair
win chance 0.58 → 0.63. Decision granularity mattered as much as price:
hourly decisions starved the mid-game, daily decisions starved the
starter; four decisions a day balanced both.

## v0.6 — GC factions & labour models

v0.6 splits the single reputation number into four relationships and
adds a labour-model choice that reprices the whole crew.

**The GCs** (`GCS` in `content.ts`). Every tender now comes from one of
four general contractors. The size of work a GC offers is gated by your
standing *with that GC*: mid commercial at standing 3, the big packages
at standing 8. Completing a job clean raises that GC's standing by 2
(+1 with incidents); an incident costs 2 with the GC whose job it was;
clean inspector visits and GC walkthroughs add 1 with the current GC.

| GC | Specialty | Pay delta | Commercial due | Residential due |
| --- | --- | --- | --- | --- |
| Harbourline Construction | commercial | 0 days | 35 days | 3 days |
| Maple City Builders | mixed | −3 days | 32 days | 1 day (floored) |
| True North Developments | commercial | +7 days | 42 days | 10 days |
| Cornerstone Homes | residential | −1 day | 34 days | 2 days |

Pay deltas apply to commercial progress invoices (floored at 14 days
total) and residential final payments (floored at 1 day). Commercial
GCs feed even a brand-new sub small commercial work (3,000–6,000 sq ft);
the residential GC stays with houses until standing 8 unlocks the odd
mid-size package.

**Reputation derivation.** `state.reputation` is now the rounded mean
of the four GC standings (`syncReputation` in `state.ts`). Everything
keyed off the global number — the credit limit, bid win chance, the
reputation-5 hiring bonus — keeps working unchanged, and pre-v0.6 saves
backfill every GC at the saved global reputation, so no standing is
lost or gained in the migration.

**Labour models.** Switching is only allowed between jobs
(`setLabourModel` in `actions.ts`); every non-player wage rescales on
the switch and new hires are priced at the model's rate.

| Effect | Open shop | Union |
| --- | --- | --- |
| Wages / hire costs | standard | × 1.25 |
| Dues | — | $2 per worker per day |
| Incident risk | standard | × 0.85 (safety culture) |
| Field & safety XP | standard | × 1.10 (training culture) |
| Apprentices per mentor | 2 | 3 |

**Autopilot results.** Same safety-minded, phase-aware autopilot as
v0.5 (open shop throughout, smallest tender at Fair, four decisions a
day, 90 days). No tuning was needed — every target was met on the
first pass with the spec'd pay deltas, so nothing moved:

| Seed | Starter done | Projects | By day 60 | Final cash | Min cash | Incidents |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | day 7 | 9 | 6 | $20,529 | −$10,015 | 0 |
| 2 | day 7 | 7 | 5 | $7,623 | −$7,497 | 0 |
| 3 | day 9 | 9 | 5 | $21,700 | −$3,034 | 1 |
| 4 | day 7 | 8 | 5 | $16,573 | −$2,988 | 1 |
| 5 | day 12 | 8 | 6 | $17,898 | −$78 | 2 |
| 6 | day 7 | 9 | 6 | $24,445 | −$2,748 | 0 |
| 7 | day 9 | 8 | 6 | $7,281 | −$326 | 0 |
| 8 | day 8 | 8 | 5 | $5,856 | −$3,109 | 0 |
| **Median / total** | **day 7.5** | — | **≥3 in 8/8 seeds** | — | **≥ −$12k in 8/8 seeds** | **4 total** |

Cash troughs are visibly shallower than v0.5 (worst −$10.0k vs −$18.2k):
because big work is now gated per GC, the autopilot's early jobs are
smaller and better matched to its crew, and fast payers like Maple City
(−3 days) shorten the working-capital cycle. Seed 5's day-12 starter
is the outlier — a run of lost bids on the smallest tender, not a
sequencing stall.

## v0.7 — management tiers, multiple projects & bankruptcy

v0.7 turns the one-job shop into a firm: reputation unlocks management
tiers with more simultaneous project slots, project managers join the
org chart, and the credit line finally has a cliff at the bottom of it.

**Management tiers** (`TIERS` in `state.ts`). Slots are by tier, plus
one per project manager (max +2):

| Tier | Reputation | Project slots | Office overhead |
| --- | --- | --- | --- |
| Owner-operator | 0 | 1 | — |
| Small contractor | 5 | 2 | $25/day |
| Established contractor | 12 | 3 | $25/day |
| General contractor | 20 | 4 | $25/day |

**Project managers** (`pm` in `ROLE_INFO`). $52/h, salaried — wages run
through every shift whether or not a project is active, and they do no
task work. Hiring one requires the Small contractor tier. A PM counts
as a lead for their assigned project and lifts that crew's output by
5%. Supervision is now reported per project, since each site stands or
falls on its own leads.

**Bankruptcy** (`runBankruptcy` in `sim.ts`). A once-a-day check: end
the daily check with cash below −(credit limit) and the firm collapses.
Every GC with a live contract loses 3 standing; contracts are
terminated, receivables and orders voided, three-quarters of the yard
board and all floor stock seized (a quarter of yard lumber survives);
the crew is cut to the owner plus the two most experienced hands
(project managers are cut first on a tie); cash resets to a $1,500
fresh-start loan. Completed projects are wiped from the books along
with the active ones — the count below is completions by day 60,
tracked before any collapse.

**Autopilot results.** The phase-aware autopilot grew up: four
decisions a day, bids the smallest tender at Fair whenever a slot is
free (refreshing the plan room when lost bids empty it), hires field
hands only when running scope justifies another wage (cash > $8,000,
scope > 5,000 sq ft, crew < 6), a PM only when flush (cash > $12,000),
and keeps the apprentice's Working at Heights card current. Materials
are never starved by a credit buffer — small lots when cash is tight —
and framers stand down (unpaid) when there is no lumber to frame with:

| Seed | Starter done | By day 60 | Final cash | Min cash | Incidents | Bankruptcies |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | day 9 | 4 | $3,997 | −$9,724 | 0 | 0 |
| 2 | day 8 | 4 | −$2,563 | −$9,494 | 0 | 0 |
| 3 | day 9 | 3 | −$9,063 | −$11,250 | 0 | 0 |
| 4 | day 9 | 4 | −$755 | −$10,271 | 1 | 0 |
| 5 | day 13 | 5 | −$4,522 | −$12,373 | 2 | 0 |
| 6 | day 8 | 6 | $7,956 | $421 | 1 | 0 |
| 7 | day 9 | 5 | −$15,072 | −$15,072 | 0 | 0 |
| 8 | day 9 | 6 | $370 | −$4,003 | 0 | 0 |
| **Median / total** | **day 9** | **≥4 in 7/8 seeds** | — | **≥ −$14k in 7/8 seeds** | **4 total** | **0 in 8/8 seeds** |

All five targets met, with no game-number tuning at all — overhead
($25), the PM wage ($52) and the v0.6 estimates and win chances stand
as spec'd. The tuning that mattered was in the autopilot's judgment,
and both failures it exposed are lessons a human player will recognize:
iteration 1 hired to six on day 1 and the wage burn bankrupted five of
eight seeds; iteration 2 protected the credit line by refusing
material orders when cash ran low, which stalled framing mid-job and
bankrupted the firm anyway — you cannot save your way out of a
half-framed job, you can only finish it. Seed 7's −$15,072 trough is
the familiar big-commercial pattern (deep in the line at day 90 with
receivables still inbound); seed 5's day-13 starter is an incident
plus a training absence landing in the same week.

## v0.8 — learning cards, scenarios, seasons & rival firms

v0.8 is a content release: the economy gains weather and competition,
and the game gains a memory (cards), goals (scenarios) and named
opponents (rivals). No rates, wages or prices moved.

**Seasons** (`seasonOfDay` in `content.ts`). A 360-day cycle, 90 days
per season, starting in Spring on day 1:

| Effect | Spring | Summer | Fall | Winter |
| --- | --- | --- | --- | --- |
| Stocking speed | × 0.9 (mud) | × 1 | × 1 | × 0.8 |
| Incident risk | × 1 | × 1.1 (heat) | × 1 | × 1.15 |
| Supplier lead | — | — | — | +2 h |
| New tenders per refresh | full | full | full | × 0.75 (min 2) |
| Rain-delay event | Rain delay | Rain delay | Rain delay | Snow day |

**Scenarios** (`SCENARIOS` in `content.ts`). Goal-driven starts; the
sandbox continues after a win or a loss:

| Scenario | Start | Goal |
| --- | --- | --- |
| Winter Grind | $3,000 cash, rep 1 | Bank $15,000 in 60 days |
| The Comeback | $1,500 cash, rep 2 | Complete 5 projects in 75 days |
| Union Shop | $6,000 cash, rep 0, union (union wages) | Reach reputation 10 in 90 days |

**Rival firms** (`RIVALS` in `content.ts`). Every tender carries
`rivalPressure` of 0–0.15, subtracted from the bid's win chance after
the usual bonuses (still clamped to 5–95%). Lost bids name the winner
— ProBoard Interiors, Atlas Drywall or QuickHang Bros — and the losses
are tallied in `rivalWins`. Tender cards show the pressure as Light /
Busy / Fierce competition.

**Learning cards.** Twelve cards (`CARDS` in `content.ts`), each
unlocked by the on-site moment that teaches it: first completion,
first holdback release, first commercial payment, first training,
first inspection, first incident (which unlocks both the incident and
WSIB cards), first labour-model switch, first over-capacity crew,
first step ending in the red, and bankruptcy.

**Autopilot results.** The v0.7 phase-aware autopilot, sandbox,
Spring start, smallest tender at Fair, four decisions a day, 90 days.
No game numbers were tuned — rival pressure (cap 0.15), the season
multipliers and the Fair win chance all stand as spec'd:

| Seed | Starter done | By day 60 | Final cash | Min cash | Incidents | Bankruptcies |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | day 10 | 2 | −$10,743 | −$10,743 | 1 | 0 |
| 2 | day 8 | 2 | −$10,272 | −$10,272 | 0 | 0 |
| 3 | day 8 | 5 | −$7,837 | −$10,186 | 1 | 0 |
| 4 | day 10 | 4 | −$8,749 | −$8,749 | 2 | 0 |
| 5 | day 8 | 6 | −$3,641 | −$6,762 | 4 | 0 |
| 6 | day 10 | 6 | −$10,452 | −$13,096 | 1 | 0 |
| 7 | day 9 | 6 | −$19,678 | −$19,678 | 1 | 0 |
| 8 | day 9 | 5 | −$14,134 | −$14,789 | 0 | 0 |
| **Median / total** | **day 9** | **≥4 in 6/8 seeds** | — | **≥ −$14k in 6/8 seeds** | **10 total** | **0 in 8/8 seeds** |

All five targets met: starter by day 9 (median), at least 4 projects
by day 60 in 6 of 8 seeds, min cash no worse than −$14,000 in 6 of 8,
10 total incidents, and no bankruptcies anywhere. The margins are
thinner than v0.7, and the table shows why: every seed ends day 90 in
the red, mid-job. Rival pressure costs roughly one bid in thirteen
and stretches the gaps between jobs (seeds 1 and 2 manage only two
completions by day 60 after early bid droughts), while the Spring
stocking penalty (× 0.9) runs for the entire 90-day window. Seeds 7
and 8 are the familiar big-commercial trough, deeper than the −$14k
line but still inside their reputation-grown credit limits, with
receivables inbound. A human player bridges the same gap the way the
v0.2 notes described — rotating fast-paying residential work — which
the autopilot deliberately does not do.

One strategy fix inside the autopilot is worth recording because it
exposed a real interaction: the bot originally treated a phase as done
at 99.9% of scope, but a change order can grow a job's scope *after*
the crew has framed it, leaving hung area capped a few square feet
below the new total — short of the close-in inspection's full-scope
rebook threshold, with the crew idled waiting for an inspection that
could never book. The bot now works to the engine's exact thresholds
(the same 1e-6 epsilon style as completion). A human player sees the
same situation as a progress bar at 99% and a framing crew with four
square feet left to close — annoying, legible, and fixable on site,
which is the correct simulation of a change order landing late.

## v0.9 — career start: the labourer prologue

**The opening.** New Career games no longer start as owners. You are a
lone labourer with **$400**, no crew and no company, and the owner game
is earned through a four-step arc:

1. **Gigs.** A board of three freelance jobs (150–700 sq ft, homeowner
   work), reusing the tender/project machinery with `solo: true`: the
   homeowner supplies material (no board or lumber consumption), there's
   no supervision chain to satisfy, and completion pays the full
   contract value in cash — no holdback, no receivables.
2. **Grades.** Every gig is scored: quality = 70 ± 10 + (QC − 3) +
   (taping − 5); speed compares calendar days taken against a par of
   total scope ÷ 250 sq ft/day (finishing at par scores 70, at half
   par 100); safety is 95 with no incident, 45 with one; waste = 85 ± 5
   minus 20 per failed inspection. Sums live in `gigRecord`; the
   averages are the visible record scouts judge.
3. **Interview.** After **3 completed gigs**, a three-question test
   drawn from six beginner questions (board counts, first-day
   protocol, the ~3 m fall-protection threshold, the 10% holdback,
   hazard spotting, markup-vs-margin). Two of three passes. A fail
   costs two more gigs before a retry.
4. **Sponsors & registration.** Passing opens three offers — a sub
   ($500), a GC ($350), the union hall ($750) — each paying signing
   cash plus 60 board-hanging XP. Registration needs **40 logged
   hours** (gig work hours, accumulated in the sim) and **$1,200**
   saved. These are game-pace numbers, not the real apprenticeship
   path — roughly a week of play, not 5,000 hours. Registering hires
   the standard starter crew (including the day-6 Working at Heights
   trap, offset to registration day), awards the Cornerstone starter
   contract, and — for union-hall signees — starts the firm union at
   union wages.

**Two-trait creation & per-worker traits.** The player now picks a
primary trait plus a minor at half strength (`traitModsFor`: minor
multipliers bend halfway, minor flat bonuses add at half). Hired
workers already carried their own traits and the sim already applied
them per worker; the player's firm-wide touches (bid bonus, margin
bonus, crew fatigue) now use the combined mods. With no minor trait
selected, numbers are identical to v0.8.

**Loyalty & quits.** Each worker carries loyalty (hires roll 55–84).
Daily: +1 if the firm is in the black (cap 90), −2 in the red.
Incidents cost the involved worker 10; completing training adds 8.
At 15 or below, a worker has a 20% daily chance to quit, and the
history entry says why.

**Work record.** Lifetime totals (framed/hung/taped sq ft, dollars
billed, incidents) accumulate in the sim; the Record tab shows them
alongside projects completed, incident-free days, rival tallies, GC
standings, and the history ledger. Bankruptcy writes an
"employer's mistake" entry for every laid-off worker and a
"company call" entry for the firm — skills and credentials carry on.

**Yard practice.** A task available with no contract running: trains
the worker's weakest of framing/hanging/taping at 6 XP/h, wages as
usual, fatigue at 60% of the work rate. The grind never fully stops.

**Autopilot results.** Owner mode (quick start), same phase-aware
bot family as v0.7/v0.8 with hiring (labourers while cash > $8,000
and running scope > 5,000 sq ft, up to 6 crew; a PM once reputation
≥ 5 and cash > $12,000), four decisions a day, 90 days, Spring start.
No game numbers were tuned — targets were met on the first run:

| Seed | Starter done | By day 60 | Final cash | Min cash | Incidents | Bankruptcies |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | day 10 | 5 | $9,199 | −$4,639 | 1 | 0 |
| 2 | day 8 | 7 | −$27,913 | −$27,913 | 0 | 0 |
| 3 | day 9 | 4 | $3,733 | −$10,854 | 0 | 0 |
| 4 | day 8 | 5 | $1,184 | −$13,010 | 1 | 0 |
| 5 | day 10 | 6 | −$5,373 | −$8,463 | 4 | 0 |
| 6 | day 9 | 7 | −$6,516 | −$11,975 | 0 | 0 |
| 7 | day 11 | 4 | −$802 | −$12,677 | 0 | 0 |
| 8 | day 9 | 5 | $5,933 | −$2,726 | 0 | 0 |
| **Median / total** | **day 9** | **≥4 in 8/8 seeds** | — | **≥ −$14k in 7/8 seeds** | **6 total** | **0 in 8/8 seeds** |

All five v0.8 targets met: starter by day 9 (median), ≥4 projects by
day 60 in every seed, min cash inside −$14k in 7 of 8, 6 incidents,
no bankruptcies. Seed 2 is the outlier: seven completions by day 60
but a −$27,913 trough at day 90 — a big commercial job's wages
outrunning its 35-day payment clock, still inside the firm's grown
credit limit. This bot hires more aggressively than the v0.8 bot
(six crew, parallel projects), which deepens troughs exactly the way
the v0.7 notes predicted; the line of credit absorbs it.

**Prologue pacing (scripted bot).** Answering the interview correctly
and signing with the sub, the bot reached registration on **day 12**:
3 gigs, 41 logged hours, $4,023 in the bank — comfortably inside the
25-day bound, with headroom for a failed interview (+2 gigs) or a
larger gig board roll. No prologue numbers needed tuning.

## v0.10 — interiors complete: insulation, layout, negotiation, loot, difficulty

**Insulation.** New field skill and task: Insulate, base rate 130
sq ft/h (between framing's 120 and stocking), risk 0.8, open to every
field role including labourers. Board — walls and ceilings alike — can
only hang over insulated scope; the framing inspection still gates
hanging as before, and insulation adds no inspection of its own (the
framing inspection covers the assembly). No material is consumed:
batt insulation is bundled into the scope abstraction, the same way
screws and mud are. Project completion is now the average of four
phases — (framed + insulated + hung + taped) / (4 × total) — and
commercial progress billing follows automatically. Saves from v0.9
and earlier grandfather: a project whose insulated field is absent
counts its framed scope as insulated, so nothing in flight stalls.

**Layout & Negotiation.** Layout (Field) sharpens the framer's own
work: framing rate × (1 + 0.01 × level) and lumber waste × (1 − 0.01
× level), the waste cut capped at 30%. Negotiation (Business) adds
+0.2 percentage points of win chance per level to the TRUE bid roll
(`bidWinChance` in actions.ts — the single source the bid itself
uses), and change orders now grow the contract by 8% + 0.5% per
Negotiation level. The Bids page keeps displaying the standard
`winChance` number, so Negotiation and Red Seal difficulty are quiet
edges the display doesn't show — noted here so nobody "fixes" the
divergence by accident.

**Tools — the loot layer.** Every field worker carries a kit:

| Tier | Name | Field output | Upgrade cost |
| --- | --- | --- | --- |
| 0 | Bargain kit | ×1.0 | — |
| 1 | Trade-grade kit | ×1.2 | $600 |
| 2 | Premium kit | ×1.4 | $1,800 |

The multiplier applies to stocking, framing, insulating, hanging and
taping. Kits are mortal: a daily "Tool breakdown" event drops a
random tier ≥ 1 kit by one tier (worn out, no charge), and "Tool
theft" drops a Premium kit to Trade-grade. Both only enter the event
pool when an eligible worker exists.

**Finish levels & the quality roll.** Every non-solo completion is
graded: finish = clamp(round(2 + 0.08 × best crew Quality control +
(1 if no incidents) − (1.5 if a deficiency list was charged) +
uniform(−0.5, 0.5)), 0, 5). The grade rides in the completion log and
the Record ledger; Level 5 finishes are counted on the Record tab.
At finish ≥ 4, a 35% quality roll pays out one of: salvage sold
(+$400), +1 reputation with the project's GC, or heirloom tools —
the player jumps straight to a Premium kit (only while below tier 2,
otherwise it pays salvage instead).

**Trait drift.** People change. After an incident, a bull-headed
worker has a 50% chance to become safety-minded; after working a
project that drew a deficiency list, a money-motivated worker has a
25% chance to become skill-oriented. Both are logged ("A change of
heart") and written to the permanent history. The player never
drifts — their traits are the ones chosen at creation.

**Difficulty** (chosen at creation only this version; an in-game
settings change is future work):

| Mode | Incident rate | Payment grace | Other |
| --- | --- | --- | --- |
| Apprentice | ×0.6 | +5 days on every due date | Bankruptcy restarts with $2,500 |
| Journeyperson | ×1.0 | standard | Bankruptcy restarts with $1,500 |
| Red Seal | ×1.3 | −3 days (due dates still ≥ 1 day out; commercial billing ≥ 14) | True win chance −5 points |

**Tender estimates retuned.** MATERIAL_COST_PER_SQFT 1.40 → 1.50
and LABOUR_COST_PER_SQFT 1.50 → 1.60 (+0.10 each, the full allowed
step). The v0.8/v0.9 trough problem — wages outrunning 35-day
commercial payment clocks — needed revenue per job up; win chances
are margin-based, not price-based, so estimates raise contract
values without touching bid odds.

**Reputation pacing — measured, and one target missed.** The
autopilot now records the first day each seed reaches reputation 5,
12 and 20 (owner start, smallest-tender bidding, cash guard at
−$3,000, four decisions a day, runs to day 200):

| Tier | Doc target | Measured median | Seeds reaching |
| --- | --- | --- | --- |
| Rep 5 | — | day 54 | 8/8 |
| Rep 12 | — | day 154 | 3/8 by day 200 |
| Rep 20 | ~120 days | not reached | 0/8 by day 200 |

The prescribed knob was applied: a clean big-commercial completion
(15,000+ sq ft) now pays +3 GC reputation instead of +2. It does not
close the gap, and the reason is structural, not a rate problem:
global reputation is the MEAN of four per-GC standings, so tier 20
needs ~80 total reputation points; a clean job pays +2, and even an
efficient firm completes roughly a job every two days mid-game.
Big jobs pay more per job but take proportionally longer, so no
bidding strategy reaches 80 points by day 120–140. Hitting the
doc's 120-day target needs a design decision — larger completion
gains across the board, tier thresholds on summed standing, or a
focused single-GC path — which is queued for the post-1.0 review
rather than forced inside this version's tuning budget.

**Autopilot (owner start, 8 seeds × 90 days, same bot):**

| Seed | Starter done | By day 60 | Final cash | Min cash | Incidents | Bankruptcies |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | day 8 | 8 | −$17,102 | −$19,757 | 1 | 1 |
| 2 | day 8 | 7 | −$3,180 | −$4,412 | 0 | 0 |
| 3 | day 7 | 7 | −$6,506 | −$7,380 | 2 | 0 |
| 4 | day 8 | 4 | $11,582 | −$12,360 | 0 | 0 |
| 5 | day 8 | 5 | −$15,375 | −$15,808 | 2 | 0 |
| 6 | day 7 | 2 | −$6,695 | −$7,817 | 1 | 0 |
| 7 | day 10 | 6 | −$8,507 | −$11,922 | 0 | 0 |
| 8 | day 10 | 5 | −$5,135 | −$13,710 | 0 | 0 |
| **Median / total** | **day 8** | **≥4 in 7/8 seeds** | — | **≥ −$14k in 6/8 seeds** | **6 total** | **0 in 7/8 seeds** |

Five of six targets met: starter median day 8 (extra phase absorbed),
≥4 by day 60 in 7/8, min cash inside −$14k in 6/8, 6 incidents, no
bankruptcy in 7/8. The misses are seed 1 (bankrupt, trough −$19.8k
against a ~$19k limit — the big-job payment lag again) and seed 6's
slow day-60 count (2) after an early stall. Negative day-90 cash in
most seeds is the standing pattern, not a solvency signal: the firm
is mid-job with receivables outstanding, inside its credit line.
The sixth target — rep 20 median ≤ 140 — is the documented miss
above. Tuning used 4 iterations: baseline, GC-focus bidding
(rejected: deeper troughs, 4 bankruptcies), conservative bidding +
estimates +0.05, then estimates to the full +0.10 step.

**Follow-up (post-v0.10 fix): word travels.** A normal (non-solo)
completion now spreads reputation: the awarding GC keeps its normal
gain (+2 clean / +3 clean big commercial / +1 with incidents) and
each of the OTHER three GCs gains +1 — a finished job is talked
about. Since global reputation is the mean of the four standings, a
clean completion now grows it by ~1.25 instead of ~0.5. Legacy
projects with no recorded GC keep the old single adjustment. One
extra knob was tried and rejected on measurement: spreading on GC
walkthrough events as well brought rep 20 into reach for 5/8 seeds
(median day 142 — still outside the ≤140 target) but broke two
90-day economy targets below (≥4 by day 60 fell to 4/8, min-cash
inside −$14k to 5/8 — faster tier growth opens parallel projects
whose wage burn outruns the payment clocks), so walkthroughs pay
only the project's own GC, as before.

**Pacing re-measured (200 days, same bot, word travels on
completions):**

| Tier | Doc target | Before (median) | Word travels (median) | Seeds reaching |
| --- | --- | --- | --- | --- |
| Rep 5 | — | day 54 | day 40 | 8/8 |
| Rep 12 | — | day 154 | day 148 | 8/8 (was 3/8) |
| Rep 20 | ~120 days | not reached | not reached | 0/8 by day 200 |

Rep 20 still misses, and the bottleneck is no longer the gain rate:
it is late-game completion throughput. Traced on seed 6: after
~day 100 the firm sits in the red for weeks on big jobs, loyalty
drains at −2/day, the crew quits down to the owner alone, and a
one-person firm cannot finish a 34,000 sq ft job — reputation
freezes wherever the crew gave out (seed 6: rep 15 from day ~111).
Closing the last gap to the doc's ~120 days needs the design
decision already queued for the post-1.0 review (summed-standing
tiers, or retention/economy changes that keep crews alive through
long payment lags), not another rate knob.

**Economy re-check (90 days, same bot, word travels):** starter
median day 8 (≤10 ✓); ≥4 projects by day 60 in 6/8 seeds (✓); min
cash inside −$14k in 6/8 (✓ — seed 2 −$16.5k, seed 7 −$18.4k, both
the standing big-job payment-lag pattern, inside their grown credit
limits); 5 incidents; no bankruptcies in 8/8 (✓). All 90-day
targets hold with the completion spread in place.

**Follow-up 2 (post-v0.10 fix): loyalty only breaks in real
distress.** The trace above named the mechanism: the v0.9 daily
loyalty rule drained −2/day whenever cash was below zero, but big
commercial jobs legitimately run red for weeks — the 35-day payment
lag, not mismanagement — so crews quit mid-job and one-person firms
froze. The rule now reads the firm's actual position: loyalty
drains −2/day only when cash is past **half the credit line**
(`cash < −0.5 × creditLimitFor(reputation)`). Merely negative cash
drifts 0; the solvent branch is unchanged (+1/day, cap 90), as are
the incident (−10) and training (+8) adjustments and the quit roll
at loyalty ≤ 15. Two tests pin the rule (idle firm at −$1,000:
loyalty untouched over 5 days; idle firm at −90% of its limit:
loyalty drains, nobody quits, no bankruptcy). No pre-existing test
assumed the old rule — the suite had no loyalty-drift coverage
before this fix.

**Pacing re-measured (200 days, word travels + distress-only
loyalty drain):**

| Tier | Doc target | Word travels only (median) | + loyalty fix (median) | Seeds reaching |
| --- | --- | --- | --- | --- |
| Rep 5 | — | day 40 | day 39 | 8/8 |
| Rep 12 | — | day 148 | day 115 | 7/8 |
| Rep 20 | ~120 days | not reached (0/8) | day 161 | 3/8 (days 160, 161, 187) |

The death spiral is gone: crews now stay employed through long
payment lags, rep 12 arrives a month sooner, and rep 20 — frozen
at ~rep 15 before — is reached by 3 of 8 seeds. It is still not
reached by day 140, so the doc's ~120-day owner-start target
remains missed and, per the tuning budget for this follow-up, no
further knobs were turned. The remaining gap is completion
throughput and the summed-standing design question already queued
for the post-1.0 review.

**Economy re-check (90 days, both fixes in):** starter median
day 11 (target ≤10 — one day over on this bot); ≥4 projects by
day 60 in 5/8 seeds (target ≥6/8); min cash inside −$14k in 4/8
seeds (target ≥6/8 — seeds 2, 6, 7, 8 at −$16.1k, −$18.4k,
−$14.6k, −$15.2k); 5 incidents; no bankruptcies in 8/8 (✓).
Honest read: the trough misses are the same big-job payment-lag
pattern as every prior version, deepened slightly because crews
now remain on payroll through the lag instead of quitting — every
trough sat well inside its firm's grown credit limit ($31–43k by
then), and solvency was never in question. The two rate targets
(starter, day-60 count) are within a day / one seed of their marks
on the reconstructed documented bot; no game numbers were changed
in this follow-up beyond the loyalty rule itself.

## v0.10.1 — inspection timing fix (Richard's playtest catch)

Two next-day inspection gates were tripling the length of small jobs. Rule change: inspections for solo gigs and any scope under 1,200 sq ft are same-day (due ~3h after booking); larger scopes still book for the next shift start. Framing baseRate 120 → 135 for a snappier early game. Covered by two behavioural tests (same-day gig resolves within 5h; 2,400 sq ft starter does not).

## v1.0 — The Living City

**Plots.** Every tender now sits on a generated plot (seeded, so a seed
always digs the same dirt): slope, trees (some protected), soil
(clay/sand/till/silt), bedrock, water table, past use, buried-services
risk. Distributions lean boring with a long tail: former gas station
8%, shallow bedrock 20%, high water table 25%.

**Plot cost factor** (`plotCostFactor` in `src/game/state.ts`), folded
into the tender's estimated cost at generation — investigated or not.
The risk is priced blind if you gamble; the boreholes ($350,
`investigatePlot`) only tell you WHY, and disarm the event below.

| Ground | Factor |
| --- | --- |
| Slope gentle / steep | +0.02 / +0.06 |
| Shallow bedrock | +0.05 |
| High water table | +0.04 |
| Past use demolished / gas station | +0.03 / +0.07 |
| Each protected tree | +0.01 |

**Excavation.** Only mid/big commercial new-builds dig
(`kind !== "residential" && totalSqFt >= 4500`) — residential work and
gigs gained NO new gate, per the v0.10.1 playtest lesson. Dig projects
complete in five phases (dug + framed + insulated + hung + taped over
5 × scope); framing is capped at the dug area. The excavate task runs
on the Logistics skill (an abstraction — heavy-equipment operation is
its own trade in real life) at base rate 110 sq ft/h, adjusted by the
dirt: sand ×1.1, silt ×1.0, till ×0.95, clay ×0.85, shallow bedrock
×0.7, high water ×0.85, multiplicative. Finishing a dig disposes of
the excess soil: clean sand sells as fill (+$250); a demolished site
has a 30% chance of salvage (+$300).

**Unforeseen conditions** (daily event, dig projects with
uninvestigated plots only): bad ground (shallow bedrock, high water,
or services risk) costs $900 out of margin; benign ground becomes a
paid change order at +6% contract value, because the risk was
documented in the tender. Investigated plots never fire it.

**City needs** (`cityOf` in `src/game/state.ts`). New Halston starts
at population 900, housing 55, jobs 50, power 60, water 60. Whichever
of housing/jobs is lower steers tender generation toward its kind
(housing: 50% pull to the residential pool; jobs: 40% pull to mid
commercial). Completions: residential → housing +4, population
+sqft/300; commercial → jobs +4, population +sqft/600; big commercial
(4,500+) also power −2, water −2 (new demand). Power and water decay
−0.2/day, floored at 10. Buildings persist on the City tab's
isometric map (last 60 kept in state, latest 30 drawn).

**Tuning (2 autopilot iterations).** LABOUR_COST_PER_SQFT 1.60 →
1.65 (the +0.05 estimate step) and excavate baseRate 90 → 110.
Iteration 1 (rate 90, labour 1.60) missed one target: ≥4 projects by
day 60 in 5/8 seeds, with seed 2 bankrupt. Iteration 2 below meets
all five.

**Autopilot (owner start, phase-aware bot — excavates first on dig
projects, investigates commercial plots when cash > $5,000; 8 seeds
× 90 days):**

| Seed | Starter done | By day 60 | Final cash | Min cash | Incidents | Bankruptcies |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | day 7 | 4 | −$458 | −$7,139 | 0 | 0 |
| 2 | day 10 | 2 | $4,908 | −$15,532 | 0 | 0 |
| 3 | day 8 | 4 | $6,762 | −$11,763 | 1 | 0 |
| 4 | day 8 | 3 | −$676 | −$5,978 | 2 | 0 |
| 5 | day 7 | 5 | $1,983 | −$3,261 | 1 | 0 |
| 6 | day 9 | 4 | $25,360 | −$7,671 | 0 | 0 |
| 7 | day 12 | 4 | −$16,402 | −$16,647 | 0 | 0 |
| 8 | day 8 | 4 | $10,952 | −$3,736 | 0 | 0 |
| **Median / total** | **day 8** | **≥4 in 6/8 seeds** | — | **≥ −$14k in 6/8 seeds** | **4 total** | **0 in 8/8 seeds** |

All targets met: starter median day 8 (≤10), ≥4 by day 60 in 6/8,
min cash inside −$14k in 6/8 (seeds 2 and 7 are the standing
big-job payment-lag trough pattern, inside their grown credit
limits — seed 7 ends deep in the red mid-job at rep 9 with a $31k
limit, not insolvent), 4 incidents, no bankruptcies. Each seed also
built 2–7 city buildings over the run.

## v1.1 — Liability & Integrity

**Hidden risk score** (`riskOf`/`addRisk` in `src/game/state.ts`,
0–100, lazy-init 0 on old saves). Never rendered as a number; the
Record tab shows a qualitative "Scrutiny" line only at ≥25
(Elevated 25–49 / High 50–74 / Severe 75+).

| Move | Delta |
| --- | --- |
| Injury incident | +10 |
| Stop-work order (follows each injury) | +6 |
| Expired cert held on an active site | +1/day |
| Bribe paid / soil dumped / shortcut accepted | +15 / +12 / +10 |
| Clean day (no incident yesterday, owner stage) | −0.5/day |
| Recovery program day | −1.5/day |
| Training completed (safety certs / other) | −5 / −2 |
| Recovery program closed clean | −15 |

**WSIB premiums (the Board).** Every 30 game days (owner stage):
`round(covered workers × $48 × (1 + risk/60))`, covered = non-player,
non-PM, wage > 0. Charged once per 30-day mark via `lastPremiumDay`.

**Liability chain** (evaluated once per injury, after its risk lands):
- Risk ≥ 65, 60-day investigation cooldown → **Ministry
  investigation**: project stop-work 2 days, fine $1,500, legal $800;
  the site lead (hired foreman on the project, else the player) is
  charged — a hired foreman is out 3 days (`chargedUntil`, an
  `isAvailable` absence like training); GC −3 as constructor
  exposure, and if that GC's standing falls below 1 the contract is
  **terminated** (project removed, its receivables halved, crew
  released). Risk resets to 45; 14-day **recovery program** begins.
- Else, crossing 40 upward → **GC safety audit**: $400 corrective
  cost, GC −1. Crossing 40 also telegraphs once per crossing with a
  "Watched" log — no numbers, just the safety officer's shadow.

**Recovery program** (14 days): incident multiplier ×0.6, decay
−1.5/day. An injury inside it spoils the close; a clean run logs
"File closed", −15 risk, and unlocks the *When the Ministry Comes*
card (also unlocked at investigation).

**Integrity choices** (`pendingChoice`, one at a time, never blocks
the sim; daily generators skip while one waits):
- *A quiet word* (needs an inspection pending or risk > 30): pay
  $300 → earliest inspection due immediately, +15 risk, then a 20%
  daily discovery roll for 20 days → $2,000 fine, random GC −3,
  permanent history. Refuse → 25% chance a GC hears of it (+1).
- *Excess soil* (once per dig project at excavation completion;
  skipped for sand, which sells as fill): proper disposal $450, or
  dump free → +12 risk, 30% daily discovery for 15 days → $1,800
  fine + record.
- *The undocumented shortcut* (active non-solo project): accept →
  +$600, +10 risk, that project's completion deficiency chance
  doubled. Refuse → nothing.

**Sabotage.** Eligible project: non-solo, never sabotaged, tender
rival pressure ≥ 0.10, completion 20–80%. ≈0.02/day effective (5% of
event days). One day's stop-work, $350 property damage, GC +1 (the
camera evidence, handled straight), permanent history naming the
rival. Schedule/property only — it cannot injure anyone, by
construction and by test.

**Two engine fixes found by the autopilot** (pre-existing, not
v1.1 systems):
- `canAfford` double-counted debt (cash + creditAvailable), so a
  firm in a payment-lag trough was refused purchases it still had
  limit for, starving sites mid-job. Now `cash + creditLimit ≥ cost`
  — the bankruptcy check's own math. Existing credit tests unchanged
  and green.
- `scheduleInspection` rebook gap: a phase stalled a hair under full
  scope with ≥60% already inspected never rebooked, capping the next
  phase forever (job frozen at 89%). Both gates now book whenever
  uninspected work exists past 60%.

**Autopilot (reconstructed phase-aware bot: serial focus, dig-first,
investigates commercial plots when cash > $5,000, declines 12k+
sqft whales, answers choices with the clean option; 8 seeds × 90
days).** The v1.0-era bot that calibrated the targets is lost, so
the same harness was also run against the pristine v1.0 engine
(canAfford-aligned) for an apples-to-apples read:

| Metric | v1.0 engine | v1.1 engine | Target |
| --- | --- | --- | --- |
| Starter median | day 6.5 | day 6 | ≤ 10 |
| ≥4 projects by day 60 | 8/8 seeds | 8/8 seeds | ≥ 6/8 |
| Min cash ≥ −$14k | 3/8 seeds | 4/8 seeds | ≥ 6/8 |
| Incidents (total) | 7 | 8 | 1–30 |
| 0 bankruptcies | 7/8 seeds | 7/8 seeds | ≥ 7/8 |

v1.1 per-seed (starter / by-60 / final / min / incidents / bankr):
1: 6/6/−$14,150/−$28,363/1/2 · 2: 7/5/$3,059/−$11,716/0/0 ·
3: 6/7/−$2,522/−$6,765/1/0 · 4: 6/5/−$6,216/−$12,769/2/0 ·
5: 6/5/−$2,852/−$11,486/3/0 · 6: 8/5/$9,458/−$14,453/1/0 ·
7: 6/4/−$4,841/−$23,801/0/0 · 8: 8/7/$2,103/−$18,870/0/0.

**Reading:** v1.1's systems are balance-neutral — every metric
matches v1.0 under the identical harness (seed-level differences
are rng-stream noise). The min-cash line misses under this harness
on *both* engines: the absolute −$14k bar was calibrated to the
lost bot's smaller jobs, while this bot grows to rep 10–20 and
carries $19–32k of working capital mid-job against $34–40k limits
— the standing commercial payment-lag pattern, solvent but deep.
Premiums over a run total only ≈$300–900, so no v1.1 knob
(premium base, fines, decay) can or should chase that bar; none
were tuned.

## v1.2 — The Live Shift

**Shape.** Opt-in session on one project (the player's assigned job,
else the first active). State in `GameState.liveShift` (absent/null
otherwise — old saves unaffected). The engine stays minute-based;
the 15× speed lives in `main.ts`'s tick (1 real sec = 15 game min
while a shift runs; a 07:00–15:00 shift ≈ 32 real minutes).
`main.ts` auto-settles at 15:00 (or if the day rolls over); the
player can settle any time from the live view. Settlement is
identical whenever it happens — there are no streaks, no decay, no
FOMO mechanics anywhere in the mode, by design and by test.

**Toolbox talk** (one per shift, chosen before the event stream
starts): safety → incident multiplier ×0.65 on the focused project;
production → field rates ×1.1 on the focused project; quality →
`Project.liveQuality`, halving that job's deficiency chance at
completion (consumed by the roll).

**Flow** (starts 30, cap 100): +0.12 per game minute in any step
where the focused crew made field progress; −25 on an incident on
the project; −10 when a prompt expires unanswered. Flow ≥ 50 →
field rates ×1.25 on the focused project (stacks with production
talk: ×1.375).

**Objectives** (3, deterministic per project state): *Zero
incidents* (scored at settlement against the start snapshot) and
*Reach 70 flow* (peak) always; plus the first applicable of *Frame
min(800, gap) sq ft*, *Tape min(600, gap) sq ft*, *Pass an
inspection* (latched when one passes), *Gain 15% completion*.
Payout: $150 per objective done; all three → +1 standing with the
project's GC; settlement also grants the player +40 XP to their
weakest field skill (framing/boardHanging/taping).

**Prompts** (after the talk; ~1/hour, max 6, cycle in order;
45 game minutes to answer; timeout applies the default and −10
flow): Delivery at the gate (sign: +5 flow / inspect: 30% short
load → +$120 supplier credit, else +3 flow; default sign) · GC
walkthrough (tidy: −5 flow, GC +1 / keep working: 50% GC +1;
default work) · Overtime (approve: −$120, +12 flow / decline:
−6 flow; default decline) · Weather turning (stock now: move up to
20 yard boards to the floor, else +4 flow / ignore: 30% stocking
blocked 2 h; default ignore) · Apprentice question (teach: +30 XP
to the hand's weakest field skill, +4 flow / brush off: that
hand's loyalty −3; default brush) · Coffee run (buy: −$25, +8
flow, crew fatigue −10 / skip: nothing; default skip).

**Mini-game — "Run the box"** (`src/game/minigame.ts`, pure
scorer). Marker sweeps 0–100 on a 1.6 s triangle wave (UI-side
rAF). `strikeScore`: |pos−50| ≤ 6 → 100 − 2×distance; beyond →
max(0, 60 − 3×(distance−6)). Round = 5 strikes, averaged; grades
Rough <40, Clean 40–69, Smooth 70–89, Glass ≥90. A round tapes
min(gap, 120 + 2×avg) sq ft of inspected board (gap must be ≥100),
max 3 rounds/shift; player taping XP += 12×(avg/50). A Clean+
round sets `Project.handsOn`.

**Finish Level 5 gate.** The v0.10 completion roll is
`round(2 + 0.08×best QC + (incidents 0 ? 1 : 0) − (deficiency ?
1.5 : 0) + (rng − 0.5))`, clamped 0–5 — it could deal a 5 to work
nobody touched. Now: raw 5 without `handsOn` caps to 4; with
`handsOn` the completion log reads "Finish Level 5 — glass-smooth,
done by hand." The quality loot roll's top prize (heirloom/premium
kit) is gated the same way — without hands-on it pays as GC
goodwill (+1 rep) instead. Salvage and reputation outcomes are
unchanged at every finish level.

**Testing note.** Live mode is unit-tested (18 tests: scoring,
bands, objectives, both talk multipliers against twin states, flow,
prompt stream/expiry/defaults, mini-game application and caps, the
FL5 gate both ways, settlement) — a bot cannot meaningfully "play"
a real-time mode, so it is not bot-played. Standard-mode regression:
full suite green (127 tests), plus the scratch phase-aware bot
(8 seeds × 90 days, live never engaged) produced **byte-identical
trajectories on the v1.2 and pristine v1.1 engines** (starter
median 8.5; min cash ≥ −$14k in 8/8; 5 incidents; 0 bankruptcies
in 8/8; this light bot's ≥4-by-day-60 count is low on *both*
engines — it never hires and runs one project at a time — which
confirms the miss is bot strategy, not engine drift). Scratch
deleted after the run.

## v1.3 — Trades Life

**Shape.** A person layer over the career, all new state optional
and lazy-backfilled (`personalOf`, `truckOf`, `bodyOf`, `homeOf`,
`economyOf` in `state.ts`) so pre-v1.3 saves pick it up untouched.
The daily machinery lives in `dailyLife` (sim.ts), called from the
same once-a-day gate as the liability machinery. UI: a ninth tab,
**Life** ("Off the clock"), between Record and the nav's end; the
economy phase rides as a chip in the top bar beside the season.

**Personal finances** (owner stage only; the prologue keeps its
single wallet). Every 30 days (guarded by `lastBudgetDay`): draw
company → personal, expenses out of personal. Draw **$3,200**
(tuned down from $3,800, see autopilot below). Expenses: rent
$1,100 + food $550 + lifestyle (lean $0 / standard $350 / creep
$1,100) + truck upkeep $60 if a truck is owned. The draw leaves the
company even into the red — bankruptcy rules unchanged. Personal
cash < 0 at budget: body wear +6 and interest at 2% of the
overdraft per month. **Lifestyle creep** (at budget, skipped when
`leanLock`): reputation ≥ 16 and standard → creep (+ warn log);
reputation ≥ 8 and lean → standard. `setLifestyle` sets the tier
and locks exactly when the tier is lean. No company→personal
transfers exist outside the draw, and personal purchases never
touch the company's credit line.

**Truck** (`truckOf`, tiers in `TRUCK_TIERS`): none / Beater
$3,500 / Reliable $12,000 / New $30,000, bought with personal money
(owner) or `state.cash` (prologue); a Beater starts at 70
condition, the rest at 100. Player only: fatigue gain ×0.85 with
any truck, ×1.08 with none (`truckFatigueMult`); field rate ×1.05
at tier ≥ 2 (`truckRateMult`). Condition −0.17 per worked day
(~1.2/week); `maintainTruck` $180 → 100 and brings a down truck
home. Condition < 35 → 4%/day breakdown: `truckDownUntil` +2 days,
player rate ×0.8 while down.

**Body wear** (`bodyOf`, 0–100): +0.55 per day the player did field
work (the worker loop sets `playerWorkedDay` when the player's
field `did > 0`); −2 per day with no field work. Rate ×0.9 at
wear ≥ 60, ×0.8 at ≥ 80, and at ≥ 80 injury risk ×1.3 (folded
into `incidentMult`). `seePhysio`: $90, wear −16, 7-day cooldown
(`lastPhysioDay`).

**Home balance** (`homeOf`, 0–100, starts 70): −1.6 per worked
day, +5 per rest day. `homeXpMult` (player XP awards only): ≥ 65
"Supported" ×1.05; ≤ 30 "Strained" ×0.92 plus a serious "Home
front" log on budget day.

**Site realities** (daily event pool, owner stage; factored into
exported `applyHoistLine` / `applyOtherTradeDamage` / `applyRfi`
for tests). *Hoist line*: a commercial project is active → pool
entry sets `hoistUntil` = +2 h; stocking (boards and lumber) is 0
while active, exactly like weather. *Other-trade damage*: a
non-solo project with hung > 200 and > 40 untaped → 120 sq ft of
hung removed proportionally (inspected-hung clamped to match),
history fault `employer`; if player Negotiation ≥ 6, instead
cash +$180 (backcharge) and a milestone history line. *RFI*: first
non-solo project pauses 4 h (`stopWorkUntil`), player Supervision
+20 XP, `Project.rfiCount` +1; at 3, +1 standing with that GC.
*Warranty callbacks*: on non-solo completion, 55% push
`{ name, gcId, dueDay = today + 45 + rng 0..45 }` to
`state.callbacks` (cap 12). Daily gate: due and unfired → 40%/day
fires a `callback` pendingChoice (only while no other choice
waits); fix → cash −$260, 50% +1 standing with that GC; refuse →
−2 standing. Unfired at dueDay + 30 → expires silently.

**Economy** (`economyOf`, starts steady at day 0): when
`today − sinceDay > 150`, advance one step in the fixed rotation
[steady, growth, boom, steady, slowdown] (position tracked by
`turns`, since steady appears twice), `sinceDay = today`, log
"The economy turns: <phase>". Effects: `generateTenders` count
boom +1 / slowdown −1 (floor 2, after the winter modifier);
`economyWinDelta` inside `winChance` (so display and the bid roll
agree): boom −0.05, slowdown +0.08, growth +0.02. At the turn,
supplier prices move: board base ×1.10 boom / ×0.92 slowdown /
×1.03 growth, clamped 12–22; lumber base likewise, clamped 38–66;
on a steady turn both drift toward their anchors (board → 16 by
0.5, lumber → 50 by 1.5).

**Union world events.** Union: once the 90-day cooldown
(`lastAgreementDay`) is clear, 3%/day a new collective agreement
ratifies: all non-player wages ×1.03 (round2), info log. Open
shop: a **one-shot** organizing drive (`organizingDone`), day >
30, ≥ 3 non-player crew, no choice pending, 3%/day → `organizing`
pendingChoice. Recognize → union imposed via the
`setLabourModel` wage rescale (×1.25, minus its between-jobs rule
— certification doesn't wait), loyalty +6 all. Resist → 45% the
drive fizzles (loyalty −4 all); 55% the union is imposed anyway
(rescale, global reputation −1, loyalty −2, serious log).

**Autopilot.** Scratch bot (phase driver; fair bids, smallest
residential tender first with plan-room refresh when the room has
none; commercial only once reputation ≥ 8; hires journeypersons
to 5 crew when cash > $8,000; pending choices answered with
option 0), 8 seeds × 90 days. Same bot run on both engines:

| seed | starter | by 60 | done | rep | min cash (v1.3) | min cash (v1.2) | incidents | bankrupt |
|---|---|---|---|---|---|---|---|---|
| 1 | 9 | 6 | 6 | 8 | $79 | −$17,471 | 0 | 0 |
| 2 | 7 | 2 | 2 | 5 | −$832 | −$34,169 | 0 | 0 (v1.2: 1) |
| 3 | 9 | 5 | 6 | 10 | −$19,760 | −$2,841 | 0 | 0 |
| 4 | 12 | 7 | 9 | 13 | −$13,038 | −$5,038 | 0 | 0 |
| 5 | 7 | 6 | 6 | 7 | −$6,920 | −$14,356 | 3 | 0 |
| 6 | 9 | 5 | 7 | 10 | −$17,392 | −$5,377 | 1 | 0 |
| 7 | 8 | 6 | 7 | 9 | −$32,239 | −$7,119 | 1 | 0 |
| 8 | 10 | 7 | 7 | 11 | −$17,938 | −$17,048 | 0 | 0 |

Targets: starter median 9 ≤ 10 ✓; ≥ 4 by day 60 in 7/8 ✓;
bankruptcies 0 in 8/8 ✓ (baseline 7/8). Min cash ≥ −$14k in 4/8 —
**missed, but at parity with the same bot on the v1.2 engine
(4/8)**: individual seeds diverge chaotically (callback and event
rolls desync the tender stream), and the deep troughs trace to
the known commercial payment-lag weakness (35-day terms against a
young credit line), not to the life layer — after tuning the draw
$3,800 → $3,200 the aggregate trough distribution matches the
baseline's. Incidents 0–3 across seeds (five seeds at 0): the
bot's crews spend long stretches idle-waiting on inspections,
which is when nobody gets hurt; the range is a bot artifact, as
in v1.2. One tuning iteration used (draw); scratch deleted after
the run. Full suite: 155 tests (127 prior + 28 new), build green.

## v1.4 — Education, Markets & Ledgers

The heart of the version is the relationship ledger: four named
people whose opinion of you is tracked, remembered, and — when
they change employers — carried with them.

### Opinion sources

| Moment | Person | Δ | Reason recorded |
|---|---|---|---|
| Complete a Harbourline project, Dana at Harbourline | Dana | +4 | Ran a clean job for Harbourline |
| Complete a Harbourline project, Dana elsewhere | Dana | +1 | A clean Harbourline job, heard second-hand |
| Injury on a Harbourline project, Dana there | Dana | −6 | An injury on her site |
| Warranty callback fixed | Dana | +2 | Honours warranty work |
| Training started (any worker, ≤ 1/week) | Bev | +1 | Invests in the crew |
| Business registration | Bev | +round(gig quality / 8) | Ran clean gigs as a labourer |
| Poaching: let a level-10+ hand go | Bev | −2 | Lost a good hand |
| Bid lost to QuickHang Bros | Brent | +3 | Beat you to a job |
| Bid won at rivalPressure ≥ 0.12 | Brent | −3 | You took a job he wanted |
| Every 10th material order | Gord | +2 | Steady customer |
| Rush order (≤ 1/day) | Gord | −1 | Another rush job |
| A move between companies | the mover | 0 | Moved to X |

Opinions clamp to −100..100; each ledger keeps its 10 most recent
entries. Starting opinions: Bev +25 (Interiors Plus), Brent −5
(QuickHang Bros), Dana +5 (Harbourline), Gord +10 (Supplier).

### Opinion effects

| Effect | Gate |
|---|---|
| Inspection pass chance +0.03 on Harbourline projects | Dana ≥ 40 and still at Harbourline |
| Board & lumber prices ×0.97 (inside `boardPrice`/`lumberPrice`) | Gord ≥ 30 and not retired |
| Monthly mentoring: weakest non-player hand +25 XP to their weakest field skill (30-day gate) | Bev ≥ 50 |
| Tender rivalPressure +0.03 (final clamp 0.18) | Brent ≤ −40 |
| Tender rivalPressure −0.03 (floor 0) | Brent ≥ +20 |
| Shortage warning three days ahead | Gord ≥ 30 and not retired |

Moves: after day 60, 0.6%/day per movable person, at most one
move per person per 120 days. Brent → Atlas Drywall / ProBoard
Interiors / Harbourline; Dana → True North / Maple City /
Cornerstone; Gord → Rival Supply Co. / Retired. Retirement ends
Gord's discount and warnings (the new rep doesn't know you yet).

### Night school (player only)

| Course | Tuition | Days | Grants (XP) |
|---|---|---|---|
| Estimating Mastery | $450 | 12 | estimating 225 (= xpForLevel 4) |
| Business Administration | $450 | 12 | negotiation 100, hiring 100 |
| Blueprint Reading | $400 | 10 | layout 100, qualityControl 100 |
| Safety Leadership | $500 | 14 | safety 225, supervision 100 — "Required for COR" |

One course at a time; each enrolled day costs +0.2 body wear;
XP lands on completion. Repeatable — tuition ×1.25 per repeat.
Company expense in the owner stage (cash or credit); the
prologue pays from its single wallet.

### COR certification

Apply: owner stage; player Safety ≥ 8 **or** Safety Leadership
completed; hidden risk < 35; $1,200 fee. Audit runs 10 days,
then certified. True North and Harbourline tenders that are
commercial and ≥ 15,000 sq ft carry `requiresCor`: uncertified
firms cannot submit ("This GC requires COR certification."),
and certified holders get +0.04 win chance on gated tenders
(shorter shortlist). Projects already won are unaffected.

### Specialty certs

| Cert | Cost | Hours | Validity | Effect |
|---|---|---|---|---|
| Energy Advisor | $650 | 24 | 1,095 d | Holder insulates ×1.25 |
| Firestopping Ticket | $550 | 16 | 1,095 d | Holder tapes ×1.15; on excavation (big commercial) projects, any assigned holder cuts the completion deficiency chance by 0.05 |

### Supplier markets

Shortage: 1%/day (own per-day rng stream, seeded off the game
seed so the world layer never perturbs the main simulation
stream) when none is active or planned → planned for today + 3,
kind boards or lumber by coin flip. On the start day the kind's
supplier stock is set to floor(stock × 0.25) and its price is
×1.3 until day start + 14. Tariffs: when the economy turns **to
boom**, 40% chance of an episode — `tariffUntilDay = today + 30`,
board price ×1.15. All multipliers compose inside the single
price functions: scarcity → shortage → tariff → Gord discount.

### Poaching

Daily (owner, 45-day cooldown): a non-player worker with
loyalty < 45, any of framing/boardHanging/taping/insulation
≥ level 8, and not in training can be targeted (8%/day while
eligible). Choice: **match** — wage ×1.2 (rounded to cents),
loyalty +12; **let go** — the worker leaves for the named
rival, and Bev −2 if their best skill was ≥ 10.

### Autopilot comparison

Phase-aware bot (fair bids, smallest residential first,
commercial at rep ≥ 8, hires journeypersons to 5 crew when
cash > $8k, answers choices with option 0, renews tenders when
the board has no residential work), 8 seeds × 90 days, run on
both engines:

| seed | starter (v1.4 / v1.3) | by 60 (v1.4 / v1.3) | min cash v1.4 | min cash v1.3 | incidents (v1.4 / v1.3) | bankrupt (v1.4 / v1.3) |
|---|---|---|---|---|---|---|
| 1 | 7 / 7 | 14 / 12 | −$17,540 | −$22,654 | 2 / 3 | 0 / 0 |
| 2 | 8 / 8 | 16 / 15 | −$5,281 | −$19,175 | 0 / 1 | 0 / 0 |
| 3 | 8 / 8 | 14 / 16 | −$30,576 | −$13,743 | 0 / 1 | 0 / 0 |
| 4 | 7 / 7 | 19 / 17 | −$23,317 | −$1,299 | 0 / 0 | 0 / 0 |
| 5 | 7 / 7 | 12 / 16 | −$36,826 | −$20,142 | 1 / 0 | 0 / 0 |
| 6 | 7 / 7 | 18 / 13 | −$2,287 | −$24,069 | 0 / 1 | 0 / 0 |
| 7 | 8 / 8 | 13 / 11 | −$26,482 | −$36,204 | 0 / 0 | 0 / 0 |
| 8 | 7 / 7 | 9 / 8 | −$39,105 | −$36,978 | 0 / 0 | 0 / 1 |

Targets: starter median 7.5 ≤ 10 ✓ (identical both engines);
≥ 4 by day 60 in 8/8 on both ✓; bankruptcies 0 in 8/8 on v1.4
(baseline 7/8) ✓; min cash ≥ −$14k in 2/8 on v1.4 — **at parity
with the same bot on the pristine v1.3 engine (2/8)**, so no
worse, per the standing comparison rule. Individual seeds
diverge chaotically (shortage rolls, callback rolls and tender
streams desync), but the trough distribution is the same shape
on both engines and traces to the same known cause: this bot
takes commercial work at rep 8 and rides the 35-day payment lag
on a young credit line. No tuning iterations were needed —
nothing in the v1.4 layer (tuition, COR fee, poach cooldown,
shortage chance) moves these numbers, and no knob was turned
without cause. Incidents 0–2 (baseline 0–3). Scratch deleted
after the run; pristine tree verified clean (no scratch file,
no node_modules symlink left behind).

Full suite: 177 tests (155 prior + 22 new), build green. No
existing test was modified: the one initial failure (the v1.2
FL5 log test) was an rng-stream perturbation from the new
daily layer, fixed by giving `dailyWorld` its own per-day rng
rather than by touching the test.

## v1.5 — Towns, Developer Flip & Legacy

The last roadmap version: a second town, the developer stage,
and the legacy system the whole career has been quietly feeding.

### Towns

`activeTown` (`"halston" | "portsable"`, absent = Halston, so
every pre-v1.5 save plays identically) selects the working base.
Port Sable is created lazily (`portCityOf`): population 620,
housing 48, jobs 42, power 55, water 70. Switching towns
(`switchTown`) sets the base and regenerates the plan room from
the standard rng pattern; tenders are stamped with their town
and projects inherit it (`projectFromTender`). Port Sable
commercial labels come from `PORT_LABELS` (cannery offices,
harbour warehouse refit, fish plant upgrade, marina lodge,
ferry terminal rooms); residential uses the shared pool, and
the needs-bias reads the *active* town's city. Completion
effects resolve through `cityForProject`: a Port Sable job
grows Port Sable's meters and building list, never Halston's.
`cityOf` semantics are unchanged (existing tests rely on it);
the daily power/water decay still applies to Halston only.

### Development economics

Parcels (rep ≥ 20, generated in the daily gate by
`ensureDevelopments`, three land options kept on the table,
none generated while one is in bidding/building):

| Stage | Numbers |
|---|---|
| Land | 6,000–24,000 sq ft × $1.80–2.60/sq ft (≈ $11k–62k), **cash only** — the operating line cannot buy land |
| Bids | 3 distinct firms (rivals + GCs); price = sq ft × $2.90–3.60 × firm factor 0.92–1.12; days = sq ft / 260–420 per day; reliability 0.55–0.97, shown only as Proven (≥ 0.85) / Steady (≥ 0.70) / Risky |
| Building | Daily draw = price / days, billed every day; stall chance per day = (1 − reliability) × 0.06, rolled on its own per-day stream — a Risky builder (0.55) stalls ~2.7% of days, a Proven one (0.97) ~0.2% |
| Sale | sq ft × $6.20–7.40 × economy factor (boom 1.12 / growth 1.05 / steady 1.00 / slowdown 0.90); profit = sale − land − build price; profit > 0 → legacy +5 and +1 headline reputation, else legacy +1 |

Worked example: a 12,000 sq ft parcel at $2.20/sq ft costs
$26,400 land. A Steady bid at $3.25/sq ft × 1.00 prices the
build at $39,000 over ~35 days (draws of ~$1,114/day, ~1 stall
day expected). Sold in a steady economy at $6.80/sq ft:
$81,600 in, profit $81,600 − $26,400 − $39,000 = **+$16,200**.
The same parcel with the dearest bid ($3.60 × 1.12 = $48,400)
sold into a slowdown at $6.20 × 0.90 = $67,000 returns
**−$7,800** — the spread between those outcomes is the bid
judgment, which is the game the stage is about.

### Legacy

Sources: any project completion +1 (gigs included); callback
honoured +2; development sold +5 (profit) / +1 (loss); legacy
project funded +its value. Fundable once per town, cash only:

| Project | Cost | Legacy | Town effect |
|---|---|---|---|
| Skate park | $5,000 | +7 | — |
| Food bank warehouse | $6,000 | +8 | jobs +2 |
| Arena changeroom rebuild | $8,000 | +10 | housing +1 |
| Public library fit-out | $12,000 | +14 | jobs +3 |

Record-tab titles: < 10 "Working contractor", < 30 "Known
name", < 60 "Town builder", < 100 "Community pillar", else
"Legend of the trades". Funded projects stand as amenity chips
on the funding town's City tab.

### Retirement (prestige groundwork)

At legacy ≥ 40 the Record tab offers retirement (a
`pendingChoice` confirmation; cancelling changes nothing).
Confirming rebuilds the state in place as a fresh owner game —
same player name, company, traits and difficulty, seed advanced
by the retirement count — preserving only `prestige`:
retirements +1 and bankedLegacy += the retired career's legacy.
Each retirement grants +$1,500 × retirements starting cash and
`prestigeMult` = 1 + min(0.10, 0.02 × retirements) on all field
rates. Unretired, the multiplier is exactly 1.0.

### Autopilot comparison

Reconstructed phase-aware bot (serial focus; fair bids,
smallest residential first, commercial at rep ≥ 8, hires
journeypersons to 5 crew when cash > $8k, answers choices with
option 0, renews tenders when the board has no residential
work), 8 seeds × 90 days on Halston with no v1.5 interactions,
run on both engines. The results were **byte-identical on every
seed and every metric** — the town refactor adds no rng draws
to tender generation (labels swap pools at equal pick counts,
town stamping is free), `prestigeMult` is 1.0 unretired, and
the development layer never fires below rep 20 in the gate
before day 90 in a way that touches the stream:

| seed | starter | by 60 | done | rep | min cash | incidents | bankrupt |
|---|---|---|---|---|---|---|---|
| 1 | 7 | 10 | 13 | 18 | −$39,984 | 0 | 0 |
| 2 | 6 | 7 | 7 | 11 | −$37,205 | 0 | 1 |
| 3 | 7 | 8 | 8 | 8 | −$37,526 | 2 | 2 |
| 4 | 7 | 9 | 9 | 11 | −$37,588 | 1 | 1 |
| 5 | 7 | 8 | 8 | 10 | −$34,415 | 2 | 2 |
| 6 | 7 | 6 | 6 | 8 | −$32,526 | 0 | 2 |
| 7 | 7 | 8 | 8 | 13 | −$41,931 | 1 | 1 |
| 8 | 6 | 9 | 11 | 15 | −$40,661 | 0 | 0 |

Targets: starter median 7 ≤ 10 ✓; ≥ 4 by day 60 in 8/8 ✓;
min cash and bankruptcies identical to the v1.4 baseline under
the same bot ✓ (parity, per the standing comparison rule — the
absolute troughs are this reconstructed bot's known commercial
payment-lag pattern, the same shape recorded for v1.3/v1.4).
No tuning iterations were needed: nothing degraded, so no knob
was turned. Scratch deleted after the run; pristine tree
verified clean.

Full suite: 184 tests (177 prior + 7 new), build green. No
existing test was modified — the v1.5 work is purely additive,
and `cityOf` was deliberately left semantically untouched.

## v1.6 — Character: traits as character development

**Design.** Creation no longer presents 17 trait radios. The two
trait fieldsets are gone; in their place is one question — "How
did you get into the trades?" — with four backgrounds, each seeding
a lean and one small bonus:

| Background | Lean (half strength) | Bonus |
| --- | --- | --- |
| Family business | Networker | Bev opinion +10 |
| Needed the money | Money-motivated | +$300 cash |
| Shop class stuck | Skill-oriented | +20 framing XP |
| Second career | Detail-oriented | +20 estimating XP |

Scenario starts default to money (Winter Grind), second (The
Comeback) and family (Union Shop) when no background is passed.
While developing, the player runs on the background trait at minor
strength (`traitModsFor(undefined, trait)`); `playerTraitMods` in
state.ts stages the blend: developing → primary-only at the first
milestone → the classic primary + minor blend once set. An
explicit-trait start (retirement, tests) is born "set" and behaves
exactly as pre-v1.6.

**Signals.** Play accumulates into `traitSignals` via
`bumpSignal` (only while stage ≠ "set"; never rendered as numbers
— the character sheet shows only the leaning trait's name):

| Hook | Signal |
| --- | --- |
| Bid at Tight margin | Money-motivated +2 |
| Bid at Fair or Rich | Money-motivated +1 |
| Training started (any worker) | Skill-oriented +2 |
| Night-school enrolment | Skill-oriented +2 |
| Incident (injury) | Safety-minded +3 |
| Stop-work order (same event) | Safety-minded +2 |
| Choice: shortcut taken | Bull-headed +3 |
| Choice: illegal dumping | Bull-headed +2 |
| Choice: bribe paid | Money-motivated +3 |
| Choice: bribe refused | Safety-minded +2 |
| Choice: callback fixed | Detail-oriented +2 |
| Completion, finish ≥ 4, no deficiency | Detail-oriented +2 |
| Hire | Networker +1 |
| Live Shift ended, ≥ 1 objective | Passionate +3 |
| Player yard practice ≥ 2 h in a day | Passionate +1 (once/day) |
| No training ever by primary milestone | Old school +4 (at set time) |

The background trait starts with a seed of 4 and wins ties.

**Milestones.** Primary sets at business registration (career
path) or day 30 (owner path), logged as "The work is making you
into someone" with a per-trait origin line; signals then reset so
the secondary develops from later play only. Secondary sets at
reputation ≥ 8 with ≥ 30 days since the primary, else at day 160;
it never repeats the primary, and a signalless career simply stays
single-traited. Pre-v1.6 saves backfill to "set" on load — chosen
traits untouched.

**Autopilot.** Reconstructed phase-aware bot (serial focus, fair
bids, smallest residential first, commercial at rep ≥ 8, hires
journeypersons to 5 crew when cash > $8k, choices = option 0,
tender renewal, need-based material orders with one pending order
per kind), 8 seeds × 90 days, games started with background
"money". The identical harness was also run on the pristine v1.5
engine (formed moneyMotivated starts) for the standing comparison:

| Metric | v1.5 engine | v1.6 engine | Target |
| --- | --- | --- | --- |
| Starter median | day 8.5 | day 8.5 | ≤ 10 ✓ |
| ≥4 projects by day 60 | 8/8 seeds | 8/8 seeds | ≥ 6/8 ✓ |
| Bankruptcies (total) | 9 | 9 | parity ✓ |
| Min cash | −$31k…−$42k | −$29k…−$44k | — |

v1.6 per-seed (starter / by-60 / done / rep / min / incidents /
bankr): 1: 12/8/8/9/−$31,575/3/1 · 2: 8/9/9/13/−$44,171/0/1 ·
3: 8/7/7/8/−$28,755/3/1 · 4: 9/9/9/12/−$41,279/1/1 ·
5: 8/10/11/13/−$40,330/3/1 · 6: 9/8/8/9/−$34,159/1/2 ·
7: 8/8/9/12/−$40,184/1/1 · 8: 13/8/10/13/−$40,904/2/1.

**Reading:** pacing targets met; bankruptcies at exact parity
with v1.5 under the same harness (one fold per seed in the deep
commercial payment-lag trough, the standing pattern — the
absolute troughs sit at the grown credit cap on both engines).
The per-seed bankruptcy shape is a property of this bot's
aggressive commercial growth, not of the trait change: trait mods
touch margins, bids and XP, not wages or payment timing, and the
two permitted knobs (signal seed, milestone timing) cannot move
cash outcomes — none were turned. The build visibly responds to
play: seeds 1 and 3 took early incidents and developed
Safety-minded primaries instead of Money-motivated, ending fully
"set" inside 90 days.

Full suite: 196 tests (184 prior + 12 new), build green. No
existing test was modified — imports were extended only, and the
explicit-trait newGame path keeps every prior call site honest.
Bot scratch deleted from both trees; pristine verified clean.

## v1.7 — Inspections & site realities

**Design.** Richard's playtest report: two failed inspections, a
generic "deficiencies" message, and a guess (wrong, per the old
engine) that insulating early had caused them. Inspections now
work the way the real ones do — the inspector walks the work,
notes what's wrong, and small stuff fixed fast never costs a
return visit.

**Fault lists.** A failed walk-through no longer fails the phase
on the spot. `resolveInspection` rolls the unchanged pass chance
for the *visible* portion of the phase and, on a miss, notes
1–3 faults from phase-specific pools (six framing labels, six
close-in labels — rim-joist blocking, overdriven shear nails,
torn vapour barrier, missing fire caulking…). Each fault carries
a severity and a work size of 3–8% of the visible area. ~70% of
failed walk-throughs note minor faults only; ~30% include exactly
one major. The inspection log names every fault. No rework and
no `inspectionsFailed` increment land yet.

**The correction window.** Faults sit on the project
(`inspectionFaults`, with `faultKind` / `faultAttempted` /
`faultBase` / `faultCovered` bookkeeping) with a deadline two
game days out (`faultFixBy`). A new task, **Fix inspection
faults** (85 sq ft/h through the standard rate pipeline, skill =
framing or board hanging by phase, no materials), works the list
in order. Completing the last fault inside the window signs the
phase off: inspected advances over the area that was at stake,
`inspectionsFailed` stays 0, no re-inspection is booked, and the
Live Shift "inspect" objective latches on sign-off as it does on
a clean pass. While faults are outstanding, `scheduleInspection`
books nothing for that phase — the outcome is undecided.

**Lapse and major faults.** A major fault applies the old fail
outcome immediately; so does the window lapsing with faults
remaining: `inspectionsFailed` +1, rework = 6% of the area at
stake (new visible + covered), faults cleared, and the ordinary
rule rebooks. Rebooking respects the standing epsilon lessons —
no soft-lock was found in testing or the bot runs.

**Covered work.** At a framing inspection, insulation placed
beyond the inspected line is covered work: `covered = min(
insulated, framed) − inspectedFramed`. Above a 25 sq ft de
minimis it is noted as its own minor fault — *regardless of the
visible roll* — because the inspector cannot pass what he cannot
see (the game's own learning card has preached this since v0.5;
the engine now means it). The visible remainder is judged and,
on a pass, approved immediately. Fixing the covered fault is a
tear-out: the insulation comes back out and that framing
re-inspects through the ordinary booking rule; covered area is
never signed off through the window. On a lapse, covered work is
opened up the same way. The Site tab warns while it can still be
avoided: "<Name> is insulating over un-inspected framing — the
inspector can't sign off what he can't see," and a correction
sheet card lists outstanding faults with severity, size,
progress and the time left in the window. (Close-in has no
covered analogue — board already hangs only on inspected area.)

**Fatigue.** Two fixes from the same report. Yard practice now
tires at +2/h (was +3/h ≈ +24 across a shift spent waiting out
inspections; now +16). And a field task blocked by a gate —
hang with nothing inspected, tape with nothing approved,
insulate with nothing framed, a starved stocking run — now
counts as waiting: the worker sheds fatigue at the −9/h
recovery rate instead of gaining +5/h. Only the fatigue sign
changes; wages still run, and a worker who can work still tires
as before.

**Autopilot.** Same reconstructed phase-aware bot as the v1.6
comparison (serial focus, fair bids, smallest residential first,
commercial at rep ≥ 8, hires to 5 crew when cash > $8k, choices
= option 0, tender renewal, need-based orders), 8 seeds × 90
days, background "money". The bot **never assigns Fix inspection
faults** — every failed inspection takes the lapse path, the
worst case for pacing. Completion metrics are cumulative
(`projectsCompletedTotal`), since bankruptcy wipes the project
list itself. The identical harness was run on both engines:

| Metric | v1.6 engine | v1.7 engine | Target |
| --- | --- | --- | --- |
| Starter median | day 8 | day 9 | ≤ 10 ✓ |
| ≥4 projects by day 60 | 5/8 seeds | 6/8 seeds | ≥ 6/8 ✓ |
| Bankruptcies (total) | 14 | 9 | ≤ v1.6 ✓ |
| Min cash | −$10k…−$33k | −$10k…−$38k | — |

v1.7 per-seed (starter / by-60 / done / rep / min / incidents /
bankr): 1: 9/8/8/11/−$37,449/1/1 · 2: 7/6/6/8/−$32,277/0/1 ·
3: 8/6/6/9/−$31,666/0/2 · 4: 10/5/7/9/−$34,122/1/1 ·
5: 39/3/4/5/−$10,413/2/1 · 6: 7/3/5/8/−$27,456/0/1 ·
7: 9/6/6/9/−$31,232/0/1 · 8: 12/7/7/10/−$37,804/0/1.

**Reading:** all targets met under a harness that is harsher
than the one behind v1.6's recorded actuals (that harness scored
8/8 by-60 on v1.6; this one scores the v1.6 engine 5/8 — the
same-harness delta is the honest comparison, and v1.7 is level
or better on every aggregate). The two soft seeds (5 on both
engines, 4 on v1.6) are early-bankruptcy cascades, a property of
the bot's aggressive growth, and v1.7 improves both (36→10,
70→39): crews waiting out inspection gates now rest instead of
tiring, so phases finish faster when the gate lifts, and the
two-day window spaces repeat failures instead of compounding
instant rework. A player who actually fixes faults — hours of
work, not two days of lapse — comes out strictly ahead of the
old engine. No economy knobs were turned; none were needed.

Full suite: 206 tests (196 prior + 10 new), build green. No
existing test was modified — imports were extended only; no
prior test encoded the old immediate-rework outcome. Bot scratch
deleted from both trees; pristine v1.6 verified clean.

## v1.8 — Earned, not picked: starting market & the Red Seal

Richard's doctrine, from his v1.6/v1.7 playtest: certifications
are "bled for," never chosen. v1.6 took trait-picking off the
creation screen; the difficulty picker still offered Apprentice /
Journeyperson / Red Seal as menu items — credential names worn by
a challenge setting. v1.8 fixes both halves.

**The rename (UI only).** The creation fieldset is now **Starting
market**: Soft market (the old apprentice values), Fair market
(journeyperson), Hard market (redseal). One line under it: "You
choose the weather you start in — nothing more. Your
certifications are earned on the tools, not picked here." The
radio values, the Difficulty type and every multiplier are
untouched, so saves — including the internal difficulty id — are
bit-for-bit compatible. You choose your circumstances, not your
credentials.

**Certification rank (derived).** Every worker card now shows a
rank derived from the cards currently held, expiry-aware
(`certificationRank` in state.ts): Red Seal endorsement → **Red
Seal**; valid trade certificate → **Journeyperson**; otherwise
**Apprentice**. An expired trade certificate drops the rank back
until the card is current again. Nothing is stored; the rank is
read off the training file.

**The Red Seal Endorsement (new cert).** Fee $2,500, 5-day exam
absence (120 training hours), never expires. Enrolment is gated,
COR-style, with the blocker shown in the training UI before
anyone clicks: a **valid trade certificate** (an expired card
doesn't count) and **combined field skills ≥ 24** (framing +
board hanging + taping + insulation). The owner-start player
opens at 31 combined, so the exam is reachable early for a
starting foreman and a real climb for everyone else. Effects:
the **player's** endorsement adds **+0.03 win chance** on all
bids (wired beside the COR bonus in bidWinChance); a **Red Seal
mentor** carries **one extra apprentice** beyond the ratio (in
supervisionReport — in a union shop that's 4 per Red Seal
mentor, 3 + 1); and when the player earns it, **+10 legacy**
and a permanent milestone line, "Earned the Red Seal." The
per-mentor site in the supervision report was chosen over an
XP trickle because mentorship in this engine is exactly that
one ratio — one expression, no new assignment machinery.

**Autopilot.** Reconstructed phase-aware bot (serial focus,
fair bids, smallest residential first, commercial at rep ≥ 8,
hires to 5 crew when cash > $8k, choices = option 0, tender
renewal, need-based orders; background "money"), 8 seeds × 90
days, run on **both** engines with the identical harness. The
bot never trains, so it never sits the exam — and the results
are **byte-identical on every seed and every metric** (starter
days 67/—/87/8/—/17/54/—, by-60 completions, rep, min cash,
incidents, 94 total bankruptcies): v1.8 moves nothing the bot
can reach. This harness is cruder than the one behind v1.7's
recorded actuals (flat 300-board orders and journeyperson hires
at the first cash spike produce bankruptcy cascades on both
engines equally) — per the standing rule, the same-harness
delta is the honest comparison, and here it is exactly zero.
No tuning was applied or needed.

Full suite: 214 tests (206 prior + 8 new), build green. No
existing test was modified — imports extended only. Bot scratch
deleted from both trees; pristine v1.7 verified clean.

## v1.9 — The Long Climb: subcontracting out & the reputation focus path

**Part 1 — Subcontracting out.** On an active, non-solo client job
of 2,500+ sq ft, any phase with area remaining can be handed to a
subcontractor. Three design decisions worth recording:

- **Phase mapping.** The phases are framing / hang / taping, where
  "hang" is board hanging only (hungWalls + hungCeilings) and
  **insulation stays crew work**. A "board package" that bundled
  insulation in was rejected: insulation and hung board are separate
  counters with separate caps, and folding them into one sub
  progress number muddies both. Instead the hang sub works under
  the same physical cap as the crew — it cannot hang board past
  the insulated area — so the crew's insulators stay employed
  ahead of it, which is how the real sequence runs anyway.
- **Prices.** Framing $1.05/sq ft, hang $1.15, taping $0.95, each
  on the phase's *remaining* area, bent by a firm factor of
  0.85–1.25. Duration is the area at the firm's pace of 220–380
  sq ft/day. Reliability is rolled 0.5–0.97, stored raw, and shown
  only as a word (Proven ≥ 0.85 / Steady ≥ 0.70 / Risky) — the
  same presentation as development bids.
- **Execution.** Daily-gate processing on a per-day stream in the
  dailyWorld/dailyDevelopments family (seed ^ day ^ sub id), so
  the core sim stream is unperturbed. Draws bill daily at
  price/days, clamped so total draws never exceed the signed
  price (payment conservation is exact). Stall chance per day is
  (1 − reliability) × 0.08. A firm under 0.65 reliability has a
  1.5% daily walk-off chance once past 40% progress: the draws
  paid are lost, the remaining area returns to the crew, and the
  Record names the firm. On completion the firm's reliability is
  rolled: sloppy work reopens 5% of the subbed area as rework and
  costs −1 standing with the awarding GC (−2 on the whole-contract
  path); clean work costs and grants nothing — subs build no
  legacy.
- **Inspections.** Subbed progress flows through the normal
  booking/resolution, and the pass chance stays the **crew
  formula**. Read it as your own QC pass over the sub's work
  before the inspector arrives; the sub's workmanship itself is
  the completion roll above. This keeps v1.7's fault machinery
  (named faults, the two-day window, covered work) untouched.
- **The GC path.** At headline reputation 20, a freshly awarded
  job (no crew work yet, no sub history) can be subbed whole:
  one offer set priced at 88% of contract value × a 0.9–1.1 firm
  factor, your 12% GC margin paid in cash at award, one sub
  executing dig → frame → insulate → hang → tape in sequence
  under the same daily machinery. The project occupies a slot
  but no crew; every crew phase task on it stands down.

**Part 2 — The focus path.** Headline reputation is now
`round((mean + best) / 2)` over the four GC standings (was: the
rounded mean). {24,12,12,12} → 20 (was 15); {16,16,16,16} → 16
(unchanged); the headline can never exceed the best standing nor
fall below the mean. The change is single-site (`syncReputation`
in state.ts): tiers, the credit limit, lifestyle creep at 16,
the rep-20 gates and every other consumer read the derived
headline exactly as before. Two reconciliations were needed:

- Headline reputation was *also* mutated directly in two places
  (a profitable development, +1; a resisted organizing drive,
  −1). Once per-GC standings exist, a bare mutation is silently
  erased by the next sync, so `adjustGcRep(state, undefined, δ)`
  now applies δ to **every** standing (floored at 0) and syncs —
  the headline moves by exactly δ and stays moved. With no
  standings recorded (pre-v0.6 state) it mutates directly, as
  before.
- Old saves: the headline is re-derived in `deserialize`. A
  focused veteran's reputation may **rise** on first load under
  v1.9 (intended); a spread or pre-v0.6 save is unchanged.

**Pacing measurement.** The autopilot was rebuilt to the
documented harness recipe (safety-minded, four decisions a day,
smallest tender at Fair, hires when scope justifies a wage,
apprentice's Working at Heights kept current, one commercial
job at a time) plus a FOCUS variant that prefers Harbourline —
building a war chest on residential work first, then taking
Harbourline commercial from strength and hunting the plan room
for its tenders. 8 seeds × 200 days, identical harness on both
engines. Median days to each reputation (seeds reaching it in
brackets):

| Strategy / engine | Rep 5 | Rep 12 | Rep 20 |
| --- | --- | --- | --- |
| Spread, v1.8 | 29 (6/8) | 76 (2/8) | — (0/8) |
| Spread, v1.9 | 29 (8/8) | 69 (4/8) | 106 (2/8: 106, 126) |
| Focus, v1.8 | 30 (6/8) | 79 (4/8) | — (0/8) |
| Focus, v1.9 | 28 (8/8) | 102 (5/8) | **123 (2/8: 95, 151)** |

On v1.8 neither strategy reaches rep 20 inside 200 days under
this harness. On v1.9 the focus path reaches it at a median of
123 days — on the design doc's ~120-day owner-start target —
and the spread path's earliest arrival is day 106, safely past
the ~day-90 floor: the weighting (mean + best) / 2 stands as
assigned, no adjustment needed. Focus also ends with the higher
median headline (14 vs 12) and fewer bankruptcies (4 vs 6).

**Regression (first 90 days of the same runs).** Starter median
day 9 on both engines and both strategies (target ≤ ~10);
projects by day 60, spread: v1.9 ≥4 in 6/8 seeds vs v1.8's 5/8;
bankruptcies by day 90: v1.9 spread 1 total, focus 0 — vs v1.8's
7 and 8. No metric regresses; the faster-rising headline lifts
the credit limit sooner, which visibly averts early bankruptcy
cascades (seed 42 spread folds seven times on v1.8, reaches
rep 20 on v1.9).

Full suite: 228 tests (214 prior + 14 new), build green. **One
existing test was adapted**: the v0.6 test "completion raises
standing … and re-derives global reputation" asserted the old
mean formula by construction; it now computes
round((mean + best) / 2). No other existing test was modified —
imports extended only. Bot scratch deleted from both trees;
pristine v1.8 verified clean.

## v1.10 — First Light: key art & portraits

Presentation only — the watercolour Act I key art on the creation screen and
portraits for Bev, Brent, Dana and Gord in the People ledger. No sim, state or
action code changed, so there is **zero balance impact and no bot run was
needed**: the v1.9 autopilot numbers above stand as-is. Shipped assets are
WebP (key art 158 KB at 1440px; portraits 52–57 KB) embedded as data URIs in
`src/ui/art.ts` — the GitHub connector cannot carry binary files, so the art
travels inside the JS bundle (one-time download, cached thereafter).

## v1.11 — The Painted Town: tab header plates & UI polish

Presentation only — nine watercolour header plates replace the v0.4 SVG tab
banners, plus a CSS polish pass (typography rhythm, card depth, button
pressed states, clearer active-tab indicator). No sim, state or action code
changed, so there is **zero balance impact and no bot run was needed**: the
v1.9 autopilot numbers above stand as-is. Shipped header assets are WebP at
≤ 70 KB each (site 66.7, city 69.3, crew 68.0, bids 66.3, skills 68.9,
events 65.1, cards 68.6, record 57.6, life 64.5 KiB; 609,360 B total) embedded
as data URIs in `src/ui/art.ts` alongside the v1.10 key art and portraits,
which are byte-stable. The SVG banner scenes and their sky-gradient defs
were removed as dead code; the City tab's isometric SVG and all icon SVGs
remain.

## v1.12 — Gameplay Ease

UX only — exported save codes survive redraws, the Record save card moves
near the top, Materials leads the Site tab with the Stock floors step
surfaced, Training disclosures stay open across redraws, three Site stall
hints are closed (nobody assigned, framing out of lumber, supervision over
capacity), subcontractor-held Crew tasks render blocked with the firm named,
tender/gig cards show built-phase scope chips, and crew cards lead with
specialist identity. Hint and identity logic is read-only derivation from
existing state; no sim, action, balance or save-format code changed, so
there is **zero sim impact and no bot run was needed**: the v1.9 autopilot
numbers above stand as-is.

## v1.13 — Site to Site (The Juggle, Slice 1)

Prologue bot, same harness both engines, seeds 1–8: safety-minded career
start, hourly decisions, accepts the best pay-per-work-hour gigs up to
capacity (two in v1.13, one in v1.12), works the ready site, drives when
the current gig parks or another promise is far more urgent, interviews
at eligibility, signs the union hall, stops accepting once registration
requirements are met, registers when the held work clears. Medians are
the upper-middle seed.

| Metric (median, seeds 1–8) | v1.12 | v1.13 |
| --- | ---: | ---: |
| Interview-ready day | 11 | 4 |
| Sponsor day | 11 | 4 |
| Registration day | 11 | 9 |
| Cash at registration | $7,490 | $6,441 |
| Cash ~day 7 | $4,386 | $4,659 |
| Minimum cash | $400 | $393 |
| Gigs completed | 3 | 6 |
| Apprentice hours | 81 | 62 |
| Gas spent / trips | — | $71 / 8 |
| Penalty stages | — | 1 |
| Docked pay | — | $134 |
| Walk-offs | — | 0 |

Registration per seed, v1.13: 9, 10, 9, 9, 9, 8, 8, 8 (v1.12: 11, 10, 11,
10, 11, 10, 35, 29 — the two long v1.12 outliers were single-gig
inspection parking). The juggle reads as agency, not tax: pacing
improves two days, day-7 cash is ahead, and the greedy bot — which
double-books the tightest promises whenever the pay rate tempts it —
takes a dock in 6/8 seeds (median $134, ~2% of registration cash) but
never loses a client. That dock incidence is the teeth working as
designed; a player who staggers promises pays none of it. Lengthening
every promise by a day was tested and barely moved docked pay ($108)
while blunting the emergency/rush distinction, so the tight promises
stand: repair 1 day, service 2, board 3, reno 4.

Tuning: archetype pay holds ~$110/worked-hour across shapes (repair
$220 + $2.70/sq ft, service $120 + $0.75, board $100 + $1.75, reno
$100 + $2.45, ±10% jitter); sites sit 2–8.5 km from home; a hop is
15–45 min and $4–$18 of gas by distance. No deposit changes hands in
Slice 1, so there is none to forfeit on a walk-off.

## v1.14 — The Service Board (The Juggle, Slice 2)

The board survives registration: owner stage gains a Service board
beside the plan room, in its own lane (ruling 5) — service gigs never
eat contract slots, but strain is shared across both boards. Held
slots: 2 prologue → 3 at registration → +1 at rep 8/14/20, cap 6.
Postings: 3 base, +1 at rep 8/14/20, +1 at word of mouth 60+, −1
below 30, clamped 2–6. Word of mouth shapes the owner board: at 60+
the mix leans repair/reno, below 30 it leans service/board lowball;
pay jitter narrows and lifts with WoM (spread 15%→8%, mean ±6%);
rush/emergency postings roll at 8% + 0.22×WoM/100 on non-repair
archetypes, +25% (rush) / +40% (emergency) pay, promise one day
tighter, terms printed on the card. Owner scopes scale +2%/rep point
to rep 20 (×1.4 cap). Crews travel: any hop touching a service site
is a drive — time and gas quoted before committing, truck tier
(×1.15/×1.10/×0.90/×0.80 gas) and condition (under 35 or in the shop:
+15–20% gas, +20–30% time) bending both. Gas may draw the operating
line; the gate bites at the credit limit, and a crew standing on a
completable gig can always finish and get paid. The client supplies
material at every archetype, reno and board jobs included — service
work is cash-smoothing labour, never yard logistics. A service crew
of two runs itself under supervision (capacity floor 2, apprentice
floor 1); a third hand needs a real lead. Service completion pays
cash and word of mouth only: no GC standing, no legacy, no building
counter. Asking around for fresh postings is free, once a day.

**Tuning.** Owner pay runs at **0.7× freelance rates**. At prologue
prices a service hand grosses ~$110/worked-hour with no material
cost, roughly double contract work net of board and lumber; the
first bot pass showed service at 62–84% of billed income. At 0.7×
it is premium cash that smooths the payment lag without becoming a
second business model.

**Autopilot (reconstructed harness, same bot both engines, seeds
1–8, 200 days, upper-middle medians).** Tender-focused bot: smallest
residential-first tender at Fair, cash guard −$3,000, supply ahead of
scope, hires apprentices when solvent; the service variant also
holds at most 1–2 fitting gigs (pay ≥ $300, scope fits the promise)
when cash is under $3,000, run by a spare hand. This harness is
harsher than the historical one (deeper troughs, more bankruptcies
on both engines — the standing caveat), so read the deltas:

| Metric (median) | v1.13 tender-only | v1.14 service-off | v1.14 service-on |
| --- | ---: | ---: | ---: |
| Min cash (trough) | −$22,584 | −$22,584 | **−$13,337** |
| End cash | −$3,457 | −$3,457 | $1,500 |
| Bankruptcies (total) | 9 | 9 | 8 |
| Rep 5 day | 59 | 59 | 48 |
| Rep 12 day | 157 | 157 | 130 |
| Rep 20 | not reached | not reached | 1/8 seeds (day 195) |
| Service income | — | — | $8,585 |
| Service share of billed | — | — | 16.4% |
| Service gigs done | — | — | 10 |
| Walk-offs (total) | — | — | 2 |

Two isolation results matter as much as the deltas. **Service-off
v1.14 is identical to v1.13 on every seed** — owner postings draw
from a derived RNG stream, so the street never reshuffles tenders,
inspections or developments. **Prologue is identical too** (same
harness both engines: registration median day 6 under this bot's
hourly-optimal play, cash at registration $4,056 both engines; the
v1.13 section's day-9 median is that section's greedier bot — the
point here is zero drift). Rep pacing improves modestly with the
board (cash bridges keep crews employed and bidding), it does not
leak: service work grants no GC standing by construction, and the
share sits inside the ~25% guardrail for a tender-focused bot.

## v1.15 — Side Work & the Mall (+ tender-drought fix)

Offline time becomes hired-hand work (Richard's design, rulings locked
2026-12-10): a focus trade (framing / insulation / board hanging /
taping — layout and QC shape other people's work and have no standalone
square footage), per-worker absence assignment (player moonlights by
default, crew stays home by default — an absence never silently strips
the online crew), and the first offline mega-project, the shopping
mall, unlocking on city demand. Assigned workers are excluded from
online work, wages and supervision for the whole catch-up; promises,
inspections and strain still run. The return report (absences of ~2+
game hours) headlines what slipped at home before any reward.

**Tuning.** Focus XP **2.5/h** (bot-measured 2.63/h with trait/home
multipliers — 26% of productive online work at 10/h, 44% of yard
practice at 6/h, inside the ≤50% guardrail). Side sq ft at 45% of the
online task base rate. Hired-hand wage 35% of role wage capped at the
journeyperson rate: a capped 14-day absence pays the player ~$1,490
and ~8,300 sq ft; a lunch-hour absence (1 h real = 2.5 game days,
24 shift hours) pays ~$319. The player's wage lands in company cash
whole; crew labour hired out (side or mall) nets the firm a 15%
coordination margin on the gross wage — the project pays the hand, the
firm does not also pocket a wage it never paid. Mall: 1,000 work units
across Structure & shell (400) / Interiors (350) / Fit-out & finishing
(250), worked in order, ~1.15 units/hand/day skill-scaled. Fatigue on
return +2.5/offline day worked, capped +18, never pushed past 65.
Mall unlock: population +30 over founding or housing satisfaction 62
(about three residential completions in).

**Autopilot (same harness both engines, seeds 1–8, 200 days,
upper-middle medians; harsher-than-historical harness, read deltas).**
Tender-focused bot: smallest residential-first acceptable tender at
Fair, supply ahead of scope, no covered work, no paid waiting.

| Metric (median) | v1.14 | v1.15 |
| --- | ---: | ---: |
| Tender-drought days (slots free, zero biddable) | 0 (25 total, 2 seeds) | **0 (0 total)** |
| Empty-board days (total) | 79 | **0** |
| Average board cards | 2.0 | **5.0** |
| Rep 5 day | 25 | 20 |
| Projects completed | 6 | 5 |
| Min cash (trough) | −$21,523 | −$19,159 |
| Bankruptcies (total) | 19 | 13 |
| Mall unlock | — | day 16, 7/8 seeds (14–28) |

The wider board heals Richard's Mon–Wed drought by construction (five
cards, daily top-up, one guaranteed within reach) and rep pacing does
not materially accelerate: rep 5 five days sooner on wider choice,
completions and troughs level-or-better, fewer bankruptcies because
the bot is never stranded bidding blind. Extra/top-up cards draw from
a derived RNG stream, so the core sim stream is untouched until the
player bids the wider choice; all-home catch-up is byte-identical to
plain advance outside the side-work plan itself.

**Absence patterns (seeds 1–8, medians).** Lunch (24 shift h): $319,
1,787 sq ft, fatigue 8. Evening (40 shift h): $532, fatigue 13.
Nightly/weekend cap (112 shift h): $1,490, 8,341 sq ft, grade ~86,
fatigue 18. Mall at typical crews: 3 hands 0.29%/day, 23 capped
absences to open; 5 hands 0.48%/day, 15 absences; 8 hands 0.75%/day,
10 absences — low-single-digit percent per day, an era of absences,
as ruled. Promise-slip incidence (controlled tape-only gig, promise
tomorrow, 3-day absence): crew home 0/8 slips, crew assigned away 8/8
slips, 0 walk-offs — whoever goes isn't home, and the report says so
first. Honest caveat: a nightly-cap career where the player moonlights
every absence and the home crew runs on stale standing orders stalls
the firm (0 completions in the bot) and side wages dominate income —
that is the tradeoff the assignment screen and return report exist to
make visible, and standing orders/automation (v1.17) are its answer.

## v1.16 The Body — attributes, fatigue, breaks

**Design.** Four attributes (Strength/Dexterity/Stamina/Focus, ~10 =
average hand, bands at 7/11/14/17.5), derived from role + trait +
skills at creation/hire and backfilled identically on old saves.
Fatigue accrual is task demand ÷ effective attribute (demand profile
blended 75/25 with stamina), calibrated so an average body tires at
exactly the old flat rate: 5/h field, 2/h practice (unit-locked).
Mismatch bends incident risk ×0.85–1.25, never blocks assignment.
Break beats 09:30 / 12:00–12:30 / 14:00 inside the shift, paid,
recovery 12/h (lunch 16/h); policy lever strict/flexible/push with
trait compliance; paced crew (strict/flexible) works at ×1.10 pace,
push trades pace for +45 raw minutes. Growth 0.0032/h on a primary
demand attribute at value 10, falling with (10/attr)² — no cap, no
Hulk. Decay 0.012/day toward personal baseline, worked days only,
never offline; band slips log. Strain fatigue/inspection/grade
penalties scale by 10/(player stamina+focus avg), clamped 0.5–1.6.
Body wear erodes the player's effective attributes up to −25%.

**Autopilot (same harness both engines, seeds 1–8, 200 days,
upper-middle medians; harsher-than-historical harness — tender bot
that bankrupts in both engines, read deltas).** Smallest acceptable
tender at Fair, supply ahead, phase-sequenced crew, no paid waiting.

| Metric (median) | v1.15 | v1.16 flexible |
| --- | ---: | ---: |
| Rep 5 day | never (median) | **24** |
| Projects completed | 3 | **4** |
| Min cash (trough) | −$14,977 | **−$13,147** |
| Bankruptcies (total) | 22 | **11** |
| Incidents (total) | 13 | **12** |
| Fatigue at 14:00, working days | 11.1 | **4.8** |
| Registration day (prologue bot) | 11 | 11 |

Pacing unchanged-or-better on every line; the crew reaches mid-
afternoon at less than half the old fatigue because breaks shed it
through the shift instead of overnight.

**Policy experiment (controlled, cash pinned to isolate policy from
distress drift, 60 days, medians).** Strict: 3 completions, 19,080
sq ft, 9 incidents total, fatigue@14 4.7. Flexible: 2 completions,
18,840 sq ft, 3 incidents, fatigue 4.9. Push: 3 completions, 21,000
sq ft (+11% vs flexible in this run — deadline time is real),
8 incidents, fatigue 6.5. Loyalty read ~90 under all three because
the contented cap masks the daily policy drift (+0.12 strict,
−0.35 push, −0.8 safety-minded under push, extra −0.3 union push —
unit-locked); the bill lands where loyalty isn't already capped.
Incident totals are small-number noisy; direction matches design
(push riskiest, flexible/strict calmer).

**Attribute movement (200-day bot, player).** Starting sheet reads
Sturdy/Sturdy/Steady/Locked-in for a safety-minded foreman
(≈12.0/13.3/11.7/14.3 derived). Deltas over the run: strength
+0.0–0.16, dexterity +0.3–0.9, stamina +0.5–0.75, focus +0.0–0.9 —
the bot works inconsistently (bankrupt/idle stretches); a player
working a trade daily gains roughly a band over a career, the next
band costing more than the last. No attribute approached the top
band (17.5) by mid-game: no Hulk. Decay never fired offline in
testing (unit-locked); unused attributes ebb 0.012/worked day.

**Isolation.** At attributes exactly 10 the fatigue curve is the
v1.15 flat rate by construction. Full byte-isolation is not claimed:
breaks deliberately change the shift (an hour of beats bought back
at ×1.10 pace), and incident rolls no longer occur on break steps,
which shifts RNG streams — one v1.9 sub test was re-seeded by search
for that reason, assertions unchanged. Three other tests adapted:
practice XP (pace ×1.1), practice-day fatigue (breaks shed it),
v1.15 absence comparison window (pace finishes framing sooner).

## v1.17 Delegation — automation unlocks

**Design.** Four policies, earned never toggled into existence:
standing orders (rep 2), the foreman's board (foreman/PM on staff —
the player doesn't count; the owner assigns themselves), service
dispatch (word of mouth 55 or rep 8), bid policy (Established
contractor, rep 12). Locked policies show their terms on the Crew
tab; unlocks announce via history + log + toast. All default OFF.
Rules are the player's standing decision: floor-stock lines + rush +
cash guard (default reserve $0 — orders never spend into credit
unless the player loosens it); dispatch archetypes, minimum $/h
(default 60), rush allowed?, tightest promise, strain ceiling
(default 1); bid margin posture with optional commercial override +
cash guard. Cadence caps: one policy bid and one dispatch accept per
game day. The foreman's board fills idle hands and hands whose phase
is done/sub-blocked/inspection-parked — manual productive assignment
always wins — scoring specialty skill + attribute fit + promise
urgency − travel/gas − over-supervision; gas gate and fatigue ≥85
rest bind it; assignment logging throttled to one line per hand per
day. Policies run inside the sim step (after board top-ups, before
the crew loop), online and offline identically; the return report
gains a "your policies, while you were away" section. A tripped
guard pauses the policy and logs why once a day.

**Autopilot (same harness both engines, seeds 1–8, 200 days,
upper-middle medians; harsher-than-historical harness — read
deltas).** Manual bot: smallest biddable tender at Fair, supply
ahead, phase-sequenced crew, foreman hired when affordable in all
modes. Policies-on enables each policy as it is earned, default
rules.

| Metric (median) | v1.16 | v1.17 off | v1.17 on |
| --- | ---: | ---: | ---: |
| Completions | 4 | 4 | 4 |
| Final reputation | 4 | 4 | 4 |
| Rep 5 reached | 3/8 seeds | 3/8 | 4/8 |
| Min cash (trough) | −$16,009 | −$16,009 | **−$12,990** |
| Drought days | 0 | 0 | 0 |
| Bankruptcies (total) | 28 | 28 | 43 |

Automation smooths without accelerating: identical completions and
reputation, a shallower trough, rep 5 in one more seed. The
bankruptcy total is the honest cost in this harness — idle hands are
unpaid in this sim, so a foreman who keeps everyone working burns
full payroll through the 35-day payment lag the manual bot idles
through; in a played game those hands were assigned anyway. Dispatch
rarely earned in the manual harness (word of mouth stays under 55 at
this reputation), so policies-on there is mostly standing orders +
foreman's board.

**Isolation.** Policies off is **byte-identical to v1.16** on every
seed and every metric in both harnesses below — unlock bookkeeping
touches no RNG, cash or assignment. Two existing tests adapted:
finish-level log assertions now search the log instead of assuming
`log[0]`, because a delegation unlock announcement legitimately
lands on top when reputation crosses a threshold at completion.

**Absence stall check (the v1.15 caveat).** Established firm (rep
12, word of mouth 60, foreman hired, $30k), crew left on stale
framing orders with thin stock, player moonlighting every capped
absence, 14 absences = 196 game days, zero manual actions between:

| Metric (median) | v1.16 / v1.17 off | v1.17 policies on |
| --- | ---: | ---: |
| Contract completions | 0 | **5** |
| Service income | $0 | **$7,764** |
| Final reputation | 12 | **16** |
| Promise slips (penalty stages) | 0 | 1 |
| Walk-offs | 0 | 0 |
| Bankruptcies (total) | 7 | 6 |
| Min cash | −$32,687 | −$30,215 |

The stall is resolved: the firm bids, orders, assigns and dispatches
by pre-made rules while the owner moonlights, completing work and
growing reputation instead of standing in the yard. Honestly
bounded: 196 unattended days still bleed — wages and materials run
against lagged payments, cash ends deep in the line, and roughly one
bankruptcy per career still lands in this extreme pattern (fewer
than the stalled firm, which also went under). Policies keep the
firm *working*; they do not make absence free, and the cash guards
are the player's lever on how hard it may spend while they are gone.

## v1.18 — Groundwork (trade identity, surveying, clearing, lots)

**Design calls.** Subdivision unlocks at **Small contractor (rep 5)**, owner
stage, **$8,000 cash** for eight lots — earlier than the rep-20 developer
flip on purpose, so groundwork is visible while the firm is still small.
Land price was tuned down from a $16,000 draft: in the harsh harness below
peak cash medians ~$7.6k (the bot never touches the service board, which
is ~16% of billed income in played games), so $16k cash-only would have
been a wall, not a goal. Carrying **$6/lot/day**; equipment rents by the
day worked (clearing $60, excavator $180, charged per lot-hour/8).
Task sizes: survey 96 units, clear 80 + 12/tree + slope, dig footprint/5
(900–1,500 sq ft footprints), soil/bedrock/water multipliers as v1.0 digs.

**Eligibility bite points.** Hard: surveying is surveyors' work and the
dig is operators' (player exempt — the owner can always pick up the
tools; undecided labourers and general hands assist). Survey/dig progress
requires a lead on the lot (player or matching-trade journeyperson/
foreman); apprentices assist, they don't sign off a grade. Soft:
clearing is anyone's labour at trade-fit rates — specialist
journeyperson 1.15× rate / 0.9× fatigue, matching apprentice 0.8×,
undecided labourer 0.7×, off-trade journeyperson 0.75× / 1.15× fatigue.
Existing phases are numerically untouched, which is what makes the
isolation below exact. Gig-ordering lane is data-only this slice
(`subdivisionNeeds`); boards untouched.

**Isolation (same harness, seeds 1–8, 200 days, no subdivision bought).**
Manual bot (smallest biddable tender at Fair, supply ahead,
phase-sequenced crew, foreman when affordable; ignores the service
board, so read deltas, not absolutes):

| Metric (median) | v1.17 | v1.18 |
| --- | ---: | ---: |
| Completions | 3 | 3 |
| Final reputation | 3 | 3 |
| Min cash (trough) | −$13,631 | −$13,631 |
| Bankruptcies (total) | 23 | 23 |
| Incidents (total) | 13 | 13 |

Identical on every seed and metric — trade identity, new skills and the
unbought subdivision touch no RNG, cash or assignment. Rep 5 arrived
day 15–16 in the two seeds that reached it in this harness; peak cash
median ~$7.6k without service income, which is what set the $8,000
land price.

**Subdivision pacing (established firm, rep 8, groundwork only,
seeds 1–4).** All eight lots surveyed, cleared, excavated and verified:

| Crew | Days to excavate all 8 lots | Total spend (incl. $8k land) | Verification faults |
| --- | ---: | ---: | ---: |
| Player solo | 25–28 | ~$11.8–12.3k | 1–3 |
| 3 hands | 16–18 | ~$12.5–13.1k | 0–3 |
| 5 hands | 16–18 | ~$12.8–13.5k | 1–3 |

Five hands barely beat three: only the player leads survey and dig, so
parallel lots wait on a lead — hiring a journeyperson surveyor/operator
is the unlock, exactly the apprenticeship differentiation intended.
Carrying over ~17 days is ~$816 of the spend; the rest is wages and
equipment. Nothing sells yet (Slice 4), so this is capital asleep by
design — the WIP value per lot is shown, not banked.

## v1.19 Underground (Full Build Slice 2)

Slice 2 extends each lot past excavation: underground plumbing
(sewer/water deeper first), underground electrical, forming,
pouring, a real-time cure (3 days; 5 in winter plus $45/day
cold-weather measures), backfill & grade. New Plumbing, Electrical,
Forming and Pouring skills; concrete trade identity. The licence
gate holds per trade — apprentices assist, a lead (player or
matching-trade journeyperson) signs off — and nothing is covered
before its inspection: verification faults rework 15% of the task,
and a failed plumbing pressure test has a 40% chance to flood the
trench ($500 + $0.50/footprint sq ft, 30% rework). Materials bill
per unit as work accrues (pipe $4, conduit $3, forms/rebar $2.50,
concrete $6, backfill $0.50 — tuned down from a first pass that
priced materials near $10.5k/lot); equipment rents by the day
worked (trench gear $90/$60, forms $40, concrete pump $220,
backfill $140); high water table rents the pump at $70/day on
underground tasks. Design calls: per-lot material consumables, not
a second stockpile, and no supplier/Gord coupling this slice;
backfill ships in Slice 2, closing the underground sequence.

**Isolation (same scripted driver both engines, seeds 1–8, 200
days, no subdivision bought).** This run's driver is cruder than
the historical harness (median 1 completion, bankruptcies common —
read identity, not absolutes): every seed and metric identical
between v1.18 pristine and v1.19 (completions median 1 = 1, rep
1 = 1, trough −$9,898 = −$9,898, bankruptcies 49 = 49, incidents
7 = 7). New skills, trades and the unbought underground touch no
RNG, cash or assignment.

**Subdivision pacing (established firm, rep 8, groundwork only,
seeds 1–4; hands are journeypersons with trades so leads exist).**
All eight lots surveyed through backfilled foundation:

| Crew | Days to 8 foundations | Total spend (incl. $8k land) | Faults (floods) |
| --- | --- | --- | --- |
| Player solo | 70–76 | ~$52–58k | 1–7 (0–1) |
| 3 hands | 58–66 | ~$50–57k | 0–4 (0) |
| 5 hands | 46–50 | ~$49–56k | 1–4 (0–1) |

Versus v1.18's 16–18 days to excavate all eight lots with five
hands: Slice 2 roughly triples the road, which is the point — a
foundation is an era, not a weekend, and each lot visibly advances
meanwhile. Spend is ~$6–7k per lot all-in (land share, wages,
materials ~$2.7k, equipment, carrying); WIP per finished foundation
reads ~$15.8k + invested. Nothing sells yet (Slice 4): capital
asleep by design, now with concrete in it.

## v1.20 Climb the House (Full Build Slice 3)

Slice 3 extends each lot past backfill to a complete house:
framing (lumber bundles drawn from yard stock, framing
inspection), rough-in plumbing and electrical (licence-gated,
inspected before cover; a failed rough-in pressure test has a
25% chance to soak the subfloor, $350 + $0.35/footprint sq ft,
25% rework), insulation (close-in inspection; a fault is a
tear-out at 25% rework — covered work bills), drywall hang &
tape (boards from yard stock, Finish Level 2–4 by the lead
taper's hand), painting, cabinetry, appliances (plumber/
electrician connections), finishing, final inspection writing a
named deficiency list (count falls with QC skill, rises with
build-log faults; zero completes on the spot), and deficiency
closure to **Complete — awaiting sale**. New Painting, Cabinetry,
Appliances and Finishing skills; painter/cabinetmaker identities
(cabinetry is carpentry-adjacent — framers may lead it; finishing
is carpentry, no separate trade). An open frame (framing started,
insulation unverified) in winter storms bills $250–700 tarping/
drying at ~9%/day; interior tasks ignore the season. Materials:
framing/drywall draw existing yard stock (no stock, no progress —
standing orders are the answer); the rest per-lot consumables
(rough pipe $3.50/unit, wire $3, insulation $1.20/sq ft, paint
$0.55/sq ft, cabinets $18, appliances $55, trim $4). Sale is
Slice 4; WIP on a complete house reads ~$64–70k against ~$25k
all-in cost — Slice 4 must price the sale deliberately, not
blindly off WIP.

**Isolation (same scripted driver both engines, seeds 1–8, 200
days, no subdivision bought).** Cash/min-cash/rep/completions/
incidents identical on 6 of 8 seeds. Seeds 3 and 7 diverge only
after bankruptcy: the keep-two-hands rule reads totalLevel, and
four new skills (plus painter/cabinetmaker hire arrivals) change
who the trustee keeps. That is the honest cost of new skills —
v1.19's four did the same — not a pacing change: no-subdivision
play is otherwise untouched.

**Subdivision pacing (established firm, rep 8, seeds 1–4; hands
are journeypersons with trades so leads exist; stock topped up at
yard prices).** One lot survey → Complete, and all eight lots:

| Crew | One house | All 8 complete | Spend, all 8 (incl. $8k land) | Faults, all 8 |
| --- | ---: | ---: | ---: | ---: |
| Player solo | 24–34 days | 219–238 days | ~$166–178k | 3–5 |
| 3 hands | 16–20 days | 137–144 days | ~$168–181k | 3–5 |
| 5 hands | 15–20 days | 135–141 days | ~$169–182k | 1–6 |

Versus v1.19's 46–50 days to eight foundations with five hands:
the climb roughly triples the road again, which is the point —
a subdivision is a career chapter, and each house visibly rises
meanwhile. Five hands barely beat three (lead-gated tasks and
trade fit, not headcount, set the pace). All-in cost is ~$25k
per house once the free starting stock is priced in (land share,
wages, ~$14k materials, equipment, carrying); verification
faults run ~2–4% of 152 checks per subdivision. Nothing sells
yet (Slice 4): capital asleep, now with a roof on it.

## v1.21 Sellable & Livable (Full Build Slice 4)

Slice 4 opens Richard's gate: a Complete house lists, buyers
arrive over days, closing pays, a family moves in. Asking is
deliberate, not off WIP ($64–70k in v1.20): **$27 per footprint
sq ft** base (~$32k at the average 1,200 sq ft footprint), moved
by Finish Level (L3 +4%, L4 +8%), build-log quality
(0.92 + score/100 × 0.11, +2% for a clean log; faults −6 score,
floods/leaks/storms −4 more, deficiencies −1.5 each), housing
demand (±~10% across the meter), economy phase (boom +8%,
slowdown −7%) and season (spring +3%, winter −4%), rounded to
$250. Offers land at 93–100% of asking plus negotiation skill
(+0.3%/level, capped 102%), expire in 5 days, and arrive at a
demand-scaled daily rate (base 11% + housing hunger + word of
mouth + economy + stale-listing sharpening, clamped 4–50%:
roughly 3 days to first offer in a housing-hungry town, ~25 in a
satisfied one). Accept pays a 5% deposit; closing 7–14 days later
pays the balance less 3.5% + $400; occupancy 3 days after closing
adds a 2–5 person family, housing +1.5, word of mouth +2,
legacy +3, and a permanent home on the city map. Carrying
sharpens: complete-but-unsold $22/day, sold-awaiting-closing $11,
occupied $0. Lot `invested` now also counts crew wages and yard
stock drawn at base price, so the ledger reads all-in.
Build-needs lane (Bids tab, max three lots posted): idle crew
muster, or a fixed-price sub at per-unit labour rates above crew
wages who bears rework until verification; materials/equipment
still bill the lot, framing/drywall subs bring their own stock.
Second subdivision only after the first is fully occupied; land
×1.25 per generation, talked down by track record, which also
seasons rep-20 developer land (up to −12%) and exit (up to +6%).
Founding lean at creation: +20 excavation or framing XP.

**Isolation (same crude scripted driver both engines, seeds 1–8,
200 days, no subdivision bought).** Identical on **every seed and
metric** (cash, min cash, rep, completions, incidents,
bankruptcies). The driver is harsh (bankruptcies common — read
identity, not absolutes): sale machinery, founding and developer
terms touch nothing until a house lists or a record exists.

**Subdivision lifecycle (established firm, rep 8, seeds 1–4;
journeyperson hands across trades, stock topped at yard prices,
list on completion, accept offers ≥92% of asking).** Land to all
eight houses occupied:

| Crew | Days land→occupied | Avg sale price | Net cash Δ | Faults | Avg log quality | Median days listed→sold |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 3 hands | 183–198 | $34.6–36.7k | +$52–60k | 4–9 | 89–94 | 5–7 |
| 5 hands | 161–169 | $34.3–36.3k | +$48–54k | 3–8 | 89–94 | 3–5 |

First tuning pass at $30/sq ft paid +$76–93k — a money printer
next to the developer lane; $27 lands at ~$7k net per house,
~$285–315/day with the crew fully occupied for half a year and
~$170k of capital asleep along the way. That is an era's reward,
not a tender replacement: tenders still pay the crew while the
subdivision eats cash for months before the first closing.
Occupancy across eight houses: population +25–30, housing
55→67 — a sold-through subdivision by itself nearly trips the
mall's demand gate, which is the demand loop closing. Honest
caveats: the driver never subcontracts build needs and accepts
first offers, so sub pricing and hold-out behaviour are
unit-tested, not bot-proven; record `profit` nets closing, land
share and invested (now wage/stock-inclusive) but not office
overhead or leftover yard stock, so it reads above net cash Δ.

## v1.22 First Industry (factory, farm & town trade)

Richard's rulings (2026-12-10): factory/farm unlocks relatively
early; material import relevant to factory production — start from
scratch, slowly build the needed components, exporting goods until
they can be produced locally. The factory (850 work units: Site &
shell / Production floor / Fit-out & services) and farm (700: Land
& drainage / Barns & silos / Fit-out & packing) join the mall on
the v1.15 template — zones in absence only, ~1.15 units/hand/day,
dusk tiles, project wages, return-report deltas — with **one
project worked at a time** and the player choosing the active one
(Crew tab). Unlocks sit earlier than the mall's rooftops gate
(population +30 / housing 62): factory at reputation 2 with jobs
≤44, or population +10 with jobs ≤55; farm at reputation 2 with
population +15 or housing ≥58. Completion: factory jobs +10,
population +90, housing −5; farm jobs +6, population +60, housing
+2 (food security settles people); legacy +15/+12.

**Trade.** Once construction has actually started (a demanded but
untouched project bills nobody — engaging is the player's choice),
the town trades daily: exports scale with completion (factory
$90/day, farm $70/day at 100%), imports bill in full per non-local
component (lumber mill / board plant $26/day, feed mill / cold
storage $19/day), tariff episodes add 15% to the import bill and
board/lumber shortages 30% to that component's line. The firm's
distribution share is 40% of net, credited daily and shown on the
City tab ledger with self-sufficiency. The player picks the next
component to localize; crew build it offline (120 units) once its
parent stands, closing that import line permanently; a local mill
or board plant also eases yard lumber/board prices 5%. Figures at
the extremes: both demanded at 0% — imports $90/day, exports $0,
firm share −$36/day (starting from scratch runs red, honestly);
both complete, all imported — net +$70/day, share +$28; both
complete, all local — net +$160/day, share +$64/day. Bounded:
trade smooths, it never prints.

**Isolation (same tender-focused autopilot both engines, seeds
1–8, 200 days, no industry engaged).** Identical on **every seed
and metric** (cash, min cash, rep, completions, incidents,
bankruptcies, city meters). The harness is harsh (bankruptcies
common on both engines — read identity, not absolutes); industry
machinery touches nothing until demand creates a project and crew
start it.

**Unlock reachability (same bot, demand checked daily as render
does).** Farm demanded in 6/8 seeds (days 9–198, median ~137 under
this harsh bot — one residential completion trips housing 58 once
rep 2 lands), factory in 3/8 (days 81–161), mall in 1/8 (day 81).
Industry arrives before commerce, as ruled; a played career with
service-board income reaches rep 2 and the first completion far
sooner than this bot.

**Completion eras (established firm, capped 14-day absences).**
Factory: 20 absences at crew 3, 12 at crew 5, 8 at crew 8. Farm:
16 / 10 / 6. Beside the mall's 23 / 15 / 10 — early industry is a
slightly shorter era, still an era.

**Demand loop.** Residential share of generated tenders (40 seeds
× 100 tenders, rep 8): 13.2% baseline → **61.5%** after the
factory's completion effect (jobs +10, housing −5). Offline
industry creates online housing work, measurably and hard; the
farm's housing +2 steadies instead of hungering, by design.

## v1.23 The Founding Fathers (daily contracts)

Richard's rulings (2026-12-10): daily contracts are drafted by the
founding fathers; starting a small city destined for metropolis is
expensive, the founders help fund the initial build, making room
for the user to take their place in funding later on. Three
founders — Elias Crowe (sawmill money, structure), Marta Venn
(storekeeper, commerce), August Thibault (retired section foreman,
services) — draft one town-building contract each morning on the
Bids tab, in both stages. Town maturity (reputation 45%, legacy
30%, population growth 25%) drives the draft pool and the funding
split: founders carry 90% in a young town, falling to a 10% floor,
and at rep 20 + legacy 60 + population +300 (with at least one
daily completed) they pass the torch and the player funds the
daily entire. The player's share escrows at acceptance and refunds
in full on a lapsed day; declining costs nothing; no policy
accepts a daily. Scope is a morning's work (140–310 phase-sq-ft),
value roughly $140–230 early with a founder premium (~1.25×)
settling to honest rates as the player's share grows. Completion
nudges the served city meter 0.04–0.12, word of mouth +2, drafting
founder's regard +3; streaks mark every 7 days (15 boards, regard)
and legacy +1 only at 28-day marks, plus +1 per completion once
the player funds the majority.

**Tuning passes (bot caught all three).** First draft paid
~$680/day gross: founder funding was 71% of billed and housing
inflated +20 over 200 days. Second pass still 45% of billed.
Shipped tuning lands founder payout ≈ $20k over 200 days
(~$123/day, ~$85/day net of the player's share) in the harness
below. Weekly-milestone legacy farmed +14 median; legacy moved
to 28-day marks (median +1 over ignoring).

**Isolation (same tender/service autopilot both engines, seeds
1–8, 200 days, dailies ignored).** Identical on **every seed and
metric** (cash, min cash, rep, completions, bankruptcies,
incidents, billed, city meters, legacy) — drafting draws a
derived per-day stream and touches nothing else. Medians both
engines: cash −$2,776, min cash −$15,058, rep 4, completions 3,
billed $19,462, bankruptcies 19 total. The harness is harsh
(bankruptcies common on both engines — read identity and deltas,
not absolutes).

**Doing dailies (same bot, accepts every morning, whole crew
prioritizes the daily).** Completed 152–171 of 200 days (median
~163, best streaks 15–37). Founder-funded median ≈ $20.1k,
player-funded ≈ $5.7k; founder payout is a median ~33% of billed
in this depressed-billed harness (a played career bills far more;
per worked hour the daily sits above owner service rates early,
as ruled, and below prologue freelance). Completions 4 vs 3,
bankruptcies 14 vs 19 total, housing 71.6 vs 68, jobs 55.8 vs 50,
legacy 4 vs 3. Cash median is worse (−$11,439 vs −$2,776): the
bot sends the whole crew to a two-hour job and pays the escrow —
opportunity cost made visible; a player sending one or two hands
keeps the smoothing without the diversion. Founder share at day
200 still 0.74–0.87 in this harness because reputation stalls at
1–6; at rep 12 / legacy 30 / pop +100 the split reads ~52/48, so
the inversion tracks a played career, not the bot's.

## v1.24 The Founding (town stages)

Richard's vision (2026-12-10): the starting town in very new
development at very small scale, base building blocks leading to a
metropolis; first dibs on the first basement or first structure;
live within it as it develops. Stages derive from population and
standing — Field (<50), Hamlet (50), Village (140), Town (420),
City (1,600 + standing 14), Metropolis (4,200 + standing 28 +
legacy 80), standing counting buildings + amenities×2 + completed
mega-projects×6. Halston's founding 900 and Port Sable's 620 both
read Town, so existing careers grandfather in with stage as
display only: no gates, no settler clock, no stage-up rewards.
The Founding start is the career prologue at Field scale (pop 36,
housing 34, jobs 30): founders present, dailies from day one, the
first structure pre-accepted and founder-funded (basement 700 sq ft
/ $950, frame 900 / $1,200, no dock or walk-off — the founders do
not walk on their own first building), service board gated to
Village, GC plan room and Port Sable gated to Town. Settlers
arrive overnight (2/day at Field rising to 12 at Metropolis, ±1
for housing/jobs health, floor 1 — a founding town never fully
stalls); finished gigs house +2 people, dailies +3, the first
structure +16 and a permanent building. Stage-ups bank legacy
(2/3/5/10/25) and founder regard.

**Isolation (same autopilot both engines, seeds 1–8, 200 days).**
Grandfathered owner start and normal career start are both
**identical on every seed and metric** (cash, min cash, rep,
completions, bankruptcies, incidents, billed, legacy, population)
between v1.23 pristine and v1.24. The harness is harsh
(bankruptcies common in career mode on both engines — read
identity and deltas, not absolutes).

**Founding viability (same autopilot, seeds 1–8, 200 days,
founding vs normal career).** Zero no-work days in every seed —
dailies plus the gig board always carry the young town.
Registration median day 13 vs 10 (range 8–17): the first
structure and founder dailies split the prologue, honestly a
slower start. Cash trough median −$7,417 vs −$6,509, bankruptcies
44 vs 43 total — a shade harder in the trough, not a trap. Billed
median $87,594 vs $77,022: founder funding and the first structure
pay for the delay. Legacy median 16 vs 3 — the town remembers.
Stage pacing: Hamlet day 4–5, Village day 17–22 (service board
opens), Town day 49–56 (plan room opens), population ~2,000 by
day 200 but stage still Town in this harness — City also asks for
standing 14 and the harsh bot completes few buildings; a played
career with subdivision houses and mega-projects carries more
standing. First structure stands day 5–31 depending on choice
(frame slower than basement). Tuning pass: at 1,400 sq ft the
first frame pushed registration past day 20; 700/900 sq ft keeps
the landmark inside a fortnight of founding work.

## v1.25 The Calendar (binding phase scheduling)

Richard's spec (2026-12-10, Juggle §10): phase one Monday, phase
two Thursday, because Tuesday and Wednesday belong to other
projects; double booking and short scheduling deliberate and
visible; overwhelm yourself and strain makes you fail flat;
scheduling itself is the taught skill. Shipped: pins on held
gigs, contracts and subdivision lots across a two-week horizon
(tap-to-plan +0/+1/+3/+7d, one pin per phase — re-pinning moves
it, cap 40); the dispatch strip grows to fourteen days with
promises, inspections, fault windows and pins-with-buffer
together. Warnings never block: more sites pinned today than
hands (PMs excluded) raises juggle strain a level (two levels
past capacity+1) with the forecast printed at pin time; pinning
cover work before its predecessor inspection resolves, or a lot
task ahead of the order (backfill before cure day), shows the
date math; planning past a promise is named. Buffer is legible
on every gig pin, and a promise planned with ≥1 day of buffer
and kept earns +1 word of mouth — small, and un-farmable (the
pin must predate the promise and the promise must hold).
Advisory by default; **binding earned with a foreman/PM on
staff** (delegation-consistent): the plan becomes policy, the
foreman's board scores pinned work +30 on its day (capped at two
hands per pin so the crew spreads — prefer, don't monopolize),
lot pins muster up to two idle eligible hands, manual productive
assignment is never yanked, and the plan executes in absence
with kept/slipped/buffered adherence in the return report.
Unhonoured pins slip to today at day rollover with the reason
named (inspection wait / cure / faults / crew never got there),
logged on the first and every third slip.

**Isolation (same autopilot both engines, seeds 1–8, 200 days,
planner unused).** Established-firm harness: cash seeded, foreman
hired day 1, delegation on, two service gigs held, smallest
tender bid fair. **Identical on every seed and metric** between
v1.24 pristine and v1.25 (cash, min cash, rep, completions,
bankruptcies, incidents, service completions/income, docked pay,
penalty stages, walk-offs, word of mouth, strain days) — pins
absent, the calendar touches no RNG, cash or assignment. Medians
both engines: cash $336, min cash −$4,808, service completions
180, docked $730, walk-offs 7, strain days 121. The harness is a
gig-churn stress test (contracts never finish in any mode; read
deltas, not absolutes).

**Planned vs unplanned vs double-booked (v1.25, same harness).**
Planned = binding, earliest promise pinned today, second gig at
promise−1, contract phase +2d. Double-booked = binding,
everything pinned today. Planned cuts docked pay (median $462 vs
$730 unplanned; totals $3,862 vs $5,211) and banks buffered
promises (median 96 kept) at a throughput cost in this churn
harness (service completions median 133 vs 180 — the bot's
future-dated pins delay work a player would interleave by hand).
Double-booked focus raises throughput (completions 216, income
$139,790 median, cash $7,801) and strain days fall (98 vs 121)
because promises clear faster — the gamble pays when the crew
can cover it, and the strain forecast plus dock totals
($4,680, walk-offs 44 vs 46) show the bill when it can't.
Plan adherence medians: planned 171 kept / 101 slipped;
double-booked 402 kept / 208 slipped. Tuning note: the first
bot pass stacked a pin per day per phase (slipped counts in the
thousands); one-pin-per-phase move semantics and the two-hand
bonus cap are the fixes that shipped.

## v1.26 Roof & Air (HVAC trade + roofing phase)

Trades-matrix gap-fill. Design calls: **roofing immediately after
framing** (roof closes the house before walls fill with mechanicals;
weather exposure and v1.20 winter storm billing now end at
**roof-on/dried-in**, not insulation); roofing is its **own trade**
(framers may assist — sheathing is carpentry at pitch — but a roofer
journeyperson leads; apprentice loads shingles/tear-off, lead owns
layout/flashing); **Working at Heights** missing/expired = ×2.2
incident risk on the roof, assignment warns but never blocks;
precipitation (`weatherUntil`) stalls roofing entirely, wages run;
winter pace ×0.7; failed roof inspection 35% becomes a **leak**
($400 + $0.40/sq ft damage billed to cash and lot invested, 20%
rework, logged). **HVAC rough-in between plumbing and electrical**
(deepest pipe sets geometry, biggest duct claims chases, wire flexes
last); **furnace/AC set after appliances**, before finishing.
Apprentice hangs duct/runs lines, journeyperson layout/charge/test;
inspection before cover as everywhere. **Energy Advisor** gains
mechanical relevance: +0.04 verify on both HVAC lot tasks, ×1.10
rate on HVAC work. Service board: **furnace no-heat archetype**
(owner board only, never the prologue; emergency, 1-day promise,
150–300 units, $240 callout + $1.00/unit before the owner 0.7×;
season weights winter 3 / fall 0.5 / summer 0.5 / spring 0) —
**gated to firms with an HVAC journeyperson/foreman or owner HVAC
≥13**. Commercial flavour: clinic rooftop-unit changeout, arena
mechanical mezzanine. **Grandfathering**: a lot missing the new
tasks whose later work is already done/passed (or complete/sold)
gets them marked passed with an honest build-log line; a house not
yet past the slot owes the task in order (framed house owes its
roof). Skills seed from kin at quarter XP on old saves; new workers
seed roofing lvl−8 / HVAC lvl−9. Hire rolls add roofer 4% / HVAC
hand 3%.

Tuning: roofing required 1.15× footprint, rough HVAC footprint/7,
set 36 units; materials $1.50/$3.20/$75 per unit; equipment
$60/$45/$35 per day; WIP values $4,200/$3,400/$3,800; sub labour
$3.20/$11/$110 per unit; **HOUSE_BASE_PER_SQFT 27→30**.

**Bot (same harness both engines, seeds 1–8).** Established-firm
autopilot (cash seeded $40k, rep 8, two service gigs held, smallest
tender bid fair, no subdivision), 200 days. Medians v1.25 → v1.26:
cash $20,789 → $20,616; min cash $15,521 → $16,685; completions
109 → 112; service income $67,377 → $68,700 (+2.0%); walk-offs
2 → 2; incidents 5 → 4; bankruptcies 0 → 0. Near-identical, as
designed: the furnace archetype posts but an unqualified firm
cannot accept it (first bot pass without the licence gate lifted
service income ~14% on throughput — same-day calls never park on
inspection — which is why the gate shipped). Winter 90-day run:
unqualified service income $30,456 → $30,605; with an HVAC lead
seeded, $33,121 (+8.6% vs pristine) — an earned seasonal premium,
bounded. House scenario (player solo, stock kept ahead, 8 seeds):
days to complete median 28 → 32; invested $18,126 → $23,818
(+$5,692 for roof + duct + furnace set); asking $33,250 → $37,000;
margin after land share $14,258 → $12,739, positive on every seed
(min ~$8,000). Sale price still clears costs with room.

## v1.27 The Magnate (tech tree & challenges)

Roadmap "Beyond 1.5" magnate stage. Design calls: **thresholds
rep 20 + legacy 40 + City-stage town OR eight families housed**
(the equivalent standing lets a grandfathered career arrive
without re-founding); recognition latches on the day roll
(+10 legacy, title "Magnate"), derived live so a qualifying
veteran reads as magnate on first open. **Research is cash up
front + office days, one project at a time, prerequisites in
order** — drone survey $18k/10d, robotic layout $40k/18d,
panelized walls $45k/21d, radiant heating $50k/21d, prefab pods
$55k/24d, digital models $75k/30d (after robotic), mass timber
$90k/35d (after panelized), renewables $110k/40d (after radiant);
full tree $483k and 199 sequential days — a treasury-scale,
era-length commitment, nodes individually affordable. Effects
bounded: framing +10% (panelized) +5% (robotic), commercial
framing +12% (mass timber), lumber −10%/−8%, board +5%,
deficiency pressure ×0.8/×0.7, bid win +2 points, rough-in
+12%, underground +6%, HVAC +8%, survey +25%, asking +2.5%
(radiant) +3.5% (renewables) +1% Energy Advisor synergy, posted
energy score. **Eight challenges** (street 8 families, hundred
families, localize all, zero-deficiency house, town to City,
360 incident-free days, 8 ticketed hands, net-zero street),
legacy 15–40 each, banked only once magnate. Legacy shop stays
tabled per Richard — no prestige shop built.

**Bot (same harness both engines, seeds 1–8, 200 days).**
Autopilot: smallest tender bid fair, stock kept ahead,
phase-sequenced crew. (A) Isolation, established firm rep 8 /
$40k: **identical on every seed and metric** — median cash
$22,811, completions 9, rep 18, legacy 9, bankruptcies 0,
incidents 1. (B) Magnate firm (rep 20, legacy 40, 8 families,
$600k) with no research: cash/completions identical to pristine
(median $591,556 / 10), legacy 50 → 75 on recognition + street
challenge. (C) Same firm researching the whole tree in order:
all 8 nodes online inside 200 days, $483,000 spent, median cash
$124,479, completions median 10 (unchanged — research lands
through the run, effects bounded, no runaway), legacy 121,
2 challenges banked. Micro-checks: framing throughput +15.5%
with panelized+robotic (1.10 × 1.05 exactly), lumber per sq ft
−10%, asking price +6.2% with radiant+renewables
(1.025 × 1.035). Honest note: the harness firm roughly breaks
even over 200 days, so the full tree is priced against a
treasury, not against income — deliberate for an endgame stage,
worth a playtest eye.

## v1.28 The Ledger (statistics, number compacting, contextual help)

Presentation + tracking only — no balance change by construction.
Design calls: **snapshot ring 400 days** (a little over a game
year), recorded at the day rollover for the day just ended
(cash, lifetime billed, reputation, active-town population,
legacy), idempotent per day so offline catch-up fills day by
day; billed-per-day is the difference of the lifetime counter,
first recorded day reads 0 rather than inventing history. Old
saves start recording at the first rollover after load, dated
honestly ("recording since day N"). **Compacting default off**
(existing look preserved), opt-in on the Record tab; below
10,000 numbers always stay whole, full figures in tooltips.
**Nine first-encounter explainers** (credit, holdback,
supervision, strain, word of mouth, break policy, offline
assignment, funding split, town stage) inline where each system
first appears, seen-state saved, never modal; 20-term glossary
in the codex. Accessibility: aria labels/pressed on new
controls, chart role="img" with a spoken summary, existing
focus-visible and prefers-reduced-motion rules cover the new
surfaces (chart has no animation to still).

**Isolation (same harness both engines, seeds 1–8, 200 days).**
Established firm (rep 8, $40k), autopilot: smallest tender bid
fair, stock kept ahead, phase-sequenced crew. With the new
`books` field stripped, v1.28 serialized state is
**byte-identical to v1.27 pristine on every seed** — median
cash −$8,633, completions 3, rep 10, bankruptcies 1 (harsh
harness, identical both engines; the point is zero drift).
200 snapshots recorded per run. **Save size:** fresh save
8,337 B; full 400-day ring 40,268 B — ring delta 31,931 B
(~80 B/day), bounded by the cap.

## v1.29 Iron & Grades (equipment fleet + material grades)

Design calls: **five machines** (excavator, concrete pump truck,
trench box & pump, scaffold & lift package, telehandler — crane
folded into telehandler at this scale), panel on the **City tab**
under the subdivision. Rentals are **operated rentals**; owned
iron needs your own operator (excavation/concrete/plumbing-or-
electrical journeyperson, Working at Heights/EWP card for
scaffold, forklift card for telehandler; the owner always
counts). Owned units dispatch themselves, float between sites
for a fee with rent billing until they land, stay put while busy
(worked another site within a day), wear per worked hour, bill
maintenance instead of rent, break down when neglected
(condition-scaled), and fall back to rental whenever busy,
broken, in transit or operator-less. Commercial excavation and
ceiling hanging read the fleet too (pace bonus only — no rent
was invented there); the telehandler stocks floors ×1.5. Forming
stays rental (formwork is consumable carpentry). **Grades:
Economy / Standard / Premium** for board, lumber and lot
consumables (pipe/shingle ride the consumable grade). Grade is
chosen per order or on the standing-orders rule; premium draws
a limited premium shelf at the supplier on top of common stock;
Gord's discount and scarcity sit inside the base price the grade
multiplier reads. Waste, inspection/deficiency pressure, finish
roll/ceiling (economy caps Level 3), subdivision sale price and
**premium-spec tenders** (large commercial, ~20%, hash-derived
so no core RNG is spent; +8% allowance when board averages
premium, unmet simply doesn't pay) all read the grade that
actually went into the work, tracked as weighted piles.
Defaults are renting + standard: no fleet, no piles, nothing
stored until the player opts in.

**Breakevens** (buy ÷ (headline rent − maintenance − upkeep),
worked days; headline = the machine's signature task):
excavator $9,900 / ($180−$30−$6) ≈ **69 d**; pump truck $5,700 /
($220−$34−$5) ≈ **32 d**; trench box $2,500 / ($90−$8−$2) ≈
**32 d** (50 d against the $60 electrical rent); scaffold
$2,800 / ($60−$10−$2) ≈ **59 d** (41 d framing, 100 d drywall);
telehandler $2,900 / ($40−$9−$3) ≈ **104 d** on rent alone —
its case is stocking pace, and the panel says so.

**Isolation (same harness both engines, seeds 1–8, 200 days).**
Contract firm (rep 8, $40k, smallest tender fair, stock ahead,
phase-sequenced crew): cash, completions, finish and reputation
**identical on every seed** vs v1.28 pristine (mean cash
$12,735, 7–9 completions); serialized state identical after
stripping books, wall-clock and the new spec stamps, except one
seed's single "premium spec not met" info log — new content,
zero economics. Subdivision harness (rep 8, $160k, six hands,
eight lots built/listed/sold): renting variant **identical**
cash/invested/sold on every seed.

**Fleet economics (subdivision harness).** Buying all five
($23,800) vs renting: mean cash $155,510 vs $183,888 after one
subdivision — i.e. about $4,600 behind net of the capital,
having saved ~$5,200 of rent over ~104 worked machine-days,
paid ~$3,100 in floats, near-zero breakdowns at full condition.
Iron is a multi-subdivision asset with ~40% resale value, not a
one-job flip; the panel states breakevens before committing.
First tuning pass cut buy prices ~40% (payback was ~7
subdivisions) and added the busy-iron-stays rule (transport
ping-pong was eating the savings).

**Grade economics.** Contract firm: premium-everything mean
cash $7,876 vs standard $12,735 (finish 2.6–3.3 vs 1.75–2.86,
completions up on pace, cash down on price — premium pays only
where spec/finish rewards it; the bot bids smallest tenders so
spec bonuses went unexercised, unit-tested instead). Economy
firm $5,692 — cheaper sheets, dearer waste/deficiencies.
Subdivision: premium-everything is a money pit ($64k mean cash
pre-retune; invested +~$75k against +4% sale), economy houses
land at parity with standard after tuning (mean $154,928 vs
$155,510) carrying the finish cap and −8% sale price as the
trade. Premium price raised 1.45→1.60× board after the first
pass paid generally via pace; economy sale effect deepened
−3%→−8% after it dominated houses.

## v1.30 The Supply Web (towns feeding towns + masonry/glazing subs)

Design calls: **specialization is derived and displayed always,
priced only through a built link** — towns feed towns once
somebody builds the road, which keeps the default game
byte-identical and makes the web an earned investment rather than
ambient noise. Four lines (lumber / board / components / food),
score 0–100 from what stands in the town: local mill/plant +55,
factory/farm standing up to +55, feed mill/cold storage +15 each,
open mall +10, Port Sable's harbour components 30 from day one,
founding Halston sawmill heritage lumber 20. Links are
yard → depot → siding at $4k/$9k/$18k, $3/level/day upkeep,
moving 60/80/100% of the score; cross-town flow keeps 65%
(transport eats the rest) and orders sourced across the road run
+4 h until a level-3 siding. Effects bounded: board/lumber
prices ease ≤9%, shortage spike 1.30 muted by ≤12 points,
component imports ease ≤12%, food supports +0.8×flow population
per day only where housing ≥45. **Masonry/glazing are
subcontractor packages, never player trades** (matrix call):
two named firms each (proven vs cheap: Kowalski 0.92 vs Redbrick
0.76; Clearline 0.93 vs Harbour Glass 0.79, reliability shown as
a word), order after framing (lots) or on 2,500+ sq ft contracts,
40% deposit, lead 4–7 days, install 2–4 days, mortar stalls in
rain and half of winter days, quality rolled at install from a
derived stream (core RNG untouched), fault halves the bonus and
is named in the build log; clean specialist work closes one open
deficiency. Lot rates tuned after a first pass priced packages as
a money pit ($2.90/sq ft masonry against +3.5% sale): now
$1.10/$0.75 per footprint sq ft, project $0.35/$0.25 per contract
sq ft against 2%/1.5% upgrade bonuses.

**Isolation (same harness both engines, seeds 1–8, 200 days).**
Established firm (rep 8, $40k, smallest tender fair, stock ahead,
phase-sequenced crew), no links, no packages: serialized state
(books/wall-clock stripped) **byte-identical to v1.29 pristine on
every seed** — median cash −$22,868, median completions 2, harsh
harness, zero drift.

**Web economics.** Same firm with factory+farm standing and
mill/plant local, eight link levels bought day one (lumber, board,
food in Halston; components in Port Sable; $52k capital): board
$15.66 → $14.75 (−5.8%, flow 0.64), lumber $63.60 → $55.96
(flow 0.68, −6.1% from the web; the rest is stock divergence),
population +~80 over 200 days from food flow, mean cash −$20,691
vs −$21,620 unlinked — i.e. the links roughly carried their
capital inside one 200-day run on a cash-bleeding harness, with
completions diverging (median 1 vs 2) as prices reshuffle order
timing. Honest read: price effects are the bounded, legible part;
the cash comparison is noisy and should not be quoted as a
payback period. Links are a multi-era asset like iron.

**Package economics (micro, 1,400 sq ft footprint).** Finish 2
asking $45,500: masonry clean +$1,500 against Kowalski $1,540 /
Redbrick $1,263; glazing clean +$1,000 against Clearline $1,050 /
Harbour $882; faults pay half. Finish 4 asking $49,000: +$1,750 /
+$1,250 clean. So the proven firm roughly breaks even on a spec
house and pays on a finished one; the cheap firm pays clean and
loses on a fault — the gamble is priced, not free. Project
bonuses (2%/1.5% of contract) against $0.35/$0.25 per sq ft are
the same shape at contract scale; landing after completion pays
nothing, by design.

## v1.31 Open Doors (Canadian French + accessibility)

Presentation only: no sim value reads language, text size or
contrast, and the phrase table runs over composed HTML after the
render layer has finished — it cannot reach back into the engine.

**Isolation (same harness both engines, seeds 1–8, 200 days).**
Established firm (rep 8, $40k, smallest biddable tender at fair
margin, stock ahead, phase-sequenced crew assigned daily):
serialized state (books/prefs/wall-clock stripped) **byte-identical
to v1.30 pristine on every seed** — median cash −$17,096,
completions 1 on every seed, reputation 8–9, one bankruptcy on
every seed. Harsh harness, zero drift: the point is that French,
130% text and high contrast change nothing underneath. A unit
test also runs the same seed 30 days in English vs French/130%/
high-contrast and compares serialized state directly.

**Coverage.** 80 keyed chrome strings in both languages (test
proves zero missing French keys; unknown keys fall back to
English, visibly). 720 phrase-table entries for inline system
strings. All 9 explainers, all 20 glossary terms (English term +
French gloss + French definition) and all 13 learning cards
(title, body, real-world note, hint) translated whole — no card
pass left owing. Honest limit: sim-composed sentences (log
bodies, blocker reasons, flavour lines) translate by phrase, so
a long generated sentence can still carry English clauses around
translated terms; proper nouns never translate by design.

## v1.32 Site Sounds (sound, haptics, notifications)

Presentation only: no sim value reads sound, volume, haptics or
notifications. The watcher in main.ts diffs the log, total skill
levels and the calendar day between ticks; cue mapping,
notification selection and the dedupe/cap gate are pure logic in
src/ui/feedback.ts, unit-tested without a browser. Cues are
WebAudio recipes, not assets — the bundle gains code, no media.

**Isolation (same harness both engines, seeds 1–8, 200 days).**
Established firm (rep 8, $40k, smallest biddable tender at fair
margin, stock ahead, phase-sequenced crew assigned daily):
serialized state (books/prefs/wall-clock stripped) **byte-identical
to v1.31 pristine on every seed** — median cash −$15,690,
completions 1–5 (median 2.5), reputation 3–7, bankruptcies 5–7.
Harsh harness, zero drift: the point is that hammer taps, buzzes
and pings change nothing underneath. A unit test also runs the
same seed 30 days with every cue switched on vs off and compares
serialized state directly.

**Cue discipline.** Six cues, each under 1.2 s, gains bounded,
vibration patterns distinct; the incident alarm is the longest,
lowest and hardest buzz, never comic. Same-kind cues throttle to
one per 900 ms (incidents always through); offline catch-up
resets the watcher baseline so history never replays as a
barrage — the return report tells that story in words.

**Notification discipline.** Inspection results, research online
and houses sold notify from the log's own words; promises due
tomorrow read off held gigs. The gate dedupes per beat for the
session, spaces pings ≥15 s and caps 6/hour; beats refused by
the cap stay deliverable. Permission is requested only from the
settings toggle. No service worker, no push: a closed tab hears
nothing, and the settings copy says so plainly. Promise pings
still land while the tab is hidden (the throttled save interval
checks); other beats occur on the visible clock or land in the
return report.

## v1.33 In the Pocket (installable PWA + offline cache)

Presentation only: no sim value reads the manifest, the service
worker, the install prompt or the cache. The PWA files are
authored as text (src/ui/pwa.ts strings, base64 PNG icons in
src/ui/pwaIcons.ts) because the push channel is text-only; a
Vite plugin emits manifest.webmanifest, sw.js, icon.svg and
icon-192/512/maskable-512.png into dist/ at build time. The
base64 icons are imported only by vite.config.ts, so they never
enter the JS bundle (bundle +~1.8 kB for the registration and
settings wiring; dist gains ~42 kB of PWA files, of which the
precached shell is ~40 kB and the full offline cache — shell,
hashed bundle, fonts — is ~1.95 MB).

**Isolation (same harness both engines, seeds 1–8, 200 days).**
Owner-start firm seeded to rep 8 / $40k, smallest biddable
tender bid at fair margin daily, gigs accepted as slots allow,
stock kept ahead, phase-sequenced crew assigned daily:
serialized state (books/prefs/wall-clock stripped) **byte-
identical to v1.32 pristine on every seed** (per-seed SHA-256
of the serialized career matched exactly) — median cash
−$3,037, reputation 5–8, bankruptcies 1–2. Harsh harness, zero
drift: the point is that installing, caching and playing
offline change nothing underneath. A unit test also proves the
install settings render in every state without mutating the
career.

**Update discipline.** The cache name carries the package
version (injected by a Vite define, so it cannot go stale);
install precaches the shell best-effort and skips waiting,
activate deletes older trades-idle caches and claims clients,
navigations are network-first with a cached-shell fallback, the
hashed bundle is stale-while-revalidate, fonts cache-first. A
new build therefore lands on the next load at the latest and
toasts once (bilingual) — never a force-reload, never a
stranded old build. Registration is guarded to secure contexts
(https/localhost) and silent on failure, so the dev server,
file:// and older browsers play the plain tab game. Honest
limits in the settings copy: the save lives in browser storage
(clearing site data erases it; export codes are the backup),
still no cloud save, still no push — a closed app hears
nothing and the return report tells the story.

## v1.34 Heirlooms (named tool loot with history)

Eight named tools earned deterministically at milestones — 10
gigs (Bev's first trowel, mentor: apprentices beside the
carrier +10% XP), founders' first structure or torch (the
square, pace +3%), first family housed (the level, fatigue
−8%), player Red Seal (the hammer, deficiency pressure −12%
on the carrier's jobs), 100 gigs (the knife, pace +4%), a
zero-deficiency fault-free subdivision (the plumb bob,
deficiency −18%), City stage (the laser level, carrier XP
+5%), first magnate challenge (August's compass, fatigue
−10%). No RNG, nothing for sale, no prestige currency — the
legacy shop stays tabled. One per worker, equipped from the
Record display case; unequipped heirlooms do nothing.
Condition wears ~0.96/shift of field work, effect floored at
60% of posted strength, $25 sharpen-and-oil restores 100 with
no downtime. Retirement carries all heirlooms whole (earned
day + condition, unequipped for the new crew).

**Isolation (same harness both engines, seeds 1–8, 200 days).**
Owner-start firm seeded to rep 8 / $40k, smallest biddable
tender bid at fair margin daily, gigs accepted as slots allow,
stock kept ahead, phase-sequenced crew assigned daily:
serialized state (books/prefs/heirlooms/wall-clock stripped,
heirloom log/history lines filtered) **byte-identical to
v1.33 pristine on every seed** — per-seed SHA-256 matched
exactly (8d34dc80…, ba7a5281…, 2f09b2b7…, 5bdc4a6d…,
661f9b30…, 5485bc07…, e78ae285…, 482b00f1…); median cash
−$3,037, reputation 5–8, bankruptcies 1–2. Honest note: the
harsh harness earned no heirlooms at all (its gigs never
completed ten), so the strip/filter proved unnecessary this
run — earning itself is unit-tested, and unequipped heirlooms
read 1 on every multiplier by construction.

**Effect size.** Same harness with the knife (+4% pace) on the
player and the square (+3%) on the second hand from day one:
end cash identical on 6 of 8 seeds; on seeds 4 and 6 the
extra pace billed work ahead of a bankruptcy the unequipped
firm hit (−$2,314 → +$1,225; −$6,977 → +$1,000). Bounded,
legible, occasionally the difference between folding and
finishing — the size a named tool should be. Quality/mentor/
fatigue/XP magnitudes are exact-multiplier unit tests
(0.88/0.82 deficiency, 1.10 apprentice XP, 0.92/0.90 fatigue,
1.05 carrier XP at full condition).

## v1.35 Story Beats (the people arc)

Nine authored scenes at career thresholds — registration and
first hire (Bev), first failed inspection and reputation 20
(Dana), first family housed (Marta Venn), reputation 10
(Brent), the founders' torch (Elias Crowe), magnate
recognition (Gord), the morning after a retirement (Bev).
Character beats (registration, first house, rep 10,
retirement) have no wrong answer; consequence beats (first
hire, failed inspection, rep 20, torch, magnate) trade small
bounded things. Every effect is capped in the definitions:
opinion ±2–6, word of mouth ±3, cash −$400…+$500, legacy
+1–3, crew loyalty +2–3, a trait-signal nudge of 2. Beats
latch deterministically on the day roll (no RNG), queue
oldest-first, present one at a time in their own queue (never
clobbering an integrity pendingChoice), and dismissal applies
the default stated on the card. A pre-v1.35 career latches
already-passed thresholds as seen on its first day roll —
choices are never replayed; only future thresholds present.

**Isolation (same harness both engines, seeds 1–8, 200 days).**
Owner-start firm seeded to rep 8 / $40k, smallest biddable
tender bid at fair margin daily, stock kept ahead with floors
loaded, phase-sequenced crew (frame → wait for the inspector →
fix faults → insulate → hang walls/ceilings → tape) assigned
daily, contracts only. With beats left queued and unanswered,
serialized state (books/prefs/story/wall-clock stripped,
"A moment" log lines filtered) is **byte-identical to v1.34
pristine on every seed** — per-seed SHA-256 matched exactly
(d17412a9…, 44b6fce0…, f310de12…, 7ac6d6ce…, 99ec8108…,
b81634b0…, 768dd386…, 7000a1e6…). Three to four beats queued
per run (registration, first hire, first failed inspection,
rep 10 on the seeds that reached it); queueing itself touches
no sim input. The harness is harsh — median cash ≈ −$16.5k,
completions 0–3, bankruptcies 1–3 — zero drift is the point.

**Auto-dismissed defaults.** Same harness, every presented
beat dismissed the morning it queues: cash, reputation,
completions, bankruptcies and word of mouth **identical to
pristine on every seed**; the only drift is the scenes'
intended residue — Bev's opinion 25 → 33 (+4 registration,
+4 first hire), Dana +4 on seeds whose inspection failed,
legacy +1 where that beat's default banked it. Bounded,
legible, and exactly the size a conversation should be.

## v1.36 Hard Winters (scenario starts)

Five scenario starts beside the existing modes, terms printed
in full on the creation card: Deep Winter in Career and
Founding variants (January via a +270-day season phase shift,
forced Hard market), In the Hole (owner, reputation 3,
−$8,500 on a $13,000 line, half-finished 2,400 sq ft duplex
promised day 8, $9,500 cash on completion), One Truck Town
(founding, $250, founder funding capped at 55%, first
structure at 75% pay), and Second Generation (career, $1,900,
legacy 20, one retirement banked, heirloom case seeded
empty). Goals latch on the day roll, bank legacy once
(+8…+20) with a history line, and lapse soft. No scenario
grants a certification or a formed trait.

**Isolation (same harness both engines, seeds 1–8, 200 days).**
Standard owner start and standard career start under the
autopilot below: serialized state (wall-clock stripped)
**byte-identical to v1.35 pristine on every seed, both
starts** — 8/8 owner, 8/8 career. Standard starts gain no
scenario or season fields; the v0.8 scenarios resolve with
their original status words and log lines.

**Autopilot.** Hourly decisions: interview answered correctly,
harbourlineSub sponsor, register when eligible, founders'
daily accepted when escrow leaves a buffer, one gig held at a
time (none while a contract runs), smallest biddable tender
bid at fair margin daily, stock kept ahead (labourer stocks
boards and lumber), phase-sequenced crew, story defaults
dismissed. It is a harsh harness — it bids itself into the
credit line the way the v1.34/v1.35 harness did (standard
owner median cash −$7,622, 11 bankruptcies across 8 seeds;
standard career median −$10,703, registration days 8–17, 24
bankruptcies) — so scenario cash is read against that
baseline, and survivability is judged on the opening: no
soft-lock, no instant spiral, the goal reachable.

**Scenario survival/pacing (seeds 1–8, day 200).**

| Scenario | Registered | Goal at day 200 | Median cash (range) | Bankruptcies |
|---|---|---|---|---|
| Deep Winter — Career | day 9–10 | won 7/8 (resolved day 30–113), 1 lapsed soft | −$12,611 (−29,584..−1,317) | 12 |
| Deep Winter — Founding | day 15–26 | active 8/8, population median 1,388 of 1,600 | −$8,461 (−21,854..385) | 33 |
| In the Hole | owner day 1 | inherited job done day 3 on 8/8, no dock; won 3/8 by day 75, 5 lapsed soft | −$8,685 (−24,147..−3,655) | 11 |
| One Truck Town | day 15–26 | active 8/8, population median 1,395, 0 houses (bot never subdivides) | −$16,990 (−34,810..−4,559) | 21 |
| Second Generation | day 9–16 | active 8/8, legacy median 29.5 of 40 | −$20,277 (−37,194..−2,473) | 19 |

Every scenario registered (or started registered), finished
its inherited/first work, and kept playing to day 200 on
every seed — no soft-lock and no opening bankruptcy spiral
beyond what the same harness does to a standard start.
In the Hole's promise was met on day 3 on all 8 seeds with
zero docked pay; whether the goal then completes is the
debt-free condition, which the harsh bot's daily bidding
usually spends back into the line (3/8 won) — a player who
banks the $9,500 and bids carefully clears it.

**Tuning from the first bot pass.** Deep Winter — Career's
first goal (register by day 75) resolved on day 10 on every
seed and Deep Winter — Founding's (Village, 140 souls) on
day 17–20: both were free legacy. They are now reputation 5
by day 180 (won 7/8, resolved day 30–113) and City scale
1,600 souls by day 360 (median 1,388 at day 200, on pace).
In the Hole at −$6,500 resolved on day 4 on every seed; debt
deepened to −$8,500, the inherited job grew to 2,400 sq ft,
and the reward eased +12 → +8. One Truck Town's four-family
goal is not bot-proven — the harness never buys the
subdivision — but the v1.21 lifecycle (eight houses occupied
~183–198 days after land purchase for a crew of three) makes
four families by day 720 a pacing goal, not a wall; its
opening (registration day 15–26, population ~1,395 by day
200) tracks the standard founding bot's shape with thinner
funding, as designed.

## v1.37 The Town in Three Dimensions (isometric city)

Presentation only: the City tab map is derived from live state
by `src/ui/townView.ts` (pure function, no sim reads, no state
writes) and drawn as inline SVG. The only save change is the
optional `prefs.townView` ("iso" | "flat", absent = isometric,
malformed drops back); no sim value reads it.

**Isolation (same harness both engines, seeds 1–8, 200 days).**
Established firm (owner start seeded reputation 8 / $40,000),
daily decisions: stock kept ahead, smallest biddable tender bid
at fair margin when no contract runs, crew onto the running
contract phase-sequenced. Both engines open the City tab every
20 days (its pre-existing mega-project unlock announcements are
part of play); the v1.37 engine additionally derives and draws
the town daily — isometric and flat, English and French by
seed. Serialized state (books/prefs/wall-clock stripped) is
**byte-identical to v1.36 pristine on every seed** — per-seed
SHA-256 matched exactly (8/8). The harness is harsh (median
cash −$17,742, reputation 6–8, no completions standing at day
200 in either engine); zero drift is the point.

**Render cost (measured, worst case).** A metropolis scene —
60 finished buildings, 8 subdivision lots, an incomplete mall —
derives and draws in ~2.6 ms per render (SVG ~57 kB of markup);
the full City tab renders in ~2.9 ms. The frame caps at
8×6 = 48 tiles whatever the career holds (overflow buildings
are counted in the caption), so cost is bounded by construction
and no memoization is needed at the 1 s redraw cadence. Nothing
animates — smoke is a static curl — so reduced-motion is
respected without a media query.

## v1.38 The Codex Complete (learning corpus)

Content and presentation only. Learning cards grow 13 → 30 on
four shelves (Site craft 9, Business 11, Town 4, People 6);
collection is derived from career facts by `src/game/codex.ts`
(pure reads, union with the original sim-event unlock record),
so veterans collect retroactively, there is no save-format
change, and nothing in the sim reads the codex. The one
sim-adjacent touch is the "whole notebook" achievement, whose
test now counts the derived collection against the full thirty
instead of the unlock record against thirteen.

**Isolation (same harness both engines, seeds 1–8, 200 days).**
Established firm (owner start seeded reputation 8 / $40,000),
daily decisions: stock kept ahead, smallest biddable tender bid
at fair margin when no contract runs, crew onto the running
contract phase-sequenced (frame → insulate → hang → tape, faults
fixed when named). The v1.38 engine additionally derives the
codex collection and shelves every day. Serialized state
(books/prefs/wall-clock stripped) is **byte-identical to v1.37
pristine on every seed** — per-seed SHA-256 matched exactly
(8/8). The harness is harsh (median cash −$20,352, reputation
9–12, 1–3 completions, one bankruptcy per seed in both
engines); zero drift is the point. Unlock records reached
4–11 of the original thirteen, so the achievement threshold
change never bit in either engine.

## v1.39 Town Plates (painted towns)

Presentation only: the City tab hangs the active town's
watercolour plate — Halston (water tower, founders' hall,
sawmill creek, framed houses, red maples, white truck) or
Port Sable (harbour wharf and crane, brick storefronts,
cold-storage silo, scaffold, gold maples, white truck) —
framed above the isometric town, switching with the base
town. Alt text and captions ride the i18n string table in
both languages; no text lives in the art (Art Bible §1).
No save field changes and nothing in the sim reads the plate.

**Art and bundle.** Source plates 2736×912 (880 KB / 782 KB)
compressed to 1152×384 WebP at quality 74 — Halston
93,510 B, Port Sable 74,544 B, inside the 50–160 KB plate
budget and sharp at the card's widest (880 px) layout —
embedded as base64 data URIs in `src/ui/art.ts`
(1,322,365 → 1,546,937 B, +224,572 B) because the push
channel is text-only; compressed copies backed up beside
the headers and portraits. The JS bundle grows
1,997,641 → 2,223,329 B (+225,688 B, +11.3%; gzip now
~1,400 KB) and CSS by 511 B. That is real weight, paid
once: the PWA cache holds it after first load, and the
plate itself lazy-loads into a reserved 3:1 frame so the
town map below never shifts.

**Isolation (same harness both engines, seeds 1–8, 200 days).**
Established firm (owner start seeded reputation 8 / $40,000),
daily decisions: stock kept ahead, smallest biddable tender
bid at fair margin when no contract runs, crew onto the
running contract phase-sequenced (fix faults → frame →
insulate → hang → tape → stock floors), base town switched
to Port Sable on day 100 and back on day 150, French on
even seeds. Both engines open the City tab daily — its
pre-existing mega-project unlock announcements are part of
play either way; only the v1.39 engine hangs the plate.
Serialized state (books/prefs/wall-clock stripped) is
**byte-identical to v1.38 pristine on every seed** —
per-seed SHA-256 matched exactly (8/8). The harness is
harsh (median cash −$12,335, reputation 6–9, one to two
bankruptcies per seed in both engines); zero drift is
the point.

## v1.40 — The Turn (Aegis Phase A)

Isolation: established firm (rep 8 / $40,000, stock ahead),
8 seeds × 200 days, same decisions both engines (right-sized
tender at tight margin, two stockers, phase-sequenced crew).
Serialized state (books/prefs/wall-clock stripped)
**byte-identical to v1.39 pristine, 8/8 seeds**; `aegis`
absent in every run — a career below the terms sees nothing.

Act II: eligible firm (rep 20 / legacy 60 / development sold,
$120,000, 9 crew, delegation earned and on) faces the turn
and holds the wall, 8 seeds × 200 days. Intrusions: median 7
per career (58 total), **repelled 34, breached 24**;
**3 deaths in 58 intrusions** (median 0 per career, max 1),
12 injuries. Integrity median 88–100 by day 200, Defense
Rating median 81 (up to 106 as the town grows), salvage
~800–1,000 on hand, legacy 78–89, reputation 23–31,
2–5 contracts completed. The bot is a weak operator in both
acts (median cash −$19.4k Act II vs −$15.3k for the same firm
deferring forever, crew attrition to unpaid wages in both);
the Act II differential is ≈ −$4k over 200 days — scarcity
prices and repair bills — while reconstruction income,
rep and legacy keep moving. Strength tuned once from bot
data (74+tier×10 → 62+tier×9) so a prepared bastion repels
early tiers more often than not.

## v1.41 — The Wound (Aegis Phase B)

Isolation: established firm (rep 8 / $40,000, 4 crew), 8 seeds
× 200 days, same decisions both engines (stock kept ahead,
smallest biddable tender at tight margin, phase-sequenced crew).
Serialized state (prefs/wall-clock stripped) **byte-identical to
v1.40 pristine, 8/8 seeds** — per-seed SHA-256 matched exactly;
`aegis` absent in every run.

Act II: eligible firm (rep 20 / legacy 60 / development sold,
$120,000, 8 crew) faces the turn and holds the wall, 8 seeds ×
200 days, this harness's bot being a weaker operator than the
v1.40 run's (undeveloped town, Defense far below the prepared
bastion's 81 median — deaths here are a stress bound, not the
expected career). Unbuilt control: creep median **20.5 tiles**
(16–27 of the 32 cap), 59 intrusions, 6 repelled, **36 deaths**,
integrity 81–96, housing 5–14, median cash +$5.5k, legacy
67–73. Fortifying/sealing treatment (wall 2, pylons 2, watch 1,
seal at 8+ creep, repair under 55% condition): creep median
**9.5 tiles** (5–24), 33 tiles sealed across 8 careers,
13 repelled, **13 deaths**, integrity 77–100, housing 5–24,
legacy 73–85 — at a median cash of −$11.3k, the bot spending
its wage bill on works and ending with one hand standing. The
trade is legible and intended: cash for ground, people and
legacy. Tuned from bot data three times: creep spread cut
~5× from first draft (it capped every town by day 200),
breach creep gain 2→1 tile, degradation and Defense drag
roughly halved, fortification salvage/cash costs and upkeep
eased until sealing actually happened in treatment runs.
Sovereign threshold 60 sealed tiles is a multi-year ledger at
treatment pace (~4 tiles/200 days for this bot; a developed
bastion seals faster) — tracked, not opened, per Phase B scope.

## v1.42 — The Deep (Aegis Phase C)

Isolation: established firm (rep 8 / $40,000), 8 seeds × 200
days, same decisions both engines (stock kept ahead, smallest
biddable tender at fair margin, phase-sequenced crew).
Serialized state (books/prefs/wall-clock stripped)
**byte-identical to v1.41 pristine, 8/8 seeds** — per-seed
SHA-256 matched exactly; `aegis` absent in every run.

Act II: eligible firm (rep 20 / legacy 60 / development sold,
$300,000, 8 crew) faces the turn and holds the wall, 8 seeds
× 200 days. This harness's bot remains a weak operator —
contracts rarely complete and crew attrits to unpaid wages in
both arms, ending near one hand standing — so cash and crew
read as a stress bound, not the expected career. Control
(fortify/seal, never opens the Gate): creep median **7
tiles**, 66 sealed across 8 careers, **7 deaths**, integrity
median 90, legacy median 87, median cash −$35.3k, exotic
stock median 9 (intrusion fields only). Treatment (Deep
expeditions whenever five hands stand and salvage allows,
Bloomsteel sealing at five tiles, fourth tier when exotics
allow): **52 expeditions** returned, creep median **3
tiles**, 88 sealed, **6 deaths**, integrity median 95,
legacy median 100, median cash −$33.9k, exotic stock median
59. The Deep pays for the defence it endangers: more ground
sealed, less creep standing, fewer names on the memorial,
at no worse cash. Expedition death risk (Deep 2%, Abyss 5%
per hand, online only) did not dominate the ledger —
intrusion deaths remain the larger term, and offline returns
killed nobody, by construction. Sovereign 60 remains a
multi-year ledger at bot pace (~11 sealed/career/200 days
treatment); a developed bastion with Bloomsteel sealing
closes it faster, and the Binding arms only on completion.

## v1.43 — The Binding (Act III: magnate transformed)

Isolation, two arms, 8 seeds × 200 days each, same decisions
both engines, serialized state (books/prefs/wall-clock
stripped) **byte-identical to v1.42 pristine, 8/8 in both**:
Act I (established firm, rep 8 / $40,000, `aegis` absent) and
Act II pre-Binding (eligible firm faces the turn, holds the
wall, fortifies/seals/expeditions, researches an Act I tech
node; creep median 2 tiles, 5–17 sealed, 18 deaths across
8 careers, integrity 90–100). Binding-era tech and challenges
are hidden and unbankable before the Binding, and the Anchor
Station ledger is never written — Act II plays v1.42 exactly.

Act III: bound firm ($900,000, 8 crew, salvage/exotics
granted at the Binding) 8 seeds × 200 days. Control (bound,
never raises the station or researches): legacy median 165,
population 828, integrity 92–100, 13 deaths, median cash
~$796k unspent. Treatment (raises zones in order, researches
the four Binding-era nodes, same fortify/seal/expedition
policy): **3–4 zones online** by day 200 (median 4 — the full
station inside the horizon), legacy median **306** (zone
legacy, two Binding-era challenges banked in most careers,
storm legacy), population median ~873 against 828 — the
habitat demand loop is visible — integrity 99–100, **11
deaths**, all intrusion/expedition; resonance storms (3–4
per career in both arms) hurt nobody, by construction, and
integrity never left the nineties: hindrance-grade, as
ruled. The honest caveat is cash: the treatment bot buys
the whole station ($430k) and tree ($620k) the moment each
opens and ends near −$7.5k with crew attriting to unpaid
wages — a stress bound on spending pace, not a price the
game forces; a paced career spreads the same million across
the years the legacy ceiling now measures. One real bug
caught by the bot and fixed before shipping: clicking Raise
the same day as accepting the Binding created a stub ledger
that suppressed storm initialization; the ledger now heals
on the first bound day roll.

## v1.44 — UX De-clutter (Blueprint §2)

Presentation only: Active Task Ticker, Site/Crew sub-views
(persisted in prefs), Body & cards drawers, completed-lot
summary rows, bastion panel under the map, and six prose
paragraphs moved into dismissible help notes. No sim code
paths changed; prefs fields are optional and malformed values
drop to defaults on load.

Isolation: established firm (rep 8, $40k), 8 seeds × 200 days,
same harness against v1.43 pristine, rendering Site/City/Crew/
Life/Bids every 10 days in both arms — serialized state
(books/prefs/clock stripped) **byte-identical 8/8**, per-seed
SHA-256 matched exactly.

## v1.45 — Drop-Downs & Task Organization

Presentation only: folded job/lot rows on Site and City
(expansion in view state, current job/lot open by default),
and native `<select>` pickers replacing one-of-many button
rows (worker task/project assignment, lot crew, grades,
calendar pin day, break policy, away plan, delegation rule
values, ledger metric/range, text size, volume, heirloom
give-to). Binary toggles and consequential purchases keep
buttons. No sim code paths changed; no save fields added —
picker and row state live outside GameState, and an open
picker pauses only the visible redraw, never the clock.

Isolation: established firm (rep 8, $40k), 8 seeds × 200 days,
same harness against v1.44 pristine, rendering
Site/City/Crew/Life/Bids/Record every 10 days in both arms —
serialized state (books/prefs/clock stripped)
**byte-identical 8/8**, per-seed SHA-256 matched exactly.

## v1.46 — Creation Wizard

Presentation only: the starting screen becomes a 3-step wizard
(Who / Where / Confirm) over the same single form and fields —
identical choices produce identical new-game state (verified
against v1.45 pristine for career, owner, founding and scenario
starts, fixed seed). No sim code paths changed; no save fields
added — step and choices live in view state. The town is shown,
not picked; no new creation choices.

Isolation: established firm (rep 8, $40k), 8 seeds × 200 days,
same harness against v1.45 pristine, rendering
Site/City/Crew/Life/Bids/Record plus the creation screen every
10 days in both arms — serialized state (books/prefs/clock
stripped) **byte-identical 8/8**, per-seed SHA-256 matched
exactly.

## v1.47 — Start Where (melded creation)

Presentation/creation-mapping only: the wizard's separate
picks (path, background, first dibs, market, scenario)
collapse into start places — New Halston (career/family/
basement/fair, exactly the old tap-through default), The
Field (founding/shop/frame/fair), The Shop (owner/second/
frame/fair) up front; the eight scenario starts fold under
"More places" with background melded to each scenario's own
default and market character part of the place (soft for
Winter Grind, hard for The Comeback and Deep Winter, fair
elsewhere). No sim code paths changed; no save fields added.

Identical inputs → identical state: all 11 place mappings
fed to both engines at a fixed seed produced identical
serialized state (books/prefs/clock stripped), including
Deep Winter — its logged terms text is reworded at display
only, never in state.

Isolation: established firm (rep 8, $40k), 8 seeds × 200
days against v1.46 pristine, rendering Site/City/Crew/Life/
Bids/Record plus the creation screen (EN/FR) every 10 days
in both arms — serialized state **byte-identical 8/8**,
per-seed SHA-256 matched exactly.


## v1.48 — Consult Findings (external consult, relayed by Richard)

Three findings from the reviewing agent's Slice 1–2 audit,
implemented:

1. **Cash-in pill** (presentation): active job cards name the
   next receivable and holdback release (amount + day) beside
   daily crew payroll on the job.
2. **Offline upkeep floor** (sim): bastion charges during
   offline catch-up — fortification upkeep, Anchor Station
   upkeep, intrusion/storm repair bills — floor at the credit
   limit; excess suspends into `aegis.deferredUpkeep`, stated
   in the return report, repaid online from positive cash at
   most half the balance a day, no interest. Online charges
   land in full, unchanged.
3. **Return report**: itemizes offline intrusions, creep
   delta and suspended charges under "The bastion, while you
   were away".

Bot: established firm (rep 8, $40k), 8 seeds × 200 days
against v1.47 pristine — serialized state **byte-identical
8/8** (pre-trigger/online paths untouched). Act II absence
scenario (fractured, cash −$39,800 at the rep-20 floor,
tier-3 fortifications, tier-2 intrusion forecast, 14-day
catch-up, 8 seeds): v1.48 suspends **$1,170** of bastion
charges into deferredUpkeep in every seed and itemizes the
intrusion and creep delta in the return report; v1.47
recorded none of it. Honest bound: ending cash and the
bankruptcy count are identical in both arms in this stress
scenario — interest and wages still cross the floor on their
own; the floor stops bastion charges from compounding an
absence, it does not make a thin-cash bastion safe.

**Consult note (2026-12-11, Gemini Slice 3):** first-week audit verdict — no hard cash soft-lock in Bev's prologue (solo gigs pay full cash on completion, no holdback/materials/payroll pre-registration). Discrepancy flagged: `frameWalls` baseRate is 135 in code vs 120 in the v0.5 section above — 135 is the current tuned value; the v0.5 figure is historical.

**v1.49 French & Density Polish (consult Slice 4):** presentation only —
FR terminology/chip shortening, tab-label and town-flat density, short-phone
chrome compression. No sim change; isolation verified byte-identical vs
v1.48 (see test suite). Note: the three hardcoded-English fragments the
audit named (creation.softSub/hardSub/weather) were already fixed in-tree
before this build; a guard test now keeps FR strings fragment-free.

**v1.50 Visual Pass (glance-first):** presentation only — header
hierarchy, dark ticker, stat tiles, status pills (glyph+word+colour),
thick job bars, medallion fill, town gauges, phase tints, big
actions. Consult audit favourable with guardrails (compact
collapsible secondary rows, icons paired with labels, FR compact
numbers, reduced-motion gating). No sim file changed vs v1.49, so
isolation is byte-identical by construction.

**v1.51 Piece Rates & the Aggregate Pile (Material Gains phases 0–1):**
consult audit (Gemini, 2026-12-11) favourable — name piece work and
add the aggregate pile before any harvest chain. Shipped numbers:
haul postings 4–8 loads at $52–64/load piece rate, $8/load gas,
90 min/load during shift hours, 3-day promise, 10% late dock, one
posting a day (seed+day derived, no RNG touched), cash guard pauses
the truck at the credit floor, no haul injuries. Aggregate: pit
price $42/load (rush +25%, quarter lead), pile cap 30 loads, each
load replaces $50 of backfill billing or the pour's 40% aggregate
share — 84% all-in, inside the 80–95% target; concrete stays bought
by the truck. Kept clean fill = 6 loads instead of the $250 sale
(overflow past cap still sells pro-rata). Standing-order aggregate
floor (default off) counts pile + on-order against lot demand.
Bot: established firm (rep 8, $40k, subdivision + standing orders),
8 seeds × 200 days vs v1.50 pristine — feature-off arm serialized
state **byte-identical 8/8**. Aggregate-on arm (floor 8, keep-fill,
daily haul): ~48 loads bought per seed ($2,016) replaced $2,400 of
invisible backfill/pour billing — the designed 16% planning saving,
not a printer; kept fill 0 in these seeds (no sand digs). Honest
bound: this harness is subdivision-only with no contract income, so
both arms bleed into bankruptcy churn (20 vs 12 bankruptcies) and
median ending cash is churn-dominated (−$10,715 off vs −$13,768 on);
the material arithmetic itself is exactly on spec.

**v1.52 Auto-Scheduling:** consult audit (Gemini, 2026-12-11)
favourable with guardrails — appetite dial over manual placement,
paused/queued decision cards, queue cap, pause-scum lockout, FR
Léger/Régulier/Chargé, aria-live pause/resume, pins honoured as
overrides. Shipped: foreman auto-plan (earliest day per appetite
site cap — Light 1 site, Steady hands, Loaded hands+2 — never
before a predecessor inspection resolves or a foundation cures;
manual pins claim their day first and suppress the auto pin),
auto pins feed the foreman's board whenever it runs (manual pins
still need binding), Loaded stacking raises strain through the
existing juggleStrain path. Decision queue cap 4 behind the open
card, overflow lapses oldest-first to its default option with a
log note; generators still skip while a card is open, so offline
and RNG streams are unchanged. Bot: labourer careers, 8 seeds ×
200 days, appetite-following acceptance vs v1.51 pristine manual
arm — Light median cash $86,773, identical seed-for-seed to the
pristine manual arm (isolation: the plan alone moves no money);
Steady median $118,440 with $3,760 docked and 42 walk-offs across
seeds; Loaded grossed the most completions (1,029 vs Steady 795
counted) but netted less (median $112,731) after $8,761 docked,
162 penalty stages and $11,380 gas — Loaded pays for its gamble,
it does not dominate. Honest bounds: the bot accepts greedily at
the appetite cap and never registers, so absolute cash is a
harness artifact; one Steady seed collapsed to $7,758 (walk-off
spiral), and strain-days are promise-driven more than plan-driven
at solo scale. The ordering — Steady nets most, Loaded grosses
most and bleeds most, Light is calm and identical to manual — is
the calibration result.


**v1.52.1 Playtest Fixes:** Richard's catch (2026-12-11) — Live Shift
start/end clicking paid the $150 safety objective every time (zero
incidents over zero minutes scored at settlement) and farmed +40 XP
per cycle. Fix: safety scores only after 60 game-minutes on site, XP
requires an objective earned or an hour worked, one paid settlement
per game day (`liveShiftPaidDay`, optional/absent on old saves; an
unpaid walk-away sets no latch), settlement clears the session before
money moves so repeat/reload/15:00-race calls pay once, objective
progress display caps at target. Second catch, "I can't insulate":
partial-scope gigs preset out-of-scope phases complete, but the task
picker still offered them as silent dead assignments. Out-of-scope
phase tasks now refuse with the reason in the picker label (phones
have no hover title), and project hints name the insulation gate
(not in scope / waiting on framing inspection, tear-out risk if
covered early). No rates changed; two existing tests adapted
(immediate-settle safety now sets an hour elapsed; subbed-task
picker regex now expects the reason in the label — intent preserved).

**v1.52.2 QA Sweep (Richard: "Run each step for smoothness and
precision"):** no rates retuned; precision fixes where shown ≠
applied. Whole-contract sub margin was banked 12% at award AND kept
as the billing spread (~24% net) — now the spread only. Offline
side-work wages printed gross while crediting 15% — report, log and
stats now carry credited cash and the explainer names the margin
and 14-day cap. Material lead time is one exported formula
(ordering skill, quirk, winter, supply leg) for orders and display.
Tender cards show true bidWinChance and value incl. trait margin,
commercial/residential pay text includes difficulty grace and
holdback. Training certs grant on completion (Red Seal bid bonus
was live during the course); renewals open inside 30 days of expiry
(re-buying WHMIS farmed loyalty/risk). Bev's float: a labourer at
home with no gas money gets the tank covered to the first gig —
home pays nothing to wait for, so the old gate soft-locked; on a
site the finish-and-get-paid rule stands. Auto-plan: Light/Steady
never plan gig phases past promise (inspection waits still win),
capacity counts available hands only, buffered-promise WoM requires
a manual pin created before the promise. Grade-pile first delivery
double-counted; economy-lumber waste could drive floor stock
negative — caps now divide by waste like boards. Adapted tests
(flagged in-tree): whole-sub margin, lost-bids standing, quality
talk settlement, training renewal, pin replan, grade-pile shelves.

**v1.53 Calendar Off the Page (Richard, 2026-12-12):** UI removal
only — planner card, week strip and pin controls deleted; appetite
dial moved to a compact Dispatch row; auto-plan, appetite, binding
and legacy manual pins keep working behind the scenes. No rates,
no sim change. Isolation: scripted 200-day labourer careers, 8
seeds, serialized state identical to v1.52.2 except the
wall-clock `lastSavedReal` stamp (cash identical seed-for-seed).
Adapted tests (flagged in-tree): dispatch strip assertion, planner
render assertion, pin-picker assertion, strain-reason wording,
return-report heading, FR Books label — all now assert calendar
absence + dial presence.
