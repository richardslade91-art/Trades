import { seasonOfDay } from "./content";
import { createRng } from "./rng";
import { activeCity, cityOf, portCityOf, townOf } from "./state";
import type {
  GameState,
  Lot,
  OfflineProject,
  PackageKind,
  PackageOrder,
  Project,
  SupplyLineId,
  TownId,
} from "./types";

/**
 * The Supply Web (v1.30): towns feeding towns, and the two
 * subcontractor-only trades.
 *
 * Each town develops a specialization from what was actually built
 * there — a lumber mill makes a timber town, a farm feeds people,
 * Port Sable's harbour imports cheap. Specialization is derived
 * and displayed always, but no price reads it until the player
 * builds a link into it (yard → depot → siding, levels 1–3):
 * towns feed towns once somebody builds the road. That keeps the
 * default game byte-identical to v1.29 and makes the web an
 * earned, legible investment, not ambient noise.
 *
 * Flow: a town supplies the town you're based in at full strength
 * locally, 65% across the road (transport eats the rest; a level-3
 * siding also kills the extra lead time). Effects are bounded:
 * board/lumber prices ease at most 9%, a shortage spike is muted
 * by at most 12 points of its 30, component imports ease at most
 * 12%, and food flow supports population a fraction of a person
 * a day. A shortage in a line you've linked into still bites —
 * it just bites a town with a road less.
 *
 * Masonry and glazing are packages from named specialist firms
 * (matrix call: subcontractor flavour, never player trades).
 * Ordered after framing, lead time runs, install takes days —
 * mortar won't cure in a downpour or deep cold — deposit up
 * front, balance on completion, quality rolled at install from a
 * derived stream so ordering never reshuffles the core RNG.
 * Installed clean, brick and glass price into the sale (lots) or
 * pay a contract bonus (commercial); a fault halves the bonus
 * and is named in the build log.
 */

export const SUPPLY_LINES: SupplyLineId[] = ["lumber", "board", "components", "food"];
export const TOWN_IDS: TownId[] = ["halston", "portsable"];

export interface SupplyLineDef {
  id: SupplyLineId;
  label: string;
  /** What the link is called at levels 1, 2, 3. */
  linkNames: [string, string, string];
  blurb: string;
  /** Founder/Gord flavour on first investment. */
  flavour: string;
}

export const SUPPLY_DEFS: Record<SupplyLineId, SupplyLineDef> = {
  lumber: {
    id: "lumber",
    label: "Lumber",
    linkNames: ["Timber yard", "Lumber depot", "Mill siding"],
    blurb: "Sawn lumber from the town that mills it — yard bundles ease up to 9%, and a lumber shortage spikes less.",
    flavour: "Elias Crowe walks the stacks twice before he nods. \"Sawn here, stacked here, sold here. That's how a town feeds itself.\"",
  },
  board: {
    id: "board",
    label: "Board",
    linkNames: ["Board shed", "Board depot", "Board-plant siding"],
    blurb: "Gypsum board from the town that makes it — yard boards ease up to 9%, and a board shortage spikes less.",
    flavour: "Gord taps a sheet with one knuckle. \"Local board doesn't ride a truck past three towns to get here. You'll feel that in the price.\"",
  },
  components: {
    id: "components",
    label: "Components",
    linkNames: ["Freight yard", "Component depot", "Factory siding"],
    blurb: "Factory components and harbour freight — the town trade import bill eases up to 12%.",
    flavour: "Marta Venn checks the manifest against her own ledger, twice. \"Freight you can plan around is freight that stops taxing you.\"",
  },
  food: {
    id: "food",
    label: "Food",
    linkNames: ["Market yard", "Cold-store depot", "Farm siding"],
    blurb: "Food from the town that grows it — population is supported day by day where people actually live.",
    flavour: "August Thibault buys the first crate himself. \"A town that can feed its crews can keep its crews.\"",
  },
};

/** Cash cost to reach level 1, 2, 3 in a line. */
export const SUPPLY_LEVEL_COSTS = [4000, 9000, 18000];
/** Upkeep per level per day — yards need a hand and a roof. */
export const SUPPLY_UPKEEP_PER_LEVEL = 3;
/** How much of a specialization a link level actually moves. */
const LEVEL_FACTOR = [0, 0.6, 0.8, 1];
/** Transport eats the rest of a cross-town flow. */
export const REMOTE_FLOW_FACTOR = 0.65;

export const townName = (town: TownId): string => (town === "portsable" ? "Port Sable" : "New Halston");

