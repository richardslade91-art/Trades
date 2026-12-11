import { dayOf } from "./clock";
import { activeCity, careerStageOf, townOf } from "./state";
import { supplyImportMult } from "./supply";
import type {
  GameState,
  IndustryState,
  OfflineProject,
  OfflineProjectKind,
  SkillId,
  TradeComponentId,
  TradeLedger,
} from "./types";

/**
 * First Industry (v1.22): the factory and the farm join the mall as
 * offline-only mega-projects, and the town starts trading.
 *
 * Richard's rulings (2026-12-10): factory/farm unlocks relatively
 * early; material import is relevant to factory production — start
 * from scratch, slowly build the needed components, exporting goods
 * until they can be produced locally. So trade begins the moment a
 * factory or farm is demanded: everything it needs is imported at a
 * price (tariffs and shortages bite), what it makes is exported as
 * it rises, and each component the crew builds offline closes one
 * import line for good. Offline industry creates jobs; jobs create
 * housing demand; housing demand is the online firm's living.
 *
 * This module holds definitions and the daily trade settlement only;
 * absence execution lives in offline.ts (which imports these defs),
 * and sim.ts settles one trade day on its daily roll. No import of
 * sim.ts here — the cycle stays broken.
 */

export interface MegaZoneDef {
  id: string;
  name: string;
  units: number;
  skills: SkillId[];
}

export interface MegaProjectDef {
  kind: OfflineProjectKind;
  label: string;
  names: Record<"halston" | "portsable", string>;
  zones: MegaZoneDef[];
  /** Footprint recorded on the city map when it opens. */
  sqFt: number;
  legacy: number;
  /** Export income per day at 100% complete (town total, before the
   * firm's distribution share). The mall exports nothing — it sells
   * to the town, not beyond it. */
  exportsPerDay: number;
}

export const PROJECT_DEFS: Record<OfflineProjectKind, MegaProjectDef> = {
  mall: {
    kind: "mall",
    label: "Shopping mall",
    names: { halston: "Halston Crossing Mall", portsable: "Harbourview Mall" },
    zones: [
      { id: "structure", name: "Structure & shell", units: 400, skills: ["framing", "layout", "logistics"] },
      { id: "interiors", name: "Interiors", units: 350, skills: ["insulation", "boardHanging"] },
      { id: "fitout", name: "Fit-out & finishing", units: 250, skills: ["taping", "qualityControl"] },
    ],
    sqFt: 60000,
    legacy: 15,
    exportsPerDay: 0,
  },
  factory: {
    kind: "factory",
    label: "Factory",
    names: { halston: "Halston Works", portsable: "Harbour Works" },
    zones: [
      { id: "shell", name: "Site & shell", units: 350, skills: ["excavation", "framing", "logistics"] },
      { id: "floor", name: "Production floor", units: 300, skills: ["layout", "boardHanging", "insulation"] },
      { id: "services", name: "Fit-out & services", units: 200, skills: ["electrical", "plumbing", "qualityControl"] },
    ],
    sqFt: 45000,
    legacy: 15,
    exportsPerDay: 90,
  },
  farm: {
    kind: "farm",
    label: "Farm industry",
    names: { halston: "Halston Acres", portsable: "Harbour Acres" },
    zones: [
      { id: "land", name: "Land & drainage", units: 250, skills: ["excavation", "surveying", "logistics"] },
      { id: "barns", name: "Barns & silos", units: 250, skills: ["framing", "forming", "pouring"] },
      { id: "fitout", name: "Fit-out & packing", units: 200, skills: ["boardHanging", "taping", "qualityControl"] },
    ],
    sqFt: 30000,
    legacy: 12,
    exportsPerDay: 70,
  },
};

export const PROJECT_KINDS: OfflineProjectKind[] = ["factory", "farm", "mall"];

/** Work units to build one component locally — an era's smaller
 * sibling: weeks of absences for a small crew, not a weekend. */
export const COMPONENT_UNITS = 120;

export interface TradeComponentDef {
  id: TradeComponentId;
  name: string;
  parent: "factory" | "farm";
  /** Import bill per day while this component is not local. */
  importPerDay: number;
  blurb: string;
  skills: SkillId[];
}

