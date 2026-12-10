import { GAME_MINUTES_PER_REAL_SECOND, OFFLINE_CAP_MINUTES, SKILLS } from "./content";
import { advance, type AdvanceSummary } from "./sim";
import { dayOf } from "./clock";
import { createRng } from "./rng";
import { careerStageOf, generateGigs, serviceBoardRng, servicePostingCap, syncReputation, topUpGigBoard } from "./state";
import { xpForLevel } from "./skills";
import type { GameState } from "./types";

const KEY = "trades-idle-save-v1";

/** JSON can't hold Infinity, so never-expiring certs are stored as a marker string. */
const INF = "__inf__";

export function serialize(state: GameState): string {
  return JSON.stringify(state, (_k, v) => (v === Infinity ? INF : v));
}

export function deserialize(json: string): GameState | null {
  try {
    const parsed = JSON.parse(json, (_k, v) => (v === INF ? Infinity : v)) as GameState;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.workers)) return null;
    // Backfill fields introduced after the save was written, so old saves
    // keep working unchanged. Project framing/inspection fields stay
    // undefined on purpose: the sim's accessors grandfather them.
    for (const w of parsed.workers) {
      for (const s of SKILLS) {
        if (w.xp[s.id] === undefined) w.xp[s.id] = xpForLevel(1);
      }
    }
    if (parsed.supplier.lumberStock === undefined) parsed.supplier.lumberStock = 300;
    if (parsed.supplier.lumberBasePrice === undefined) parsed.supplier.lumberBasePrice = 60;
    if (parsed.lumberYard === undefined) parsed.lumberYard = 0;
    if (parsed.lumberFloor === undefined) parsed.lumberFloor = 0;
    // Pre-v0.6 saves tracked one global reputation: every GC starts there.
    if (parsed.gcRep === undefined) {
      parsed.gcRep = {
        harbourline: parsed.reputation,
        mapleCity: parsed.reputation,
        trueNorth: parsed.reputation,
        cornerstone: parsed.reputation,
      };
    }
    // v1.9: the headline reputation is derived from the per-GC
    // standings under the focus-path formula. Re-derive it on load —
    // a focused veteran's headline may rise (intended; see
    // docs/balance.md). Pre-v0.6 saves are unaffected: their
    // backfilled standings are all equal, so mean == best.
    syncReputation(parsed);
    // Pre-v1.6 saves picked their traits at creation: they stand as
    // a fully "set" character, with no signals outstanding.
    if (parsed.traitStage === undefined) {
      parsed.traitStage = "set";
      parsed.traitSignals = {};
    }
    // Pre-v0.7 saves have a single `project`; it becomes the project list.
    // Projects also gain the ids the multi-project engine keys off.
    if (parsed.projects === undefined) {
      parsed.projects = parsed.project ? [parsed.project] : [];
    }
    parsed.projects.forEach((p, i) => {
      if (!p.id) p.id = `p${i + 1}`;
    });
    if (parsed.projectCounter === undefined) parsed.projectCounter = parsed.projects.length;
    // v1.13/v1.14 The Juggle: old saves keep their gigs and gain the
    // board. A held gig without terms is grandfathered as full-scope
    // work with a generous fresh promise (never punished for a rule
    // that didn't exist when it was accepted) — including gigs a
    // v1.13 career carried through registration, whose promises now
    // tick in owner stage. Pre-v1.14 owner saves gain word of mouth,
    // juggle counters, worker locations, and a service board beside
    // the plan room.
    if (parsed.wordOfMouth === undefined) parsed.wordOfMouth = 50;
    if (parsed.juggleStats === undefined)
      parsed.juggleStats = { gasSpent: 0, trips: 0, penaltyStages: 0, walkOffs: 0, dockedPay: 0 };
    for (const proj of parsed.projects) {
      if (proj.solo && !proj.completed && !proj.gig) {
        proj.gig = {
          archetype: "board",
          scope: ["framing", "insulation", "hang", "tape"],
          client: "Homeowner",
          clientKind: "homeowner",
          urgency: "standard",
          materials: "client",
          x: 3,
          y: 2,
          pay: proj.contractValue,
          promiseDays: 4,
          promiseDay: dayOf(parsed.time) + 4,
          penaltyStage: 0,
        };
      }
      if (proj.gig && proj.gig.materials === undefined) proj.gig.materials = "client";
    }
    if (parsed.playerSiteId === undefined) {
      const activeSolo = parsed.projects.find((proj) => proj.solo && !proj.completed);
      parsed.playerSiteId =
        parsed.careerStage === "labourer" ? (activeSolo?.id ?? null) : (parsed.projects.find((proj) => !proj.completed)?.id ?? null);
      const player = parsed.workers.find((w) => w.isPlayer);
      if (player && parsed.careerStage === "labourer" && activeSolo) player.projectId = activeSolo.id;
    }
    // Worker locations (v1.14): absent reads as standing on the
    // assigned project; a drive whose destination vanished just ends
    // in that driveway.
    for (const w of parsed.workers) {
      if (w.travel && !parsed.projects.some((proj) => proj.id === w.travel!.toProjectId)) {
        w.siteId = w.travel.toProjectId;
        w.travel = null;
      }
      if (w.siteId === undefined) {
        w.siteId = w.isPlayer
          ? (parsed.playerSiteId ?? w.projectId ?? null)
          : (w.projectId ?? null);
      }
      if (w.travel === undefined) w.travel = w.isPlayer ? (parsed.travel ?? null) : null;
    }
    if (
      parsed.travel &&
      !parsed.projects.some((proj) => proj.id === parsed.travel!.toProjectId && !proj.completed)
    ) {
      parsed.playerSiteId = parsed.travel.toProjectId;
      parsed.travel = null;
      const player = parsed.workers.find((w) => w.isPlayer);
      if (player) {
        player.siteId = parsed.playerSiteId;
        player.travel = null;
      }
    }
    if (careerStageOf(parsed) === "owner") {
      if (parsed.serviceBoard === undefined) {
        parsed.serviceBoard = generateGigs(parsed, serviceBoardRng(parsed), servicePostingCap(parsed));
      } else {
        for (const t of parsed.serviceBoard) if (t.gig && t.gig.materials === undefined) t.gig.materials = "client";
        if (parsed.serviceBoard.length === 0) topUpGigBoard(parsed, createRng(parsed.seed));
      }
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Export the save as a portable code (base64 of the serialized state,
 * unicode-safe) so a career can move between devices — phone to
 * desktop and back — with nothing but copy and paste.
 */
export function exportSave(state: GameState): string {
  return btoa(unescape(encodeURIComponent(serialize(state))));
}

/** Parse a code produced by exportSave. Returns null on any garbage. */
export function importSave(code: string): GameState | null {
  try {
    return deserialize(decodeURIComponent(escape(atob(code.trim()))));
  } catch {
    return null;
  }
}

export function saveGame(state: GameState): void {
  state.lastSavedReal = Date.now();
  try {
    localStorage.setItem(KEY, serialize(state));
  } catch {
    // Storage can be full or blocked (private mode). The game keeps running in memory.
  }
}

export function loadGame(): GameState | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? deserialize(raw) : null;
  } catch {
    return null;
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}

/** Simulate the time the player was away, up to the offline cap. */
export function catchUpOffline(state: GameState, nowMs = Date.now()): AdvanceSummary | null {
  const elapsedSec = Math.max(0, (nowMs - state.lastSavedReal) / 1000);
  const minutes = Math.min(OFFLINE_CAP_MINUTES, Math.floor(elapsedSec * GAME_MINUTES_PER_REAL_SECOND));
  if (minutes < 5) return null;
  return advance(state, minutes);
}