const projectPct = (p: OfflineProject | undefined): number => {
  if (!p || !p.zones.length) return 0;
  return p.zones.reduce((a, z) => a + z.pct, 0) / p.zones.length;
};

/**
 * A town's specialization, 0–100 per line, derived from what
 * stands there: the mill, the plant, the factory, the farm, the
 * mall, the harbour, the founding sawmill heritage. Displayed
 * always; priced only through a built link.
 */
export function townSpec(state: GameState, town: TownId): Record<SupplyLineId, number> {
  const ind = state.industry;
  const factory = ind?.factory;
  const farm = ind?.farm;
  const mall = state.offlineProject;
  const local = (c: { local?: boolean } | undefined) => c?.local === true;
  const inTown = (p: OfflineProject | undefined) => p !== undefined && p.town === town;
  const founding = state.foundingStart === true && town === "halston";

  const lumber =
    (town === "halston" ? (founding ? 20 : 10) : 5) +
    (local(ind?.components?.lumberMill) ? (inTown(factory) ? 55 : 15) : 0) +
    (inTown(factory) ? projectPct(factory) * 0.2 : 0);
  const board =
    5 +
    (local(ind?.components?.boardPlant) ? (inTown(factory) ? 55 : 15) : 0) +
    (inTown(factory) ? projectPct(factory) * 0.2 : 0);
  const components =
    (town === "portsable" ? 30 : 5) +
    (inTown(factory) ? projectPct(factory) * 0.55 : 0) +
    (inTown(mall) && mall?.completedDay !== undefined ? 10 : 0);
  const food =
    (town === "halston" ? (founding ? 15 : 10) : 10) +
    (inTown(farm) ? projectPct(farm) * 0.55 : 0) +
    (local(ind?.components?.feedMill) && inTown(farm) ? 15 : 0) +
    (local(ind?.components?.coldStorage) && inTown(farm) ? 15 : 0) +
    (inTown(mall) && mall?.completedDay !== undefined ? 10 : 0);

  const cap = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
  return { lumber: cap(lumber), board: cap(board), components: cap(components), food: cap(food) };
}

/** Why a town scores what it scores — the legible derivation. */
export function townSpecReasons(state: GameState, town: TownId): string[] {
  const ind = state.industry;
  const reasons: string[] = [];
  if (town === "portsable") reasons.push("the harbour imports cheap");
  if (town === "halston" && state.foundingStart) reasons.push("Crowe's sawmill heritage");
  const here = (p: OfflineProject | undefined) => p !== undefined && p.town === town;
  if (here(ind?.factory)) reasons.push(`${ind!.factory!.name} ${Math.round(projectPct(ind!.factory))}% standing`);
  if (here(ind?.farm)) reasons.push(`${ind!.farm!.name} ${Math.round(projectPct(ind!.farm))}% standing`);
  if (here(state.offlineProject) && state.offlineProject?.completedDay !== undefined)
    reasons.push(`${state.offlineProject.name} open`);
  if (ind?.components?.lumberMill?.local && here(ind.factory)) reasons.push("lumber mill local");
  if (ind?.components?.boardPlant?.local && here(ind.factory)) reasons.push("board plant local");
  if (ind?.components?.feedMill?.local && here(ind.farm)) reasons.push("feed mill local");
  if (ind?.components?.coldStorage?.local && here(ind.farm)) reasons.push("cold storage local");
  const city = town === "portsable" ? portCityOf(state) : cityOf(state);
  if (city.buildings.length >= 10) reasons.push(`${city.buildings.length} buildings standing`);
  return reasons;
}

export const supplyLevel = (state: GameState, town: TownId, line: SupplyLineId): number =>
  Math.max(0, Math.min(3, state.supply?.investments?.[town]?.[line] ?? 0));

export const anySupplyInvestment = (state: GameState): boolean =>
  TOWN_IDS.some((t) => SUPPLY_LINES.some((l) => supplyLevel(state, t, l) > 0));

export interface SupplyFlow {
  /** 0–1: how much of the line's strength actually arrives. */
  flow: number;
  source: TownId;
  remote: boolean;
  level: number;
}

/** The best route into the target town for one line. Zero flow
 * until a link exists somewhere — the default game is untouched. */
