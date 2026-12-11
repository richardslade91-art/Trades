import { seasonOfDay, type Season } from "../game/content";
import { dayOf, hourOf } from "../game/clock";
import { stageIndex, townStageFor, townStandingOf } from "../game/founding";
import { lotStageLabel, nextGroundTask } from "../game/groundwork";
import { projectTotalPct } from "../game/industry";
import type {
  City,
  GameState,
  GroundTaskId,
  Language,
  Lot,
  OfflineProject,
  Project,
  TownId,
  TownStageId,
} from "../game/types";

/**
 * The Town in Three Dimensions (v1.37): the City tab's isometric
 * town, derived from live state and drawn as pure SVG — no image
 * assets, no sim reads, no state writes. The derivation is a pure
 * function of the save (same state, same town, byte for byte), so
 * the career underneath plays exactly as v1.36; this module only
 * decides what the place looks like.
 *
 * House style (Art Bible, Act I): amber, cedar, maple red, slate
 * blue, wheat; golden-hour light; the white truck, the framed
 * house, the water tower and the maples as recurring motifs. The
 * SVG is flat-shaded storybook, not a 3D render — soft edges via
 * rounded joins, long shadows, warm windows after dark.
 *
 * The frame is capped at 8 x 6 = 48 tiles whatever the career
 * holds; overflow buildings are counted and named in the caption
 * rather than drawn. Nothing animates: smoke is a static curl, so
 * reduced-motion is respected by construction.
 */

export const TOWN_COLS = 8;
export const TOWN_ROWS = 6;
export const TOWN_TILE_CAP = TOWN_COLS * TOWN_ROWS;

export type TownTileKind =
  | "home"
  | "tower"
  | "hall"
  | "dock"
  | "water"
  | "building"
  | "active"
  | "mega"
  | "lot"
  | "amenity"
  | "infill"
  | "maple"
  | "empty";

/** How far a subdivision house has climbed, as the map reads it. */
export type LotVisualStage =
  | "raw"
  | "pit"
  | "foundation"
  | "framed"
  | "roofed"
  | "shell"
  | "finished"
  | "occupied";

export interface TownTile {
  id: string;
  col: number;
  row: number;
  kind: TownTileKind;
  /** Short name for the tile (proper nouns keep their name). */
  label: string;
  labelFr: string;
  /** One line of detail for the tap target / caption. */
  detail: string;
  detailFr: string;
  /** Building scale driver (sq ft) where one exists. */
  sqFt?: number;
  /** Completion percent for mega-projects and active jobs. */
  pct?: number;
  /** Residential vs commercial massing for finished buildings. */
  residential?: boolean;
  /** Mega-project kind, for its own colours. */
  megaKind?: OfflineProject["kind"];
  /** Lot climb stage, for subdivision houses. */
  lotStage?: LotVisualStage;
  /** Somebody lives here: lit windows, chimney smoke. */
  occupied?: boolean;
  /** Rift creep stands on this tile (v1.41, Act II only). */
  creep?: boolean;
}

export interface TownScene {
  town: TownId;
  cityName: string;
  stage: TownStageId;
  stageIdx: number;
  season: Season;
  /** "day" | "dusk" | "night" from the game clock. */
  light: "day" | "dusk" | "night";
  cols: number;
  rows: number;
  tiles: TownTile[];
  /** Finished buildings that did not fit the frame. */
  overflow: number;
}

const esc = (s: string): string =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** The city record without touching the save: a pre-v1.0 career
 * reads as the default town, exactly as cityOf would create it. */
function cityRecord(state: GameState, town: TownId): City {
  if (town === "portsable")
    return (
      state.portCity ?? {
        name: "Port Sable",
        population: 620,
        housing: 48,
        jobs: 42,
        power: 55,
        water: 70,
        buildings: [],
        amenities: [],
      }
    );
  return (
    state.city ?? {
      name: "New Halston",
      population: 900,
      housing: 55,
      jobs: 50,
      power: 60,
      water: 60,
      buildings: [],
    }
  );
}

/** Lot climb stage from the order of operations: the next task
 * still owed decides what stands on the lot. */
export function lotVisualStage(lot: Lot): LotVisualStage {
  if (lot.sale?.occupiedDay !== undefined) return "occupied";
  const next = nextGroundTask(lot);
  if (!next || lot.completeDay !== undefined) return "finished";
  const stageOf: Record<GroundTaskId, LotVisualStage> = {
    survey: "raw",
    clear: "raw",
    excavate: "pit",
    plumbing: "pit",
    electrical: "pit",
    forming: "pit",
    pouring: "foundation",
    backfill: "foundation",
    framing: "framed",
    roofing: "roofed",
    roughPlumbing: "shell",
    roughHvac: "shell",
    roughElectrical: "shell",
    insulation: "shell",
    drywall: "shell",
    painting: "finished",
    cabinetry: "finished",
    appliances: "finished",
    hvacSet: "finished",
    finishing: "finished",
    finalInspection: "finished",
    deficiencies: "finished",
  };
  return stageOf[next];
}

/** French lot-stage line, keyed like lotStageLabel's table. */
function lotStageFr(lot: Lot): string {
  if (lot.sale?.occupiedDay !== undefined)
    return `Occupée — la famille ${lot.sale.family ?? ""} y vit`.trim();
  const next = nextGroundTask(lot);
  if (!next || lot.completeDay !== undefined)
    return lot.sale ? "Terminée — vendue, en attente d'occupation" : "Terminée — en attente de vente";
  const started = lot.done[next] > 0;
  const labels: Record<GroundTaskId, [string, string]> = {
    survey: ["Terrain brut", "Arpentage en cours"],
    clear: ["Arpenté", "Défrichage en cours"],
    excavate: ["Défriché", "Excavation en cours"],
    plumbing: ["Excavé", "Pose de tuyaux souterrains"],
    electrical: ["Tuyauterie posée", "Pose de conduits"],
    forming: ["Services en place", "Coffrage en cours"],
    pouring: ["Coffré", "Coulée en cours"],
    backfill: ["Coulé — cure de la fondation", "Remblai en cours"],
    framing: ["Fondation en place — prêt à charpenter", "Charpente en cours"],
    roofing: ["Charpenté — ouvert sur le ciel", "Toiture en cours"],
    roughPlumbing: ["Toit posé — hors d'eau", "Plomberie brute en cours"],
    roughHvac: ["Plomberie brute posée", "Pose de conduits de ventilation"],
    roughElectrical: ["Ventilation posée", "Électricité brute en cours"],
    insulation: ["Bruts terminés", "Isolation en cours"],
    drywall: ["Isolé", "Pose et tirage de joints"],
    painting: ["Plaqué", "Peinture en cours"],
    cabinetry: ["Peint", "Pose des armoires"],
    appliances: ["Armoires posées", "Branchement des électroménagers"],
    hvacSet: ["Électroménagers branchés", "Pose de la fournaise"],
    finishing: ["Mécaniques mises en service", "Finition en cours"],
    finalInspection: ["Fini", "Inspection finale"],
    deficiencies: ["Inspection finale faite", "Fermeture des déficiences"],
  };
  return labels[next][started ? 1 : 0];
}

