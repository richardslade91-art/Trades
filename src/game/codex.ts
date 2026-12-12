import { CARDS, type CardDef, type CardTheme } from "./content";
import type { GameState, GroundTaskId } from "./types";

/**
 * The Codex Complete (v1.38): the learning corpus, organized.
 *
 * Collection is DERIVED, never written: a card is collected when
 * the career's own facts say the lesson has happened — the
 * original thirteen also keep their sim-event unlock record
 * (`unlockedCards`), and the union is the collection. Nothing
 * here writes state, reads RNG, or feeds the sim, so a veteran
 * opening v1.38 collects retroactively and every career plays
 * byte-identically to v1.37. No save-format change at all.
 */

export const CARD_THEMES: { id: CardTheme; label: string; labelFr: string }[] = [
  { id: "site", label: "Site craft", labelFr: "Métier de chantier" },
  { id: "business", label: "Business", labelFr: "Affaires" },
  { id: "town", label: "Town", labelFr: "Ville" },
  { id: "people", label: "People", labelFr: "Gens" },
];

const lotsOf = (s: GameState) => s.subdivision?.lots ?? [];
const projectsOf = (s: GameState) => s.projects ?? (s.project ? [s.project] : []);
const lotPassed = (s: GameState, ...tasks: GroundTaskId[]): boolean =>
  lotsOf(s).some((lot) => tasks.some((t) => lot.check?.[t] === "passed"));

const gradeTouched = (s: GameState): boolean => {
  const piles = s.gradePiles;
  if (piles) {
    for (const mat of [piles.boards, piles.lumber])
      for (const pile of [mat.yard, mat.floor])
        if ((pile.economy ?? 0) > 0 || (pile.premium ?? 0) > 0) return true;
  }
  if (lotsOf(s).some((l) => (l.materialGrade && l.materialGrade !== "standard") || l.gradeUse)) return true;
  return projectsOf(s).some((p) => p.gradeUse?.board || p.gradeUse?.lumber);
};

const supplyLinked = (s: GameState): boolean =>
  Object.values(s.supply?.investments ?? {}).some((lines) =>
    Object.values(lines ?? {}).some((level) => (level ?? 0) > 0),
  );

/**
 * Encounter predicates for the v1.38 corpus: pure reads of career
 * facts. The original thirteen unlock by sim event as they always
 * have; a few also derive here so a veteran whose unlock record
 * predates a card still collects it.
 */
const ENCOUNTERED: Record<string, (s: GameState) => boolean> = {
  // Originals with a durable fact behind the event.
  firstPunch: (s) => (s.projectsCompletedTotal ?? 0) >= 1,
  bankruptcyCard: (s) => (s.bankruptcies ?? 0) >= 1,
  // Site craft.
  faultFix: (s) =>
    projectsOf(s).some((p) => (p.inspectionFaults?.length ?? 0) > 0 || p.faultFixBy !== undefined) ||
    lotsOf(s).some((l) => Object.values(l.check ?? {}).includes("fault")),
  orderOps: (s) => s.subdivision !== undefined,
  underground: (s) => lotPassed(s, "plumbing", "electrical"),
  roofingCard: (s) => lotPassed(s, "roofing"),
  hvacCard: (s) => lotPassed(s, "hvacSet", "roughHvac"),
  gradesCard: gradeTouched,
  // People.
  breakCard: (s) => s.breakPolicy !== undefined && s.breakPolicy !== "flexible",
  heirloomCard: (s) => Object.keys(s.heirlooms ?? {}).length >= 1,
  // Business.
  // v1.53: the calendar left the page; the dial is the lesson now.
  // Legacy manual pins/stats still count for older careers.
  scheduling: (s) =>
    s.calendar?.appetite !== undefined ||
    (s.calendar?.pins.some((p) => !p.auto) ?? false) ||
    (s.calendar?.stats?.kept ?? 0) + (s.calendar?.stats?.slipped ?? 0) + (s.calendar?.stats?.buffered ?? 0) > 0,
  gasCard: (s) => (s.juggleStats?.trips ?? 0) > 0,
  serviceCard: (s) => (s.juggleStats?.serviceCompleted ?? 0) >= 1,
  sideWorkCard: (s) => (s.sideWork?.stats?.shiftHours ?? 0) > 0,
  equipmentCard: (s) => (s.fleet?.units.length ?? 0) > 0,
  // Town.
  supplyCard: supplyLinked,
  foundersCard: (s) => (s.daily?.completed ?? 0) >= 1,
  townStageCard: (s) =>
    (s.foundingStart === true && (s.city?.population ?? 0) >= 140) ||
    (s.city?.population ?? 0) >= 1600 ||
    (s.portCity?.population ?? 0) >= 1600,
  techCard: (s) => s.magnate?.research != null || Object.keys(s.magnate?.tech ?? {}).length >= 1,
  // Act II (v1.40): the learning mandate survives the apocalypse.
  damagedStructure: (s) => s.aegis?.fracturedDay !== undefined,
  disasterBasics: (s) => (s.aegis?.history?.length ?? 0) >= 1,
  bastionBuilding: (s) => (s.aegis?.repelled ?? 0) >= 1,
  // Phase B (v1.41): the wound, answered with works.
  deepCard: (s) =>
    (s.aegis?.expeditionsDone ?? 0) >= 1 ||
    Object.values(s.aegis?.exotics ?? {}).some((n) => (n ?? 0) > 0),
  // Act III (v1.43): the mature calm, collected on the Binding.
  bindingCard: (s) => s.aegis?.bindingDay !== undefined,
  woundCard: (s) =>
    (s.aegis?.sealedTiles ?? 0) >= 1 ||
    Object.values(s.aegis?.fortifications ?? {}).some(
      (f) => (f?.wall ?? 0) + (f?.pylon ?? 0) + (f?.watch ?? 0) >= 1,
    ),
};

/** Every card the career has collected: sim-event record ∪ derived.
 * Derived collections latch into the record (v1.52.2) — a card
 * earned is earned, even if the predicate later un-happens
 * (break policy changed back, fleet sold, population dipped). */
export function collectedCardIds(state: GameState): Set<string> {
  const collected = new Set<string>(state.unlockedCards ?? []);
  for (const card of CARDS) {
    if (collected.has(card.id)) continue;
    if (ENCOUNTERED[card.id]?.(state)) {
      collected.add(card.id);
      (state.unlockedCards ??= []).push(card.id);
    }
  }
  return collected;
}

export const cardCollected = (state: GameState, id: string): boolean =>
  collectedCardIds(state).has(id);

export interface ThemeProgress {
  theme: CardTheme;
  label: string;
  labelFr: string;
  collected: number;
  total: number;
  cards: CardDef[];
}

/** The codex shelves, in reading order, with completion counts. */
export function codexShelves(state: GameState): ThemeProgress[] {
  const collected = collectedCardIds(state);
  return CARD_THEMES.map((t) => {
    const cards = CARDS.filter((c) => c.theme === t.id);
    return {
      theme: t.id,
      label: t.label,
      labelFr: t.labelFr,
      collected: cards.filter((c) => collected.has(c.id)).length,
      total: cards.length,
      cards,
    };
  });
}