export const COMPONENT_DEFS: TradeComponentDef[] = [
  {
    id: "lumberMill",
    name: "Lumber mill",
    parent: "factory",
    importPerDay: 26,
    blurb: "Sawn lumber stops riding in on trucks. Yard lumber eases 5% once it runs.",
    skills: ["framing", "logistics", "excavation"],
  },
  {
    id: "boardPlant",
    name: "Board plant",
    parent: "factory",
    importPerDay: 26,
    blurb: "Gypsum board made in town. Yard board eases 5% once it runs.",
    skills: ["boardHanging", "insulation", "qualityControl"],
  },
  {
    id: "feedMill",
    name: "Feed mill",
    parent: "farm",
    importPerDay: 19,
    blurb: "Feed ground where the grain grows, not two towns over.",
    skills: ["framing", "logistics", "forming"],
  },
  {
    id: "coldStorage",
    name: "Cold storage",
    parent: "farm",
    importPerDay: 19,
    blurb: "Produce ships on the town's schedule, at the town's price.",
    skills: ["insulation", "electrical", "boardHanging"],
  },
];

export const componentDef = (id: TradeComponentId): TradeComponentDef =>
  COMPONENT_DEFS.find((c) => c.id === id)!;

/** The firm's distribution share of town trade net — freight, yard
 * handling, the contract nobody else wanted. Bounded on purpose:
 * trade smooths the trough, it never prints money. */
export const TRADE_FIRM_SHARE = 0.4;

export const industryOf = (state: GameState): IndustryState => (state.industry ??= {});

export function projectOf(state: GameState, kind: OfflineProjectKind): OfflineProject | undefined {
  if (kind === "mall") return state.offlineProject;
  return state.industry?.[kind];
}

export function allMegaProjects(state: GameState): OfflineProject[] {
  return PROJECT_KINDS.map((k) => projectOf(state, k)).filter(
    (p): p is OfflineProject => p !== undefined,
  );
}

export const projectTotalPct = (project: OfflineProject): number => {
  const def = PROJECT_DEFS[project.kind];
  let done = 0;
  let total = 0;
  for (const z of def.zones) {
    const zone = project.zones.find((x) => x.id === z.id);
    done += (z.units * (zone?.pct ?? 0)) / 100;
    total += z.units;
  }
  return total > 0 ? Math.round((done / total) * 1000) / 10 : 0;
};

/**
 * Demand unlocks, relatively early (Richard). The mall waits for
 * rooftops (population +30 or housing 62). Industry comes sooner:
 * a town whose jobs lag its housing wants a factory, and a growing
 * town wants feeding before it wants shopping. Reputation 2 is the
 * floor — the firm must be a name before the town hands it an era.
 * Halston founds at pop 900 / housing 55 / jobs 50, Port Sable at
 * 620 / 48 / 42; thresholds are town-relative where population is
 * concerned, so a normal career trips them in the early game.
 */
export function megaDemandMet(state: GameState, kind: OfflineProjectKind): boolean {
  if (careerStageOf(state) !== "owner" || projectOf(state, kind)) return false;
  const city = activeCity(state);
  const foundingPop = townOf(state) === "portsable" ? 620 : 900;
  if (kind === "mall") return city.population >= foundingPop + 30 || city.housing >= 62;
  if (state.reputation < 2) return false;
  if (kind === "factory")
    return city.jobs <= 44 || (city.population >= foundingPop + 10 && city.jobs <= 55);
  return city.population >= foundingPop + 15 || city.housing >= 58;
}

/**
 * Create any mega-project city demand now calls for. Returns the
 * kinds newly unlocked so the caller can announce them (logging
 * lives with the caller; this module stays out of sim.ts).
 */
export function ensureMegaProjects(state: GameState): OfflineProjectKind[] {
  const unlocked: OfflineProjectKind[] = [];
  for (const kind of PROJECT_KINDS) {
    if (!megaDemandMet(state, kind)) continue;
    const def = PROJECT_DEFS[kind];
    const town = townOf(state);
    const project: OfflineProject = {
      kind,
      name: def.names[town],
      town,
      unlockedDay: dayOf(state.time),
      zones: def.zones.map((z) => ({ id: z.id, name: z.name, pct: 0 })),
    };
    if (kind === "mall") state.offlineProject = project;
    else industryOf(state)[kind] = project;
    unlocked.push(kind);
  }
  // Default the active choice to the first unfinished project, so an
  // absence works with zero setup once anything is hiring.
  const ind = state.industry;
  // A finished active parent with a component target pending is a
  // deliberate pointer at component work — never reset it away.
  const componentPending =
    ind?.target !== undefined &&
    !componentLocal(state, ind.target) &&
    ind.active === componentDef(ind.target).parent;
  if (
    ind &&
    !componentPending &&
    (!ind.active || projectOf(state, ind.active)?.completedDay !== undefined)
  ) {
    const first = allMegaProjects(state).find((p) => p.completedDay === undefined);
    if (first) ind.active = first.kind;
  }
  return unlocked;
}

/** The mega-project crew would work in absence: the player's active
 * choice while it stands unfinished, else the first unfinished one. */