/** Exact weighted completion, industry.ts being the authority. */
const megaPct = (p: OfflineProject): number => Math.round(projectTotalPct(p));

const projectPct = (p: Project): number => {
  const total = Math.max(1, p.totalSqFt);
  const framed = Math.min(total, p.framed ?? total);
  const hung = Math.min(total, (p.hungWalls ?? 0) + (p.hungCeilings ?? 0));
  const taped = Math.min(total, p.taped ?? 0);
  return Math.round(((framed + hung + taped) / (3 * total)) * 100);
};

/**
 * Derive the town scene for the town the firm is based in.
 * Placement is deterministic and zoned so the place reads like a
 * place: landmarks at the back, mega-projects and amenities along
 * the top street, the subdivision on its own street row, active
 * jobs in front of them, finished buildings filling the rest
 * back-to-front, and the ground itself densifying with the town
 * stage (fences, then streets, then neighbourhood infill).
 * Port Sable keeps its harbour along the front edge.
 */
export function deriveTownScene(state: GameState): TownScene {
  const town: TownId = state.activeTown ?? "halston";
  const city = cityRecord(state, town);
  const stage = townStageFor(city, townStandingOf(state, city, town));
  const stageIdx = stageIndex(stage);
  const season = seasonOfDay(dayOf(state.time), state.seasonOffsetDays ?? 0);
  const hour = hourOf(state.time);
  const light: TownScene["light"] =
    hour < 6 || hour >= 20 ? "night" : hour < 8 || hour >= 18 ? "dusk" : "day";

  const tiles: TownTile[] = [];
  const taken = new Set<string>();
  const key = (col: number, row: number): string => `${col},${row}`;
  const place = (tile: TownTile): boolean => {
    if (tile.col < 0 || tile.col >= TOWN_COLS || tile.row < 0 || tile.row >= TOWN_ROWS)
      return false;
    if (taken.has(key(tile.col, tile.row))) return false;
    taken.add(key(tile.col, tile.row));
    tiles.push(tile);
    return true;
  };
  const free = (col: number, row: number): boolean => !taken.has(key(col, row));

  /* Landmarks — the motifs that persist. */
  place({
    id: "tower",
    col: 0,
    row: 0,
    kind: "tower",
    label: "Water tower",
    labelFr: "Château d'eau",
    detail: `The tower over ${city.name} — it was here before the firm was.`,
    detailFr: `Le château d'eau de ${city.name} — il était là avant l'entreprise.`,
  });
  if (town === "halston") {
    place({
      id: "hall",
      col: 1,
      row: 0,
      kind: "hall",
      label: "The founders' hall",
      labelFr: "La salle des fondateurs",
      detail:
        state.foundingTown?.firstStructureDay !== undefined
          ? `Standing since day ${state.foundingTown.firstStructureDay} — the first structure, and still the town's front room.`
          : "Elias, Marta and August keep the town's front room here.",
      detailFr:
        state.foundingTown?.firstStructureDay !== undefined
          ? `Debout depuis le jour ${state.foundingTown.firstStructureDay} — la première structure, toujours le salon de la ville.`
          : "Elias, Marta et August tiennent ici le salon de la ville.",
    });
  }
  place({
    id: "home",
    col: TOWN_COLS - 1,
    row: TOWN_ROWS - 1,
    kind: "home",
    label: "Your home",
    labelFr: "Votre maison",
    detail: "You live in the town you're raising. The white truck is home.",
    detailFr: "Vous vivez dans la ville que vous élevez. Le camion blanc est à la maison.",
    occupied: true,
  });

  /* Port Sable's harbour along the front edge. */
  if (town === "portsable") {
    for (let col = 0; col <= 5; col++)
      place({
        id: `water-${col}`,
        col,
        row: TOWN_ROWS - 1,
        kind: "water",
        label: "The harbour",
        labelFr: "Le port",
        detail: "Salt water, cannery roofs and ferry rooms — Port Sable works the tide.",
        detailFr: "Eau salée, toits de conserverie et salles de traversier — Port Sable vit au rythme des marées.",
      });
    place({
      id: "dock",
      col: 6,
      row: TOWN_ROWS - 1,
      kind: "dock",
      label: "Harbour crane & dock",
      labelFr: "Grue et quai du port",
      detail: "Imports land here first; the supply web starts at this crane.",
      detailFr: "Les importations arrivent ici d'abord; le réseau d'approvisionnement commence à cette grue.",
    });
  }

  /* Mega-projects along the top street, in their own colours.
   * A completed one also stands in city.buildings (offline.ts
   * pushes it there) — dedupe by name so it stands once, as
   * itself. */
  const megas: OfflineProject[] = [
    ...(state.offlineProject ? [state.offlineProject] : []),
    ...(state.industry?.factory ? [state.industry.factory] : []),
    ...(state.industry?.farm ? [state.industry.farm] : []),
  ].filter((p) => p.town === town);
  const megaNames = new Set(megas.map((p) => p.name));
  const megaSpots: [number, number][] = [
    [2, 1],
    [3, 1],
    [4, 1],
  ];
  megas.slice(0, 3).forEach((p, i) => {
    const [col, row] = megaSpots[i];
    const pct = p.completedDay !== undefined ? 100 : megaPct(p);
    const kindLabel =
      p.kind === "mall" ? "Shopping mall" : p.kind === "factory" ? "Factory" : "Farm industry";
    const kindFr =
      p.kind === "mall" ? "Centre commercial" : p.kind === "factory" ? "Usine" : "Industrie agricole";
    place({
      id: `mega-${p.kind}`,
      col,
      row,
      kind: "mega",
      megaKind: p.kind,
      pct,
      sqFt: p.kind === "mall" ? 60000 : p.kind === "factory" ? 45000 : 30000,
      label: p.name,
      labelFr: p.name,
      detail:
        p.completedDay !== undefined
          ? `${kindLabel} — opened day ${p.completedDay}. It only ever rose while you were away.`
          : `${kindLabel} — ${pct}% complete. It only moves while you're away.`,
      detailFr:
        p.completedDay !== undefined
          ? `${kindFr} — ouvert le jour ${p.completedDay}. Il n'a monté que pendant vos absences.`
          : `${kindFr} — complété à ${pct} %. Il n'avance que pendant vos absences.`,
      occupied: p.completedDay !== undefined,
    });
  });

  /* Amenities: the community projects the town remembers. */
  const amenitySpots: [number, number][] = [
    [5, 1],
    [6, 1],
    [7, 1],
    [7, 0],
  ];
  (city.amenities ?? []).slice(0, 4).forEach((name, i) => {
    const [col, row] = amenitySpots[i];
    place({
      id: `amenity-${i}`,
      col,
      row,
      kind: "amenity",
      label: name,
      labelFr: name,
      detail: "Funded by the firm, remembered by the town.",
      detailFr: "Financé par l'entreprise, retenu par la ville.",
      occupied: true,
    });
  });

  /* The subdivision on its own street row: eight lots, in order,
   * each at its climb stage. */
  const sub = state.subdivision?.town === town ? state.subdivision : undefined;
  if (sub) {
    sub.lots.slice(0, TOWN_COLS).forEach((lot, i) => {
      const visual = lotVisualStage(lot);
      place({
        id: `lot-${lot.id}`,
        col: i,
        row: 3,
        kind: "lot",
        lotStage: visual,
        sqFt: lot.footprintSqFt,
        occupied: visual === "occupied",
        label: `Lot ${lot.number}`,
        labelFr: `Lot ${lot.number}`,
        detail: `${sub.name} — ${
          visual === "occupied"
            ? `occupied, the ${lot.sale?.family ?? "new"} family lives here`
            : lotStageLabel(lot, state.time)
        }.`,
        detailFr: `${sub.name} — ${lotStageFr(lot)}.`,
      });
    });
  }

  /* Active jobs in front of the street: pit or crane. */
  const active = (state.projects ?? (state.project ? [state.project] : [])).filter(
    (p) => !p.completed && (p.town ?? "halston") === town,
  );
  let activeCol = 0;
  for (const p of active.slice(0, 6)) {
    while (activeCol < TOWN_COLS && !free(activeCol, 4)) activeCol++;
    if (activeCol >= TOWN_COLS) break;
    const digging = p.requiresDig && (p.dug ?? p.totalSqFt) < p.totalSqFt;
    const pct = projectPct(p);
    place({
      id: `active-${p.id}`,
      col: activeCol++,
      row: 4,
      kind: "active",
      pct,
      sqFt: p.totalSqFt,
      residential: p.kind === "residential",
      label: p.name,
      labelFr: p.name,
      detail: digging
        ? `Excavation under way — ${p.totalSqFt.toLocaleString()} sq ft to come.`
        : `Under construction — about ${pct}% of the scope stands.`,
      detailFr: digging
        ? `Excavation en cours — ${p.totalSqFt.toLocaleString("fr-CA")} pi² à venir.`
        : `En construction — environ ${pct} % de l'ouvrage est debout.`,
    });
  }

  /* Finished buildings fill what remains, back to front, most
   * recent first claim on the frame; the rest are counted. */
  const buildings = city.buildings.filter((b) => !megaNames.has(b.name));
  const spots: [number, number][] = [];
  for (let row = 0; row < TOWN_ROWS; row++)
    for (let col = 0; col < TOWN_COLS; col++) if (free(col, row)) spots.push([col, row]);
  spots.sort((a, b) => a[0] + a[1] - (b[0] + b[1]) || a[1] - b[1]);
  const shown = buildings.slice(-spots.length);
  const overflow = buildings.length - shown.length;
  shown.forEach((b, i) => {
    const [col, row] = spots[i];
    const res = b.kind === "residential";
    place({
      id: `building-${b.day}-${i}`,
      col,
      row,
      kind: "building",
      sqFt: b.sqFt,
      residential: res,
      occupied: res,
      label: b.name,
      labelFr: b.name,
      detail: `${res ? "Homes" : "Workplace"} — ${b.sqFt.toLocaleString()} sq ft, finished day ${b.day}.`,
      detailFr: `${res ? "Logements" : "Lieu de travail"} — ${b.sqFt.toLocaleString("fr-CA")} pi², terminé le jour ${b.day}.`,
    });
  });

  /* The ground densifies with the stage: neighbourhood infill
   * (the town beyond your build logs), then maples, then open
   * ground. Deterministic by coordinates — same town, same map. */
  const infillTarget = [0, 1, 3, 6, 10, 14][stageIdx] ?? 0;
  let infill = 0;
  for (let row = 0; row < TOWN_ROWS; row++) {
    for (let col = 0; col < TOWN_COLS; col++) {
      if (!free(col, row)) continue;
      const hash = (col * 7 + row * 13 + stageIdx * 3) % 10;
      if (infill < infillTarget && hash < 6) {
        infill++;
        place({
          id: `infill-${col}-${row}`,
          col,
          row,
          kind: "infill",
          occupied: true,
          label: "Neighbourhood homes",
          labelFr: "Maisons du quartier",
          detail: "The town beyond your build logs — other people's roofs, other people's work.",
          detailFr: "La ville au-delà de vos journaux de chantier — les toits et le travail des autres.",
        });
      } else if (hash === 7 || hash === 8) {
        place({
          id: `maple-${col}-${row}`,
          col,
          row,
          kind: "maple",
          label: "Maple",
          labelFr: "Érable",
          detail:
            season === "Fall"
              ? "Maple red, the way the whole street goes in October."
              : season === "Winter"
                ? "Bare branches and snow — the maple waits out the winter."
                : "A street maple, planted before the firm had a name.",
          detailFr:
            season === "Fall"
              ? "Rouge d'érable, comme toute la rue en octobre."
              : season === "Winter"
                ? "Branches nues et neige — l'érable attend la fin de l'hiver."
                : "Un érable de rue, planté avant que l'entreprise ait un nom.",
        });
      } else {
        place({
          id: `empty-${col}-${row}`,
          col,
          row,
          kind: "empty",
          label:
            stageIdx === 0
              ? "Surveyed lot"
              : stageIdx < 3
                ? "Empty lot"
                : "Empty plot on a made street",
          labelFr:
            stageIdx === 0
              ? "Lot arpenté"
              : stageIdx < 3
                ? "Lot vacant"
                : "Terrain vacant sur une rue faite",
          detail:
            stageIdx === 0
              ? "Surveyed and waiting — nothing standing yet."
              : stageIdx < 3
                ? "Fenced and waiting for its turn in the order of operations."
                : "Serviced, streeted, and waiting for somebody's build log.",
          detailFr:
            stageIdx === 0
              ? "Arpenté et en attente — rien de debout encore."
              : stageIdx < 3
                ? "Clôturé, en attente de son tour dans l'ordre des opérations."
                : "Desservi, bordé d'une rue, en attente du journal de chantier de quelqu'un.",
        });
      }
    }
  }

  /* Rift creep (v1.41, Phase B): violet ground, read from the
   * save's tile indices. Act I has no creep field and marks
   * nothing — the calm map is byte-identical. */
  const creepTiles = new Set(state.aegis?.creep?.[town] ?? []);
  if (creepTiles.size) {
    for (const tile of tiles) {
      if (!creepTiles.has(tile.col + tile.row * TOWN_COLS)) continue;
      tile.creep = true;
      tile.detail += " Rift creep has this ground — housing, jobs and the grid degrade where it stands.";
      tile.detailFr += " La corruption de la Faille tient ce sol — logement, emplois et réseau s'y dégradent.";
    }
  }

  tiles.sort((a, b) => a.col + a.row - (b.col + b.row) || a.row - b.row);
  return {
    town,
    cityName: city.name,
    stage,
    stageIdx,
    season,
    light,
    cols: TOWN_COLS,
    rows: TOWN_ROWS,
    tiles,
    overflow,
  };
}