export function supplyFlow(state: GameState, line: SupplyLineId, target: TownId = townOf(state)): SupplyFlow {
  let best: SupplyFlow = { flow: 0, source: target, remote: false, level: 0 };
  for (const town of TOWN_IDS) {
    const level = supplyLevel(state, town, line);
    if (level === 0) continue;
    const remote = town !== target;
    const flow =
      (townSpec(state, town)[line] / 100) * LEVEL_FACTOR[level] * (remote ? REMOTE_FLOW_FACTOR : 1);
    if (flow > best.flow) best = { flow, source: town, remote, level };
  }
  return best;
}

/** Yard price multiplier for board/lumber through the web.
 * Exactly 1 with no link built. */
export const supplyPriceMult = (state: GameState, kind: "boards" | "lumber"): number =>
  1 - 0.09 * supplyFlow(state, kind === "boards" ? "board" : "lumber").flow;

/** A shortage spike through the web: 1.30 unlinked, muted by up
 * to 12 points where a road exists. The bite remains; the road
 * is why it's smaller. */
export const supplyShortageMult = (state: GameState, kind: "boards" | "lumber"): number =>
  1.3 - 0.12 * supplyFlow(state, kind === "boards" ? "board" : "lumber").flow;

/** Component import multiplier for the town trade ledger. */
export const supplyImportMult = (state: GameState): number =>
  1 - 0.12 * supplyFlow(state, "components").flow;

/** Extra lead hours when the best source is across the road and
 * the siding (level 3) hasn't been built to kill the wait. */
export function supplyLeadHours(state: GameState, kind: "boards" | "lumber"): number {
  const f = supplyFlow(state, kind === "boards" ? "board" : "lumber");
  return f.flow > 0 && f.remote && f.level < 3 ? 4 : 0;
}

/* ---------- Masonry & glazing packages ---------- */

export interface PackageFirm {
  id: string;
  name: string;
  reliability: number;
  priceMult: number;
  leadDays: number;
  installDays: number;
  blurb: string;
}

export interface PackageDef {
  kind: PackageKind;
  label: string;
  /** $ per footprint sq ft on a subdivision house. */
  lotRate: number;
  /** $ per contract sq ft on a commercial job. */
  projectRate: number;
  /** Sale multiplier when installed clean on a house. */
  saleMult: number;
  /** Contract bonus fraction when installed before completion. */
  contractBonus: number;
  firms: PackageFirm[];
  faultLabel: string;
}

export const PACKAGE_DEFS: Record<PackageKind, PackageDef> = {
  masonry: {
    kind: "masonry",
    label: "Brick & block veneer",
    lotRate: 1.1,
    projectRate: 0.35,
    saleMult: 1.035,
    contractBonus: 0.02,
    faultLabel: "mortar staining and two cracked units",
    firms: [
      {
        id: "kowalski",
        name: "Kowalski Masonry",
        reliability: 0.92,
        priceMult: 1,
        leadDays: 7,
        installDays: 3,
        blurb: "Three generations of brick. Slow to book, straight when laid.",
      },
      {
        id: "redbrick",
        name: "Redbrick & Sons",
        reliability: 0.76,
        priceMult: 0.82,
        leadDays: 5,
        installDays: 4,
        blurb: "Cheaper and sooner. The joints tell you why, if you look.",
      },
    ],
  },
  glazing: {
    kind: "glazing",
    label: "Windows & glass",
    lotRate: 0.75,
    projectRate: 0.25,
    saleMult: 1.025,
    contractBonus: 0.015,
    faultLabel: "a cracked sealed unit and caulking like toothpaste",
    firms: [
      {
        id: "clearline",
        name: "Clearline Glass",
        reliability: 0.93,
        priceMult: 1,
        leadDays: 6,
        installDays: 2,
        blurb: "Measured twice, sealed once. The glass disappears; the light doesn't.",
      },
      {
        id: "harbourglass",
        name: "Harbour Glass Co.",
        reliability: 0.79,
        priceMult: 0.84,
        leadDays: 4,
        installDays: 3,
        blurb: "Port Sable prices and a harbour schedule — quick, if the boat is in.",
      },
    ],
  },
};

export const PACKAGE_KINDS: PackageKind[] = ["masonry", "glazing"];

export const packageFirm = (kind: PackageKind, firmId: string): PackageFirm | undefined =>
  PACKAGE_DEFS[kind].firms.find((f) => f.id === firmId);

export function packageQuote(
  kind: PackageKind,
  firm: PackageFirm,
  areaSqFt: number,
  lot: boolean,
): { price: number; deposit: number } {
  const def = PACKAGE_DEFS[kind];
  const price = Math.round(areaSqFt * (lot ? def.lotRate : def.projectRate) * firm.priceMult);
  return { price, deposit: Math.round(price * 0.4) };
}