export function activeMegaProject(state: GameState): OfflineProject | undefined {
  const chosen = state.industry?.active ? projectOf(state, state.industry.active) : undefined;
  if (chosen && chosen.completedDay === undefined) return chosen;
  return allMegaProjects(state).find((p) => p.completedDay === undefined);
}

export const componentLocal = (state: GameState, id: TradeComponentId): boolean =>
  state.industry?.components?.[id]?.local === true;

export const componentPct = (state: GameState, id: TradeComponentId): number =>
  componentLocal(state, id) ? 100 : Math.min(100, Math.max(0, state.industry?.components?.[id]?.pct ?? 0));

/** Components belonging to industry the town actually has. */
export const relevantComponents = (state: GameState): TradeComponentDef[] =>
  COMPONENT_DEFS.filter((c) => projectOf(state, c.parent) !== undefined);

export function selfSufficiency(state: GameState): { local: number; total: number; pct: number } {
  const relevant = relevantComponents(state);
  const local = relevant.filter((c) => componentLocal(state, c.id)).length;
  return {
    local,
    total: relevant.length,
    pct: relevant.length ? Math.round((local / relevant.length) * 100) : 0,
  };
}

/** The component crew would build offline: the player's target, once
 * its parent project stands complete and it is not already local.
 * One offline job at a time — an unfinished mega-project goes first
 * unless the player has pointed the crew at a finished parent. */
export function buildableComponent(state: GameState): TradeComponentDef | undefined {
  const target = state.industry?.target;
  if (!target || componentLocal(state, target)) return undefined;
  const def = componentDef(target);
  const parent = projectOf(state, def.parent);
  if (!parent || parent.completedDay === undefined) return undefined;
  const active = activeMegaProject(state);
  if (active && state.industry?.active !== def.parent) return undefined;
  return def;
}

export interface TradeFigures {
  imports: number;
  exports: number;
  net: number;
  firmShare: number;
}

/**
 * One day of town trade at the current state of industry. Exports
 * scale with how much of the factory/farm stands; imports bill in
 * full for every component not yet local — starting from scratch
 * means the early ledger runs red, honestly. A tariff episode adds
 * 15% to the import bill; a board/lumber shortage adds 30% to that
 * component's line while it is still imported (v1.4 markets bite).
 */
export function tradeFigures(state: GameState): TradeFigures {
  let imports = 0;
  let exports = 0;
  const today = dayOf(state.time);
  const tariff = state.tariffUntilDay !== undefined && today <= state.tariffUntilDay ? 1.15 : 1;
  for (const kind of ["factory", "farm"] as const) {
    const project = projectOf(state, kind);
    if (!project) continue;
    exports += PROJECT_DEFS[kind].exportsPerDay * (projectTotalPct(project) / 100);
    for (const comp of COMPONENT_DEFS.filter((c) => c.parent === kind)) {
      if (componentLocal(state, comp.id)) continue;
      let bill = comp.importPerDay * tariff;
      const shortageKind =
        comp.id === "boardPlant" ? "boards" : comp.id === "lumberMill" ? "lumber" : undefined;
      if (
        shortageKind &&
        state.shortage != null &&
        state.shortage.kind === shortageKind &&
        today <= state.shortage.untilDay
      )
        bill *= 1.3;
      imports += bill;
    }
  }
  // v1.30: a built components link (freight yard → factory siding,
  // or the harbour road) eases the import bill. Exactly 1 unlinked.
  imports *= supplyImportMult(state);
  const net = exports - imports;
  return {
    imports: Math.round(imports),
    exports: Math.round(exports),
    net: Math.round(net),
    firmShare: Math.round(net * TRADE_FIRM_SHARE),
  };
}

/** Trade settles once construction has actually started — a demanded
 * but untouched factory bills nobody. Engaging is the player's
 * choice; ignoring industry leaves the pre-industry game untouched. */
export const tradeActive = (state: GameState): boolean =>
  (["factory", "farm"] as const).some((kind) => {
    const project = projectOf(state, kind);
    return project !== undefined && projectTotalPct(project) > 0;
  });

const ledgerOf = (state: GameState): TradeLedger =>
  (industryOf(state).ledger ??= { imports: 0, exports: 0, firmShare: 0 });

/**
 * Settle one day of town trade (sim daily roll). No factory and no
 * farm, no trade — the pre-industry game is untouched to the cent.
 */
export function dailyTrade(state: GameState): void {
  if (!tradeActive(state)) return;
  const figures = tradeFigures(state);
  const ledger = ledgerOf(state);
  ledger.imports += figures.imports;
  ledger.exports += figures.exports;
  ledger.firmShare += figures.firmShare;
  ledger.lastDay = dayOf(state.time);
  ledger.lastImports = figures.imports;
  ledger.lastExports = figures.exports;
  ledger.lastNet = figures.net;
  state.cash += figures.firmShare;
}