/* ---------- Drawing ---------- */

const HW = 32; // tile half-width
const HH = 16; // tile half-height (2:1 isometric)
const OX = 192;
const OY = 104;
const VIEW_W = 448;
const VIEW_H = 332;

const r1 = (n: number): number => Math.round(n * 10) / 10;
const diamond = (cx: number, cyTop: number, scale = 1): string => {
  const hw = HW * scale;
  const hh = HH * scale;
  const cy = cyTop + HH;
  return `${r1(cx)},${r1(cy - hh)} ${r1(cx + hw)},${r1(cy)} ${r1(cx)},${r1(cy + hh)} ${r1(cx - hw)},${r1(cy)}`;
};

/** An isometric box standing on a tile: left wall, right wall, roof. */
const box = (
  cx: number,
  cyTop: number,
  h: number,
  scale: number,
  top: string,
  left: string,
  right: string,
  extra = "",
): string => {
  const hw = HW * scale;
  const hh = HH * scale;
  const cy = cyTop + HH;
  return `
      <polygon points="${r1(cx)},${r1(cy + hh)} ${r1(cx - hw)},${r1(cy)} ${r1(cx - hw)},${r1(cy - h)} ${r1(cx)},${r1(cy + hh - h)}" fill="${left}" ${extra}/>
      <polygon points="${r1(cx)},${r1(cy + hh)} ${r1(cx)},${r1(cy + hh - h)} ${r1(cx + hw)},${r1(cy - h)} ${r1(cx + hw)},${r1(cy)}" fill="${right}" ${extra}/>
      <polygon points="${diamond(cx, cyTop - h, scale)}" fill="${top}" ${extra}/>`;
};

