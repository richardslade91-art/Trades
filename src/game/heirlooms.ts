import { stageIndex, townStageOf } from "./founding";
import type { GameState, HeirloomId, HeirloomRecord, Worker } from "./types";

/**
 * Heirlooms (v1.34): named tool loot with history.
 *
 * Tool kits were always the game's loot — bargain, trade grade,
 * premium, bought or won on a quality roll. Heirlooms are the
 * tier above the table: eight named tools, each earned
 * deterministically at a career milestone, each carrying the
 * story of the day it was earned. No RNG grind for the named
 * ones, nothing for sale, and nothing bought with prestige
 * currency — the legacy shop stays tabled by Richard's ruling.
 * These are earned the way the Red Seal is earned: by doing the
 * thing, once, for real.
 *
 * One heirloom per worker, equipped from the Record tab display
 * case. Effects are small, bounded, and tied to each tool's
 * story: Bev's trowel teaches, the founders' square frames true
 * and quick, the first house's level rests the hands that carry
 * it. Field work wears condition slowly (the effect never falls
 * below 60% of posted strength); a sharpen-and-oil for $25
 * restores it — light-touch maintenance, never a chore wheel.
 *
 * Retirement: heirlooms carry to the next career, all of them,
 * no choice and no currency — legacy in the literal sense, a
 * tool box handed down. That is not the tabled legacy shop;
 * nothing is spent and nothing is picked.
 *
 * This module is definitions + derivation + the daily latch
 * (returning events for sim.ts to log), like magnate.ts. Absent
 * state = no heirlooms: every multiplier below reads 1, so a
 * career without them plays v1.33 exactly. Earning is
 * retroactive on the day roll, as achievements are — a veteran
 * opening v1.34 finds the case already holding what the career
 * already earned, dated the morning it is recognized.
 */

export type HeirloomKind = "mentor" | "pace" | "fatigue" | "quality" | "xp";

export interface HeirloomDef {
  id: HeirloomId;
  name: string;
  nameFr: string;
  /** Where it came from — the story is the loot. */
  provenance: string;
  provenanceFr: string;
  /** The milestone, in plain terms. Shown locked, like achievements. */
  terms: string;
  termsFr: string;
  /** The mechanical effect, posted honestly. */
  effect: string;
  effectFr: string;
  kind: HeirloomKind;
  /** Posted strength: pace/xp/mentor add this fraction, fatigue
   * and deficiency pressure shed it. Single-digit, except the
   * mentor's teaching and the quality tools' relative cut on a
   * chance that is already small. */
  magnitude: number;
  earned: (state: GameState) => boolean;
}

/** Gigs finished with your own hands, prologue and service alike. */
export const gigsFinished = (state: GameState): number =>
  (state.gigRecord?.gigs ?? 0) + (state.juggleStats?.serviceCompleted ?? 0);

/** A subdivision where every house closed with zero deficiencies
 * and a fault-free build log — the clean book, whole street. */
export const cleanSubdivision = (state: GameState): boolean => {
  const lots = state.subdivision?.lots ?? [];
  return (
    lots.length >= 8 &&
    lots.every(
      (lot) =>
        lot.check?.deficiencies === "passed" &&
        (lot.deficiencies?.length ?? 0) === 0 &&
        !lot.log.some((e) => e.fault),
    )
  );
};