/** Sale multiplier from installed packages. Exactly 1 with none;
 * a fault install earns half its bonus — brick is brick, even
 * stained. */
export function packageSaleMult(lot: Lot): number {
  let mult = 1;
  for (const p of lot.packages ?? []) {
    if (p.state === "installed") mult *= PACKAGE_DEFS[p.kind].saleMult;
    else if (p.state === "fault") mult *= 1 + (PACKAGE_DEFS[p.kind].saleMult - 1) / 2;
  }
  return mult;
}

export interface SupplyEvent {
  kind: "info" | "money" | "warn";
  title: string;
  body: string;
}

const hashSeed = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

/**
 * One day of the web (sim daily roll): upkeep on built links,
 * food supporting the town you're based in, and package crews
 * arriving/installing. No investment and no packages = no-op,
 * exactly v1.29. Events are returned for the caller to log.
 */
export function dailySupply(state: GameState, today: number): SupplyEvent[] {
  const events: SupplyEvent[] = [];
  const invested = anySupplyInvestment(state);
  const lots = state.subdivision?.lots ?? [];
  const projects = state.projects ?? (state.project ? [state.project] : []);
  const hasPackages =
    lots.some((l) => (l.packages ?? []).some((p) => p.state === "ordered" || p.state === "installing")) ||
    projects.some((p) => (p.packages ?? []).some((x) => x.state === "ordered" || x.state === "installing"));
  if (!invested && !hasPackages) return events;

  if (invested) {
    let upkeep = 0;
    for (const town of TOWN_IDS)
      for (const line of SUPPLY_LINES) upkeep += supplyLevel(state, town, line) * SUPPLY_UPKEEP_PER_LEVEL;
    if (upkeep > 0) {
      state.cash -= upkeep;
      if (state.supply) state.supply.upkeepPaid = (state.supply.upkeepPaid ?? 0) + upkeep;
    }
    // Food flow supports the town people live in: a fraction of a
    // person a day, only where housing can take them. Bounded and
    // honest — farms feed towns, they don't conjure them.
    const food = supplyFlow(state, "food");
    if (food.flow > 0) {
      const city = activeCity(state);
      if (city.housing >= 45) city.population += 0.8 * food.flow;
    }
    // A shortage biting a linked line is named once, with the road
    // in the sentence — shortages bite visibly, per the design.
    if (state.shortage && today === state.shortage.untilDay) {
      const kind = state.shortage.kind;
      const flow = supplyFlow(state, kind === "boards" ? "board" : "lumber");
      if (flow.flow > 0)
        events.push({
          kind: "info",
          title: "The road held",
          body: `The ${kind} shortage ends today. ${townName(flow.source)} kept ${townName(townOf(state))} supplied through the ${SUPPLY_DEFS[kind === "boards" ? "board" : "lumber"].linkNames[flow.level - 1].toLowerCase()} — the spike bit, but it bit less. Gord: "That's what the road is for."`,
        });
    }
  }

  const season = seasonOfDay(today);
  const wet = state.weatherUntil !== undefined && state.time < state.weatherUntil;

  const advancePackage = (
    pkg: PackageOrder,
    where: string,
    seedKey: string,
    onDone: (clean: boolean) => void,
  ): void => {
    const def = PACKAGE_DEFS[pkg.kind];
    if (pkg.state === "ordered") {
      if (today < pkg.arriveDay) return;
      pkg.state = "installing";
      events.push({
        kind: "info",
        title: `${def.label} crew on site`,
        body: `${pkg.firm} lands at ${where} — ${def.label.toLowerCase()} installs over the next ${pkg.installDaysLeft} working day${pkg.installDaysLeft === 1 ? "" : "s"}. Balance of $${(pkg.price - pkg.depositPaid).toLocaleString()} due on completion.`,
      });
      return;
    }
    if (pkg.state !== "installing") return;
    // Mortar won't cure in a downpour, and deep cold stops brick
    // outright. Glass goes in regardless — sealed units don't care.
    if (pkg.kind === "masonry" && (wet || season === "Winter")) {
      const rng = createRng(hashSeed(`${seedKey}:stall:${today}`));
      if (wet || rng.chance(0.5)) {
        events.push({
          kind: "warn",
          title: "Masonry waits on weather",
          body: `${pkg.firm} tarps the scaffold at ${where} — ${wet ? "rain on fresh mortar is just expensive mud" : "mortar won't cure in this cold"}. The install clock holds; the balance waits with it.`,
        });
        return;
      }
    }
    pkg.installDaysLeft -= 1;
    if (pkg.installDaysLeft > 0) return;
    const rng = createRng(hashSeed(`${seedKey}:quality:${pkg.orderedDay}`));
    const clean = rng.next() < pkg.reliability;
    pkg.state = clean ? "installed" : "fault";
    pkg.doneDay = today;
    const balance = pkg.price - pkg.depositPaid;
    state.cash -= balance;
    if (state.supply) state.supply.packageSpend = (state.supply.packageSpend ?? 0) + balance;
    onDone(clean);
    events.push({
      kind: clean ? "money" : "warn",
      title: clean ? `${def.label} installed` : `${def.label} installed — with a fault`,
      body: clean
        ? `${pkg.firm} finishes at ${where}, clean. Balance $${balance.toLocaleString()} paid. ${pkg.kind === "masonry" ? "Brick reads from the street; buyers price it before they park." : "Good glass disappears and the light stays — buyers feel it in the kitchen."}`
        : `${pkg.firm} finishes at ${where}, but the walk finds ${def.faultLabel}. Balance $${balance.toLocaleString()} paid — the contract was the contract. Half the upgrade's value survives; the log remembers the rest.`,
    });
  };

  for (const lot of lots) {
    for (const pkg of lot.packages ?? []) {
      advancePackage(pkg, `Lot ${lot.number}`, `lot:${lot.id}:${pkg.kind}`, (clean) => {
        lot.log.push({
          task: "finishing",
          day: today,
          workers: [pkg.firm],
          result: clean
            ? `${PACKAGE_DEFS[pkg.kind].label} installed clean by ${pkg.firm}`
            : `${PACKAGE_DEFS[pkg.kind].label} by ${pkg.firm} — fault: ${PACKAGE_DEFS[pkg.kind].faultLabel}`,
          ...(clean ? {} : { fault: true }),
        });
        // Clean specialist work closes an open deficiency — the
        // final walk reads a house that was finished by trades.
        if (clean && lot.deficiencies && lot.deficiencies.length > 0) lot.deficiencies.pop();
      });
    }
  }
  for (const p of projects) {
    for (const pkg of p.packages ?? []) {
      advancePackage(pkg, p.name, `project:${p.id}:${pkg.kind}`, (clean) => {
        if (p.completed) {
          events.push({
            kind: "warn",
            title: "Package landed after completion",
            body: `${pkg.firm}'s ${PACKAGE_DEFS[pkg.kind].label.toLowerCase()} reached ${p.name} after the job closed — no contract bonus. Order earlier; lead time is real.`,
          });
          return;
        }
        const bonus = Math.round(
          p.contractValue * PACKAGE_DEFS[pkg.kind].contractBonus * (clean ? 1 : 0.5),
        );
        state.cash += bonus;
        events.push({
          kind: "money",
          title: "Upgrade bonus paid",
          body: `The owner pays a $${bonus.toLocaleString()} upgrade allowance for the ${PACKAGE_DEFS[pkg.kind].label.toLowerCase()} on ${p.name}${clean ? "" : " — halved for the fault"}. Specialist work, specialist money.`,
        });
      });
    }
  }
  return events;
}

/** Is a package orderable on this lot right now? Framing must
 * stand first — veneer and glass hang on a frame, in that order
 * of operations — and the house must not be sold. */
export function lotPackageBlocker(_state: GameState, lot: Lot, kind: PackageKind): string | null {
  if ((lot.packages ?? []).some((p) => p.kind === kind))
    return `${PACKAGE_DEFS[kind].label} is already ordered for Lot ${lot.number}.`;
  if (lot.sale?.soldDay !== undefined) return "The house is sold — upgrades are the buyer's call now.";
  const framed = lot.check?.framing === "passed" || lot.done.framing >= lot.required.framing;
  if (!framed) return "Framing first — veneer and glass hang on a frame that stands and passed.";
  return null;
}

export function projectPackageBlocker(_state: GameState, p: Project, kind: PackageKind): string | null {
  if (p.solo) return "Service work is partial scope — packages are contract work.";
  if (p.completed) return "That job is finished.";
  if (p.totalSqFt < 2500) return "Specialist firms won't mobilize under 2,500 sq ft.";
  if ((p.packages ?? []).some((x) => x.kind === kind))
    return `${PACKAGE_DEFS[kind].label} is already ordered on ${p.name}.`;
  return null;
}
