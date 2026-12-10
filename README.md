# Trades Idle

A solo, mobile-first idle RPG about life in the skilled trades. You start as a labourer with $400 and a gig board, work your way to a sponsor and a registered business, then hang board, pay your crew, keep everyone's cards current, bid on work and grow.

This is the first playable slice of the design doc's build order: the solo core loop, crews with supervision rules, training files and the liability chain.

## Look

The UI takes its layout cues from modern idle RPGs — a persistent top bar, per-page illustrated headers, skill medallions and "next unlock" tiles — with all artwork drawn fresh in a construction theme: cranes, hard hats, blueprints and hi-vis.

**Art (v1.10 — First Light; v1.11 — The Painted Town):** the creation screen opens on a generated watercolour key-art plate — a small Ontario town job site at golden hour — the four named people in the relationship ledgers (Bev, Brent, Dana, Gord) have watercolour portraits, and all nine tabs now lead with painted watercolour header plates (the job site, main street, the crew on coffee break, the mentor's workshop, the estimator's desk, the storm rolling in, the notebook under the lamp, the corkboard of finished jobs, home at dusk), replacing the v0.4 SVG banners. The house style, per-act palettes and asset rules live in the *Trades Idle Art Bible* kept with the design docs; shipped art is compressed WebP embedded as data URIs in `src/ui/art.ts` (the GitHub connector channel is text-only, so the images travel inside the bundle).