export const HEIRLOOMS: HeirloomDef[] = [
  {
    id: "bevTrowel",
    name: "Bev's first trowel",
    nameFr: "La première truelle de Bev",
    provenance:
      "Bev pressed it into your hands after your tenth gig: \"You work like someone taught you. Now teach.\" The handle is worn to the shape of her grip.",
    provenanceFr:
      "Bev vous l'a mise dans les mains après votre dixième contrat : « Tu travailles comme quelqu'un à qui on a enseigné. À ton tour d'enseigner. » Le manche a pris la forme de sa prise.",
    terms: "Finish 10 gigs with your own hands.",
    termsFr: "Terminer 10 contrats de vos propres mains.",
    effect: "Apprentices working alongside the carrier learn 10% faster.",
    effectFr: "Les apprentis qui travaillent aux côtés du porteur apprennent 10 % plus vite.",
    kind: "mentor",
    magnitude: 0.1,
    earned: (s) => gigsFinished(s) >= 10,
  },
  {
    id: "foundersSquare",
    name: "The square that framed the founders' hall",
    nameFr: "L'équerre qui a charpenté la salle des fondateurs",
    provenance:
      "Crowe kept it in the sawmill office for forty years. When the town's funding became your place to carry, he left it on your bench without a word.",
    provenanceFr:
      "Crowe l'a gardée dans le bureau du moulin pendant quarante ans. Quand le financement du village est devenu votre affaire, il l'a laissée sur votre établi sans un mot.",
    terms: "Raise the first structure of a founding town, or take the founders' torch.",
    termsFr: "Lever la première structure d'un village fondateur, ou reprendre le flambeau des fondateurs.",
    effect: "Carrier's field pace +3%.",
    effectFr: "Rythme de chantier du porteur +3 %.",
    kind: "pace",
    magnitude: 0.03,
    earned: (s) =>
      s.foundingTown?.firstStructureDay !== undefined ||
      s.daily?.torchPassedDay !== undefined,
  },
  {
    id: "firstHouseLevel",
    name: "The level that set the first sill",
    nameFr: "Le niveau qui a posé la première lisse",
    provenance:
      "It read true on the first house a family ever moved into — your house, your sill, their key in the door. The vial still settles dead centre.",
    provenanceFr:
      "Il lisait juste sur la première maison où une famille a emménagé — votre maison, votre lisse, leur clé dans la porte. La fiole se pose encore plein centre.",
    terms: "A family moves into a house you built.",
    termsFr: "Une famille emménage dans une maison que vous avez construite.",
    effect: "Carrier's fatigue builds 8% slower.",
    effectFr: "La fatigue du porteur monte 8 % plus lentement.",
    kind: "fatigue",
    magnitude: 0.08,
    earned: (s) => (s.subdivisionRecord?.housesOccupied ?? 0) >= 1,
  },
  {
    id: "redSealHammer",
    name: "The Red Seal hammer",
    nameFr: "Le marteau du Sceau rouge",
    provenance:
      "Bought the day the endorsement came through, handle wrapped in red tape so nobody borrows it by accident. It has never struck a nail it regretted.",
    provenanceFr:
      "Acheté le jour où l'endossement est arrivé, manche enrubanné de rouge pour que personne ne l'emprunte par accident. Il n'a jamais frappé un clou qu'il a regretté.",
    terms: "Earn the Red Seal endorsement yourself.",
    termsFr: "Obtenir vous-même l'endossement du Sceau rouge (Red Seal).",
    effect: "Deficiency pressure on the carrier's jobs −12%.",
    effectFr: "Pression des déficiences sur les chantiers du porteur −12 %.",
    kind: "quality",
    magnitude: 0.12,
    earned: (s) => s.workers.some((w) => w.isPlayer && w.certs.redSeal !== undefined),
  },
  {
    id: "hundredGigKnife",
    name: "The hundred-gig utility knife",
    nameFr: "Le couteau utilitaire aux cent contrats",
    provenance:
      "One blade through a hundred promised days — repairs, board jobs, no-heat calls at dusk. The slider sticks a little. So did some of the clients.",
    provenanceFr:
      "Une seule lame à travers cent journées promises — réparations, panneaux, appels sans chauffage au crépuscule. Le curseur accroche un peu. Certains clients aussi.",
    terms: "Finish 100 gigs, prologue and service together.",
    termsFr: "Terminer 100 contrats, prologue et service confondus.",
    effect: "Carrier's field pace +4%.",
    effectFr: "Rythme de chantier du porteur +4 %.",
    kind: "pace",
    magnitude: 0.04,
    earned: (s) => gigsFinished(s) >= 100,
  },
  {
    id: "cleanBookPlumbBob",
    name: "The clean-book plumb bob",
    nameFr: "Le fil à plomb du livre propre",
    provenance:
      "Hung from every header on the subdivision that closed with an empty deficiency list. The inspector asked whose bob it was. It is yours now, officially.",
    provenanceFr:
      "Suspendu à chaque linteau du lotissement fermé avec une liste de déficiences vide. L'inspecteur a demandé à qui il appartenait. Il est à vous, officiellement.",
    terms: "Close a whole subdivision with zero deficiencies and fault-free logs.",
    termsFr: "Fermer un lotissement entier sans déficience et sans faute aux journaux.",
    effect: "Deficiency pressure on the carrier's jobs −18%.",
    effectFr: "Pression des déficiences sur les chantiers du porteur −18 %.",
    kind: "quality",
    magnitude: 0.18,
    earned: cleanSubdivision,
  },
  {
    id: "cityLaserLevel",
    name: "The city-stage laser level",
    nameFr: "Le niveau laser de l'étape ville",
    provenance:
      "Bought when the town first read as a city on the map — districts, industry, a skyline your build logs wrote. Its line has crossed every one of those streets since.",
    provenanceFr:
      "Acheté quand le village s'est lu comme une ville sur la carte — quartiers, industrie, une silhouette écrite par vos journaux de chantier. Sa ligne a traversé chacune de ces rues depuis.",
    terms: "Bring the town to City stage.",
    termsFr: "Amener le village à l'étape ville.",
    effect: "Carrier learns 5% faster on the tools.",
    effectFr: "Le porteur apprend 5 % plus vite sur les outils.",
    kind: "xp",
    magnitude: 0.05,
    earned: (s) => stageIndex(townStageOf(s)) >= stageIndex("city"),
  },
  {
    id: "augustCompass",
    name: "August Thibault's brass compass",
    nameFr: "La boussole de laiton d'August Thibault",
    provenance:
      "The old section foreman carried it through forty winters of line work. When the first magnate challenge closed, Marta Venn mailed it to you: \"He said you'd know which way the town goes.\"",
    provenanceFr:
      "L'ancien contremaître de section l'a portée à travers quarante hivers de travaux de ligne. Quand le premier défi de magnat s'est fermé, Marta Venn vous l'a postée : « Il disait que tu saurais dans quel sens va le village. »",
    terms: "Complete a magnate challenge.",
    termsFr: "Compléter un défi de magnat.",
    effect: "Carrier's fatigue builds 10% slower.",
    effectFr: "La fatigue du porteur monte 10 % plus lentement.",
    kind: "fatigue",
    magnitude: 0.1,
    earned: (s) => Object.keys(s.magnate?.challenges ?? {}).length >= 1,
  },
];

