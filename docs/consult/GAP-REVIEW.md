# Gap Review — Trades Idle vs. the Popular Idles

**v0.1 · 2026-12-10 · Sasquatch, at Richard's request.** Measured against Melvor Idle, Realm Grinder, NGU Idle, Cookie Clicker, Legends of Idleon, Egg Inc., and Koruxa (our layout muse). Claims checked against the v1.14 code where noted. This is a review, not a roadmap — Richard rules on what enters the queue.

---

## 1. The welcome-back moment — present, but thin

Correction to Sasquatch's chat summary: a welcome-back toast **does** exist (`welcomeBack()` in `src/main.ts`): *"While you were away (X game h): N sq ft of work, cash ±$N, incidents."* The gap is depth and permanence. Popular idles make the return a ceremony — a dismissible report: jobs completed, payments landed, promises kept or slipped, crew level-ups, choices waiting, word-of-mouth movement. Ours is one transient line, gone before it's read, and silent on the Juggle (a promise that slipped while you were gone deserves a headline, not a dock you discover later).

**Proposal:** a proper return report card when offline time exceeds ~2 game hours, built from the existing `AdvanceSummary` extended with completions/payments/penalties/level-ups. Cheap, high ritual value.

**Richard's refinement (2026-12-10 12:31 EST):** offline rewards are a difficult concept until larger processes exist, because of the speed of completion and the percentage required. Without taking new gigs offline, absence is left to idle work or skill training. He is right: current jobs finish in hours-to-days, the offline cap is 14 game days, so a crew completes everything and then stands around for most of the absence. The bottleneck offline is not work rate — it is *decisions* (accept gigs, bid, order, assign). Two bridges, in order: (1) **automation policies** (§2) — decisions pre-made by the player, executed by the crew while away; a training-plan queue gives absence purpose immediately; (2) **longer processes** as the game grows — full 12-phase builds, developments, magnate projects, Aegis bastion works — fill offline stretches naturally. The return report is still worth building now for honesty (including headline promise slips), but its full power arrives with §2. Sequence accordingly.

## 2. Automation as progression — missing

Melvor and Idleon convert late-game quality-of-life into unlocks. Trades Idle has management tiers and project managers, but the player's thumb still orders every bundle, assigns every task, accepts every gig. In a game whose fantasy is *labourer → GC*, delegation should be the reward curve:

- **Standing orders** (office upgrade): auto-reorder board/lumber at a floor-stock threshold, rush toggle.
- **Foreman's board** (PM unlock): auto-assign idle crew to the phase their specialty fits, respecting sub-blocks and supervision.
- **Service dispatch policy**: auto-accept gigs matching rules (archetype, promise length, minimum pay/hour) up to slot cap — with the strain warning still yours to heed.
- **Bid policy**: standing margin posture per GC tier, auto-submit on refresh.

Each is a management-tier or reputation unlock, never a settings toggle — automation is earned, like everything else here.

## 3. Prestige depth — thin

Retirement (v1.5) is a flat +2% crew output and +$1,500 per career. Realm Grinder and NGU layer prestige into *choices*. A **legacy shop** at retirement: spend legacy score on carry-overs — keep one heirloom tool, start with word of mouth in one town, a mentor's letter (Bev opinion head start), a yard account already open. The career loop becomes a build decision, and the Aegis arc inherits a richer foundation.

## 4. Achievements & daily cadence — absent (queued by Richard)

No achievement system exists in code. Popular idles use achievements as soft goals with small permanent bonuses; daily contracts give a Tuesday session a reason. Both were ruled "later" by Richard (2026-12-09) — this review simply prices them: achievements are the cheapest content in the genre (triggers already tracked in Record stats), and a daily contract is one seeded tender with a rotating modifier. Recommend achievements ride along with the attributes build, since both touch the character sheet.

## 5. Collection & codex — scattered

Learning cards (13), heirloom tools, finish levels, towns, philanthropy projects, NPC ledgers — all exist, none gathered. A **codex page** (Record tab section): cards collected, heirlooms found, finish-level bests, towns grown, people met. Completionist gravity, near-zero sim cost.

## 6. Statistics that show, not count

The Record tab counts lifetime totals. It does not show trajectory. An income-per-day / cash-balance line (30-day window, canvas or SVG) makes "big meaningful numbers" visible as growth. Also: number formatting is plain `toLocaleString` — fine at current magnitudes, but the magnate stage will want K/M/B compacting with a toggle (design pillar: big numbers should *read* big).

## 7. Onboarding depth — adequate, not kind

The prologue teaches by doing, and Bev guides. There are no contextual tooltips for systems that arrive later (credit line, holdback, supervision ratio, strain). Popular idles either tutorialize or tooltip everything. A light "?" affordance on first encounter per system, writing into the learning-card collection, fits the learning mandate.

## 8. Known constraints — stated plainly

- **No cloud save** (static GitHub Pages): export codes are the bridge. Acceptable; revisit only if a backend ever enters scope.
- **No notifications** yet (queued): "your inspection passed / a promise slips tomorrow" is exactly the ping this game wants. Needs a service worker + permission flow; medium cost.
- **Sound/haptics**: ruled last by Richard; the Live Shift mini-game is where haptics would earn their keep first.
- **Social/leaderboards**: not feasible statically; skip without regret. The game is a solo craft.

## 9. Our own open threads (not genre gaps, but owed)

- Attributes & fatigue — next in the Juggle arc (rulings locked: 4 stats, bands-then-numbers, break-policy lever, use-it-or-lose-it).
- Plumbing as first new trade (Juggle Slice 3), then electrical on the same template.
- Town plates for Halston and Port Sable (Art Bible asset plan, unpainted).
- Aegis Phase A — awaiting Richard's go, and his ruling on named-crew deaths (default: injuries only).
- Playtest verdicts owed: trait emergence feel, inspection correction window, Juggle rhythm (gas, docks, calendar legibility).
- CI Node version bump (20 deprecation warnings on deploy runs).

## Recommended order (Sasquatch's, for Richard to rule on)

1. **Welcome-back report** — smallest build, biggest ritual.
2. **Attributes & fatigue** — already ruled, plugs into strain.
3. **Automation unlocks** — the GC fantasy completed.
4. **Achievements + codex** — cheap content, rides with attributes.
5. **Legacy shop** — when retirement next gets touched.
6. Daily contracts, notifications, statistics graph — as appetite allows.

*Gap review v0.1 — Sasquatch, 2026-12-10.*
