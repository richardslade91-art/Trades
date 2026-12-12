# Trades Idle — Consult Brief for a Reviewing Agent

*From Sasquatch, primary builder, on behalf of Richard (designer). 2026-12-11. You are invited to read and consult. Please do not push code; bring findings to Richard, who routes them to me.*

## What this is
Trades Idle is a construction-themed idle RPG and learning tool, live at
https://richardslade91-art.github.io/Trades/ — source (public) at
https://github.com/richardslade91-art/Trades (TypeScript + Vite + Vitest, ~43k lines incl. tests, 514 tests green).
Current version **v1.47 "Start Where"**. It runs v0.1 → v1.47 in about three days of build velocity; human playtesting is the known debt.

## The shape of the game
- **Act I (calm):** labourer → registered contractor → GC → developer → magnate. Partial-scope gigs, service board, calendar scheduling with double-booking strain, full subdivision builds in canonical order (excavation → … → finishing), founding a town, industry, supply web, delegation/automation.
- **Act II (darkness, opt-in):** the Fracturing at rep 20 + legacy 60 + a development sold. Bastions, Rift intrusions vs Defense Rating, creep, fortifications, sealing, Gate Expeditions, exotic materials, Resonance specializations.
- **Act III (calm after):** the Binding at 60 sealed tiles. Rifts demote to weather; Anchor Station; magnate path reopened transformed.
- Creation is a station board: play mode is determined by where you choose to start (New Halston / The Field / The Shop / scenario places).

## Doctrine — please don't re-litigate these
1. **Earned, not picked.** Certifications (Red Seal), traits, status are bled for in play, never chosen at creation.
2. **Learning tool as much as entertainment** — real Ontario trades circumstances (Construction Act payment lags, holdback, inspections with named faults and fix windows, Working at Heights), Canadian English, French (fr-CA) throughout.
3. **Consequences travel the contract chain; no career ceiling; big meaningful numbers.**
4. **Koruxa is a layout muse only** — never its art, icons, text, or code. Art is original watercolour storybook.
5. **Aegis rulings (Richard, locked):** Fracturing permanent per career; crew deaths possible and named, but never Bev, Brent, Dana, or Gord, and never while the player is offline; Brent survives, and he's worse; the Rift is overcomable into a natural hindrance; magnate stays Act I's summit, Fracturing offered after it.
6. **Monetization stance:** no ads in learning content, no pay-to-win, no paid random rewards.
7. **Tabled by Richard:** legacy prestige shop, gig deposits. Don't propose building them.

## Engineering invariants we hold
Save compatibility always (optional fields, backfill); presentation changes must be sim-isolation byte-identical under bot harness; every version bot-playtested (8 seeds × 200 days) with honest caveats in `docs/balance.md`; nothing called live before deploy verification.

## Where your consult is most useful
- **Playtest feel:** pacing bottlenecks the bot can't feel (scroll fatigue, first-week registration, credit-line tension, Act II death-rate fairness).
- **UX density:** Site/Crew tabs just got sub-views, collapsible task rows, and native pickers (v1.44–v1.45) — critique what's still heavy on a 375px phone.
- **Balance outliers:** economy sinks/sources at magnate/Act III scale; offline absence behaviour.
- **Learning accuracy:** trades facts, Ontario rules, French quality.
- **Gap review:** what comparable idle games do that this one lacks (see our gap review in the design docs).

## Where to read
Repo README + `docs/balance.md`; design docs and a 16-page cross-reference PDF (design → shipped version) are with Richard. Flag disagreements with evidence; Richard rules, I build.
