import { GAME_MINUTES_PER_REAL_SECOND, OFFLINE_CAP_MINUTES, SKILLS, scenarioById } from "./content";
import { advance, type AdvanceSummary } from "./sim";
import { dayOf } from "./clock";
import { createRng } from "./rng";
import { careerStageOf, generateGigs, serviceBoardRng, servicePostingCap, syncReputation, topUpGigBoard, topUpTenderBoard } from "./state";
import { applyOfflineWork, planOfflineAbsence, shiftHoursBetween, SIDE_FOCI } from "./offline";
import { skillLevel, xpForLevel } from "./skills";
import { ATTRIBUTE_IDS, deriveAttributes } from "./attributes";
import { GROUND_ORDER, GROUND_TASK_OF, TRADE_IDS, deriveTrade, lotRequired } from "./groundwork";
import { ensureDaily, ensureFounders, founderById } from "./founders";
import { stageGateOpen } from "./founding";
import { EXPLAINERS, SNAPSHOT_CAP } from "./ledger";

const HELP_IDS = EXPLAINERS.map((e) => e.id);
import type { GameState, ReturnReport } from "./types";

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
    // v1.52.2 QA: core fields are numbers or the save isn't a save —
    // a parseable-but-garbage code must never overwrite a career.
    const finite = (v: unknown): boolean => typeof v === "number" && Number.isFinite(v);
    if (!finite(parsed.time) || !finite(parsed.cash) || !finite(parsed.reputation)) return null;
    if (parsed.lastSavedReal !== undefined && !finite(parsed.lastSavedReal)) return null;
    if (!parsed.workers.every((w) => w !== null && typeof w === "object" && w.xp !== null && typeof w.xp === "object"))
      return null;
    if (parsed.aggregateLoads !== undefined && !finite(parsed.aggregateLoads))
      parsed.aggregateLoads = undefined;
    if (parsed.keepExcessFill !== undefined && typeof parsed.keepExcessFill !== "boolean")
      parsed.keepExcessFill = undefined;
    if (
      parsed.haulJob !== undefined &&
      (parsed.haulJob === null || typeof parsed.haulJob !== "object" ||
        !finite(parsed.haulJob.loadsTotal) || !finite(parsed.haulJob.loadsDone) ||
        !finite(parsed.haulJob.progressMinutes) || !finite(parsed.haulJob.payPerLoad) ||
        !finite(parsed.haulJob.deadlineDay))
    )
      parsed.haulJob = undefined;
    // Backfill fields introduced after the save was written, so old saves
    // keep working unchanged. Project framing/inspection fields stay
    // undefined on purpose: the sim's accessors grandfather them.
    for (const w of parsed.workers) {
      // Groundwork skills (v1.18) seed from their kin: surveying
      // from layout, excavation from logistics — a veteran's sheet
      // reads like their career, not like day one.
      if (w.xp.surveying === undefined) w.xp.surveying = Math.floor((w.xp.layout ?? 0) / 2);
      if (w.xp.excavation === undefined) w.xp.excavation = Math.floor((w.xp.logistics ?? 0) / 2);
      // Underground & foundation skills (v1.19) seed from kin:
      // plumbing/electrical from insulation's careful hands,
      // forming/pouring from framing's.
      if (w.xp.plumbing === undefined) w.xp.plumbing = Math.floor((w.xp.insulation ?? 0) / 2);
      if (w.xp.electrical === undefined) w.xp.electrical = Math.floor((w.xp.layout ?? 0) / 2);
      if (w.xp.forming === undefined) w.xp.forming = Math.floor((w.xp.framing ?? 0) / 2);
      if (w.xp.pouring === undefined) w.xp.pouring = Math.floor((w.xp.framing ?? 0) / 2);
      // Climb skills (v1.20) seed from kin: painting and finishing
      // from taping's eye, cabinetry from framing, appliances from
      // insulation's careful hands.
      if (w.xp.painting === undefined) w.xp.painting = Math.floor((w.xp.taping ?? 0) / 2);
      if (w.xp.cabinetry === undefined) w.xp.cabinetry = Math.floor((w.xp.framing ?? 0) / 2);
      if (w.xp.appliances === undefined) w.xp.appliances = Math.floor((w.xp.insulation ?? 0) / 2);
      if (w.xp.finishing === undefined) w.xp.finishing = Math.floor((w.xp.taping ?? 0) / 2);
      // Roof & Air skills (v1.26) seed from kin: roofing from
      // framing's work at pitch, HVAC from electrical's careful
      // hands in the stud bays.
      if (w.xp.roofing === undefined) w.xp.roofing = Math.floor((w.xp.framing ?? 0) / 4);
      if (w.xp.hvac === undefined) w.xp.hvac = Math.floor((w.xp.electrical ?? 0) / 4);
      for (const s of SKILLS) {
        if (w.xp[s.id] === undefined) w.xp[s.id] = xpForLevel(1);
      }
      // Trade identity (v1.18): absent or malformed derives from
      // role and strongest field skill.
      if (!w.trade || !TRADE_IDS.includes(w.trade)) w.trade = deriveTrade(w);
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
        // v1.24: a young founding town has no service board yet.
        parsed.serviceBoard = stageGateOpen(parsed, "village")
          ? generateGigs(parsed, serviceBoardRng(parsed), servicePostingCap(parsed))
          : [];
      } else {
        for (const t of parsed.serviceBoard) if (t.gig && t.gig.materials === undefined) t.gig.materials = "client";
        if (parsed.serviceBoard.length === 0) topUpGigBoard(parsed, createRng(parsed.seed));
      }
    }
    // v1.15 Side work & the mall: absent fields read as the defaults
    // (player moonlights, crew home, focus = strongest trade, no mall
    // until city demand). Anything malformed is dropped, never trusted.
    if (parsed.sideWork !== undefined) {
      const sw = parsed.sideWork;
      if (sw.focus !== undefined && !SIDE_FOCI.some((f) => f.id === sw.focus)) sw.focus = undefined;
      if (sw.assignments) {
        for (const [id, where] of Object.entries(sw.assignments)) {
          if (where !== "home" && where !== "side" && where !== "mall" && where !== "project")
            delete sw.assignments[Number(id)];
        }
      }
    }
    if (parsed.offlineProject !== undefined) {
      const mall = parsed.offlineProject;
      const zonesOk =
        Array.isArray(mall.zones) &&
        mall.zones.length === 3 &&
        mall.zones.every((z) => typeof z.pct === "number" && z.pct >= 0 && z.pct <= 100);
      if (mall.kind !== "mall" || !zonesOk) parsed.offlineProject = undefined;
    }
    // v1.22 First Industry: absent reads as no factory/farm demanded
    // yet. Malformed projects/components/ledger drop, never trusted.
    if (parsed.industry !== undefined) {
      const ind = parsed.industry;
      const projectOk = (proj: unknown, kind: string): boolean => {
        if (!proj || typeof proj !== "object") return false;
        const pr = proj as { kind?: unknown; zones?: unknown };
        return (
          pr.kind === kind &&
          Array.isArray(pr.zones) &&
          pr.zones.length === 3 &&
          pr.zones.every(
            (z) =>
              !!z &&
              typeof (z as { pct?: unknown }).pct === "number" &&
              (z as { pct: number }).pct >= 0 &&
              (z as { pct: number }).pct <= 100,
          )
        );
      };
      if (ind.factory !== undefined && !projectOk(ind.factory, "factory")) ind.factory = undefined;
      if (ind.farm !== undefined && !projectOk(ind.farm, "farm")) ind.farm = undefined;
      if (ind.active !== undefined && !["mall", "factory", "farm"].includes(ind.active))
        ind.active = undefined;
      if (
        ind.target !== undefined &&
        !["lumberMill", "boardPlant", "feedMill", "coldStorage"].includes(ind.target)
      )
        ind.target = undefined;
      if (ind.components) {
        for (const [id, comp] of Object.entries(ind.components)) {
          if (!["lumberMill", "boardPlant", "feedMill", "coldStorage"].includes(id) || !comp) {
            delete ind.components[id as keyof typeof ind.components];
            continue;
          }
          if (comp.pct !== undefined && (typeof comp.pct !== "number" || comp.pct < 0 || comp.pct > 100))
            comp.pct = undefined;
          if (comp.local !== undefined && typeof comp.local !== "boolean") comp.local = undefined;
        }
      }
      if (ind.ledger) {
        const l = ind.ledger;
        const num = (v: unknown): boolean => typeof v === "number" && Number.isFinite(v);
        if (!num(l.imports) || !num(l.exports) || !num(l.firmShare)) ind.ledger = undefined;
      }
    }
    // v1.16 The Body: workers from older saves grow attributes
    // derived from role/trait/skills — the same derivation new
    // hires get, so a veteran's sheet reads like their career.
    // Malformed values are re-derived, never trusted.
    for (const w of parsed.workers) {
      const valid = (rec: unknown): boolean =>
        !!rec &&
        typeof rec === "object" &&
        ATTRIBUTE_IDS.every((a) => {
          const v = (rec as Record<string, unknown>)[a];
          return typeof v === "number" && Number.isFinite(v) && v > 0 && v < 1000;
        });
      if (!valid(w.attrs)) {
        w.attrs = deriveAttributes(w);
        w.attrBase = { ...w.attrs };
      } else if (!valid(w.attrBase)) {
        w.attrBase = { ...(w.attrs as Record<string, number>) } as typeof w.attrBase;
      }
    }
    if (
      parsed.breakPolicy !== undefined &&
      parsed.breakPolicy !== "strict" &&
      parsed.breakPolicy !== "flexible" &&
      parsed.breakPolicy !== "push"
    )
      parsed.breakPolicy = undefined;
    // v1.27 The Magnate: absent = locked everything. Malformed
    // research/tech/challenge records drop wholesale, never
    // trusted — a corrupt save must not grant free research.
    if (parsed.magnate !== undefined) {
      const m = parsed.magnate;
      const techIds = [
        "droneSurvey", "panelizedWalls", "massTimber", "roboticLayout",
        "digitalModels", "prefabPods", "radiantHeating", "renewables",
        // Act III (v1.43): bound-world nodes, same discipline.
        "anchorRigging", "riftglassOptics", "bloomsteelFrames", "aetherGrid",
      ];
      const numRec = (rec: unknown): boolean =>
        rec === undefined ||
        (!!rec &&
          typeof rec === "object" &&
          Object.values(rec as Record<string, unknown>).every(
            (v) => typeof v === "number" && Number.isFinite(v) && v >= 0,
          ));
      const ok =
        m !== null &&
        typeof m === "object" &&
        (m.sinceDay === undefined || (typeof m.sinceDay === "number" && m.sinceDay >= 0)) &&
        (m.research === undefined ||
          m.research === null ||
          (techIds.includes(m.research.id) &&
            typeof m.research.startedDay === "number" &&
            typeof m.research.doneDay === "number" &&
            m.research.doneDay >= m.research.startedDay)) &&
        numRec(m.tech) &&
        numRec(m.challenges) &&
        Object.keys(m.tech ?? {}).every((id) => techIds.includes(id));
      if (!ok) parsed.magnate = undefined;
    }
    if (parsed.achievements !== undefined && (typeof parsed.achievements !== "object" || parsed.achievements === null))
      parsed.achievements = undefined;
    // v1.34 Heirlooms: absent = none earned, play exactly as
    // v1.33. Unknown ids and malformed records drop entry by
    // entry; condition clamps; an equip pointing at a worker who
    // left the crew returns to the display case; one heirloom
    // per worker, first claim wins.
    if (parsed.heirlooms !== undefined) {
      const h = parsed.heirlooms;
      if (h === null || typeof h !== "object") parsed.heirlooms = undefined;
      else {
        const heirloomIds = [
          "bevTrowel", "foundersSquare", "firstHouseLevel", "redSealHammer",
          "hundredGigKnife", "cleanBookPlumbBob", "cityLaserLevel", "augustCompass",
        ];
        const claimed = new Set<number>();
        for (const id of Object.keys(h)) {
          const rec = (h as Record<string, unknown>)[id] as
            | { earnedDay?: unknown; workerId?: unknown; condition?: unknown }
            | null;
          if (
            !heirloomIds.includes(id) ||
            rec === null ||
            typeof rec !== "object" ||
            typeof rec.earnedDay !== "number" ||
            !Number.isFinite(rec.earnedDay) ||
            rec.earnedDay < 0
          ) {
            delete (h as Record<string, unknown>)[id];
            continue;
          }
          rec.condition =
            typeof rec.condition === "number" && Number.isFinite(rec.condition)
              ? Math.max(0, Math.min(100, rec.condition))
              : 100;
          const wid = rec.workerId;
          if (
            typeof wid !== "number" ||
            !parsed.workers.some((w) => w.id === wid) ||
            claimed.has(wid)
          )
            rec.workerId = null;
          else claimed.add(wid);
        }
        if (Object.keys(h).length === 0) parsed.heirlooms = undefined;
      }
    }
    // v1.35 Story Beats: absent = a career that predates the
    // people arc; dailyStory latches passed thresholds as seen
    // on the first day roll, choices never replayed. Malformed
    // records drop entry by entry; the queue keeps only known,
    // seen, unanswered beats, each at most once.
    if (parsed.story !== undefined) {
      const st = parsed.story;
      if (st === null || typeof st !== "object") parsed.story = undefined;
      else {
        const beatIds = [
          "registration", "firstHire", "firstFailedInspection",
          "firstHouseOccupied", "rep10", "rep20", "torch",
          "magnate", "retirement",
          "brentWorse", "bevShelter", "danaWall", "gordSalvage",
          // Act III (v1.43) — omitted until v1.52.2, so importing a
          // save replayed these beats and paid their effects again.
          "bevCalm", "gordBound", "brentLands", "danaAnchor",
        ];
        if (st.seen !== undefined) {
          if (st.seen === null || typeof st.seen !== "object") st.seen = undefined;
          else
            for (const id of Object.keys(st.seen)) {
              const day = (st.seen as Record<string, unknown>)[id];
              if (!beatIds.includes(id) || typeof day !== "number" || !Number.isFinite(day) || day < 0)
                delete (st.seen as Record<string, unknown>)[id];
            }
        }
        if (st.answered !== undefined) {
          if (st.answered === null || typeof st.answered !== "object") st.answered = undefined;
          else
            for (const id of Object.keys(st.answered)) {
              const opt = (st.answered as Record<string, unknown>)[id];
              if (!beatIds.includes(id) || typeof opt !== "string" || !opt)
                delete (st.answered as Record<string, unknown>)[id];
            }
        }
        if (st.queue !== undefined) {
          if (!Array.isArray(st.queue)) st.queue = undefined;
          else {
            const kept: string[] = [];
            for (const id of st.queue)
              if (
                typeof id === "string" &&
                beatIds.includes(id) &&
                st.seen?.[id as never] !== undefined &&
                st.answered?.[id as never] === undefined &&
                !kept.includes(id)
              )
                kept.push(id);
            st.queue = kept as typeof st.queue;
          }
        }
      }
    }
    // v1.40 Aegis Phase A: absent = Act I whole. Malformed
    // fields drop one by one; a fracturedDay that doesn't read
    // as a day drops the whole record back to Act I rather than
    // half-turning a career. The memorial is kept even without
    // a Fracturing — retirement carries the names forward.
    if (parsed.aegis !== undefined) {
      const ag = parsed.aegis;
      if (ag === null || typeof ag !== "object") parsed.aegis = undefined;
      else {
        const finite = (v: unknown): v is number =>
          typeof v === "number" && Number.isFinite(v);
        if (ag.fracturedDay !== undefined && (!finite(ag.fracturedDay) || ag.fracturedDay < 1)) {
          parsed.aegis = ag.memorial?.length ? { memorial: ag.memorial } : undefined;
        } else {
          for (const k of ["offeredDay", "deferUntilDay", "saturation", "pressure", "salvage", "nextRiftDay", "repelled", "breaches"] as const) {
            if (ag[k] !== undefined && !finite(ag[k])) ag[k] = undefined;
          }
          if (ag.integrity !== undefined) {
            if (ag.integrity === null || typeof ag.integrity !== "object") ag.integrity = undefined;
            else
              for (const town of Object.keys(ag.integrity)) {
                const v = (ag.integrity as Record<string, unknown>)[town];
                if ((town !== "halston" && town !== "portsable") || !finite(v))
                  delete (ag.integrity as Record<string, unknown>)[town];
                else (ag.integrity as Record<string, number>)[town] = Math.max(0, Math.min(100, v));
              }
          }
          if (ag.forecast !== undefined && ag.forecast !== null) {
            const f = ag.forecast;
            const ok =
              typeof f === "object" &&
              (f.town === "halston" || f.town === "portsable") &&
              finite(f.tier) && finite(f.strength) && finite(f.breachDay) &&
              (f.muster === undefined || ["hold", "evacuate", "overload"].includes(f.muster));
            if (!ok) ag.forecast = null;
          }
          if (ag.history !== undefined) {
            if (!Array.isArray(ag.history)) ag.history = undefined;
            else
              ag.history = ag.history
                .filter(
                  (r) =>
                    r && typeof r === "object" && finite(r.day) &&
                    (r.town === "halston" || r.town === "portsable") &&
                    ["repelled", "breach", "evacuated"].includes(r.outcome) &&
                    Array.isArray(r.injured) && Array.isArray(r.deaths),
                )
                .slice(-30);
          }
          if (ag.memorial !== undefined) {
            if (!Array.isArray(ag.memorial)) ag.memorial = undefined;
            else
              ag.memorial = ag.memorial.filter(
                (m) => m && typeof m === "object" && typeof m.name === "string" && finite(m.day),
              );
          }
          // Phase B (v1.41): creep tiles, fortifications, works,
          // the Sovereign ledger. Malformed drops field by field;
          // a v1.40 fractured save simply has none of it yet and
          // grows its wound on the first day roll.
          for (const k of ["sealedTiles", "sealWorks", "deferredUpkeep"] as const) {
            if (ag[k] !== undefined && (!finite(ag[k]) || ag[k]! < 0)) ag[k] = undefined;
          }
          if (ag.creep !== undefined) {
            if (ag.creep === null || typeof ag.creep !== "object") ag.creep = undefined;
            else
              for (const town of Object.keys(ag.creep)) {
                const tiles = (ag.creep as Record<string, unknown>)[town];
                if ((town !== "halston" && town !== "portsable") || !Array.isArray(tiles)) {
                  delete (ag.creep as Record<string, unknown>)[town];
                  continue;
                }
                (ag.creep as Record<string, number[]>)[town] = [
                  ...new Set(
                    tiles.filter(
                      (t): t is number =>
                        typeof t === "number" && Number.isInteger(t) && t >= 0 && t < 48,
                    ),
                  ),
                ].slice(0, 32);
              }
          }
          if (ag.fortifications !== undefined) {
            if (ag.fortifications === null || typeof ag.fortifications !== "object")
              ag.fortifications = undefined;
            else
              for (const town of Object.keys(ag.fortifications)) {
                const f = (ag.fortifications as Record<string, unknown>)[town];
                if (
                  (town !== "halston" && town !== "portsable") ||
                  f === null ||
                  typeof f !== "object"
                ) {
                  delete (ag.fortifications as Record<string, unknown>)[town];
                  continue;
                }
                const rec = f as Record<string, unknown>;
                for (const kind of ["wall", "pylon", "watch"] as const) {
                  const v = rec[kind];
                  if (v !== undefined)
                    rec[kind] =
                      typeof v === "number" && Number.isFinite(v)
                        ? Math.max(0, Math.min(4, Math.floor(v)))
                        : undefined;
                }
                if (rec.condition !== undefined)
                  rec.condition =
                    typeof rec.condition === "number" && Number.isFinite(rec.condition)
                      ? Math.max(0, Math.min(100, rec.condition))
                      : undefined;
              }
          }
          if (ag.works !== undefined) {
            if (!Array.isArray(ag.works)) ag.works = undefined;
            else {
              const seenTowns = new Set<string>();
              ag.works = ag.works.filter((w) => {
                const ok =
                  w &&
                  typeof w === "object" &&
                  (w.town === "halston" || w.town === "portsable") &&
                  ["wall", "pylon", "watch", "seal"].includes(w.kind) &&
                  finite(w.progress) &&
                  finite(w.required) &&
                  w.required > 0 &&
                  finite(w.startedDay) &&
                  (w.tiles === undefined || (finite(w.tiles) && w.tiles >= 1 && w.tiles <= 8)) &&
                  !seenTowns.has(w.town);
                if (ok) seenTowns.add(w.town);
                return ok;
              });
            }
          }
          // Phase C (v1.42): exotics, expeditions, Resonant
          // tools, the Binding. Malformed drops field by field;
          // a v1.41 fractured save simply has none of it yet.
          for (const k of ["expeditionsDone", "sovereignArmedDay", "bindingDeferUntilDay", "bindingDay"] as const) {
            if (ag[k] !== undefined && (!finite(ag[k]) || ag[k]! < 0)) ag[k] = undefined;
          }
          if (ag.exotics !== undefined) {
            if (ag.exotics === null || typeof ag.exotics !== "object") ag.exotics = undefined;
            else
              for (const kind of Object.keys(ag.exotics)) {
                const v = (ag.exotics as Record<string, unknown>)[kind];
                if (
                  !["voidChitin", "aetherQuartz", "riftglass", "bloomsteel"].includes(kind) ||
                  !finite(v)
                )
                  delete (ag.exotics as Record<string, unknown>)[kind];
                else
                  (ag.exotics as Record<string, number>)[kind] = Math.max(0, Math.floor(v as number));
              }
          }
          if (ag.expeditions !== undefined) {
            if (!Array.isArray(ag.expeditions)) ag.expeditions = undefined;
            else
              ag.expeditions = ag.expeditions.filter(
                (e) =>
                  e &&
                  typeof e === "object" &&
                  finite(e.id) &&
                  (e.town === "halston" || e.town === "portsable") &&
                  [1, 2, 3].includes(e.depth) &&
                  Array.isArray(e.workerIds) &&
                  e.workerIds.every((id: unknown) => finite(id)) &&
                  e.workerIds.length >= 1 &&
                  e.workerIds.length <= 4 &&
                  finite(e.startedDay) &&
                  finite(e.returnDay),
              );
          }
          // Act III (v1.43): the Anchor Station ledger. Malformed
          // drops field by field; a v1.42 bound save simply has
          // none of it yet and raises it on the first bound day.
          if (ag.anchor !== undefined) {
            const an = ag.anchor as unknown as Record<string, unknown> | null;
            if (an === null || typeof an !== "object") ag.anchor = undefined;
            else {
              const zoneIds = ["keel", "ring", "habitat", "dock"];
              if (an.zones !== undefined) {
                if (an.zones === null || typeof an.zones !== "object") an.zones = undefined;
                else
                  for (const z of Object.keys(an.zones as Record<string, unknown>)) {
                    const v = (an.zones as Record<string, unknown>)[z];
                    if (!zoneIds.includes(z) || !finite(v) || (v as number) < 0)
                      delete (an.zones as Record<string, unknown>)[z];
                  }
              }
              if (an.work !== undefined && an.work !== null) {
                const w = an.work as Record<string, unknown>;
                const okWork =
                  typeof w === "object" &&
                  zoneIds.includes(w.zone as string) &&
                  finite(w.progress) &&
                  finite(w.required) &&
                  (w.required as number) > 0 &&
                  finite(w.startedDay);
                if (!okWork) an.work = null;
              }
              if (an.drift !== undefined)
                an.drift = finite(an.drift)
                  ? Math.max(0, Math.min(100, an.drift as number))
                  : undefined;
              for (const k of ["stormsWeathered", "nextStormDay"] as const) {
                if (an[k] !== undefined && (!finite(an[k]) || (an[k] as number) < 0))
                  an[k] = undefined;
              }
              if (an.stormForecast !== undefined && an.stormForecast !== null) {
                const f = an.stormForecast as Record<string, unknown>;
                const okStorm =
                  typeof f === "object" && finite(f.day) && finite(f.strength);
                if (!okStorm) an.stormForecast = null;
              }
            }
          }
          if (ag.resonantTools !== undefined) {
            if (ag.resonantTools === null || typeof ag.resonantTools !== "object")
              ag.resonantTools = undefined;
            else
              for (const id of Object.keys(ag.resonantTools)) {
                const v = (ag.resonantTools as Record<string, unknown>)[id];
                if (!finite(v)) delete (ag.resonantTools as Record<string, unknown>)[id];
                else
                  (ag.resonantTools as Record<string, number>)[id] = Math.max(
                    0,
                    Math.min(3, Math.floor(v as number)),
                  );
              }
          }
        }
      }
    }
    for (const w of parsed.workers) {
      if (
        w.resonantXp !== undefined &&
        (typeof w.resonantXp !== "number" || !Number.isFinite(w.resonantXp) || w.resonantXp < 0)
      )
        w.resonantXp = undefined;
      if (
        w.expeditionUntil !== undefined &&
        (typeof w.expeditionUntil !== "number" || !Number.isFinite(w.expeditionUntil))
      )
        w.expeditionUntil = undefined;
      if (
        w.resonant !== undefined &&
        !["warden", "quartermaster", "technoWeaver", "emberheart", "bulwark", "tactician", "geomancer", "anchor"].includes(w.resonant)
      )
        w.resonant = undefined;
    }
    // v1.36 Hard Winters: absent season offset = the standard
    // spring start; a malformed offset drops to spring rather
    // than guessing a season. Scenario state validates against
    // the known starts — unknown or malformed drops to the
    // sandbox (null), never a half-read goal. Pre-v1.36 scenario
    // saves carry no baseline and read exactly as they did.
    if (parsed.seasonOffsetDays !== undefined) {
      const off = parsed.seasonOffsetDays;
      if (
        typeof off !== "number" ||
        !Number.isFinite(off) ||
        !Number.isInteger(off) ||
        off < 0 ||
        off > 359
      )
        parsed.seasonOffsetDays = undefined;
    }
    if (parsed.scenario !== undefined && parsed.scenario !== null) {
      const sc = parsed.scenario;
      const finite = (v: unknown): v is number =>
        typeof v === "number" && Number.isFinite(v);
      const ok =
        typeof sc === "object" &&
        typeof sc.id === "string" &&
        scenarioById(sc.id) !== undefined &&
        finite(sc.startedDay) &&
        sc.startedDay >= 1 &&
        (sc.status === "active" || sc.status === "won" || sc.status === "lost") &&
        (sc.baseline === undefined ||
          (sc.baseline !== null &&
            typeof sc.baseline === "object" &&
            [sc.baseline.cash, sc.baseline.projects, sc.baseline.gigs,
             sc.baseline.housesOccupied, sc.baseline.population, sc.baseline.legacy]
              .every(finite))) &&
        (sc.projectId === undefined || typeof sc.projectId === "string") &&
        (sc.resolvedDay === undefined || finite(sc.resolvedDay)) &&
        (sc.legacyAwarded === undefined || typeof sc.legacyAwarded === "boolean");
      if (!ok) parsed.scenario = null;
    }
    // v1.28 The Ledger: absent = nothing recorded yet; recording
    // starts at the next day rollover, honestly dated. Malformed
    // books drop wholesale; individual snapshots that don't parse
    // are filtered, and the ring is re-capped on load.
    if (parsed.books !== undefined) {
      const b = parsed.books;
      const ok =
        b !== null && typeof b === "object" && Array.isArray(b.snapshots) &&
        typeof b.sinceDay === "number" && Number.isFinite(b.sinceDay);
      if (!ok) parsed.books = undefined;
      else {
        b.snapshots = b.snapshots
          .filter(
            (s) =>
              s !== null && typeof s === "object" &&
              [s.day, s.cash, s.billed, s.reputation, s.population, s.legacy].every(
                (v) => typeof v === "number" && Number.isFinite(v),
              ),
          )
          .slice(-SNAPSHOT_CAP);
        if (b.compactNumbers !== undefined && typeof b.compactNumbers !== "boolean")
          b.compactNumbers = undefined;
        if (b.seenHelp !== undefined) {
          if (b.seenHelp === null || typeof b.seenHelp !== "object") b.seenHelp = undefined;
          else
            for (const id of Object.keys(b.seenHelp))
              if (!HELP_IDS.includes(id as never) || typeof b.seenHelp[id as never] !== "number")
                delete b.seenHelp[id as never];
        }
      }
    }
    // v1.31 Open Doors: absent = English, 100% text, standard
    // contrast. Presentation only — malformed fields drop one by
    // one back to those defaults, never the whole career.
    if (parsed.prefs !== undefined) {
      const p = parsed.prefs;
      if (p === null || typeof p !== "object") parsed.prefs = undefined;
      else {
        if (p.language !== undefined && p.language !== "en" && p.language !== "fr")
          p.language = undefined;
        if (p.textScale !== undefined && p.textScale !== 100 && p.textScale !== 115 && p.textScale !== 130)
          p.textScale = undefined;
        if (p.highContrast !== undefined && typeof p.highContrast !== "boolean")
          p.highContrast = undefined;
        // v1.32 Site Sounds: absent = sound/haptics/notifications
        // off, volume 50. Same rule — malformed drops to default.
        if (p.sound !== undefined && typeof p.sound !== "boolean") p.sound = undefined;
        if (
          p.soundVolume !== undefined &&
          p.soundVolume !== 25 &&
          p.soundVolume !== 50 &&
          p.soundVolume !== 75 &&
          p.soundVolume !== 100
        )
          p.soundVolume = undefined;
        if (p.haptics !== undefined && typeof p.haptics !== "boolean") p.haptics = undefined;
        if (p.notifications !== undefined && typeof p.notifications !== "boolean")
          p.notifications = undefined;
        // v1.37 town view: absent = isometric. Malformed drops
        // back to the picture, never the career.
        if (p.townView !== undefined && p.townView !== "iso" && p.townView !== "flat")
          p.townView = undefined;
        // v1.44 sub-views: absent = Active Work / Roster & Tasks.
        // Malformed drops back to the default face.
        if (p.siteView !== undefined && p.siteView !== "work" && p.siteView !== "yard" && p.siteView !== "books")
          p.siteView = undefined;
        if (p.crewView !== undefined && p.crewView !== "roster" && p.crewView !== "policies" && p.crewView !== "away")
          p.crewView = undefined;
      }
    }
    // v1.17 Delegation: absent = nothing earned, everything off.
    // Malformed policy state is dropped wholesale, never trusted —
    // a corrupt rule must never spend the player's money.
    if (parsed.delegation !== undefined) {
      const d = parsed.delegation;
      const ok =
        d !== null &&
        typeof d === "object" &&
        typeof d.standingOrders?.enabled === "boolean" &&
        typeof d.foremanBoard?.enabled === "boolean" &&
        typeof d.serviceDispatch?.enabled === "boolean" &&
        Array.isArray(d.serviceDispatch?.archetypes) &&
        typeof d.bidPolicy?.enabled === "boolean";
      if (!ok) parsed.delegation = undefined;
      else {
        // A policy can only be on if it was earned.
        for (const id of ["standingOrders", "foremanBoard", "serviceDispatch", "bidPolicy"] as const) {
          if (d.unlocked?.[id] === undefined) d[id].enabled = false;
        }
      }
    }
    // v1.25 The Calendar: absent = no pins, advisory nothing.
    // Malformed calendar state drops wholesale; individual pins
    // that don't parse are filtered, never trusted.
    if (parsed.calendar !== undefined) {
      const c = parsed.calendar;
      const ok = c !== null && typeof c === "object" && Array.isArray(c.pins);
      if (!ok) parsed.calendar = undefined;
      else {
        c.pins = c.pins.filter(
          (p) =>
            p !== null &&
            typeof p === "object" &&
            typeof p.id === "number" &&
            typeof p.day === "number" &&
            (p.kind === "project" || p.kind === "lot") &&
            (p.kind === "project"
              ? typeof p.projectId === "string" && typeof p.task === "string"
              : typeof p.lotId === "string" && typeof p.groundTask === "string"),
        );
        if (c.binding !== undefined && typeof c.binding !== "boolean") c.binding = undefined;
        // v1.52: appetite is one of three words or it isn't trusted.
        if (c.appetite !== undefined && !["light", "steady", "loaded"].includes(c.appetite))
          c.appetite = undefined;
        if (
          c.stats !== undefined &&
          (c.stats === null ||
            typeof c.stats.kept !== "number" ||
            typeof c.stats.slipped !== "number" ||
            typeof c.stats.buffered !== "number")
        )
          c.stats = undefined;
      }
    }
    // v1.52 decision queue: malformed entries drop, cap re-applied.
    // v1.52.1: the paid-live-shift day latch is a plain day number
    // or it isn't trusted (absent on older saves = never paid).
    if (
      parsed.liveShiftPaidDay !== undefined &&
      (typeof parsed.liveShiftPaidDay !== "number" || !Number.isFinite(parsed.liveShiftPaidDay))
    )
      parsed.liveShiftPaidDay = undefined;
    if (
      parsed.lastGigRefreshDay !== undefined &&
      (typeof parsed.lastGigRefreshDay !== "number" || !Number.isFinite(parsed.lastGigRefreshDay))
    )
      parsed.lastGigRefreshDay = undefined;
    if (
      parsed.townBoards !== undefined &&
      (parsed.townBoards === null || typeof parsed.townBoards !== "object" ||
        !Object.values(parsed.townBoards).every(
          (b) => b !== null && typeof b === "object" && Array.isArray(b.tenders),
        ))
    )
      parsed.townBoards = undefined;
    if (
      parsed.liveMgDay !== undefined &&
      (parsed.liveMgDay === null || typeof parsed.liveMgDay !== "object" ||
        typeof parsed.liveMgDay.day !== "number" || typeof parsed.liveMgDay.rounds !== "number")
    )
      parsed.liveMgDay = undefined;
    if (parsed.choiceQueue !== undefined) {
      if (!Array.isArray(parsed.choiceQueue)) parsed.choiceQueue = undefined;
      else {
        parsed.choiceQueue = parsed.choiceQueue
          .filter(
            (c) =>
              c !== null && typeof c === "object" && typeof c.id === "string" &&
              typeof c.title === "string" && Array.isArray(c.options),
          )
          .slice(0, 4);
        if (parsed.choiceQueue.length === 0) parsed.choiceQueue = undefined;
      }
    }
    // v1.52.2 QA: a decision card with no answerable options pauses
    // the clock forever. Validate options, drop the unanswerable,
    // and promote the queue head so a waiting decision always shows.
    const validChoice = (c: unknown): boolean =>
      c !== null && typeof c === "object" &&
      typeof (c as { id?: unknown }).id === "string" &&
      typeof (c as { title?: unknown }).title === "string" &&
      Array.isArray((c as { options?: unknown }).options) &&
      ((c as { options: unknown[] }).options.length > 0) &&
      (c as { options: { id?: unknown; label?: unknown }[] }).options.every(
        (o) => o !== null && typeof o === "object" && typeof o.id === "string" && typeof o.label === "string",
      );
    if (parsed.choiceQueue) {
      parsed.choiceQueue = parsed.choiceQueue.filter(validChoice);
      if (parsed.choiceQueue.length === 0) parsed.choiceQueue = undefined;
    }
    if (parsed.pendingChoice !== undefined && parsed.pendingChoice !== null && !validChoice(parsed.pendingChoice))
      parsed.pendingChoice = null;
    if (!parsed.pendingChoice && parsed.choiceQueue?.length) {
      parsed.pendingChoice = parsed.choiceQueue.shift()!;
      if (parsed.choiceQueue.length === 0) parsed.choiceQueue = undefined;
    }
    // v1.18 Groundwork: a malformed subdivision is dropped, never
    // trusted — land you can't read is land you don't own. Lot
    // assignments pointing at vanished lots stand down.
    if (parsed.subdivision !== undefined) {
      const sub = parsed.subdivision;
      const ok =
        sub !== null && typeof sub === "object" && Array.isArray(sub.lots) &&
        sub.lots.every(
          (l) => l && typeof l.id === "string" && l.required && l.done && Array.isArray(l.log) && !!l.plot,
        );
      if (!ok) parsed.subdivision = undefined;
    }
    // v1.19 Underground + v1.20 Climb: older lots gain the later
    // checklist rows, sized by the same ground formula as new
    // lots; work already logged stands. A malformed cure stamp,
    // deficiency list or finish level is dropped.
    if (parsed.subdivision) {
      for (const lot of parsed.subdivision.lots) {
        const required = lotRequired(lot.footprintSqFt ?? 1200, lot.plot);
        // Roof & Air grandfathering (v1.26): a house already past
        // an insertion point does not suddenly owe a roof. If any
        // later task has work logged or verified — or the house
        // is complete/sold — the new task arrives done and passed,
        // logged honestly as pre-record work. A house merely
        // framed owes its roof next, in order, as it should.
        const laterStarted = (fromIdx: number): boolean =>
          GROUND_ORDER.slice(fromIdx + 1).some(
            (t) => (typeof lot.done[t] === "number" && lot.done[t] > 0) || lot.check?.[t] === "passed",
          );
        for (const task of ["roofing", "roughHvac", "hvacSet"] as const) {
          if (typeof lot.required[task] !== "number") {
            lot.required[task] = required[task];
            const past =
              lot.completeDay !== undefined || lot.sale !== undefined ||
              laterStarted(GROUND_ORDER.indexOf(task));
            if (past) {
              lot.done[task] = required[task];
              lot.check = { ...(lot.check ?? {}), [task]: "passed" as const };
              lot.log.push({
                task,
                day: dayOf(parsed.time),
                workers: [],
                result:
                  task === "roofing"
                    ? "Roof already on before Roof & Air records began — grandfathered, dried in."
                    : task === "roughHvac"
                      ? "Ductwork already in before Roof & Air records began — grandfathered."
                      : "Furnace already set before Roof & Air records began — grandfathered.",
              });
            }
          }
        }
        for (const task of GROUND_ORDER) {
          if (typeof lot.required[task] !== "number") lot.required[task] = required[task];
          if (typeof lot.done[task] !== "number") lot.done[task] = 0;
        }
        if (lot.cureUntil !== undefined && typeof lot.cureUntil !== "number") lot.cureUntil = undefined;
        if (lot.deficiencies !== undefined && !Array.isArray(lot.deficiencies)) lot.deficiencies = undefined;
        if (lot.finishLevel !== undefined && typeof lot.finishLevel !== "number") lot.finishLevel = undefined;
        if (lot.completeDay !== undefined && typeof lot.completeDay !== "number") lot.completeDay = undefined;
        // v1.21 sale/sub state: malformed pieces are dropped, never
        // trusted — a corrupt offer must never print money.
        if (lot.sale !== undefined) {
          const sale = lot.sale;
          const ok =
            sale !== null && typeof sale === "object" &&
            typeof sale.listedDay === "number" && typeof sale.askingPrice === "number" &&
            (sale.offer === undefined ||
              (typeof sale.offer?.amount === "number" && typeof sale.offer?.expiresDay === "number"));
          if (!ok) lot.sale = undefined;
        }
        if (lot.sub !== undefined) {
          const sub = lot.sub;
          const ok =
            sub !== null && typeof sub === "object" &&
            typeof sub.price === "number" && typeof sub.paid === "number" &&
            GROUND_ORDER.includes(sub.task);
          if (!ok) lot.sub = undefined;
        }
      }
    }
    if (parsed.founding !== undefined && parsed.founding !== "basement" && parsed.founding !== "frame")
      parsed.founding = undefined;
    // v1.29 Iron & Grades: absent = renting, standard grade.
    // Malformed fleet/pile state drops wholesale — a corrupt
    // machine must never bill or dispatch. Individual bad units
    // and grade stamps are filtered, never trusted.
    {
      const GRADES_OK = ["economy", "standard", "premium"];
      const KINDS_OK = ["excavator", "pumpTruck", "trenchBox", "scaffold", "telehandler"];
      if (parsed.fleet !== undefined) {
        const f = parsed.fleet;
        if (f === null || typeof f !== "object" || !Array.isArray(f.units)) parsed.fleet = undefined;
        else {
          f.units = f.units.filter(
            (u) =>
              u !== null && typeof u === "object" &&
              typeof u.id === "number" && KINDS_OK.includes(u.kind) &&
              typeof u.condition === "number" && typeof u.site === "string",
          );
          for (const u of f.units) {
            u.condition = Math.max(0, Math.min(100, u.condition));
            if (typeof u.boughtDay !== "number") u.boughtDay = dayOf(parsed.time);
            if (typeof u.hoursWorked !== "number") u.hoursWorked = 0;
            if (u.transitUntil !== undefined && typeof u.transitUntil !== "number") u.transitUntil = undefined;
            if (u.downUntil !== undefined && typeof u.downUntil !== "number") u.downUntil = undefined;
          }
          if (f.stats !== undefined && (f.stats === null || typeof f.stats !== "object")) f.stats = undefined;
        }
      }
      if (parsed.gradePiles !== undefined) {
        const gp = parsed.gradePiles;
        const pileOk = (p: unknown): boolean =>
          p !== null && typeof p === "object" &&
          GRADES_OK.every((g) => typeof (p as Record<string, unknown>)[g] === "number");
        const ok =
          gp !== null && typeof gp === "object" &&
          pileOk(gp.boards?.yard) && pileOk(gp.boards?.floor) &&
          pileOk(gp.lumber?.yard) && pileOk(gp.lumber?.floor);
        if (!ok) parsed.gradePiles = undefined;
      }
      if (parsed.supplier?.premiumStock !== undefined) {
        const ps = parsed.supplier.premiumStock;
        if (ps === null || typeof ps.boards !== "number" || typeof ps.lumber !== "number")
          parsed.supplier.premiumStock = undefined;
      }
      for (const o of parsed.orders ?? []) {
        if (o.grade !== undefined && !GRADES_OK.includes(o.grade)) o.grade = undefined;
      }
      for (const t of [...(parsed.tenders ?? []), ...(parsed.serviceBoard ?? [])]) {
        if (t.specGrade !== undefined && !GRADES_OK.includes(t.specGrade)) t.specGrade = undefined;
      }
      for (const p of parsed.projects ?? []) {
        if (p.specGrade !== undefined && !GRADES_OK.includes(p.specGrade)) p.specGrade = undefined;
        if (p.gradeUse !== undefined) {
          const gu = p.gradeUse;
          const useOk = (u: unknown): boolean =>
            u === undefined ||
            (u !== null && typeof u === "object" &&
              typeof (u as { points?: unknown }).points === "number" &&
              typeof (u as { weight?: unknown }).weight === "number");
          if (gu === null || typeof gu !== "object" || !useOk(gu.board) || !useOk(gu.lumber))
            p.gradeUse = undefined;
        }
      }
      if (parsed.subdivision) {
        for (const lot of parsed.subdivision.lots) {
          if (lot.materialGrade !== undefined && !GRADES_OK.includes(lot.materialGrade))
            lot.materialGrade = undefined;
          if (
            lot.gradeUse !== undefined &&
            (lot.gradeUse === null || typeof lot.gradeUse.points !== "number" || typeof lot.gradeUse.weight !== "number")
          )
            lot.gradeUse = undefined;
        }
      }
      const soGrade = parsed.delegation?.standingOrders?.grade;
      if (soGrade !== undefined && !GRADES_OK.includes(soGrade) && parsed.delegation)
        parsed.delegation.standingOrders.grade = undefined;
    }
    // v1.30 The Supply Web: absent = no links built, no packages
    // ordered — specialization derives for display, no price reads
    // it. Malformed investment levels drop; bad package orders are
    // filtered, never trusted to bill a balance.
    {
      const LINES_OK = ["lumber", "board", "components", "food"];
      if (parsed.supply !== undefined) {
        const s = parsed.supply;
        if (s === null || typeof s !== "object") parsed.supply = undefined;
        else {
          if (s.investments !== undefined) {
            if (s.investments === null || typeof s.investments !== "object") s.investments = undefined;
            else {
              for (const town of ["halston", "portsable"] as const) {
                const per = s.investments[town];
                if (per === undefined) continue;
                if (per === null || typeof per !== "object") {
                  s.investments[town] = undefined;
                  continue;
                }
                for (const line of Object.keys(per)) {
                  const v = (per as Record<string, unknown>)[line];
                  if (!LINES_OK.includes(line) || typeof v !== "number" || !Number.isFinite(v))
                    delete (per as Record<string, unknown>)[line];
                  else (per as Record<string, number>)[line] = Math.max(0, Math.min(4, Math.floor(v)));
                }
              }
            }
          }
          if (s.upkeepPaid !== undefined && typeof s.upkeepPaid !== "number") s.upkeepPaid = undefined;
          if (s.packageSpend !== undefined && typeof s.packageSpend !== "number") s.packageSpend = undefined;
        }
      }
      const pkgOk = (p: unknown): boolean => {
        if (p === null || typeof p !== "object") return false;
        const o = p as Record<string, unknown>;
        return (
          (o.kind === "masonry" || o.kind === "glazing") &&
          typeof o.firm === "string" &&
          typeof o.reliability === "number" &&
          typeof o.price === "number" && Number.isFinite(o.price) && (o.price as number) >= 0 &&
          typeof o.depositPaid === "number" &&
          typeof o.orderedDay === "number" &&
          typeof o.arriveDay === "number" &&
          typeof o.installDaysLeft === "number" &&
          ["ordered", "installing", "installed", "fault"].includes(o.state as string)
        );
      };
      for (const p of parsed.projects ?? []) {
        if (p.packages !== undefined) {
          if (!Array.isArray(p.packages)) p.packages = undefined;
          else p.packages = p.packages.filter(pkgOk);
        }
      }
      if (parsed.subdivision) {
        for (const lot of parsed.subdivision.lots) {
          if (lot.packages !== undefined) {
            if (!Array.isArray(lot.packages)) lot.packages = undefined;
            else lot.packages = lot.packages.filter(pkgOk);
          }
        }
      }
    }
    // v1.24 The Founding: absent = grandfathered career at Town, no
    // gates, no settler clock. Malformed founding state drops
    // wholesale — a corrupt stage must never gate a veteran's boards.
    if (parsed.foundingStart !== undefined && parsed.foundingStart !== true)
      parsed.foundingStart = undefined;
    if (parsed.foundingTown !== undefined) {
      const ft = parsed.foundingTown;
      const ok =
        ft !== null &&
        typeof ft === "object" &&
        ["field", "hamlet", "village", "town", "city", "metropolis"].includes(ft.stageSeen) &&
        typeof ft.settlersArrived === "number" &&
        Number.isFinite(ft.settlersArrived) &&
        (ft.firstStructureDay === undefined || typeof ft.firstStructureDay === "number");
      if (!ok) parsed.foundingTown = undefined;
    }
    if (parsed.foundingStart && !parsed.foundingTown)
      parsed.foundingTown = { stageSeen: "field", settlersArrived: 0 };
    for (const p of parsed.projects ?? []) {
      if (p.firstStructure !== undefined && p.firstStructure !== true) p.firstStructure = undefined;
    }
    if (
      parsed.subdivisionRecord !== undefined &&
      (parsed.subdivisionRecord === null ||
        typeof parsed.subdivisionRecord !== "object" ||
        typeof parsed.subdivisionRecord.housesSold !== "number")
    )
      parsed.subdivisionRecord = undefined;
    for (const w of parsed.workers) {
      if (w.lotId && !parsed.subdivision?.lots.some((l) => l.id === w.lotId)) {
        w.lotId = undefined;
        if (GROUND_ORDER.some((t) => GROUND_TASK_OF[t] === w.task)) w.task = "idle";
      }
    }
    // v1.23 The Founding Fathers: absent reads as no daily yet —
    // the first morning drafts one. Malformed daily state drops
    // wholesale, never trusted; a malformed daily stamp on a
    // project drops the stamp (the job itself stands). Founders
    // join the people ledger on load.
    if (parsed.daily !== undefined) {
      const d = parsed.daily;
      const num = (v: unknown): boolean => typeof v === "number" && Number.isFinite(v);
      const ok =
        d !== null &&
        typeof d === "object" &&
        num(d.streak) &&
        num(d.bestStreak) &&
        num(d.completed) &&
        num(d.founderFunded) &&
        num(d.playerFunded) &&
        (d.drafted === undefined ||
          (d.drafted !== null &&
            typeof d.drafted === "object" &&
            num(d.drafted.day) &&
            num(d.drafted.value) &&
            num(d.drafted.founderShare) &&
            d.drafted.founderShare >= 0 &&
            d.drafted.founderShare <= 1 &&
            ["crowe", "venn", "thibault"].includes(d.drafted.founderId) &&
            Array.isArray(d.drafted.scope)));
      if (!ok) parsed.daily = undefined;
    }
    for (const p of parsed.projects ?? []) {
      if (p.daily !== undefined) {
        const info = p.daily;
        const ok =
          info !== null &&
          typeof info === "object" &&
          typeof info.day === "number" &&
          typeof info.value === "number" &&
          typeof info.playerPaid === "number" &&
          ["crowe", "venn", "thibault"].includes(info.founderId);
        if (!ok) p.daily = undefined;
      }
    }
    ensureFounders(parsed);
    // v1.15 tender drought: an old save's three-card board tops up to
    // the new board size on load, with a biddable card guaranteed —
    // Richard's idle Monday–Wednesday heals on first open.
    if (careerStageOf(parsed) === "owner") {
      topUpTenderBoard(parsed);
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

/**
 * Simulate the time the player was away, up to the offline cap.
 * v1.15: the pre-made offline assignment executes here — assigned
 * workers are excluded from the firm at home for the whole catch-up
 * (promises and strain still run), then side work / mall progress,
 * wages, XP and return fatigue land, and a return report is attached
 * to the summary. With everyone assigned home this is exactly the
 * old advance, plus the report.
 */
export function catchUpOffline(state: GameState, nowMs = Date.now()): AdvanceSummary | null {
  const elapsedSec = Math.max(0, (nowMs - state.lastSavedReal) / 1000);
  const minutes = Math.min(OFFLINE_CAP_MINUTES, Math.floor(elapsedSec * GAME_MINUTES_PER_REAL_SECOND));
  if (minutes < 5) return null;

  const startTime = state.time;
  const startCash = state.cash;
  const plan = planOfflineAbsence(state);
  const fatigueBefore = new Map(plan.side.concat(plan.mall).map((w) => [w.id, w.fatigue]));
  const logsBefore = new Set(state.log);
  const completedBefore = new Set((state.projects ?? []).filter((p) => p.completed).map((p) => p.id));
  const gigStageBefore = new Map(
    (state.projects ?? [])
      .filter((p) => p.gig && !p.completed)
      .map((p) => [p.id, { name: p.name, stage: p.gig!.penaltyStage ?? 0 }]),
  );
  const levelsBefore = new Map(
    state.workers.map((w) => [w.id, new Map(SKILLS.map((sk) => [sk.id, skillLevel(w, sk.id)]))]),
  );

  // Delegation snapshot (v1.17): policies execute inside advance();
  // the report diffs their counters and quotes their log lines.
  const policyStatsBefore = { ...(state.delegation?.stats ?? {}) } as Record<string, number>;
  const planStatsBefore = { ...(state.calendar?.stats ?? { kept: 0, slipped: 0, buffered: 0 }) };
  const ledgerBefore = { ...(state.industry?.ledger ?? { imports: 0, exports: 0, firmShare: 0 }) };
  const policyUnlocksBefore = new Set(Object.keys(state.delegation?.unlocked ?? {}));
  // Act II absence ledger snapshot (v1.48): intrusions, creep,
  // suspended charges — diffed into the return report.
  const aegisBefore = state.aegis?.fracturedDay !== undefined ? {
    history: state.aegis.history?.length ?? 0,
    creep: (state.aegis.creep?.halston?.length ?? 0) + (state.aegis.creep?.portsable?.length ?? 0),
    deferred: state.aegis.deferredUpkeep ?? 0,
  } : null;
  const bankruptciesBefore = state.bankruptcies ?? 0;
  const summary = advance(state, minutes, { awayWorkerIds: plan.awayIds, offline: true });
  const applied = applyOfflineWork(state, plan, startTime, minutes, fatigueBefore);
  summary.cashDelta = state.cash - startCash;

  // What slipped at home headlines the report — before any reward.
  const headlines: string[] = [];
  // v1.52.2 QA: a bankruptcy mid-absence headlines first — the firm
  // the player returns to is not the firm they left.
  if ((state.bankruptcies ?? 0) > bankruptciesBefore)
    headlines.push(
      "The firm went through bankruptcy while you were away — contracts terminated, fleet seized, crew laid off. The log carries the details; the name and the heirlooms survived.",
    );
  if (elapsedSec * GAME_MINUTES_PER_REAL_SECOND > OFFLINE_CAP_MINUTES)
    headlines.push(
      `You were gone longer than the ${OFFLINE_CAP_MINUTES / (60 * 24)}-day offline cap — the absence simulated is the capped stretch, not the whole of it.`,
    );
  for (const p of state.projects ?? []) {
    const before = gigStageBefore.get(p.id);
    if (!before) continue;
    if (p.gigWalkedOff && !completedBefore.has(p.id)) {
      headlines.push(`The client walked on ${p.name} — six days past the promise, no pay.`);
    } else if ((p.gig?.penaltyStage ?? 0) > before.stage) {
      const stage = p.gig!.penaltyStage;
      headlines.push(
        stage === 2
          ? `${p.name} slipped badly — pay docked 25% and word travelled.`
          : `${p.name} slipped a day past its promise — pay docked 10%.`,
      );
    }
  }
  if (summary.incidents > 0)
    headlines.push(
      summary.incidents === 1
        ? "There was an incident on site while you were away."
        : `There were ${summary.incidents} incidents on site while you were away.`,
    );
  if (state.pendingChoice) headlines.push(`A decision is waiting: ${state.pendingChoice.title}.`);
  // Story beats queued while away (v1.35) present on return, one
  // at a time — mentioned, never auto-answered.
  const storyWaiting = state.story?.queue?.length ?? 0;
  if (storyWaiting > 0)
    headlines.push(
      storyWaiting === 1
        ? "Somebody wants a word — a moment is waiting on the Site tab."
        : `${storyWaiting} moments are waiting on the Site tab — people want a word.`,
    );

  const newLogs = state.log.filter((l) => !logsBefore.has(l));
  const payments = newLogs
    .filter((l) => l.title === "Payment received")
    // v1.52.2 QA: parse the amount after the final $ — labels carry
    // digits of their own ("progress invoice (30%)") that a blanket
    // digit-strip fused into the sum.
    .reduce((sum, l) => sum + (Number((l.body.split("$").pop() ?? "").replace(/[^0-9.]/g, "")) || 0), 0);
  const completions = (state.projects ?? []).filter(
    (p) => p.completed && !p.gigWalkedOff && !completedBefore.has(p.id),
  ).length;
  const levelUps: string[] = [];
  for (const w of state.workers) {
    const before = levelsBefore.get(w.id);
    if (!before) continue;
    for (const sk of SKILLS) {
      const now = skillLevel(w, sk.id);
      if (now > (before.get(sk.id) ?? 0)) levelUps.push(`${w.name}: ${sk.label} ${now}`);
    }
  }

  // A founders' contract drafted while away waits on the Bids tab
  // (v1.23) — mentioned, never auto-accepted: policies don't take
  // dailies, and neither does absence.
  const waitingDaily = ensureDaily(state);
  if (waitingDaily) {
    applied.notes.push(
      `A founders' contract waits on the Bids tab: ${waitingDaily.title}, drafted by ${founderById(waitingDaily.founderId).name} — $${waitingDaily.value.toLocaleString()} of town work, funded ${Math.round(waitingDaily.founderShare * 100)}% by the founders. It expires tonight; declining costs nothing.`,
    );
  }

  const report: ReturnReport = {
    minutes,
    shiftHours: Math.round(shiftHoursBetween(startTime, minutes) * 10) / 10,
    headlines,
    home: {
      cashDelta: Math.round(summary.cashDelta),
      sqFt: Math.round(summary.sqftHung + summary.sqftTaped + summary.sqftFramed),
      completions,
      payments,
      incidents: summary.incidents,
    },
    side: applied.side,
    mall: applied.mall,
    trade: (() => {
      const after = state.industry?.ledger;
      if (!after && applied.localized.length === 0) return undefined;
      const imports = Math.round((after?.imports ?? 0) - ledgerBefore.imports);
      const exports = Math.round((after?.exports ?? 0) - ledgerBefore.exports);
      if (imports === 0 && exports === 0 && applied.localized.length === 0) return undefined;
      return {
        imports,
        exports,
        net: exports - imports,
        firmShare: Math.round((after?.firmShare ?? 0) - ledgerBefore.firmShare),
        localized: applied.localized,
      };
    })(),
    aegis: (() => {
      if (!aegisBefore || !state.aegis) return undefined;
      const records = (state.aegis.history ?? []).slice(aegisBefore.history);
      const creepNow = (state.aegis.creep?.halston?.length ?? 0) + (state.aegis.creep?.portsable?.length ?? 0);
      const creepDelta = creepNow - aegisBefore.creep;
      const deferred = Math.round((state.aegis.deferredUpkeep ?? 0) - aegisBefore.deferred);
      const lines: string[] = records.map((r) =>
        r.outcome === "repelled"
          ? `Day ${r.day}: the Rift knocked at ${r.town === "halston" ? "New Halston" : "Port Sable"} and was turned away — nobody hurt, salvage stripped from the field.`
          : r.outcome === "breach"
            ? `Day ${r.day}: the Rift breached ${r.town === "halston" ? "New Halston" : "Port Sable"} while you were away — your standing order held the walls and the outer works took the full hit, but nobody was hurt. Absence never costs a life.`
            : `Day ${r.day}: the bastion evacuated before the Rift at ${r.town === "halston" ? "New Halston" : "Port Sable"} — outer works given up at half damage, nobody hurt. Absence never costs a life.`);
      if (creepDelta > 0) lines.push(`Creep took ${creepDelta} more tile${creepDelta === 1 ? "" : "s"} while you were away (${creepNow} corrupted in all) — sealing works push it back.`);
      else if (creepDelta < 0) lines.push(`Sealing crews pushed the creep back ${-creepDelta} tile${creepDelta === -1 ? "" : "s"} while you were away.`);
      if (deferred > 0) lines.push(`$${deferred.toLocaleString()} of bastion upkeep and repair bills suspended at the credit floor instead of spiralling — it repays gently from positive cash now that you're back.`);
      if (!lines.length) return undefined;
      return { lines, intrusions: records.length, creepDelta, deferred: Math.max(0, deferred) };
    })(),
    levelUps,
    fatigue: applied.fatigue,
    notes: applied.notes,
    plan: (() => {
      const after = state.calendar?.stats ?? { kept: 0, slipped: 0, buffered: 0 };
      const kept = after.kept - planStatsBefore.kept;
      const slipped = after.slipped - planStatsBefore.slipped;
      const buffered = after.buffered - planStatsBefore.buffered;
      const lines = newLogs
        .filter((l) => l.title === "Plan slipped" || l.title === "Plan: binding")
        .map((l) => l.body)
        .slice(0, 8);
      if (kept === 0 && slipped === 0 && buffered === 0 && lines.length === 0) return undefined;
      return { lines, kept, slipped, buffered };
    })(),
    policies: (() => {
      const after = (state.delegation?.stats ?? {}) as Record<string, number>;
      const diff = (k: string): number => (after[k] ?? 0) - (policyStatsBefore[k] ?? 0);
      const lines = newLogs
        .filter((l) => l.title.startsWith("Policy:") || l.title.startsWith("Policy paused:"))
        .map((l) => l.body)
        .slice(0, 8);
      const unlocks = Object.keys(state.delegation?.unlocked ?? {}).filter(
        (id) => !policyUnlocksBefore.has(id),
      );
      const any =
        lines.length > 0 ||
        unlocks.length > 0 ||
        diff("orders") + diff("assignments") + diff("gigsAccepted") + diff("bidsSubmitted") > 0;
      if (!any) return undefined;
      return {
        lines,
        orders: diff("orders"),
        orderSpend: diff("orderSpend"),
        assignments: diff("assignments"),
        gigsAccepted: diff("gigsAccepted"),
        bidsSubmitted: diff("bidsSubmitted"),
        bidsWon: diff("bidsWon"),
        unlocks,
      };
    })(),
  };
  summary.report = report;
  return summary;
}
