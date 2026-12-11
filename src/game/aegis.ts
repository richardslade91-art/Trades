import { totalLevel } from "./skills";
import type { Rng } from "./rng";
import type {
  AegisState,
  GameState,
  IntrusionRecord,
  LogKind,
  MusterChoice,
  TraitId,
  Worker,
} from "./types";

/**
 * The Aegis Arc, Phase A: The Turn (v1.40).
 *
 * Act I is preparation without knowing. At rep 20 + legacy 60 + a
 * development sold — after the magnate title (legacy 40), before
 * the challenges and tech tree are done — Bev puts the question:
 * something is wrong with the sky. Face it, and the Fracturing
 * transforms the built world instead of wiping it: towns become
 * bastions, GCs become Councils with the same named people,
 * tenders become reconstruction contracts, the supplier becomes
 * a salvage economy, and every set trait resonates. Decline, and
 * the offer returns in 30 days, forever, at no cost. Act I
 * remains a complete game.
 *
 * Richard's rulings (2026-12-11, design doc §9): the Fracturing
 * is permanent per career — reversible would cut away Act III.
 * Deaths are possible in breaches, but never Bev, Brent, Dana or
 * Gord (they are not crew and never stand a muster; the name
 * guard below is belt and braces). Brent survives, and is worse.
 * The Rift is overcomable later into a natural hindrance — that
 * is Phase C / Act III, not this build.
 *
 * Fairness rule, stated plainly: nobody dies while the player is
 * away. An intrusion that resolves during offline catch-up
 * defaults to evacuation at half structural damage, with no
 * deaths and no injuries — the return report tells the story,
 * it does not ambush with a funeral. Online, an unanswered
 * muster defaults to holding the wall: the crew stands because
 * that is what crews do, and the forecast gave days of warning.
 *
 * Absent state = Act I exactly. The daily latch writes nothing
 * and draws no RNG until the trigger terms are met and the
 * offer is put; a save that never turns plays v1.39 byte for
 * byte. This module imports no sim/state, so hooks can read it
 * from anywhere without a cycle.
 */

export const AEGIS_REP = 20;
export const AEGIS_LEGACY = 60;
/** Deferral cadence: the offer returns no more often than this. */
export const AEGIS_DEFER_DAYS = 30;
/** Days between a Rift gathering and its breach — the warning. */
export const RIFT_WARNING_DAYS = 4;

/** The four principals. They never stand a muster and never die
 * in a breach (Richard's ruling). They are not workers, so this
 * is a guard on names, not a roster filter. */
export const PRINCIPALS = ["Bev", "Brent", "Dana", "Gord"] as const;

/** Trait → Resonant specialization (design doc §6.4). Phase A
 * ships the names; the mechanics land in Phase C. */
export const RESONANT: Record<TraitId, { id: string; label: string; labelFr: string }> = {
  safetyMinded: { id: "warden", label: "Warden", labelFr: "Gardien" },
  moneyMotivated: { id: "quartermaster", label: "Quartermaster", labelFr: "Intendant" },
  skillOriented: { id: "technoWeaver", label: "Techno-Weaver", labelFr: "Tisse-tech" },
  passionate: { id: "emberheart", label: "Emberheart", labelFr: "Cœur-de-braise" },
  bullHeaded: { id: "bulwark", label: "Bulwark", labelFr: "Rempart" },
  networker: { id: "tactician", label: "Tactician", labelFr: "Tacticien" },
  detailOriented: { id: "geomancer", label: "Geomancer", labelFr: "Géomancien" },
  oldSchool: { id: "anchor", label: "Anchor", labelFr: "Ancre" },
};

export const resonantOf = (w: Worker): { id: string; label: string; labelFr: string } | null =>
  w.resonant ? (Object.values(RESONANT).find((r) => r.id === w.resonant) ?? null) : null;

/** GCs re-read as Councils — same companies, same people. */
export const COUNCIL_NAMES: Record<string, string> = {
  harbourline: "Harbourline Bastion Council",
  mapleCity: "Maple City Reconstruction Council",
  trueNorth: "True North Continuity Council",
  cornerstone: "Cornerstone Shelter Council",
};