export const HEIRLOOM_IDS = HEIRLOOMS.map((h) => h.id);

export const heirloomDef = (id: HeirloomId): HeirloomDef =>
  HEIRLOOMS.find((h) => h.id === id) ?? HEIRLOOMS[0];

export const heirloomRecord = (
  state: GameState,
  id: HeirloomId,
): HeirloomRecord | undefined => state.heirlooms?.[id];

export const heirloomsEarned = (state: GameState): number =>
  HEIRLOOMS.filter((h) => heirloomRecord(state, h.id) !== undefined).length;

/** The heirloom a worker carries, if any. A record pointing at
 * a worker who has left the crew reads as back in the case. */
export function equippedHeirloom(
  state: GameState,
  workerId: number,
): { def: HeirloomDef; record: HeirloomRecord } | null {
  if (!state.heirlooms) return null;
  if (!state.workers.some((w) => w.id === workerId)) return null;
  for (const def of HEIRLOOMS) {
    const record = state.heirlooms[def.id];
    if (record && record.workerId === workerId) return { def, record };
  }
  return null;
}

/** Condition scales the posted strength, floored at 60%: a dull
 * heirloom is still an heirloom, just asking for the stone. */
export const conditionFactor = (record: HeirloomRecord): number =>
  0.6 + 0.4 * (Math.max(0, Math.min(100, record.condition ?? 100)) / 100);