/** A pitched roof over a box of the given scale/height. */
const pitchedRoof = (cx: number, cyTop: number, h: number, scale: number, colour: string, dark: string): string => {
  const hw = HW * scale;
  const hh = HH * scale;
  const cy = cyTop + HH;
  const ridge = h + 13 * scale;
  return `
      <polygon points="${r1(cx - hw)},${r1(cy - h)} ${r1(cx)},${r1(cy - ridge)} ${r1(cx)},${r1(cy + hh - ridge)} ${r1(cx - hw)},${r1(cy - h)}" fill="${colour}"/>
      <polygon points="${r1(cx - hw)},${r1(cy - h)} ${r1(cx)},${r1(cy - ridge)} ${r1(cx)},${r1(cy + hh - h)}" fill="${colour}" opacity="0.001"/>
      <polygon points="${r1(cx)},${r1(cy - ridge)} ${r1(cx + hw)},${r1(cy - h)} ${r1(cx)},${r1(cy + hh - h)} ${r1(cx)},${r1(cy + hh - ridge)}" fill="${dark}"/>
      <polygon points="${r1(cx - hw)},${r1(cy - h)} ${r1(cx)},${r1(cy - ridge)} ${r1(cx)},${r1(cy + hh - h)}" fill="${colour}"/>`;
};

interface Palette {
  ground: string;
  groundEdge: string;
  skyTop: string;
  skyBottom: string;
  shadow: string;
}