export const councilName = (gcId: string, fallback: string): string =>
  COUNCIL_NAMES[gcId] ?? fallback;

/** Reconstruction label pools: the same pipeline, re-read. */
export const RECON_RESIDENTIAL_LABELS = [
  "Shelter block refit", "Bastion housing repair", "Family quarters rebuild",
  "Roof-and-wall restoration", "Safe-room conversion", "Hearth block reconstruction",
];
export const RECON_COMMERCIAL_LABELS = [
  "Council depot fortification", "Salvage exchange build-out", "Shelter hall reinforcement",
  "Water plant hardening", "Clinic strongpoint refit", "Granary wall reconstruction",
  "Watch post and stores", "Bastion gate works",
];

export interface AegisEvent {
  kind: LogKind;
  title: string;
  body: string;
  legacy?: number;
  history?: string;
}

export const isFractured = (state: GameState): boolean =>
  state.aegis?.fracturedDay !== undefined;

export interface AegisTerm {
  label: string;
  current: number;
  target: number;
  met: boolean;
}

const developmentSold = (state: GameState): boolean =>
  (state.developments ?? []).some((d) => d.stage === "sold");

export function aegisTerms(state: GameState): AegisTerm[] {
  return [
    {
      label: "Headline reputation",
      current: state.reputation,
      target: AEGIS_REP,
      met: state.reputation >= AEGIS_REP,
    },
    {
      label: "Legacy",
      current: state.legacyScore ?? 0,
      target: AEGIS_LEGACY,
      met: (state.legacyScore ?? 0) >= AEGIS_LEGACY,
    },
    {
      label: "A development sold",
      current: developmentSold(state) ? 1 : 0,
      target: 1,
      met: developmentSold(state),
    },
  ];
}

export const aegisEligible = (state: GameState): boolean =>
  !isFractured(state) && aegisTerms(state).every((t) => t.met);

const cityOfTown = (state: GameState, town: "halston" | "portsable") =>
  town === "portsable" ? state.portCity : state.city;

export const integrityOf = (state: GameState, town: "halston" | "portsable"): number =>
  state.aegis?.integrity?.[town] ?? 80;

const ROLE_WEIGHT: Record<Worker["role"], number> = {
  labourer: 0,
  apprentice: 0.5,
  journeyperson: 1.5,
  foreman: 2.5,
  pm: 2,
};

/**
 * Defense Rating: what the built world is worth when it has to
 * stand. Buildings and amenities are strongpoints (the arena you
 * funded is where people shelter), occupied houses are hearths
 * that hold, the crew's bodies and mastery count, a stocked yard
 * is preparation, and integrity is the wall as it stands today.
 * Every term is capped, so no single grind carries a bastion.
 */
export function defenseRating(state: GameState, town: "halston" | "portsable"): number {
  const city = cityOfTown(state, town);
  const buildings = Math.min(30, (city?.buildings.length ?? 0) * 3);
  const amenities = Math.min(18, (city?.amenities?.length ?? 0) * 6);
  const houses =
    state.subdivision?.town === town
      ? Math.min(16, (state.subdivisionRecord?.housesOccupied ?? 0) * 2)
      : 0;
  let crew = 0;
  for (const w of state.workers) {
    if (w.injuredUntil !== undefined && w.injuredUntil > state.time) continue;
    const attrs = w.attrs
      ? (w.attrs.strength + w.attrs.dexterity + w.attrs.stamina + w.attrs.focus) / 4
      : 10;
    crew += 2 + ROLE_WEIGHT[w.role] + totalLevel(w) / 60 + attrs / 8;
  }
  crew = Math.min(45, crew);
  const stock = Math.min(10, (state.boardsYard + (state.lumberYard ?? 0) * 8) / 300);
  return Math.round(18 + buildings + amenities + houses + crew + stock + integrityOf(state, town) / 10);
}

/** Salvage-economy price pressure: scarcity bites, salvage on
 * hand eases it. Exactly 1 in Act I. */
export function salvagePriceMult(state: GameState): number {
  if (!isFractured(state)) return 1;
  return 1.18 - Math.min(0.16, (state.aegis?.salvage ?? 0) / 4000);
}