/** The sharpen-and-oil price. Light-touch on purpose. */
export const HEIRLOOM_MAINTAIN_COST = 25;

/** Field work wears the edge: ~1 condition per full shift, so a
 * season of work asks for the stone, not a week of it. */
export function wearHeirloom(state: GameState, worker: Worker, hours: number): void {
  const carried = equippedHeirloom(state, worker.id);
  if (!carried) return;
  carried.record.condition = Math.max(
    0,
    (carried.record.condition ?? 100) - 0.12 * hours,
  );
}

/* ---------- Effect hooks (all read 1 with no heirlooms) ---------- */

const carriedOfKind = (
  state: GameState,
  worker: Worker,
  kind: HeirloomKind,
): { def: HeirloomDef; record: HeirloomRecord } | null => {
  const carried = equippedHeirloom(state, worker.id);
  return carried && carried.def.kind === kind ? carried : null;
};

/** Field pace: the square and the knife work quick and true. */
export function heirloomPaceMult(state: GameState, worker: Worker): number {
  const c = carriedOfKind(state, worker, "pace");
  return c ? 1 + c.def.magnitude * conditionFactor(c.record) : 1;
}

/** Learning on the tools: the laser level teaches its carrier. */
export function heirloomXpMult(state: GameState, worker: Worker): number {
  const c = carriedOfKind(state, worker, "xp");
  return c ? 1 + c.def.magnitude * conditionFactor(c.record) : 1;
}

/** Teaching: apprentices beside Bev's trowel learn faster. The
 * carrier's own XP is untouched — the trowel teaches others. */
export function heirloomMentorXpMult(
  state: GameState,
  worker: Worker,
  crewIds: readonly number[],
): number {
  if (!state.heirlooms || worker.role !== "apprentice") return 1;
  for (const id of crewIds) {
    if (id === worker.id) continue;
    const carried = equippedHeirloom(state, id);
    if (carried && carried.def.kind === "mentor")
      return 1 + carried.def.magnitude * conditionFactor(carried.record);
  }
  return 1;
}

/** Fatigue: a level that set a family's sill, a compass that
 * crossed forty winters — the hands carrying them rest easier. */
export function heirloomFatigueMult(state: GameState, worker: Worker): number {
  const c = carriedOfKind(state, worker, "fatigue");
  return c ? 1 - c.def.magnitude * conditionFactor(c.record) : 1;
}

/** Deficiency pressure on a job: quality heirlooms carried by
 * anyone on the crew multiply together, each bounded. */
export function heirloomQualityMult(
  state: GameState,
  crewIds: readonly number[],
): number {
  if (!state.heirlooms) return 1;
  let mult = 1;
  for (const id of crewIds) {
    const carried = equippedHeirloom(state, id);
    if (carried && carried.def.kind === "quality")
      mult *= 1 - carried.def.magnitude * conditionFactor(carried.record);
  }
  return mult;
}

/* ---------- The daily latch ---------- */

export interface HeirloomEvent {
  title: string;
  body: string;
  history: string;
}

/**
 * One heirloom day: milestones reached since yesterday (or in a
 * career lived before v1.34) put their tools in the display
 * case. Deterministic, no RNG. sim.ts logs what this returns.
 * Earned heirlooms start unequipped — whose hands they belong
 * in is the player's call, made on the Record tab.
 */
export function dailyHeirlooms(state: GameState, today: number): HeirloomEvent[] {
  const events: HeirloomEvent[] = [];
  for (const def of HEIRLOOMS) {
    if (heirloomRecord(state, def.id) !== undefined) continue;
    if (!def.earned(state)) continue;
    (state.heirlooms ??= {})[def.id] = { earnedDay: today, workerId: null, condition: 100 };
    events.push({
      title: `Heirloom earned — ${def.name}`,
      body: `${def.provenance} ${def.effect} It waits in the display case on the Record tab — equip it to the hands it belongs in.`,
      history: `Heirloom earned: ${def.name}`,
    });
  }
  return events;
}