function paletteFor(scene: TownScene): Palette {
  const seasonGround: Record<Season, [string, string]> = {
    Spring: ["#3d5c33", "#2c4525"],
    Summer: ["#35552e", "#27401f"],
    Fall: ["#5c4a2a", "#46371e"],
    Winter: ["#c8d2dc", "#9fb0c0"],
  };
  const [ground, groundEdge] = seasonGround[scene.season];
  if (scene.light === "night")
    return { ground, groundEdge, skyTop: "#101826", skyBottom: "#1d2f45", shadow: "#00000055" };
  if (scene.light === "dusk")
    return { ground, groundEdge, skyTop: "#3a3a5c", skyBottom: "#c97b3d", shadow: "#00000044" };
  return { ground, groundEdge, skyTop: "#2b4a73", skyBottom: "#7fa8c9", shadow: "#00000033" };
}

const heightFor = (sqFt: number): number =>
  Math.round(Math.min(84, Math.max(14, 10 + sqFt / 900)));

/** Lit windows on a wall face, deterministic per tile id. */
function windows(cx: number, cyTop: number, h: number, scale: number, lit: boolean, seed: number): string {
  const hw = HW * scale;
  const cy = cyTop + HH;
  const rows = Math.max(1, Math.min(4, Math.floor(h / 16)));
  const out: string[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < 2; c++) {
      const on = lit && (seed + r * 3 + c * 5) % 3 !== 0;
      const x = cx + 6 + c * (hw / 2.4);
      const y = cy - h + 7 + r * 15 + c * 3;
      out.push(
        `<rect x="${r1(x)}" y="${r1(y)}" width="5" height="7" fill="${on ? "#ffd98a" : "#2c3844"}" opacity="${on ? 0.95 : 0.8}"/>`,
      );
    }
  }
  return out.join("");
}

const seedOf = (id: string): number => {
  let s = 0;
  for (const ch of id) s = (s * 31 + ch.charCodeAt(0)) % 997;
  return s;
};

function smoke(cx: number, cy: number): string {
  return `<path d="M${r1(cx)} ${r1(cy)} q3 -6 0 -11 q-3 -5 1 -10" stroke="#e8e4da" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.55"/>`;
}

function mapleTree(cx: number, cyTop: number, season: Season): string {
  const cy = cyTop + HH;
  if (season === "Winter")
    return `
      <path d="M${cx} ${cy + 8} V${cy - 16} M${cx} ${cy - 6} L${cx - 9} ${cy - 16} M${cx} ${cy - 10} L${cx + 9} ${cy - 20} M${cx} ${cy - 14} L${cx - 5} ${cy - 24}" stroke="#4a3826" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <ellipse cx="${cx}" cy="${cy + 10}" rx="13" ry="4" fill="#eef3f8" opacity="0.8"/>`;
  const canopy =
    season === "Fall" ? ["#b84a2b", "#d97b36", "#a03a24"] : season === "Spring" ? ["#5d8a44", "#74a355", "#4c7538"] : ["#3f7038", "#54854a", "#356030"];
  return `
      <path d="M${cx} ${cy + 10} V${cy - 8}" stroke="#5d422a" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="${cx - 9}" cy="${cy - 14}" r="10" fill="${canopy[0]}"/>
      <circle cx="${cx + 9}" cy="${cy - 16}" r="11" fill="${canopy[1]}"/>
      <circle cx="${cx}" cy="${cy - 24}" r="12" fill="${canopy[2]}"/>`;
}