/**
 * The Fracturing itself. Transforms, never wipes: crew, traits,
 * skills, certs, ledgers, buildings, cash, legacy and heirlooms
 * persist. What is lost is telegraphed in the returned events:
 * a bounded population/housing shock, 30% of yard stock, and
 * one in-progress contract written off. Permanent per career.
 */
export function fracture(state: GameState, today: number): AegisEvent[] {
  const events: AegisEvent[] = [];
  const aegis: AegisState = (state.aegis ??= {});
  aegis.fracturedDay = today;
  aegis.saturation = 35;
  aegis.pressure = 40;
  aegis.salvage = aegis.salvage ?? 0;
  aegis.nextRiftDay = today + 10;
  aegis.forecast = null;
  aegis.history = aegis.history ?? [];
  aegis.memorial = aegis.memorial ?? [];
  aegis.repelled = aegis.repelled ?? 0;
  aegis.breaches = aegis.breaches ?? 0;

  // Resonance awakening: every set trait takes its Act II name.
  for (const w of state.workers) w.resonant = RESONANT[w.trait].id;

  // The towns transform. Integrity is earned from what stands:
  // buildings and funded amenities are strongpoints now.
  aegis.integrity = {};
  const shocks: string[] = [];
  for (const town of ["halston", "portsable"] as const) {
    const city = cityOfTown(state, town);
    if (!city) continue;
    aegis.integrity[town] = Math.min(
      92,
      68 + city.buildings.length * 2 + (city.amenities?.length ?? 0) * 4,
    );
    const popBefore = Math.round(city.population);
    city.population = Math.round(city.population * 0.92);
    city.housing = Math.max(5, city.housing - 6);
    city.jobs = Math.max(5, city.jobs - 8);
    city.power = Math.max(10, city.power - 10);
    city.water = Math.max(10, city.water - 10);
    shocks.push(
      `${city.name}: ${popBefore.toLocaleString()} souls read as ${Math.round(city.population).toLocaleString()} at the first count — some fled, some are simply unaccounted for, and the housing and grid took the rest of the blow.`,
    );
  }

  // Yard stock burns, floods, or walks away in the confusion.
  const boardsLost = Math.floor(state.boardsYard * 0.3);
  const lumberLost = Math.floor((state.lumberYard ?? 0) * 0.3);
  state.boardsYard -= boardsLost;
  state.lumberYard = (state.lumberYard ?? 0) - lumberLost;

  // One in-progress contract is written off — the site is inside
  // the first Rift's shadow and nobody is going back for it.
  const projects = state.projects ?? (state.project ? [state.project] : []);
  const lost = projects.find((p) => !p.completed && !p.gig);
  let lostLine = "No contract was standing in the shadow; the loss, this time, was only material.";
  if (lost) {
    lost.completed = true;
    for (const w of state.workers) {
      if (w.projectId === lost.id) {
        w.projectId = undefined;
        w.task = "idle";
      }
    }
    lostLine = `${lost.name} is written off — the site sits in the first Rift's shadow and the Council will not send anyone back for it. The work that stood there stands unfinished.`;
  }
  // The plan room empties; the Councils re-post reconstruction
  // work tomorrow. Service postings (people still need heat)
  // stay on the board.
  state.tenders = state.tenders.filter((t) => t.gig);

  events.push({
    kind: "incident",
    title: "The sky breaks",
    body: `Bev finds you before the sirens finish. "Look up," she says, and there is nothing in thirty years of taping that answers what is opening over the water tower. The Fracturing is not an event that ends; it is a condition that begins. ${shocks.join(" ")}`,
    legacy: 5,
    history: "The Fracturing — the sky broke over the bastions, and the built world became the defence",
  });
  events.push({
    kind: "warn",
    title: "What the first day cost",
    body: `${boardsLost.toLocaleString()} boards and ${lumberLost.toLocaleString()} lumber bundles are gone from the yard — burned, soaked, or carried off. ${lostLine} Gord's yard is a salvage exchange now, and stock is finite in a way it never was.`,
  });
  events.push({
    kind: "info",
    title: "The same people, re-read",
    body: "Dana runs Harbourline's bastion works. Gord weighs salvage and pretends not to be frightened. Bev coordinates the shelter crews and has already started a list. Brent of QuickHang survived, and is worse — some things even the apocalypse can't fix. The GCs sit as Councils now; the tenders they post are reconstruction and fortification, scarcity-priced. Your crew woke up Resonant: the traits they earned have names in the new world, and the work is the same work, for higher stakes.",
  });
  return events;
}