## Run it

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run dev        # opens a local server, usually http://localhost:5173
```

Add `?speed=60` to the address to run the clock 60 times faster while testing.

Other commands:

```bash
npm test           # game engine tests (Vitest)
npm run build      # type-check and build the static site into dist/
npm run preview    # serve the built site locally
```

## Put it on GitHub

1. Create an empty repository on GitHub (no README, so the first push is clean).
2. In this folder:

   ```bash
   git remote add origin https://github.com/<you>/<repo>.git
   git push -u origin main
   ```

3. To play it on your phone, turn on GitHub Pages: **Settings > Pages > Source: GitHub Actions**. The `Deploy to GitHub Pages` workflow publishes every push to `main`. The game runs in the phone's browser with nothing to install.

The `CI` workflow runs the tests and a build on every push and pull request.

## What's in this slice

| System | Where | Notes |
| --- | --- | --- |
| Time | `src/game/clock.ts` | One real second is one game minute. Shifts run 07:00 to 15:00. |
| Skills | `src/game/skills.ts` | Fourteen skills in four groups. Level = from XP, 25 x (level - 1)^2. Layout sharpens framing, Negotiation sharpens bids and change orders. |
| Traits | `src/game/content.ts` | Eight traits with upsides and costs. Every hired worker carries their own; the player's are a character build (below). |
| Character development | `src/game/state.ts`, `sim.ts`, `src/ui/render.ts` | Creation asks one question — how did you get into the trades? (v1.6) The background seeds a lean at half strength plus one small bonus. From there the game watches how you play — pricing, training, incidents, choices, callbacks, hiring, Live Shifts, practice — and your primary trait sets at a career milestone (registration, or day 30 for owner-starts), your secondary later (reputation 8, or day 160). The character sheet shows the lean while you develop; pre-v1.6 saves keep their picked traits. |
| Career start | `src/game/state.ts`, `actions.ts` | New Career games open as a lone labourer: $400, a gig board of freelance jobs, graded work, an interview, a sponsor, and business registration once hours and savings qualify. |
| Work record | `src/game/state.ts`, `src/ui/render.ts` | The Record tab: lifetime counters, rival tallies, GC standings, and a permanent history ledger. Entries that record a mistake say whose it was — own fault, employer's mistake, or a company call. Loyalty is tracked per worker; neglected workers quit. |
| Crew and supervision | `src/game/supervision.ts` | No headcount cap. Each lead runs 4 + 1 per 5 Supervision levels. Over capacity, output drops and incident risk rises. Apprentices need a journeyperson (2 each). |
| Certifications | `src/game/content.ts`, `actions.ts` | Eleven certs with expiry dates. Training takes the worker off the crew. Ceiling work is locked without Working at Heights, and risky on an expired card. A forklift card speeds up stocking; an EWP card makes ceiling work safer. Two specialty tickets (v1.4): Energy Advisor (insulate ×1.25) and Firestopping (tape ×1.15, and a shorter deficiency list on big commercial work). Every worker also carries an earned **rank** (v1.8), derived from the cards they hold — Apprentice, Journeyperson (trade certificate), Red Seal — and the **Red Seal Endorsement** itself is the top of the ladder: a valid trade certificate, field skills of 24+ combined, $2,500 and a 5-day exam. A Red Seal player bids +3% stronger on all work, a Red Seal mentor carries one extra apprentice, and earning it banks +10 legacy with a permanent line in the record. |
| Materials | `src/game/sim.ts` | Order board and lumber bundles from a supplier with finite stock — standard delivery in about 8 h, or rush it in a quarter of the time for +25% — then labourers stock the floors before crews can use it. |
| Gameplay ease (v1.12) | `src/main.ts`, `src/ui/render.ts`, `src/ui/styles.css` | Exported save codes survive redraws and the save card sits near the top of Record; Materials leads the Site tab with the yard → Stock floors → floor pipeline spelled out; Training menus stay open while you train several workers; Site hints now name nobody-assigned, lumber-exhausted and supervision-over-capacity stalls; subcontractor-held Crew tasks read as blocked with the firm named; tender/gig cards show built-phase scope chips, and crew cards lead with specialist identity while de-emphasizing off-trade tasks. UX only — no sim or save-format change. |
| Site to site (v1.13) | `src/game/state.ts`, `sim.ts`, `actions.ts`, `save.ts`, `src/ui/render.ts` | The Juggle, Slice 1: the gig board posts three different days of work — emergency repair (frame + board + tape), service call (tape only), board job (hang + tape), reno (insulate + hang + tape) — each with a client, a place in town, a promise day, and the price of breaking it printed before you accept. Hold two gigs from day one; you are one body at one site, and switching costs drive time (15–45 min) and distance-based gas ($4–$18), cash-gated with no soft-lock. Inspection waits park a gig — go work the other. Slipping docks pay 10%, then 25% with word-of-mouth damage, then the client walks. The Site tab gains Dispatch (phase state, hop costs, one suggested next move, strain) and a week strip of promises and inspection anchors with double-booking warnings. Finished gigs nudge the town's housing/jobs meters. Owner stage unchanged; pre-v1.13 prologue saves backfill with a generous promise. |
| Framing & sequencing | `src/game/sim.ts`, `content.ts` | Walls are framed (lumber) before board can hang; taping waits for close-in approval. |
| Insulation | `src/game/sim.ts`, `content.ts` | Framed cavities are insulated before board goes over them — board waits on insulation. Completion is now the average of four phases: framed, insulated, hung, taped. Older saves treat framed scope as insulated. |
| Tools & loot | `src/game/content.ts`, `actions.ts`, `sim.ts` | Every hand carries a tool kit: Bargain (×1.0), Trade-grade (×1.2, $600) or Premium (×1.4, $1,800). Kits wear out and get stolen; a quality finish can win salvage cash, GC goodwill, or heirloom tools. Every job is graded a finish level, 0–5. |
| Starting market | `src/game/state.ts`, `sim.ts` | Soft, Fair or Hard market, chosen at creation (v1.8): you pick the weather you start in — incident rates, payment grace and bankruptcy stakes change, and Hard market shaves 5 points off your true win chance (the Bids page shows the standard number). Certifications are never picked; they are earned (below). |
| Factions | `src/game/state.ts`, `content.ts` | Four GCs track your reputation separately; their standing unlocks bigger work and their payment habits differ. The headline reputation is derived from the four standings (v1.9): the midpoint of the mean and the best standing — round((mean + best) / 2) — so going deep with one GC (the focus path) climbs at a fair pace, while a spread builder is unchanged. A focused veteran's headline may rise when an old save is first loaded under v1.9. |
| Subcontracting | `src/game/actions.ts`, `sim.ts`, `src/ui/render.ts` | On any active client job of 2,500+ sq ft, hand a phase — framing ($1.05/sq ft), board hanging ($1.15) or taping ($0.95) — to one of three quoting firms at its remaining area; the firm bills daily draws and works the phase while your crew stands down on it. Cheap firms stall, cut corners (5% of the area reopens as rework, and the GC whose name is over yours dings your standing), or walk off mid-job with the draws gone. At headline reputation 20 the GC path opens: sub the *whole* contract before your crew starts, keep a 12% GC margin paid at award, and let the firm run every phase — sloppy whole-job work costs double standing. |
| Labour models | `src/game/actions.ts`, `sim.ts` | Union or open shop: wages, dues, safety culture, training and apprentice ratios all change. |
| Inspections | `src/game/sim.ts` | Framing and close-in inspections at 60% and full scope. Pass rates grow with Quality control and trade skill. The inspector notes specific faults (v1.7): minor faults fixed within two days are signed off with no return visit; a major fault or a lapsed window means failure, rework and re-inspection. Insulating over un-inspected framing is covered work — he can't sign off what he can't see. |
| Credit | `src/game/state.ts`, `sim.ts` | An operating line of credit derived from reputation ($4,000 + $3,000 per reputation level, cap $40,000). Interest at 0.15%/day on the used balance. |
| Management tiers | `src/game/state.ts`, `sim.ts` | Reputation grows your firm: more simultaneous projects, an office, project managers. |
| Bankruptcy | `src/game/sim.ts` | Overrun the credit line and the firm collapses: contracts terminated, crew laid off, restart on a $1,500 loan. |
| Projects and payment | `src/game/sim.ts` | Residential: paid 3 days after completion. Commercial: billed in 10% steps with 10% holdback, paid 35 days later, holdback released 45 days after completion. |
| Incidents | `src/game/sim.ts` | Risk from the task, supervision, fatigue, traits, safety skill and expired cards. An incident means a stop-work order, a backcharge and lost reputation. |
| Liability chain | `src/game/sim.ts`, `state.ts` | Every injury feeds a hidden risk score (never shown as a number). The Board's insurance premium is experience-rated against it every 30 days. Crossing into audit territory brings a GC safety audit; at the top of the scale, a Ministry investigation: site stopped, fines, the site lead charged personally, the GC dinged as constructor — and termination if their standing collapses. A 14-day recovery program follows: safer work, faster forgiveness, and a closed file if it runs clean. The Record tab shows scrutiny only as a word: Elevated, High, Severe. |
| Integrity choices | `src/game/sim.ts`, `actions.ts` | Decisions, not just events: a clerk's $300 "quiet word", excess-soil disposal, a PM's undocumented shortcut. Clean options are never punished; dirty ones pay out now and bill later through the risk score and daily discovery rolls — bribery and illegal dumping stay on the permanent record. Rival sabotage exists too: property and schedule only, never people, never twice per project, always on camera. |
| Bidding | `src/game/actions.ts` | Tight, fair or rich margins trade win chance against profit. Random site quirks change stocking speed and delivery times. |
| Offline progress | `src/game/save.ts` | Up to 14 game days are simulated when you come back. Saves go to the browser's local storage, and the Record tab can export a save code to carry a career to another device. |
| Random events | `src/game/sim.ts` | Daily site events: inspections, weather, change orders, supplier clearouts and GC walkthroughs. |
| Deficiencies | `src/game/sim.ts` | At completion the GC may issue a deficiency list; a strong Quality control skill makes it cheaper and rarer. |
| Learning cards | `src/game/content.ts`, `sim.ts` | Real Ontario construction knowledge unlocked by playing: holdback law, prompt payment, ratios, WSIB. |
| Scenarios & seasons | `src/game/content.ts`, `sim.ts` | Goal-driven starts with deadlines, and a 360-day seasonal cycle that slows winter work. |
| Plots & excavation | `src/game/state.ts`, `sim.ts`, `actions.ts` | Every tender sits on a generated plot — soil, bedrock, water table, trees (some protected), past use, buried services — hidden until you pay $350 for boreholes. The estimate prices the ground either way. Mid/big commercial new-builds (4,500+ sq ft) dig first: excavation is a fifth completion phase, soil sets the pace, and framing can't outrun the hole. Uninvestigated dig sites can hit unforeseen conditions — a $900 lesson, or a paid change order if the risk was documented. Residential work is never gated. |
| The city | `src/game/state.ts`, `sim.ts`, `src/ui/render.ts` | New Halston: a living town whose housing/jobs/power/water needs steer what comes to tender. Every completion moves the meters, adds people, and stands as a building on the City tab's isometric map — pits and cranes for jobs in progress. |
| The Live Shift | `src/game/actions.ts`, `sim.ts`, `src/game/minigame.ts`, `src/ui/render.ts` | The opt-in active mode: one shift on one project at 15× clock (~32 real minutes), opened from the Site tab. A toolbox talk (safety ×0.65 incident risk / production ×1.1 rates / quality halves the job's deficiency chance), three objectives ($150 each, clean sweep +1 GC reputation), a flow meter (50+ = rates ×1.25; incidents −25), up to six timed prompts, and "Run the box" — a hands-on taping mini-game that is the ONLY route to Finish Level 5 and the heirloom quality roll. Ends at 15:00 or whenever you leave; no streaks, no decay, no penalties. |
| Trades life | `src/game/types.ts`, `state.ts`, `sim.ts`, `actions.ts`, `src/ui/render.ts` | The person inside the career, on its own Life tab. Once the business is registered, the company pays you a monthly draw ($3,200 every 30 days) and the bills come out of your personal pocket: rent $1,100, food $550, a lifestyle line (Lean $0 / Standard $350 / Living large $1,100) and truck upkeep. Success creeps — at reputation 16 a standard life quietly becomes a large one, unless Lean is set and locked. A truck bought with personal money shapes the commute (fatigue ×0.85, or ×1.08 with no truck at all), pays back in field pace at tier 2+ (×1.05), wears with worked weeks, and strands you for two days if you let it rot. Field work writes wear on your body (+0.55/day; ×0.9 rate at 60, ×0.8 and +30% injury risk at 80) that rest and physio take back off; worked days strain the home front, rest restores it, and a supported home learns faster (XP ×1.05) while a strained one dulls everything (×0.92). |
| Site realities | `src/game/sim.ts` | The daily friction of a shared site, in the event pool: the hoist line (two hours where no stocking moves on a commercial job), other-trade damage (120 sq ft of finished board cut through — unless your Negotiation is 6+, when documentation turns it into a $180 backcharge), RFIs (four hours paused, +20 Supervision XP, and the third clean one on a job earns the GC's respect), and warranty callbacks (most completions leave a fuse: 45–90 days later the nail pops find you, and fixing them — $260 — is how reputations survive). Union shops periodically ratify a new collective agreement (wages +3%); open shops face a one-shot organizing drive, answered kindly or resisted at real risk. |
| Economy | `src/game/state.ts`, `sim.ts`, `actions.ts`, `src/ui/render.ts` | The wider economy turns every ~150 days through a fixed cycle (steady → growth → boom → steady → slowdown). Booms flood the plan room (+1 tender) but contest every bid (−5% win chance) and push supplier prices up 10%; slowdowns thin the tenders (−1), soften prices (−8%) and make owners take what they can get (+8% win chance). The phase rides in the top bar next to the season. |
| People & ledgers | `src/game/state.ts`, `sim.ts`, `actions.ts`, `src/ui/render.ts` | Four named people — Bev (mentor), Brent (QuickHang Bros), Dana (superintendent), Gord (yard rep) — carry an opinion of you (−100 to +100) and a ledger of the moments that formed it, shown on the Record tab. They move between companies after day 60 (0.6%/day, 120-day cooldown) and take their opinion with them; when Gord retires, his prices and warnings retire too. Opinions do work: Dana's trust (+0.03 inspection pass at Harbourline), Gord's 3% yard discount, Bev's monthly mentoring, Brent's mood setting the rival pressure on every tender. Rivals also poach: a certified hand with low loyalty gets an offer you can match (+20% wage) or wave goodbye to. |
| Night school & COR | `src/game/content.ts`, `actions.ts`, `sim.ts`, `src/ui/render.ts` | Evening courses for the player (Estimating Mastery, Business Administration, Blueprint Reading, Safety Leadership) trade 10–14 evenings and a little body wear for real skill XP; repeatable at +25% tuition. COR certification — Safety 8 or the Safety Leadership course, a record that survives scrutiny, $1,200 and a 10-day audit — unlocks the gated tenders: True North and Harbourline only put 15,000+ sq ft commercial work out to COR firms, and holders bid it against a shorter shortlist (+4% win chance). |
| Supplier markets | `src/game/sim.ts` | Shortages arrive with three days' rumour and bite for 14: the shorted material's shelf stock is quartered and its price rises 30%. Gord warns you first — if he likes you (opinion ≥ 30) and is still working. Booms can bring tariffs: 40% chance at each turn to boom, board +15% for 30 days. All of it folds into the one price function, so the yard, the order button and the invoice always agree. |
| Port Sable | `src/game/state.ts`, `sim.ts`, `actions.ts`, `src/ui/render.ts` | A second town an hour down the coast (v1.5): a harbour economy of 620 whose commercial work is cannery offices, warehouse refits, fish plants, marina lodges and ferry rooms. Switch base from the City tab — the plan room refreshes with local tenders, running jobs are untouched, and every project belongs to the town it was won in: completions move that town's meters and stand on that town's map. Each town tracks its own needs, buildings and amenities. Pre-v1.5 saves default to Halston and play unchanged. |
| Developing | `src/game/state.ts`, `sim.ts`, `actions.ts`, `src/ui/render.ts` | The developer flip, unlocked at General Contractor (rep 20), on the Bids tab. Parcels of 6,000–24,000 buildable sq ft come up in the active town; land ($1.80–2.60/sq ft) is bought with cash only — never on the operating line. Three firms (rivals and GCs alike) bid the build at $2.90–3.60/sq ft adjusted by firm; you see each one's reliability only as a word — Proven, Steady, Risky. The winner bills daily draws whether the work moves or not, and stalls at a rate set by that hidden reliability. The finished building sells at $6.20–7.40/sq ft moved by the economy — a well-chosen bid in a boom is a fortune; a pricey bid sold into a slowdown is a lesson. |
| Legacy & retirement | `src/game/content.ts`, `state.ts`, `sim.ts`, `actions.ts`, `src/ui/render.ts` | Legacy is what the towns remember: +1 per finished building, +2 per honoured callback, +5 for a profitable development (+1 for a losing one), and the funded community projects — food bank warehouse, arena changerooms, skate park, library — each fundable once per town for cash, moving that town's needs and standing as an amenity on its City tab. The Record tab titles the career from "Working contractor" to "Legend of the trades". At legacy 40 you may retire: bank the score and start a new company under the same name, with +2% crew output per retirement (cap +10%) and +$1,500 starting cash per retirement carried across forever. |

The engine in `src/game/` has no browser code, so it can be tested and later moved to another front end (a native app or an isometric renderer) unchanged. The UI in `src/ui/` is plain TypeScript and HTML strings, kept simple on purpose.

## Where to go next

Following the design doc's build order:

1. Balance pass with a spreadsheet of rates, wages and prices. (Done in v0.2 — see docs/balance.md.)
2. Second trade and sequencing (framing before board, inspections before close-in). (Done in v0.5.)
3. Factions, reputation per GC, and union and open-shop labour. (Done in v0.6.)
4. Management tiers and the GC path, with bankruptcy and recovery. (Done in v0.7.)
5. Learning cards and scenario mode. (Done in v0.8.)
6. Career start: the labourer opening, permanent work history, crew personalities. (Done in v0.9.)
7. Isometric city: random plots, excavation, living economy. (Done in v1.0.)

Beyond 1.0: liability chains, integrity systems, off-the-clock life, site realities, education depth, supplier events, developer flip and the tech tree.

## Notes

Rules are modelled on Ontario's (holdback, prompt payment, Working at Heights renewal) for teaching value. The game is not legal or safety advice and doesn't replace certified training.