function tileArt(tile: TownTile, scene: TownScene, pal: Palette): string {
  const cx = OX + (tile.col - tile.row) * HW;
  const cyTop = OY + (tile.col + tile.row) * HH;
  const cy = cyTop + HH;
  const lit = scene.light !== "day";
  const snow = scene.season === "Winter";
  const seed = seedOf(tile.id);
  const ground = `<polygon points="${diamond(cx, cyTop)}" fill="${tile.kind === "water" ? "#2e5d7d" : pal.ground}" stroke="${pal.groundEdge}" stroke-width="1"/>`;
  const shadow = `<ellipse cx="${cx + 5}" cy="${cy + 10}" rx="24" ry="7" fill="${pal.shadow}"/>`;

  switch (tile.kind) {
    case "water":
      return `${ground}
      <path d="M${cx - 20} ${cy - 2} q6 -3 12 0 q6 3 12 0 M${cx - 12} ${cy + 6} q6 -3 12 0 q6 3 12 0" stroke="#9fc6dd" stroke-width="1.6" fill="none" opacity="0.7"/>`;
    case "empty": {
      const fence =
        scene.stageIdx >= 1 && scene.stageIdx <= 3
          ? `<path d="M${cx - 26} ${cy + 6} L${cx} ${cy - 7} L${cx + 26} ${cy + 6}" stroke="#8a6f4d" stroke-width="1.4" fill="none" opacity="0.75"/>`
          : "";
      const street =
        scene.stageIdx >= 3
          ? `<path d="M${cx - 32} ${cy} L${cx + 32} ${cy}" stroke="#59636f" stroke-width="3" opacity="0.5"/>`
          : "";
      const stakes =
        scene.stageIdx === 0
          ? `<path d="M${cx - 14} ${cy + 4} v-7 M${cx + 14} ${cy + 4} v-7" stroke="#e8d44d" stroke-width="2"/>`
          : "";
      return `${ground}${fence}${street}${stakes}`;
    }
    case "maple":
      return `${ground}${shadow}${mapleTree(cx, cyTop, scene.season)}`;
    case "tower":
      return `${ground}${shadow}
      <path d="M${cx - 13} ${cy + 12} L${cx - 7} ${cy - 34} M${cx + 13} ${cy + 12} L${cx + 7} ${cy - 34} M${cx - 11} ${cy - 8} H${cx + 11} M${cx - 12} ${cy + 4} H${cx + 12}" stroke="#6b7a89" stroke-width="2.6" fill="none"/>
      <ellipse cx="${cx}" cy="${cy - 34}" rx="17" ry="7" fill="#8fa3b8"/>
      <path d="M${cx - 17} ${cy - 34} v-13 a17 7 0 0 1 34 0 v13 a17 7 0 0 1 -34 0" fill="#a9c0d4"/>
      <path d="M${cx - 17} ${cy - 47} L${cx} ${cy - 60} L${cx + 17} ${cy - 47}" fill="#7a4a2b"/>
      ${snow ? `<path d="M${cx - 17} ${cy - 47} L${cx} ${cy - 60} L${cx + 17} ${cy - 47}" stroke="#eef3f8" stroke-width="3" fill="none"/>` : ""}`;
    case "hall":
      return `${ground}${shadow}
      ${box(cx, cyTop, 26, 0.88, "#e3d3ae", "#c9b183", "#ab925f")}
      ${pitchedRoof(cx, cyTop, 26, 0.88, "#7a4a2b", "#5d3820")}
      <rect x="${cx - 3}" y="${cy - 2}" width="7" height="12" fill="#5d3a1f"/>
      ${windows(cx, cyTop, 26, 0.88, lit, seed)}
      <path d="M${cx} ${cy - 52} v-13" stroke="#e8e4da" stroke-width="2"/>
      <polygon points="${cx},${cy - 65} ${cx + 12},${cy - 61} ${cx},${cy - 57}" fill="#b84a2b"/>`;
    case "dock":
      return `${ground}
      <polygon points="${diamond(cx, cyTop, 0.92)}" fill="#6b5a43"/>
      <path d="M${cx - 12} ${cy + 8} V${cy - 44} H${cx + 24} M${cx - 12} ${cy - 20} L${cx + 8} ${cy - 44}" stroke="#e8d44d" stroke-width="3" fill="none"/>
      <path d="M${cx + 17} ${cy - 44} v16" stroke="#e8d44d" stroke-width="1.8"/>
      <rect x="${cx + 11}" y="${cy - 28}" width="12" height="9" fill="#b84a2b"/>
      <rect x="${cx - 22}" y="${cy + 2}" width="14" height="8" fill="#3e7cb1"/>
      <rect x="${cx - 20}" y="${cy - 6}" width="14" height="8" fill="#d97b36"/>`;
    case "home":
      return `${ground}${shadow}
      ${box(cx - 6, cyTop, 20, 0.72, "#e8c98a", "#c9a35f", "#a9823f")}
      ${pitchedRoof(cx - 6, cyTop, 20, 0.72, snow ? "#e8eef4" : "#7a4a2b", snow ? "#c3d0dc" : "#5d3820")}
      <rect x="${cx - 9}" y="${cy}" width="6" height="10" fill="#5d3a1f"/>
      ${lit ? `<rect x="${cx + 2}" y="${cy - 6}" width="6" height="7" fill="#ffd98a"/>` : ""}
      ${smoke(cx - 16, cy - 30)}
      <g aria-hidden="true">
        <rect x="${cx + 8}" y="${cy + 2}" width="24" height="8" rx="2" fill="#f4f1ea"/>
        <rect x="${cx + 22}" y="${cy - 4}" width="11" height="7" rx="2" fill="#f4f1ea"/>
        <rect x="${cx + 24}" y="${cy - 3}" width="7" height="4" fill="#7fa8c9"/>
        <circle cx="${cx + 14}" cy="${cy + 11}" r="3.4" fill="#232931"/>
        <circle cx="${cx + 28}" cy="${cy + 11}" r="3.4" fill="#232931"/>
      </g>`;
    case "building": {
      if (tile.residential) {
        const h = 20 + (seed % 3) * 4;
        return `${ground}${shadow}
      ${box(cx, cyTop, h, 0.78, "#d9b98c", "#b8935e", "#9c7a49")}
      ${pitchedRoof(cx, cyTop, h, 0.78, snow ? "#e8eef4" : "#8a5a33", snow ? "#c3d0dc" : "#6e4525")}
      ${windows(cx, cyTop, h, 0.78, lit, seed)}
      ${smoke(cx - 13, cy - h - 8)}`;
      }
      const h = heightFor(tile.sqFt ?? 4000);
      return `${ground}${shadow}
      ${box(cx, cyTop, h, 0.86, snow ? "#dbe5ee" : "#a9c0d4", "#7490aa", "#5d7d99")}
      ${windows(cx, cyTop, h, 0.86, lit, seed)}`;
    }
    case "infill": {
      const h = 15 + (seed % 3) * 3;
      const wallColour = ["#cbb489", "#c9b183", "#b7a6c9", "#a9c0a4"][seed % 4];
      return `${ground}${shadow}
      ${box(cx, cyTop, h, 0.62, wallColour, wallColour, wallColour, `opacity="0.92"`)}
      ${pitchedRoof(cx, cyTop, h, 0.62, snow ? "#e8eef4" : "#6e5136", snow ? "#c3d0dc" : "#573e29")}
      ${lit ? `<rect x="${cx + 3}" y="${cy - 8}" width="5" height="6" fill="#ffd98a"/>` : ""}`;
    }
    case "amenity":
      return `${ground}${shadow}
      ${box(cx, cyTop, 22, 0.8, "#b7c9a8", "#93ad80", "#76905f")}
      ${pitchedRoof(cx, cyTop, 22, 0.8, snow ? "#e8eef4" : "#4c6b4a", snow ? "#c3d0dc" : "#3a5538")}
      ${windows(cx, cyTop, 22, 0.8, lit, seed)}
      <path d="M${cx} ${cy - 42} v-10" stroke="#e8e4da" stroke-width="2"/>
      <polygon points="${cx},${cy - 52} ${cx + 10},${cy - 49} ${cx},${cy - 46}" fill="#7fd8a6"/>`;
    case "mega": {
      const done = (tile.pct ?? 0) >= 100;
      const h = Math.round(16 + ((tile.pct ?? 0) / 100) * 40);
      const colours: Record<string, [string, string, string]> = {
        mall: ["#8e6cc8", "#5d4785", "#4a3868"],
        factory: ["#9db4c6", "#6d8699", "#55707f"],
        farm: ["#a8bf7a", "#7d9a52", "#64803e"],
      };
      const [top, left, right] = colours[tile.megaKind ?? "mall"];
      const extra = done ? "" : `fill-opacity="0.82" stroke="#cdb4f2" stroke-width="1.4" stroke-dasharray="4 3"`;
      const chimney =
        tile.megaKind === "factory"
          ? `<rect x="${cx + 12}" y="${cy - h - 26}" width="8" height="28" fill="#7d8b99"/>${done ? smoke(cx + 16, cy - h - 28) : ""}`
          : tile.megaKind === "farm"
            ? `<rect x="${cx + 13}" y="${cy - h - 20}" width="10" height="22" rx="4" fill="#c8cfd6"/><path d="M${cx + 13} ${cy - h - 18} a5 5 0 0 1 10 0" fill="#9aa7b4"/>`
            : "";
      return `${ground}${shadow}
      ${box(cx, cyTop, h, 0.94, snow && done ? "#dbe5ee" : top, left, right, extra)}
      ${windows(cx, cyTop, h, 0.94, lit && done, seed)}
      ${chimney}
      ${done ? "" : `<text x="${cx}" y="${cy - h - 8}" text-anchor="middle" font-size="11" font-weight="700" fill="#e6d9fb">${tile.pct}%</text>`}`;
    }
    case "active": {
      const digging = (tile.pct ?? 0) < 12;
      if (digging)
        return `${ground}
      <polygon points="${diamond(cx, cyTop, 0.66)}" fill="#241a10"/>
      <polygon points="${diamond(cx, cyTop, 0.66)}" fill="none" stroke="#8a6f4d" stroke-width="2"/>
      <path d="M${cx - 20} ${cy + 8} l7 -12 l7 12 M${cx + 8} ${cy + 9} l6 -10 l6 10" fill="#6b5136"/>`;
      const h = Math.max(14, Math.round(heightFor(tile.sqFt ?? 4000) * 0.55));
      return `${ground}${shadow}
      ${box(cx, cyTop, h, 0.84, "#ff8a1f", "#ff8a1f", "#ff8a1f", `fill-opacity="0.16" stroke="#ff8a1f" stroke-width="1.6"`)}
      <path d="M${cx - 20} ${cy + 10} V${cy - h - 18} M${cx} ${cy + 14} V${cy - h - 18} M${cx + 20} ${cy + 10} V${cy - h - 18} M${cx - 20} ${cy - h - 18} H${cx + 20}" stroke="#c9a35f" stroke-width="2.2" fill="none"/>
      <path d="M${cx - 14} ${cy + 12} V${cy - 44} H${cx + 26}" stroke="#e8d44d" stroke-width="2.4" fill="none"/>
      <path d="M${cx + 18} ${cy - 44} v15" stroke="#e8d44d" stroke-width="1.6"/>
      <rect x="${cx + 13}" y="${cy - 29}" width="10" height="7" fill="#e8d44d"/>`;
    }
    case "lot": {
      const stage = tile.lotStage ?? "raw";
      if (stage === "raw")
        return `${ground}
      <path d="M${cx - 16} ${cy + 6} v-8 M${cx + 16} ${cy + 6} v-8 M${cx} ${cy - 8} v-8" stroke="#e8d44d" stroke-width="2.2"/>
      ${mapleTree(cx + 16, cyTop - 4, scene.season)}`;
      if (stage === "pit")
        return `${ground}
      <polygon points="${diamond(cx, cyTop, 0.7)}" fill="#241a10"/>
      <polygon points="${diamond(cx, cyTop, 0.7)}" fill="none" stroke="#8a6f4d" stroke-width="2"/>
      <path d="M${cx - 22} ${cy + 9} l8 -13 l8 13 M${cx + 10} ${cy + 10} l7 -11 l7 11" fill="#6b5136"/>
      <path d="M${cx - 8} ${cy - 2} h16" stroke="#7fa8c9" stroke-width="2" opacity="0.7"/>`;
      if (stage === "foundation")
        return `${ground}${shadow}
      ${box(cx, cyTop, 9, 0.8, "#c8cfd6", "#9aa7b4", "#7d8b99")}
      <polygon points="${diamond(cx, cyTop - 9, 0.62)}" fill="#5d6a76"/>`;
      if (stage === "framed")
        return `${ground}${shadow}
      ${box(cx, cyTop, 8, 0.8, "#c8cfd6", "#9aa7b4", "#7d8b99")}
      <path d="M${cx - 24} ${cy + 2} V${cy - 30} M${cx - 8} ${cy + 8} V${cy - 24} M${cx + 8} ${cy + 8} V${cy - 24} M${cx + 24} ${cy + 2} V${cy - 30} M${cx - 24} ${cy - 30} L${cx} ${cy - 42} L${cx + 24} ${cy - 30} M${cx - 24} ${cy - 14} H${cx + 24}" stroke="#d9a45b" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
      if (stage === "roofed")
        return `${ground}${shadow}
      ${box(cx, cyTop, 22, 0.8, "#c9a35f", "#a9823f", "#8a6a30", `fill-opacity="0.55"`)}
      <path d="M${cx - 24} ${cy + 2} V${cy - 22} M${cx + 24} ${cy + 2} V${cy - 22}" stroke="#d9a45b" stroke-width="2.6"/>
      ${pitchedRoof(cx, cyTop, 22, 0.8, snow ? "#e8eef4" : "#5d4a3a", snow ? "#c3d0dc" : "#47382c")}`;
      if (stage === "shell")
        return `${ground}${shadow}
      ${box(cx, cyTop, 24, 0.8, "#d8cdb4", "#b8ab8c", "#9a8c6e")}
      ${pitchedRoof(cx, cyTop, 24, 0.8, snow ? "#e8eef4" : "#5d4a3a", snow ? "#c3d0dc" : "#47382c")}
      <rect x="${cx + 4}" y="${cy - 14}" width="8" height="10" fill="#2c3844"/>`;
      // finished / occupied
      const wall = ["#e3d3ae", "#d9b98c", "#c9d4c0", "#e0c4b0"][seed % 4];
      return `${ground}${shadow}
      ${box(cx, cyTop, 24, 0.8, wall, wall, wall, `opacity="0.96"`)}
      ${pitchedRoof(cx, cyTop, 24, 0.8, snow ? "#e8eef4" : "#7a4a2b", snow ? "#c3d0dc" : "#5d3820")}
      <rect x="${cx - 3}" y="${cy}" width="7" height="12" fill="#5d3a1f"/>
      ${windows(cx, cyTop, 24, 0.8, lit || stage === "occupied", seed)}
      ${stage === "occupied" ? smoke(cx - 15, cy - 34) : ""}`;
    }
  }
}

/**
 * Render the scene as inline SVG. Every tile is a focusable
 * button-role group with a bilingual aria-label; tapping (or
 * Enter/Space) selects it and the caption below names it. The
 * selected tile carries a wheat ring. No animation anywhere.
 */
export function renderTownSvg(scene: TownScene, lang: Language, selectedId?: string): string {
  const pal = paletteFor(scene);
  const fr = lang === "fr";
  const stars =
    scene.light === "night"
      ? Array.from({ length: 26 }, (_, i) => {
          const x = (i * 67 + 23) % VIEW_W;
          const y = (i * 37 + 11) % 92;
          return `<circle cx="${x}" cy="${y}" r="${i % 3 === 0 ? 1.7 : 1.1}" fill="#e8eef6" opacity="0.8"/>`;
        }).join("")
      : "";
  const sunMoon =
    scene.light === "night"
      ? `<circle cx="404" cy="34" r="13" fill="#e8eef6"/><circle cx="398" cy="30" r="11" fill="${pal.skyTop}"/>`
      : `<circle cx="404" cy="${scene.light === "dusk" ? 58 : 34}" r="15" fill="${scene.light === "dusk" ? "#f2a65a" : "#f7d774"}" opacity="0.95"/>`;
  const tiles = scene.tiles
    .map((tile) => {
      const cx = OX + (tile.col - tile.row) * HW;
      const cyTop = OY + (tile.col + tile.row) * HH;
      const label = fr ? tile.labelFr : tile.label;
      const detail = fr ? tile.detailFr : tile.detail;
      const selected = tile.id === selectedId;
      const creep = tile.creep
        ? `<polygon points="${diamond(cx, cyTop, 0.98)}" fill="#7c3aed" opacity="0.42" pointer-events="none"/><path d="M${cx - 18} ${cyTop + 20} l10 -6 l8 5 l12 -7 M${cx - 8} ${cyTop + 26} l9 -5 l10 4" stroke="#c4b5fd" stroke-width="1.8" fill="none" opacity="0.85" pointer-events="none"/>`
        : "";
      return `<g class="town-tile${selected ? " selected" : ""}${tile.creep ? " creep" : ""}" role="button" tabindex="0" data-action="town-tile" data-id="${esc(tile.id)}" aria-label="${esc(label)} — ${esc(detail)}" aria-pressed="${selected}"><title>${esc(label)} — ${esc(detail)}</title>${tileArt(tile, scene, pal)}${creep}<polygon class="tile-ring" points="${diamond(cx, cyTop, 1.02)}" fill="none" stroke="#f2ddae" stroke-width="2.4"/></g>`;
    })
    .join("");
  const aria = fr
    ? `Carte isométrique de ${scene.cityName} — ${scene.tiles.length} tuiles. Touchez une tuile pour la nommer.`
    : `Isometric map of ${scene.cityName} — ${scene.tiles.length} tiles. Tap a tile to name it.`;
  return `<svg class="city-svg town-svg" viewBox="0 0 ${VIEW_W} ${VIEW_H}" role="group" aria-label="${esc(aria)}">
      <defs><linearGradient id="town-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${pal.skyTop}"/><stop offset="1" stop-color="${pal.skyBottom}"/></linearGradient></defs>
      <rect x="0" y="0" width="${VIEW_W}" height="${VIEW_H}" fill="url(#town-sky)"/>
      ${stars}${sunMoon}
      <polygon points="${OX},${OY - HH} ${OX + TOWN_COLS * HW},${OY + (TOWN_COLS - 1) * HH} ${OX + (TOWN_COLS - TOWN_ROWS) * HW},${OY + (TOWN_COLS + TOWN_ROWS - 2) * HH + HH} ${OX - TOWN_ROWS * HW},${OY + (TOWN_ROWS - 1) * HH}" fill="${pal.ground}" opacity="0.35"/>
      ${tiles}
      ${scene.light !== "day" ? `<rect x="0" y="0" width="${VIEW_W}" height="${VIEW_H}" fill="${scene.light === "night" ? "#0d1524" : "#7a3d12"}" opacity="${scene.light === "night" ? 0.18 : 0.1}" pointer-events="none"/>` : ""}
    </svg>`;
}

/** Flat-grid fallback: the same tiles as plain buttons in a CSS
 * grid — every label readable without the picture. */
export function renderTownFlat(scene: TownScene, lang: Language, selectedId?: string): string {
  const fr = lang === "fr";
  const byPos = new Map(scene.tiles.map((t) => [`${t.col},${t.row}`, t]));
  const cells: string[] = [];
  for (let row = 0; row < scene.rows; row++) {
    for (let col = 0; col < scene.cols; col++) {
      const tile = byPos.get(`${col},${row}`);
      if (!tile) {
        cells.push(`<span class="town-flat-cell empty" aria-hidden="true"></span>`);
        continue;
      }
      const label = fr ? tile.labelFr : tile.label;
      const detail = fr ? tile.detailFr : tile.detail;
      const mark = tile.creep
        ? "✕"
        : tile.kind === "home" ? "⌂" : tile.kind === "tower" ? "♜" : tile.kind === "water" ? "≈" : tile.kind === "maple" ? "♣" : tile.kind === "lot" ? "▦" : tile.kind === "active" ? "⚒" : tile.kind === "mega" ? "▤" : tile.kind === "empty" ? "·" : "▣";
      cells.push(
        `<button class="town-flat-cell${tile.id === selectedId ? " on" : ""}${tile.creep ? " creep" : ""}" data-action="town-tile" data-id="${esc(tile.id)}" aria-label="${esc(label)} — ${esc(detail)}" aria-pressed="${tile.id === selectedId}"><span aria-hidden="true">${mark}</span><small>${esc(label)}</small></button>`,
      );
    }
  }
  return `<div class="town-flat" role="group" aria-label="${fr ? `Grille de ${esc(scene.cityName)}` : `Grid of ${esc(scene.cityName)}`}">${cells.join("")}</div>`;
}