function scheduleForecast(state: GameState, today: number, rng: Rng): AegisEvent {
  const aegis = state.aegis!;
  const daysIn = today - (aegis.fracturedDay ?? today);
  const tier = 1 + Math.floor(daysIn / 45) + Math.floor((aegis.breaches ?? 0) / 3);
  const town: "halston" | "portsable" =
    state.portCity && rng.chance(0.3) ? "portsable" : (state.activeTown ?? "halston");
  // Tuned by bot (v1.40): a prepared bastion (defense ~80)
  // repels early tiers more often than not; the Rift outgrows
  // complacency, not preparation.
  const strength = Math.round(62 + tier * 9 + daysIn * 0.1 + rng.int(0, 14));
  aegis.forecast = { town, tier, strength, breachDay: today + RIFT_WARNING_DAYS };
  const city = cityOfTown(state, town);
  return {
    kind: "warn",
    title: "A Rift is gathering",
    body: `The air over ${city?.name ?? town} has gone the colour of a bruise. Tier ${tier}, strength about ${strength}, breach in ${RIFT_WARNING_DAYS} days. Defense Rating stands at ${defenseRating(state, town)}. Stock the yard, finish what's standing, and decide how the crew meets it — preparation is the strategy.`,
  };
}

function resolveIntrusion(
  state: GameState,
  today: number,
  rng: Rng,
  offline: boolean,
): AegisEvent[] {
  const aegis = state.aegis!;
  const f = aegis.forecast!;
  const events: AegisEvent[] = [];
  const town = f.town;
  const city = cityOfTown(state, town);
  const townName = city?.name ?? town;
  const defense = defenseRating(state, town);
  // Fairness: absence defaults to evacuation. Presence without an
  // answer defaults to holding — the warning was days long.
  const muster: MusterChoice = f.muster ?? (offline ? "evacuate" : "hold");
  const jitter = 0.9 + rng.next() * 0.2;
  const stanceMult = muster === "overload" ? 1.18 : muster === "evacuate" ? 0.55 : 1;
  const effective = defense * stanceMult;
  const repelled = effective >= f.strength * jitter;
  const shortfall = Math.max(0, 1 - effective / Math.max(1, f.strength));

  let damage = 0;
  let salvage = 0;
  const injured: string[] = [];
  const deaths: string[] = [];
  let outcome: IntrusionRecord["outcome"];

  if (repelled) {
    outcome = "repelled";
    damage = Math.round(1 + rng.next() * 2 + (muster === "overload" ? 4 : 0));
    salvage = Math.round(240 + f.tier * 90 + rng.int(0, 120));
    aegis.repelled = (aegis.repelled ?? 0) + 1;
    aegis.pressure = Math.max(5, (aegis.pressure ?? 40) - 8);
  } else if (muster === "evacuate") {
    outcome = "evacuated";
    damage = Math.round((8 + shortfall * 10) * (offline ? 0.5 : 1));
    salvage = Math.round(60 + f.tier * 25);
    aegis.breaches = (aegis.breaches ?? 0) + 1;
    aegis.pressure = Math.min(100, (aegis.pressure ?? 40) + 5);
  } else {
    outcome = "breach";
    damage = Math.round(6 + shortfall * 16 + (muster === "overload" ? 4 : 0));
    salvage = Math.round(90 + f.tier * 35);
    aegis.breaches = (aegis.breaches ?? 0) + 1;
    aegis.pressure = Math.min(100, (aegis.pressure ?? 40) + 7);
  }

  aegis.integrity = aegis.integrity ?? {};
  aegis.integrity[town] = Math.max(5, integrityOf(state, town) - damage);
  aegis.salvage = (aegis.salvage ?? 0) + salvage;
  if (city && outcome !== "repelled") {
    city.housing = Math.max(5, city.housing - Math.round(damage / 2));
    city.jobs = Math.max(5, city.jobs - Math.round(damage / 3));
    city.power = Math.max(10, city.power - Math.round(damage / 2));
    city.water = Math.max(10, city.water - Math.round(damage / 3));
  }
  // Repair bills land in cash; bounded, never a death spiral.
  const bill = outcome === "repelled" ? 0 : Math.min(4000, 350 * f.tier + damage * 60);
  if (bill > 0) state.cash -= bill;

  // Casualties. Only a breach, only those who stood, only
  // online, never the player, never the four principals.
  if (outcome === "breach" && !offline) {
    const deathP = Math.min(0.18, 0.035 + shortfall * 0.28) * (muster === "overload" ? 1.5 : 1);
    const injuryP = Math.min(0.45, 0.16 + shortfall * 0.4);
    const dead: Worker[] = [];
    for (const w of state.workers) {
      if (w.injuredUntil !== undefined && w.injuredUntil > state.time) continue;
      if (w.isPlayer) {
        if (rng.chance(injuryP * 0.7)) {
          w.injuredUntil = state.time + rng.int(5, 12) * 1440;
          injured.push(w.name);
        }
        continue;
      }
      if ((PRINCIPALS as readonly string[]).includes(w.name)) continue;
      if (rng.chance(deathP)) dead.push(w);
      else if (rng.chance(injuryP)) {
        w.injuredUntil = state.time + rng.int(6, 16) * 1440;
        injured.push(w.name);
      }
    }
    for (const w of dead) {
      deaths.push(w.name);
      aegis.memorial = aegis.memorial ?? [];
      aegis.memorial.push({
        name: w.name,
        day: today,
        town: townName,
        note: `${resonantOf(w)?.label ?? "Crew"} — stood the wall at ${townName} on day ${today} and did not come down from it.`,
      });
      // Their heirloom, if they carried one, comes back to the
      // case. Tools outlive hands; that is the point of them.
      if (state.heirlooms) {
        for (const rec of Object.values(state.heirlooms)) {
          if (rec && rec.workerId === w.id) rec.workerId = null;
        }
      }
    }
    if (dead.length) {
      const deadIds = new Set(dead.map((w) => w.id));
      state.workers = state.workers.filter((w) => !deadIds.has(w.id));
    }
  }

  const record: IntrusionRecord = {
    day: today,
    town,
    tier: f.tier,
    outcome,
    defense,
    strength: f.strength,
    damage,
    salvage,
    injured,
    deaths,
    offline: offline || undefined,
  };
  aegis.history = [...(aegis.history ?? []), record].slice(-30);
  aegis.forecast = null;
  aegis.nextRiftDay = today + rng.int(16, 28);

  if (outcome === "repelled") {
    events.push({
      kind: "money",
      title: `Breach repelled at ${townName}`,
      body: `Tier ${f.tier} Rift, strength ${f.strength}, met a Defense Rating of ${defense}${muster === "overload" ? " with the pylons burning bright" : ""} and broke on it. Integrity −${damage}. Salvage crews recovered ${salvage} units from the field. The bastion holds, and the town knows whose walls held.`,
      legacy: 2,
    });
  } else if (outcome === "evacuated") {
    events.push({
      kind: "warn",
      title: `The outer works at ${townName} were given up`,
      body: `${offline ? "While you were away, the crew" : "The crew"} evacuated ahead of the tier ${f.tier} breach (strength ${f.strength} against Defense ${defense}). Nobody stood, nobody was hurt — and the Rift took its payment in structure instead: integrity −${damage}${bill ? `, repairs $${bill.toLocaleString()}` : ""}. ${salvage} salvage units were pulled from the edge of it.`,
    });
  } else {
    events.push({
      kind: "incident",
      title: `Breach at ${townName}`,
      body: `The tier ${f.tier} Rift (strength ${f.strength}) came through a Defense Rating of ${defense}. Integrity −${damage}${bill ? `, emergency repairs $${bill.toLocaleString()}` : ""}. ${injured.length ? `Hurt: ${injured.join(", ")} — named, treated, and off the crew until cleared. ` : ""}${deaths.length ? "" : "Everyone who stood came down from the wall. This time."}`,
      legacy: deaths.length ? 0 : 1,
    });
    for (const name of deaths) {
      events.push({
        kind: "incident",
        title: name,
        body: `${name} did not come down from the wall at ${townName}. There is no version of this that is a mechanic first. The crew carried ${name} in, the town said the name out loud, and the memorial on the Record tab carries it now — permanently, across every career that follows.`,
        history: `${name} died holding the wall at ${townName} (day ${today})`,
      });
    }
  }
  return events;
}

/**
 * The daily latch. Pre-trigger: nothing written, no RNG drawn,
 * unless the terms are met and the offer is due. Post-trigger:
 * bastion drift, Rift scheduling, the muster question, and
 * breach resolution. `offline` is the fairness switch.
 */
export function dailyAegis(
  state: GameState,
  today: number,
  rng: Rng,
  offline: boolean,
): AegisEvent[] {
  const events: AegisEvent[] = [];
  if (!isFractured(state)) {
    if (
      aegisEligible(state) &&
      !state.pendingChoice &&
      today >= (state.aegis?.deferUntilDay ?? 0) &&
      state.aegis?.offeredDay !== today
    ) {
      state.aegis = { ...(state.aegis ?? {}), offeredDay: today };
      state.pendingChoice = {
        id: "aegisTurn",
        title: "Something's wrong with the sky",
        body: "Bev doesn't knock. \"You've built enough of this town that people look at you when they're scared,\" she says. \"So look up, and tell me what you see.\" The sky over the water tower is wrong in a way that has no trade name yet. Facing it changes the world permanently for this career — towns become bastions, the work becomes reconstruction and defence, and there is no road back to the calm. Not yet costs nothing: the question will return in 30 days, and Act I remains a complete life.",
        options: [
          { id: "face", label: "Face it — whatever is coming, we build against it" },
          { id: "defer", label: "Not yet — the calm is worth keeping a while longer" },
        ],
      };
      events.push({
        kind: "warn",
        title: "Something's wrong with the sky",
        body: "Bev is waiting on the Site tab. The question she is asking does not expire, and neither does the calm — until you answer it the other way.",
      });
    }
    return events;
  }

  const aegis = state.aegis!;
  // Bastion drift: reconstruction is daily work, saturation
  // creeps, salvage gets used.
  aegis.integrity = aegis.integrity ?? {};
  for (const town of ["halston", "portsable"] as const) {
    if (cityOfTown(state, town))
      aegis.integrity[town] = Math.min(100, integrityOf(state, town) + 0.35);
  }
  aegis.saturation = Math.min(100, (aegis.saturation ?? 35) + 0.06);
  aegis.pressure = Math.min(100, Math.max(5, (aegis.pressure ?? 40) + 0.12));
  aegis.salvage = Math.max(0, Math.floor((aegis.salvage ?? 0) * 0.99));

  if (aegis.forecast) {
    const f = aegis.forecast;
    if (today >= f.breachDay) {
      events.push(...resolveIntrusion(state, today, rng, offline));
    } else if (!f.musterAsked && !f.muster && !offline && !state.pendingChoice && f.breachDay - today <= 2) {
      f.musterAsked = true;
      const city = cityOfTown(state, f.town);
      state.pendingChoice = {
        id: "aegisMuster",
        title: `Muster at ${city?.name ?? f.town}`,
        body: `The tier ${f.tier} Rift breaches in ${f.breachDay - today} day${f.breachDay - today === 1 ? "" : "s"}: strength about ${f.strength} against a Defense Rating of ${defenseRating(state, f.town)}. How does the crew meet it? Holding risks named people. Evacuating risks the structure instead. Overloading the pylons burns integrity for strength, and the risk rises with the light.`,
        options: [
          { id: "hold", label: "Hold the wall — everyone stands" },
          { id: "evacuate", label: "Evacuate the outer works — nobody stands" },
          { id: "overload", label: "Overload the pylons — burn bright, pay in integrity" },
        ],
      };
      events.push({
        kind: "warn",
        title: "The muster question",
        body: `Bev has the crew list and a pencil. How ${city?.name ?? f.town} meets the breach is decided on the Site tab.`,
      });
    }
  } else if (today >= (aegis.nextRiftDay ?? Number.POSITIVE_INFINITY)) {
    events.push(scheduleForecast(state, today, rng));
  }
  return events;
}
