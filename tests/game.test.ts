import { describe, expect, it } from "vitest";
import {
  APP_VERSION,
  ICON_SVG,
  PRECACHE_URLS,
  cacheName,
  installState,
  isIos,
  isStandalone,
  manifestJson,
  serviceWorkerSource,
} from "../src/ui/pwa";
import { ICON_PNG_BASE64 } from "../src/ui/pwaIcons";
import { advance, applyHoistLine, gigNextTask, applyOtherTradeDamage, applyRfi, boardPrice, checkTraitMilestones, dailySubs, driftCheck, dugOf, framedOf, FRAMING_FAULT_LABELS, incidentMult, inspectedFramedOf, inspectedHungOf, inspectionPassChance, insulatedOf, lumberPrice, projectCompletion, projectHung, setPrimaryTrait, subBlocksTask, tryNpcMove } from "../src/game/sim";
import { activeCity, activeProjects, adjustGcRep, adjustOpinion, bodyOf, bumpSignal, certValid, certificationRank, cityOf, creditLimitFor, economyOf, ensureDevelopments, estimateCost, gcRepOf, generatePlot, generateGigs, generateTenders, gigBoardOf, gigScopeOf, gigSlotCap, heldGigs, homeOf, juggleStrain, homeXpMult, labourModelOf, ledgerOf, legacyOf, maxProjects, newGame, makeWorker, peopleOf, personalOf, playerTraitMods, plotCostFactor, prestigeMult, projectFromTender, projectsOf, riskOf, seasonOf, isBiddableTender, servicePostingCap, syncReputation, tenderBoardSize, topUpTenderBoard, townOf, travelQuoteFor, traitModsFor, truckFatigueMult, truckOf, truckRateMult, unlockCard, wordOfMouthOf } from "../src/game/state";
import { CARDS, CERTS, COURSES, HARD_SCENARIOS, INTERVIEW_QUESTIONS, LIVE_PROMPTS, PERSON_INFO, RIVALS, SITE_QUIRKS, TRAITS, cardById, certById, courseById, seasonOfDay, traitById } from "../src/game/content";
import { DEFAULT_CREATION_CHOICES, START_PLACES, creationNewGameOptions, creationStartSummary, esc, renderCreation, renderGame, startPlaceById } from "../src/ui/render";
import { HEADERS, KEYART_ACT3, PORTRAITS, TOWN_PLATES } from "../src/ui/art";
import type { GameState, Plot, Project, Tender } from "../src/game/types";
import { createRng } from "../src/game/rng";
import { acceptDaily, acceptGig, declineDaily, setActiveMegaProject, setComponentTarget, acceptHouseOffer, acceptSub, assignGroundwork, buySubdivision, crewBuildNeed, declineHouseOffer, listHouse, subBuildNeed, unassignGroundwork, refreshServiceBoard, refreshTenders, travelWorkerToGig, answerInterview, applyForCor, assignProject, assignTask, bidWinChance, buyLand, buyTools, buyTruck, chooseBid, chooseSponsor, chooseTalk, courseTuition, endLiveShift, enrollCourse, fundLegacy, hire, hireCost, investigatePlot, maintainTruck, materialLeadHours, orderBoards, orderMaterials, playMiniGameRound, redSealBlocker, registerBusiness, requestRetire, retireCompany, requestSubOffers, resolveChoice, resolveLivePrompt, seePhysio, setLabourModel, setLifestyle, setPolicyEnabled, setPolicyRule, setOfflineAssignment, setSideFocus, startInterview, startLiveShift, subBlocker, submitBid, switchTown, taskBlocker, train, travelToGig, winChance } from "../src/game/actions";
import { FOUNDERS, activeDailyProject, checkTorch, currentStreak, dailyOf, ensureDaily, founderShareFor, townMaturity } from "../src/game/founders";
import { TOWN_STAGES, foundingStageOf, isFoundingStart, nextStageTerms, settlersPerDay, stageGateOpen, townStageFor, townStageOf } from "../src/game/founding";
import { roundGrade, roundScore, strikeScore } from "../src/game/minigame";
import { isAvailable, supervisionReport } from "../src/game/supervision";
import { catchUpOffline, deserialize, exportSave, importSave, serialize } from "../src/game/save";
import { assignmentOf, ensureOfflineProject, focusOf, mallTotalPct, setAssignment, shiftHoursBetween } from "../src/game/offline";
import { buildableComponent, componentLocal, dailyTrade, ensureMegaProjects, projectTotalPct, selfSufficiency, tradeActive, tradeFigures } from "../src/game/industry";
import { levelFromXp, skillLevel, xpForLevel } from "../src/game/skills";
import { GROUND_ORDER, developerTerms, groundBlocker, lotStageLabel, nextGroundTask, tradeStageLabel } from "../src/game/groundwork";
import { askingPriceFor, buildNeeds, logQuality, lotCarryPerDay } from "../src/game/sales";
import { dayOf, daysToMinutes } from "../src/game/clock";
import { pinPlan, unpinPlan, setAppetite, setCalendarBinding, startResearch } from "../src/game/actions";
import { CHALLENGES, TECH_TREE, dailyMagnate, energyScoreOf, hasTech, isMagnate, magnateTerms, researchBlocker, techBidBonus, techDeficiencyMult, techFramingMult, techLumberMult, techSaleMult, techSurveyMult } from "../src/game/magnate";
import {
  HEIRLOOMS,
  cleanSubdivision,
  conditionFactor,
  dailyHeirlooms,
  equippedHeirloom,
  gigsFinished,
  heirloomFatigueMult,
  heirloomMentorXpMult,
  heirloomPaceMult,
  heirloomQualityMult,
  heirloomXpMult,
  heirloomsEarned,
  wearHeirloom,
} from "../src/game/heirlooms";
import { equipHeirloom, maintainHeirloom } from "../src/game/actions";
import { STORY_BEATS, dailyStory, presentedBeat, storyBeatById, storyQueueLength } from "../src/game/story";
import { answerStoryBeat, dismissStoryBeat } from "../src/game/actions";
import { scenarioProgress } from "../src/game/scenarios";
import { PLAN_HORIZON_DAYS, appetiteOf, autoPlan, decisionWaiting, offerChoice, pinBufferDays, planWarnings, plannablePhases } from "../src/game/calendar";
import { CARD_THEMES, cardCollected, codexShelves, collectedCardIds } from "../src/game/codex";
import { ANCHOR_ZONES, CREEP_CAP, chargeBastion, repayDeferredUpkeep, SOVEREIGN_SEAL_TARGET, anchorZonesOnline, creepOf, creepSpreadPerDay, defenseRating, exoticOf, expeditionsOf, fortDefense, fortTier, isBound, isFractured, resonanceStrength, salvagePriceMult, specPower, toolLevelOf } from "../src/game/aegis";
import { repairBastion, startAnchorZone, startBloomSealing, startExpedition, startFortification, startSealing, upgradeTool } from "../src/game/actions";
import { EXPLAINERS, GLOSSARY, SNAPSHOT_CAP, compactNumber, dismissHelp, formatMoney, helpSeen, metricSeries, recordSnapshot } from "../src/game/ledger";
import { dismissExplainer, setCompactNumbers } from "../src/game/actions";
import { buyEquipment, sellEquipment, serviceEquipment, setLotMaterialGrade } from "../src/game/actions";
import { acceptHaul, orderAggregate, setKeepExcessFill } from "../src/game/actions";
import { AGGREGATE_PILE_CAP, aggregatePileOf, drawAggregate, haulOfferOf } from "../src/game/materials";
import { investSupply, orderLotPackage, orderProjectPackage } from "../src/game/actions";
import { setHighContrast, setLanguage, setTextScale } from "../src/game/actions";
import { setHaptics, setNotifications, setSound, setSoundVolume, setTownView } from "../src/game/actions";
import { setCrewView, setSiteView } from "../src/game/actions";
import { TOWN_TILE_CAP, deriveTownScene, lotVisualStage, renderTownFlat, renderTownSvg } from "../src/ui/townView";
import {
  CUES,
  CUE_IDS,
  NotificationGate,
  cueForLog,
  cueLength,
  notificationForLog,
  promiseNotifications,
  totalLevels,
} from "../src/ui/feedback";
import {
  CARDS_FR,
  CHROME_KEYS,
  EXPLAINERS_FR,
  GLOSSARY_FR,
  PHRASES,
  PHRASE_COUNT,
  economyLabel,
  formatClockLang,
  formatCompactMoneyLang,
  formatMoneyLang,
  formatNumber,
  localizeHtml,
  localizeText,
  missingFrKeys,
  seasonLabel,
  t,
} from "../src/ui/i18n";
import {
  PACKAGE_DEFS,
  dailySupply,
  lotPackageBlocker,
  packageQuote,
  packageSaleMult,
  supplyFlow,
  supplyImportMult,
  supplyLeadHours,
  supplyLevel,
  supplyPriceMult,
  supplyShortageMult,
  townSpec,
} from "../src/game/supply";
import {
  EQUIPMENT,
  breakevenDays,
  deficiencyGradeMult,
  dispatchEquipment,
  finishGradeCeiling,
  gradeAvgOf,
  saleGradeMult,
  wasteGradeMult,
  workEquipment,
} from "../src/game/iron";

const fresh = (seed = 42) => newGame({ playerName: "Jay", companyName: "Test Co", trait: "safetyMinded", seed });

describe("skills", () => {
  it("round-trips XP and levels", () => {
    for (const lvl of [1, 2, 10, 50, 99]) expect(levelFromXp(xpForLevel(lvl))).toBe(lvl);
  });
});

describe("new game", () => {
  it("is deterministic for a seed", () => {
    expect(serialize({ ...fresh(7), lastSavedReal: 0 })).toBe(serialize({ ...fresh(7), lastSavedReal: 0 }));
  });

  it("starts with a crew, a starter project and tenders", () => {
    const s = fresh();
    expect(s.workers).toHaveLength(3);
    expect(projectsOf(s)[0]?.kind).toBe("residential");
    expect(s.tenders.length).toBeGreaterThan(0);
  });
});

describe("simulation", () => {
  it("makes progress during shifts and none overnight", () => {
    const s = fresh();
    advance(s, 60 * 2); // 06:30 to 08:30
    const after = projectCompletion(projectsOf(s)[0]);
    expect(after).toBeGreaterThan(0);
    const night = fresh();
    night.time = 20 * 60;
    advance(night, 60 * 6);
    expect(projectCompletion(projectsOf(night)[0])).toBe(0);
  });

  it("finishes the starter basement and gets paid", () => {
    const s = fresh(3);
    const proj = () => projectsOf(s)[0];
    orderBoards(s, 60);
    orderMaterials(s, "lumber", 20);
    const [player, apprentice, labourer] = s.workers;
    // Drive the job phase by phase, the way the sequencing rules demand:
    // frame → (framing inspection) → insulate → hang → (close-in) → tape.
    // `total` is read fresh inside decide(): change orders can grow the
    // scope mid-job, and a stale snapshot deadlocks the driver.
    const decide = () => {
      const p = proj();
      const total = p.totalSqFt;
      const framed = framedOf(p);
      const inspF = inspectedFramedOf(p);
      const inspH = inspectedHungOf(p);
      const hung = p.hungWalls + p.hungCeilings;
      labourer.task =
        s.boardsYard > 0 || (s.lumberYard ?? 0) > 0
          ? "stockFloors"
          : framed >= total * 0.999 && insulatedOf(p) < total * 0.999
            ? "insulate"
            : "idle";
      for (const w of [player, apprentice]) {
        if (framed < total * 0.999) {
          // If the floor is bare but the yard has bundles, stock instead.
          w.task = (s.lumberFloor ?? 0) < 0.25 && (s.lumberYard ?? 0) > 0 ? "stockFloors" : "frameWalls";
        } else if (insulatedOf(p) < total * 0.999) {
          w.task = "insulate";
        } else if (hung < total * 0.999) {
          if (p.hungWalls < inspF * (1 - p.ceilingShare) * 0.999) w.task = "hangWalls";
          else if (p.hungCeilings < inspF * p.ceilingShare * 0.999)
            w.task = w === player || certValid(w, "workingAtHeights", s.time) ? "hangCeilings" : "tape";
          else if (p.taped < inspH * 0.999) w.task = "tape";
          else w.task = "idle"; // waiting on an inspection
        } else if (p.taped < total * 0.999) {
          w.task = "tape";
        } else {
          w.task = "idle";
        }
      }
      // Top up materials before they run dry.
      const lumberHave =
        (s.lumberYard ?? 0) +
        (s.lumberFloor ?? 0) +
        s.orders.filter((o) => o.kind === "lumber").reduce((a, o) => a + o.boards, 0);
      if (lumberHave * 100 < (total - framed) * 0.8) orderMaterials(s, "lumber", 10);
      const boardsHave =
        s.boardsYard +
        s.boardsFloor +
        s.orders.filter((o) => o.kind !== "lumber").reduce((a, o) => a + o.boards, 0);
      if ((boardsHave * 32) / 1.1 < (total - hung) * 0.8) orderBoards(s, 50);
    };
    for (let i = 0; i < 64 && !proj().completed; i++) {
      decide();
      advance(s, 6 * 60);
    }
    expect(proj().completed).toBe(true);
    advance(s, daysToMinutes(4)); // residential payment lands 3 days after completion
    expect(s.reputation).toBeGreaterThan(0);
    expect(s.cash).toBeGreaterThan(6000);
  });

  it("holds back 10% on commercial progress invoices", () => {
    const s = fresh();
    const p = projectsOf(s)[0];
    p.kind = "commercial";
    // Four-phase completion: (0.3 framed + 0.3 insulated + 0.6 hung + 0 taped) / 4 = 0.3
    p.framed = p.totalSqFt * 0.3;
    p.insulated = p.totalSqFt * 0.3;
    p.hungWalls = p.totalSqFt * 0.6;
    p.taped = p.totalSqFt * 0.0;
    advance(s, 60);
    const invoice = s.receivables[0];
    expect(invoice).toBeDefined();
    expect(invoice.amount).toBeCloseTo(p.contractValue * 0.3 * 0.9, 0);
  });
});

describe("supervision, not slots", () => {
  it("has no headcount cap but loses efficiency without enough leads", () => {
    const s = fresh();
    s.cash = 1e6;
    for (let i = 0; i < 10; i++) hire(s, "labourer");
    for (const w of s.workers) if (w.role === "labourer") w.task = "stockFloors";
    expect(s.workers.length).toBe(13);
    const r = supervisionReport(s);
    expect(r.supervised).toBeGreaterThan(r.capacity);
    expect(r.efficiency).toBeLessThan(1);
    expect(r.riskMult).toBeGreaterThan(1);
  });

  it("restores efficiency when a qualified foreman joins", () => {
    const s = fresh();
    s.cash = 1e6;
    for (let i = 0; i < 6; i++) hire(s, "labourer");
    for (const w of s.workers) if (w.role === "labourer") w.task = "stockFloors";
    const before = supervisionReport(s).efficiency;
    hire(s, "foreman");
    expect(supervisionReport(s).efficiency).toBeGreaterThan(before);
  });
});

describe("certifications", () => {
  it("locks ceiling work without Working at Heights", () => {
    const s = fresh();
    const lab = s.workers.find((w) => w.role === "labourer")!;
    const app = makeWorker(99, "Test", "apprentice", "networker");
    delete app.certs.workingAtHeights;
    s.workers.push(app);
    expect(taskBlocker(s, lab.id, "hangCeilings")).toMatch(/can't/);
    expect(taskBlocker(s, app.id, "hangCeilings")).toMatch(/Locked/);
  });

  it("warns, but allows, ceiling work on an expired card", () => {
    const s = fresh();
    const app = s.workers.find((w) => w.role === "apprentice")!;
    s.time = daysToMinutes(7) + 8 * 60;
    const res = assignTask(s, app.id, "hangCeilings");
    expect(res.ok && res.message).toMatch(/expired/);
  });

  it("training takes the worker off the crew and renews the card", () => {
    const s = fresh();
    const app = s.workers.find((w) => w.role === "apprentice")!;
    s.time = daysToMinutes(7) + 8 * 60;
    expect(train(s, app.id, "workingAtHeights").ok).toBe(true);
    expect(supervisionReport(s).supervised).toBe(1);
    advance(s, 9 * 60);
    expect(app.trainingUntil).toBeUndefined();
    expect(app.certs.workingAtHeights).toBeGreaterThan(100);
  });
});

describe("v0.2 content", () => {
  it("has eight traits, and old school is faster on the tools", () => {
    expect(TRAITS).toHaveLength(8);
    expect(traitById("oldSchool").rateMult).toBeGreaterThan(1);
  });

  it("offers many distinct tender labels at high reputation", () => {
    const s = fresh(9);
    s.reputation = 10;
    const rng = createRng(123);
    const labels = new Set<string>();
    for (let i = 0; i < 30; i++) {
      for (const t of generateTenders(s, rng)) labels.add(t.name.split(",")[0]);
    }
    expect(labels.size).toBeGreaterThanOrEqual(5);
  });
});

describe("forklift stocking bonus", () => {
  it("a labourer with a current forklift card stocks floors faster", () => {
    const plain = fresh(11);
    const certified = fresh(11);
    certified.workers.find((w) => w.role === "labourer")!.certs.forklift = 10000;
    for (const s of [plain, certified]) {
      s.workers.find((w) => w.role === "labourer")!.task = "stockFloors";
      s.boardsYard = 1000;
      s.time = 7 * 60; // shift start
    }
    advance(plain, 8 * 60);
    advance(certified, 8 * 60);
    expect(certified.boardsFloor).toBeGreaterThan(plain.boardsFloor);
  });
});

describe("daily site events", () => {
  it("records an event day within 20 days of play", () => {
    const s = fresh(5);
    for (let d = 0; d < 20 && s.lastEventDay === undefined; d++) advance(s, daysToMinutes(1));
    expect(s.lastEventDay).toBeDefined();
  });
});

describe("line of credit", () => {
  it("derives the limit from reputation", () => {
    expect(creditLimitFor(0)).toBe(4000);
    expect(creditLimitFor(2)).toBe(10000);
    expect(creditLimitFor(20)).toBe(40000);
  });

  it("lets you buy on credit within the limit", () => {
    const s = fresh();
    s.cash = 100;
    const res = orderBoards(s, 50);
    expect(res.ok).toBe(true);
    expect(s.cash).toBeLessThan(0);
    expect(s.cash).toBeGreaterThan(-creditLimitFor(s.reputation));
  });

  it("refuses purchases beyond cash plus credit", () => {
    const s = fresh();
    s.cash = 0;
    const res = orderBoards(s, 300);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.reason).toMatch(/credit/i);
  });

  it("accrues interest on a credit balance even with no project", () => {
    const s = fresh();
    s.project = null;
    s.projects = [];
    // Kept inside the $4,000 limit: past it, v0.7 bankruptcy (not interest)
    // is what resolves the balance.
    s.cash = -3000;
    advance(s, daysToMinutes(10));
    expect(s.cash).toBeLessThan(-3030);
    expect(s.cash).toBeGreaterThan(-creditLimitFor(s.reputation));
  });
});

describe("deliveries", () => {
  it("standard delivery lands within about 8 hours", () => {
    const s = fresh();
    const before = s.time;
    expect(orderBoards(s, 10).ok).toBe(true);
    expect(s.orders[0].arrivesAt - before).toBeLessThanOrEqual(8 * 60);
  });

  it("rush delivery is much faster and costs more", () => {
    const standard = fresh(21);
    const rushed = fresh(21);
    expect(orderBoards(standard, 40).ok).toBe(true);
    expect(orderBoards(rushed, 40, { rush: true }).ok).toBe(true);
    expect(rushed.orders[0].arrivesAt - rushed.time).toBeLessThanOrEqual(2 * 60);
    expect(6000 - rushed.cash).toBeGreaterThan(6000 - standard.cash);
  });
});

describe("v0.5 framing, sequencing and inspections", () => {
  it("board cannot hang before framing exists", () => {
    const s = fresh();
    s.boardsFloor = 500;
    s.time = 7 * 60; // shift start
    for (const w of s.workers) if (w.role !== "labourer") w.task = "hangWalls";
    advance(s, 8 * 60);
    expect(projectsOf(s)[0].hungWalls).toBe(0);
    expect(projectsOf(s)[0].hungCeilings).toBe(0);
  });

  it("framing consumes lumber off the floor", () => {
    const s = fresh();
    s.lumberFloor = 5;
    s.time = 7 * 60;
    s.workers[0].task = "frameWalls";
    s.workers[1].task = "frameWalls";
    advance(s, 4 * 60);
    expect(framedOf(projectsOf(s)[0])).toBeGreaterThan(0);
    expect(s.lumberFloor!).toBeLessThan(5);
  });

  it("a booked framing inspection resolves", () => {
    const s = fresh();
    projectsOf(s)[0].framed = projectsOf(s)[0].totalSqFt;
    const resolved = () =>
      (projectsOf(s)[0].inspectedFramed ?? 0) > 0 || (projectsOf(s)[0].inspectionsFailed ?? 0) > 0;
    for (let d = 0; d < 3 && !resolved(); d++) advance(s, daysToMinutes(1));
    expect(resolved()).toBe(true);
  });

  it("skill levels survive a missing framing XP key, and saves backfill it", () => {
    const s = fresh();
    delete (s.workers[0].xp as Partial<Record<string, number>>).framing;
    expect(Number.isFinite(skillLevel(s.workers[0], "framing"))).toBe(true);
    expect(skillLevel(s.workers[0], "framing")).toBeGreaterThanOrEqual(1);
    const back = deserialize(serialize(s))!;
    expect(back.workers[0].xp.framing).toBeDefined();
  });

  it("lumber orders arrive in the lumber yard", () => {
    const s = fresh();
    for (const w of s.workers) w.task = "idle"; // nobody stocks or frames it away
    const before = s.lumberYard ?? 0;
    expect(orderMaterials(s, "lumber", 5).ok).toBe(true);
    advance(s, daysToMinutes(1));
    expect(s.lumberYard).toBe(before + 5);
  });
});

describe("v0.6 factions and labour models", () => {
  it("backfills per-GC reputation from the global standing on load", () => {
    const s = fresh();
    s.reputation = 5;
    delete (s as { gcRep?: unknown }).gcRep;
    const back = deserialize(serialize(s))!;
    expect(back.gcRep).toEqual({ harbourline: 5, mapleCity: 5, trueNorth: 5, cornerstone: 5 });
  });

  it("gates big commercial work by standing with that GC", () => {
    const s = fresh(9);
    s.gcRep = { harbourline: 10, mapleCity: 0, trueNorth: 0, cornerstone: 0 };
    const tenders = generateTenders(s, createRng(7), 40);
    expect(tenders.some((t) => t.gcId === "harbourline" && t.totalSqFt >= 15000)).toBe(true);
    expect(tenders.filter((t) => t.gcId !== "harbourline").every((t) => t.totalSqFt < 15000)).toBe(true);
  });

  it("completion raises standing with the awarding GC and re-derives global reputation", () => {
    const s = fresh(3);
    s.gcRep = { harbourline: 0, mapleCity: 0, trueNorth: 0, cornerstone: 0 };
    s.reputation = 0;
    const p = projectsOf(s)[0];
    p.gcId = "mapleCity";
    p.gcName = "Maple City Builders";
    p.payDelta = -3;
    p.framed = p.totalSqFt;
    p.insulated = p.totalSqFt;
    p.inspectedFramed = p.totalSqFt;
    p.hungWalls = p.totalSqFt * (1 - p.ceilingShare);
    p.hungCeilings = p.totalSqFt * p.ceilingShare;
    p.inspectedHung = p.totalSqFt;
    p.taped = p.totalSqFt - 1;
    s.workers[0].task = "tape";
    s.time = 7 * 60;
    advance(s, 60);
    expect(p.completed).toBe(true);
    expect(gcRepOf(s, "mapleCity")).toBeGreaterThan(0);
    // v1.9 focus path: the headline is round((mean + best) / 2), not
    // the bare mean — this assertion was updated from the v0.6
    // formula when the derivation changed (see docs/balance.md).
    const standings = (["harbourline", "mapleCity", "trueNorth", "cornerstone"] as const).map(
      (id) => gcRepOf(s, id),
    );
    const mean = standings.reduce((a, v) => a + v, 0) / 4;
    const headline = Math.round((mean + Math.max(...standings)) / 2);
    expect(s.reputation).toBe(headline);
  });

  it("word travels: a completion also raises the other three GCs by 1", () => {
    const s = fresh(3);
    s.gcRep = { harbourline: 0, mapleCity: 0, trueNorth: 0, cornerstone: 0 };
    s.reputation = 0;
    const p = projectsOf(s)[0];
    p.gcId = "mapleCity";
    p.gcName = "Maple City Builders";
    p.payDelta = -3;
    p.framed = p.totalSqFt;
    p.insulated = p.totalSqFt;
    p.inspectedFramed = p.totalSqFt;
    p.hungWalls = p.totalSqFt * (1 - p.ceilingShare);
    p.hungCeilings = p.totalSqFt * p.ceilingShare;
    p.inspectedHung = p.totalSqFt;
    p.taped = p.totalSqFt - 1;
    s.workers[0].task = "tape";
    s.time = 7 * 60;
    advance(s, 60);
    expect(p.completed).toBe(true);
    // The awarding GC gets its normal clean-completion gain (+2; a
    // quality-roll reputation bonus could add one more).
    expect(gcRepOf(s, "mapleCity")).toBeGreaterThanOrEqual(2);
    // Each of the other three hears about the finished job: exactly +1.
    expect(gcRepOf(s, "harbourline")).toBe(1);
    expect(gcRepOf(s, "trueNorth")).toBe(1);
    expect(gcRepOf(s, "cornerstone")).toBe(1);
  });

  it("union hires are paid the union rate, and hire cost follows", () => {
    const open = fresh();
    open.cash = 1e6;
    expect(hireCost("labourer")).toBe(168);
    expect(hireCost("labourer", open)).toBe(168);
    hire(open, "labourer");
    expect(open.workers[open.workers.length - 1].wagePerHour).toBe(21);

    const un = fresh();
    un.labourModel = "union";
    un.cash = 1e6;
    expect(hireCost("labourer", un)).toBe(210);
    hire(un, "labourer");
    expect(un.workers[un.workers.length - 1].wagePerHour).toBe(26.25);
  });

  it("labour model can only switch between jobs, and wages rescale", () => {
    const s = fresh();
    expect(setLabourModel(s, "union").ok).toBe(false); // starter project active
    s.project = null;
    s.projects = [];
    const before = s.workers[1].wagePerHour;
    expect(setLabourModel(s, "union").ok).toBe(true);
    expect(s.labourModel).toBe("union");
    expect(s.workers[1].wagePerHour).toBeCloseTo(before * 1.25, 2);
    expect(s.workers[0].wagePerHour).toBe(0); // owner is never paid
    expect(setLabourModel(s, "union").ok).toBe(false); // already union
    expect(setLabourModel(s, "open").ok).toBe(true);
    expect(s.workers[1].wagePerHour).toBeCloseTo(before, 2);
  });

  it("union mentors run three apprentices instead of two", () => {
    const open = fresh();
    expect(supervisionReport(open).apprenticeLimit).toBe(2);
    const un = fresh();
    un.labourModel = "union";
    expect(supervisionReport(un).apprenticeLimit).toBe(3);
  });

  it("union dues drain cash daily, project or not", () => {
    const open = fresh();
    open.project = null;
    open.projects = [];
    const un = fresh();
    un.project = null;
    un.projects = [];
    un.labourModel = "union";
    advance(open, daysToMinutes(3));
    advance(un, daysToMinutes(3));
    const diff = open.cash - un.cash; // 3 workers × $2/day × 3 days = $18
    expect(diff).toBeGreaterThan(10);
    expect(diff).toBeLessThan(26);
  });
});

describe("v0.7 management tiers, multiple projects and bankruptcy", () => {
  it("migrates a legacy single-project save into the project list", () => {
    const s = fresh();
    const legacy = { ...s, projects: undefined, projectCounter: undefined } as Record<string, unknown>;
    const proj = { ...projectsOf(s)[0] } as Record<string, unknown>;
    delete proj.id;
    legacy.project = proj;
    const back = deserialize(serialize(legacy as never))!;
    expect(projectsOf(back)).toHaveLength(1);
    expect(projectsOf(back)[0].id).toBe("p1");
    expect(back.projectCounter).toBe(1);
  });

  it("caps simultaneous projects by tier, and reputation raises the cap", () => {
    const s = fresh(11);
    s.cash = 1e6;
    // Owner-operator: 1 slot, and the starter project fills it.
    const blocked = submitBid(s, s.tenders[0].id, "tight");
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) expect(blocked.reason).toMatch(/limit as Owner-operator is 1/);
    // Small contractor: 2 slots. Seed every GC so the derived average
    // can't drag the headline reputation back down.
    s.reputation = 5;
    s.gcRep = { harbourline: 5, mapleCity: 5, trueNorth: 5, cornerstone: 5 };
    expect(maxProjects(s)).toBe(2);
    let won = false;
    for (let attempt = 0; attempt < 30 && !won; attempt++) {
      if (!s.tenders.length) {
        const rng = createRng(100 + attempt);
        s.tenders = generateTenders(s, rng);
      }
      const res = submitBid(s, s.tenders[0].id, "tight");
      won = res.ok && activeProjects(s).length === 2;
    }
    expect(won).toBe(true);
    expect(activeProjects(s)).toHaveLength(2);
  });

  it("two projects progress at once with crews split between them", () => {
    const s = fresh(5);
    s.reputation = 5;
    s.gcRep = { harbourline: 5, mapleCity: 5, trueNorth: 5, cornerstone: 5 };
    const tender = generateTenders(s, createRng(31), 1)[0];
    const second = projectFromTender(s, tender, tender.estimatedCost * 1.15);
    // This tender rolled a mid-commercial dig site (v1.0): pre-dig it so
    // the test stays about split crews framing at once, not excavation.
    second.dug = second.totalSqFt;
    s.projects!.push(second);
    const [a, b] = activeProjects(s);
    s.lumberFloor = 20; // plenty for both framing crews
    s.time = 7 * 60;
    const [player, apprentice, labourer] = s.workers;
    assignProject(s, player.id, a.id);
    assignProject(s, apprentice.id, b.id);
    assignProject(s, labourer.id, a.id);
    player.task = "frameWalls";
    apprentice.task = "frameWalls";
    labourer.task = "stockFloors";
    advance(s, 2 * 60);
    expect(framedOf(a)).toBeGreaterThan(0);
    expect(framedOf(b)).toBeGreaterThan(0);
  });

  it("project managers need the Small contractor tier and add a slot", () => {
    const s = fresh();
    s.cash = 1e6;
    expect(hire(s, "pm").ok).toBe(false); // reputation 0
    s.reputation = 5;
    s.gcRep = { harbourline: 5, mapleCity: 5, trueNorth: 5, cornerstone: 5 };
    const before = maxProjects(s);
    expect(hire(s, "pm").ok).toBe(true);
    const pm = s.workers[s.workers.length - 1];
    expect(pm.role).toBe("pm");
    expect(pm.wagePerHour).toBe(52);
    expect(maxProjects(s)).toBe(before + 1);
    // A PM counts as a lead for the project they're assigned to.
    const p = activeProjects(s)[0];
    s.workers = [pm, makeWorker(50, "A", "labourer", "networker"), makeWorker(51, "B", "labourer", "networker")];
    expect(supervisionReport(s, p).leads).toBe(1);
  });

  it("bankruptcy wipes contracts and receivables and restarts the firm", () => {
    const s = fresh();
    s.receivables.push({ label: "Owed", amount: 5000, dueAt: s.time + daysToMinutes(30) });
    s.cash = -(creditLimitFor(s.reputation) + 100);
    advance(s, daysToMinutes(2));
    expect(s.bankruptcies).toBe(1);
    expect(s.cash).toBe(1500);
    expect(activeProjects(s)).toHaveLength(0);
    expect(s.receivables).toHaveLength(0);
    expect(s.workers.length).toBeLessThanOrEqual(3);
    expect(s.workers.some((w) => w.isPlayer)).toBe(true);
  });

  it("office overhead runs daily once the firm has an office", () => {
    const s = fresh();
    s.reputation = 6;
    s.gcRep = { harbourline: 6, mapleCity: 6, trueNorth: 6, cornerstone: 6 };
    s.project = null;
    s.projects = [];
    s.time = 0; // start at a day boundary so exactly two daily charges land
    const before = s.cash;
    advance(s, daysToMinutes(2));
    expect(before - s.cash).toBeGreaterThan(47);
    expect(before - s.cash).toBeLessThan(53);
  });
});

describe("v0.8 seasons", () => {
  it("cycles Spring, Summer, Fall, Winter over 360 days", () => {
    expect(seasonOfDay(1)).toBe("Spring");
    expect(seasonOfDay(90)).toBe("Spring");
    expect(seasonOfDay(100)).toBe("Summer");
    expect(seasonOfDay(180)).toBe("Summer");
    expect(seasonOfDay(200)).toBe("Fall");
    expect(seasonOfDay(270)).toBe("Fall");
    expect(seasonOfDay(300)).toBe("Winter");
    expect(seasonOfDay(360)).toBe("Winter");
    expect(seasonOfDay(361)).toBe("Spring");
  });

  it("winter adds two hours to a standard delivery lead", () => {
    const spring = fresh();
    const winter = fresh();
    winter.time = 299 * 1440 + 7 * 60; // day 300: Winter
    expect(orderBoards(spring, 10).ok).toBe(true);
    expect(orderBoards(winter, 10).ok).toBe(true);
    const springLead = spring.orders[0].arrivesAt - spring.time;
    const winterLead = winter.orders[0].arrivesAt - winter.time;
    expect(winterLead - springLead).toBe(120);
  });
});

describe("v0.8 learning cards", () => {
  it("unlockCard is idempotent", () => {
    const s = fresh();
    expect(unlockCard(s, "firstPunch")).toBe(true);
    expect(unlockCard(s, "firstPunch")).toBe(false);
    expect(s.unlockedCards).toEqual(["firstPunch"]);
  });

  it("sending someone to training unlocks the heights card", () => {
    const s = fresh();
    const app = s.workers.find((w) => w.role === "apprentice")!;
    expect(train(s, app.id, "workingAtHeights").ok).toBe(true);
    expect(s.unlockedCards).toContain("heights");
  });

  it("changing the labour model unlocks the union card", () => {
    const s = fresh();
    s.project = null;
    s.projects = [];
    expect(setLabourModel(s, "union").ok).toBe(true);
    expect(s.unlockedCards).toContain("unionCard");
  });
});

describe("v0.8 scenarios", () => {
  it("the sandbox has no scenario", () => {
    expect(fresh().scenario).toBeNull();
  });

  it("comeback starts broke with a goal, and completing 5 projects wins it", () => {
    const s = newGame({ playerName: "Jay", companyName: "Test Co", trait: "safetyMinded", seed: 42, scenarioId: "comeback" });
    expect(s.cash).toBe(1500);
    expect(s.reputation).toBe(2);
    expect(s.scenario).toMatchObject({ id: "comeback", status: "active" });
    s.projectsCompletedTotal = 5;
    advance(s, daysToMinutes(2));
    expect(s.scenario?.status).toBe("won");
  });

  it("union shop scenario starts union at union wages", () => {
    const s = newGame({ playerName: "Jay", companyName: "Test Co", trait: "safetyMinded", seed: 42, scenarioId: "unionShop" });
    expect(s.labourModel).toBe("union");
    expect(s.workers[1].wagePerHour).toBeCloseTo(24 * 1.25, 2);
    expect(s.scenario?.status).toBe("active");
  });

  it("a scenario past its deadline is lost, and play continues", () => {
    const s = newGame({ playerName: "Jay", companyName: "Test Co", trait: "safetyMinded", seed: 42, scenarioId: "winterGrind" });
    s.cash = 3000; // never banks the target
    advance(s, daysToMinutes(61));
    expect(s.scenario?.status).toBe("lost");
  });
});

describe("v0.8 rival firms", () => {
  it("every tender carries rival pressure between 0 and 0.15", () => {
    const s = fresh();
    const tenders = generateTenders(s, createRng(3), 20);
    expect(tenders).toHaveLength(20);
    for (const t of tenders) {
      expect(t.rivalPressure).toBeDefined();
      expect(t.rivalPressure!).toBeGreaterThanOrEqual(0);
      expect(t.rivalPressure!).toBeLessThanOrEqual(0.15);
    }
  });

  it("lost bids name the winning rival and are tallied", () => {
    const s = fresh(42);
    // v1.52.2 QA adaptation: out-of-reach tenders now refuse the bid
    // outright, so the loop needs standing for bids to actually roll.
    s.gcRep = { harbourline: 14, mapleCity: 14, trueNorth: 14, cornerstone: 14 };
    s.corCertified = true;
    syncReputation(s);
    s.cash = 1e6;
    s.project = null;
    s.projects = [];
    const rivalNames = RIVALS.map((r) => r.name);
    let lossMessage = "";
    for (let i = 0; i < 30; i++) {
      if (!s.tenders.length) s.tenders = generateTenders(s, createRng(500 + i));
      const res = submitBid(s, s.tenders[0].id, "rich");
      s.projects = []; // keep the single slot free for the next bid
      s.project = null;
      if (res.ok && res.message?.startsWith("Lost to")) lossMessage = res.message;
    }
    expect(lossMessage).toMatch(/Lost to (ProBoard Interiors|Atlas Drywall|QuickHang Bros)/);
    const total = Object.values(s.rivalWins ?? {}).reduce((a, b) => a + b, 0);
    expect(total).toBeGreaterThanOrEqual(1);
    for (const name of Object.keys(s.rivalWins ?? {})) expect(rivalNames).toContain(name);
  });
});

describe("v0.9 career start", () => {
  const career = (seed = 42) =>
    newGame({ playerName: "Jay", companyName: "Test Co", trait: "safetyMinded", seed, careerStart: true });

  /** Drive the active solo gig phase by phase until it completes. */
  const driveGig = (s: ReturnType<typeof career>): void => {
    const player = s.workers[0];
    for (let i = 0; i < 240; i++) {
      const p = activeProjects(s)[0];
      if (!p || p.completed) return;
      const total = p.totalSqFt;
      const inspF = inspectedFramedOf(p);
      const inspH = inspectedHungOf(p);
      const hung = p.hungWalls + p.hungCeilings;
      if (framedOf(p) < total * 0.999) player.task = "frameWalls";
      else if (insulatedOf(p) < total * 0.999) player.task = "insulate";
      else if (hung < total * 0.999) {
        if (p.hungWalls < inspF * (1 - p.ceilingShare) * 0.999) player.task = "hangWalls";
        else if (p.hungCeilings < inspF * p.ceilingShare * 0.999) player.task = "hangCeilings";
        else if (p.taped < inspH * 0.999) player.task = "tape";
        else player.task = "idle"; // waiting on an inspection
      } else if (p.taped < total * 0.999) player.task = "tape";
      else player.task = "idle";
      advance(s, 60);
    }
  };

  it("starts as a lone labourer with $400 and no company", () => {
    const s = career();
    expect(s.careerStage).toBe("labourer");
    expect(s.cash).toBe(400);
    expect(s.workers).toHaveLength(1);
    expect(activeProjects(s)).toHaveLength(0);
    expect(s.tenders).toHaveLength(3);
    expect(submitBid(s, s.tenders[0].id, "fair").ok).toBe(false); // no bidding while freelancing
  });

  it("a gig is worked solo, pays cash on completion, and is graded", () => {
    const s = career(7);
    const gig = s.tenders.reduce((a, b) => (a.totalSqFt <= b.totalSqFt ? a : b));
    expect(acceptGig(s, gig.id).ok).toBe(true);
    const p = activeProjects(s)[0];
    expect(p.solo).toBe(true);
    driveGig(s);
    expect(p.completed).toBe(true);
    expect(s.gigRecord?.gigs).toBe(1);
    // v1.13: the drive to the site costs gas, paid at departure.
    expect(s.cash).toBeCloseTo(400 + p.contractValue - (s.juggleStats?.gasSpent ?? 0), 0);
    expect(s.apprenticeHours).toBeGreaterThan(0);
    expect(s.receivables).toHaveLength(0); // cash, not a receivable
    expect(s.tenders).toHaveLength(3); // the board refills
  });

  it("three gigs earn an interview; a pass brings sponsors and signing cash", () => {
    const s = career(5);
    s.gigRecord = { gigs: 3, quality: 240, speed: 230, safety: 285, waste: 250 };
    expect(startInterview(s).ok).toBe(true);
    for (let i = 0; i < 3; i++) {
      const iv = s.interview!;
      const q = INTERVIEW_QUESTIONS[iv.qlist![iv.step]];
      expect(answerInterview(s, q.answer).ok).toBe(true);
    }
    expect(s.interview?.correct).toBe(3);
    const before = s.cash;
    expect(chooseSponsor(s, "unionHall").ok).toBe(true);
    expect(s.sponsorId).toBe("unionHall");
    expect(s.cash).toBe(before + 750);
    expect(s.history?.some((e) => e.kind === "sponsor")).toBe(true);
  });

  it("a failed interview costs two more gigs before a retry", () => {
    const s = career(5);
    s.gigRecord = { gigs: 3, quality: 0, speed: 0, safety: 0, waste: 0 };
    startInterview(s);
    for (let i = 0; i < 3; i++) {
      const iv = s.interview!;
      const q = INTERVIEW_QUESTIONS[iv.qlist![iv.step]];
      answerInterview(s, (q.answer + 1) % 3); // deliberately wrong
    }
    expect(s.interview?.correct).toBe(0);
    expect(startInterview(s).ok).toBe(false);
    s.gigRecord.gigs = 5;
    expect(startInterview(s).ok).toBe(true);
  });

  it("registration ends the prologue: crew, starter project, owner stage", () => {
    const s = career(5);
    s.gigRecord = { gigs: 3, quality: 240, speed: 230, safety: 285, waste: 250 };
    startInterview(s);
    for (let i = 0; i < 3; i++) {
      const iv = s.interview!;
      answerInterview(s, INTERVIEW_QUESTIONS[iv.qlist![iv.step]].answer);
    }
    chooseSponsor(s, "unionHall");
    s.apprenticeHours = 40;
    s.cash = 1300;
    expect(registerBusiness(s).ok).toBe(true);
    expect(s.careerStage).toBe("owner");
    expect(s.workers).toHaveLength(3);
    expect(s.workers[0].role).toBe("foreman");
    expect(activeProjects(s)).toHaveLength(1);
    expect(s.labourModel).toBe("union"); // the hall's card takes effect
    expect(s.workers[1].wagePerHour).toBeCloseTo(24 * 1.25, 2);
    expect(s.history?.some((e) => e.kind === "milestone" && /Registered/.test(e.text))).toBe(true);
  });

  it("minor trait applies at half strength on top of the primary", () => {
    const primaryOnly = traitModsFor("safetyMinded");
    expect(primaryOnly.riskMult).toBeCloseTo(0.6);
    expect(primaryOnly.rateMult).toBeCloseTo(0.95);
    const combo = traitModsFor("safetyMinded", "bullHeaded");
    expect(combo.riskMult).toBeCloseTo(0.6 * (1 + (1.4 - 1) * 0.5)); // 0.72
    expect(combo.rateMult).toBeCloseTo(0.95 * (1 + (1.1 - 1) * 0.5)); // 0.9975
    // Flat bonuses add at half.
    expect(traitModsFor("networker", "safetyMinded").bidBonus).toBeCloseTo(0.1 + 0.03 * 0.5);
    expect(traitModsFor("networker", "moneyMotivated").marginBonus).toBeCloseTo(0.05 * 0.5);
    // No minor: identical to the primary alone.
    expect(traitModsFor("bullHeaded")).toEqual(traitModsFor("bullHeaded", undefined));
  });

  it("yard practice trains the weakest field skill with no project running", () => {
    const s = fresh();
    s.project = null;
    s.projects = [];
    const lab = s.workers.find((w) => w.role === "labourer")!;
    lab.task = "practice";
    s.time = 7 * 60; // shift start
    const before = lab.xp.framing;
    advance(s, 2 * 60);
    // All three field skills start at level 1 for a labourer; framing is
    // first in the tie-break order.
    expect(lab.xp.framing).toBeGreaterThan(before);
    // v1.16: a paced crew (breaks kept) learns at pace too — ×1.1.
    expect(lab.xp.framing - before).toBeCloseTo(13.2, 0); // 6 XP/h × 2 h × pace 1.1 × xpMult 1
  });

  it("totals accumulate as the crew works", () => {
    const s = fresh();
    s.time = 7 * 60;
    advance(s, 2 * 60);
    expect(s.totals?.framed).toBeGreaterThan(0);
  });

  it("history records hires, and bankruptcy writes the employer's-mistake story", () => {
    const s = fresh();
    s.cash = 1e6;
    hire(s, "labourer");
    hire(s, "labourer");
    hire(s, "labourer");
    expect(s.history?.some((e) => e.kind === "hire")).toBe(true);
    s.cash = -(creditLimitFor(s.reputation) + 100);
    advance(s, daysToMinutes(2));
    expect(s.bankruptcies).toBe(1);
    const entries = s.history ?? [];
    expect(entries.some((e) => e.kind === "bankruptcy" && e.fault === "employer")).toBe(true);
    expect(entries.some((e) => e.kind === "bankruptcy" && e.fault === "company" && /Skills and credentials carry on/.test(e.text))).toBe(true);
  });
});

describe("v0.10 insulation phase", () => {
  it("board cannot hang over uninsulated framing", () => {
    const s = fresh();
    const p = projectsOf(s)[0];
    p.framed = p.totalSqFt;
    p.inspectedFramed = p.totalSqFt;
    p.insulated = 0; // framed and inspected, but the cavities are empty
    s.boardsFloor = 500;
    s.time = 7 * 60;
    s.workers[0].task = "hangWalls";
    s.workers[1].task = "hangWalls";
    advance(s, 8 * 60);
    expect(p.hungWalls).toBe(0);
    expect(p.hungCeilings).toBe(0);
  });

  it("completion is the average of the four phases", () => {
    const s = fresh();
    const p = projectsOf(s)[0];
    p.framed = p.totalSqFt;
    p.insulated = p.totalSqFt * 0.5;
    p.hungWalls = 0;
    p.hungCeilings = 0;
    p.taped = 0;
    expect(projectCompletion(p)).toBeCloseTo((1 + 0.5 + 0 + 0) / 4, 6);
    expect(insulatedOf(p)).toBe(p.totalSqFt * 0.5);
  });

  it("old projects grandfather insulation from framing", () => {
    const s = fresh();
    const p = projectsOf(s)[0];
    delete p.insulated;
    p.framed = 1200;
    expect(insulatedOf(p)).toBe(1200);
  });
});

describe("v0.10 tool tiers", () => {
  it("buyTools upgrades a tier at a time for the listed cost", () => {
    const s = fresh();
    const lab = s.workers.find((w) => w.role === "labourer")!;
    expect(lab.toolTier ?? 0).toBe(0);
    const before = s.cash;
    expect(buyTools(s, lab.id).ok).toBe(true);
    expect(lab.toolTier).toBe(1);
    expect(before - s.cash).toBe(600);
    expect(buyTools(s, lab.id).ok).toBe(true);
    expect(lab.toolTier).toBe(2);
    expect(before - s.cash).toBe(600 + 1800);
    expect(buyTools(s, lab.id).ok).toBe(false); // already premium
  });

  it("buyTools refuses when the firm can't afford it", () => {
    const s = fresh();
    s.cash = -3900; // $100 of credit headroom at reputation 0
    const lab = s.workers.find((w) => w.role === "labourer")!;
    expect(buyTools(s, lab.id).ok).toBe(false);
    expect(lab.toolTier ?? 0).toBe(0);
  });

  it("a premium kit frames faster than a bargain kit", () => {
    const plain = fresh(11);
    const premium = fresh(11);
    premium.workers[0].toolTier = 2;
    for (const s of [plain, premium]) {
      s.lumberFloor = 30;
      s.workers[1].task = "idle"; // isolate the player's output
      s.workers[2].task = "idle";
      s.time = 7 * 60;
    }
    advance(plain, 2 * 60);
    advance(premium, 2 * 60);
    expect(framedOf(projectsOf(premium)[0])).toBeGreaterThan(framedOf(projectsOf(plain)[0]));
  });
});

describe("v0.10 finish levels and drift", () => {
  it("completion stores a finish level between 0 and 5", () => {
    const s = fresh(3);
    const p = projectsOf(s)[0];
    p.framed = p.totalSqFt;
    p.insulated = p.totalSqFt;
    p.inspectedFramed = p.totalSqFt;
    p.hungWalls = p.totalSqFt * (1 - p.ceilingShare);
    p.hungCeilings = p.totalSqFt * p.ceilingShare;
    p.inspectedHung = p.totalSqFt;
    p.taped = p.totalSqFt - 1;
    s.workers[0].task = "tape";
    s.time = 7 * 60;
    advance(s, 60);
    expect(p.completed).toBe(true);
    expect(p.finishLevel).toBeDefined();
    expect(p.finishLevel!).toBeGreaterThanOrEqual(0);
    expect(p.finishLevel!).toBeLessThanOrEqual(5);
    // v1.17: a delegation unlock announcement may sit atop the log; find the completion entry.
    expect(s.log.some((l) => l.body.includes("Finish: Level"))).toBe(true);
  });

  it("an incident can drift a bull-headed worker to safety-minded", () => {
    const s = fresh();
    const w = s.workers.find((x) => x.role === "labourer")!; // starts bullHeaded
    expect(w.trait).toBe("bullHeaded");
    for (let i = 0; i < 40 && w.trait === "bullHeaded"; i++) {
      s.rngState = 1000 + i * 7919;
      driftCheck(s, w, "incident");
    }
    expect(w.trait).toBe("safetyMinded");
  });

  it("a deficiency list can drift a money-motivated worker to skill-oriented", () => {
    const s = fresh();
    const w = makeWorker(77, "Drifter", "journeyperson", "moneyMotivated");
    s.workers.push(w);
    for (let i = 0; i < 60 && w.trait === "moneyMotivated"; i++) {
      s.rngState = 5000 + i * 104729;
      driftCheck(s, w, "deficiency");
    }
    expect(w.trait).toBe("skillOriented");
  });

  it("the player never drifts", () => {
    const s = fresh();
    const p = s.workers[0];
    p.trait = "bullHeaded";
    for (let i = 0; i < 10; i++) {
      s.rngState = 3000 + i * 31;
      driftCheck(s, p, "incident");
    }
    expect(p.trait).toBe("bullHeaded");
  });
});

describe("v0.10 difficulty modes", () => {
  it("red seal shaves five points off the true win chance", () => {
    const standard = fresh(42);
    const red = fresh(42);
    red.difficulty = "redseal";
    const tender = standard.tenders[0];
    const diff = bidWinChance(standard, tender, "fair") - bidWinChance(red, tender, "fair");
    expect(diff).toBeCloseTo(0.05, 6);
  });

  it("negotiation skill adds to the true win chance", () => {
    const s = fresh(42);
    const tender = { ...s.tenders[0], rivalPressure: 0 };
    const before = bidWinChance(s, tender, "fair");
    // With no rival pressure, the true chance is the display number plus
    // the negotiation bonus (the player starts at Negotiation 4).
    expect(before).toBeCloseTo(winChance(s, "fair") + 4 * 0.002, 6);
    s.workers[0].xp.negotiation = xpForLevel(30);
    expect(bidWinChance(s, tender, "fair")).toBeGreaterThan(before);
    expect(bidWinChance(s, tender, "fair")).toBeGreaterThan(winChance(s, "fair"));
  });

  it("apprentice bankruptcy restarts with $2,500 instead of $1,500", () => {
    const s = fresh();
    s.difficulty = "apprentice";
    s.cash = -(creditLimitFor(s.reputation) + 100);
    advance(s, daysToMinutes(2));
    expect(s.bankruptcies).toBe(1);
    expect(s.cash).toBe(2500);
  });

  it("apprentice payers get five extra days of grace", () => {
    const standard = fresh(3);
    const gentle = fresh(3);
    gentle.difficulty = "apprentice";
    for (const s of [standard, gentle]) {
      const p = projectsOf(s)[0];
      p.framed = p.totalSqFt;
      p.insulated = p.totalSqFt;
      p.inspectedFramed = p.totalSqFt;
      p.hungWalls = p.totalSqFt * (1 - p.ceilingShare);
      p.hungCeilings = p.totalSqFt * p.ceilingShare;
      p.inspectedHung = p.totalSqFt;
      p.taped = p.totalSqFt - 1;
      s.workers[0].task = "tape";
      s.time = 7 * 60;
      advance(s, 60);
    }
    const a = standard.receivables[0];
    const b = gentle.receivables[0];
    expect(a).toBeDefined();
    expect(b).toBeDefined();
    expect(b.dueAt - a.dueAt).toBe(daysToMinutes(5));
  });
});

describe("v0.10 save export and import", () => {
  it("round-trips a career through a portable code", () => {
    const s = fresh(9);
    s.cash = 1234;
    s.workers[0].toolTier = 2;
    const back = importSave(exportSave(s))!;
    expect(back).not.toBeNull();
    expect(back.cash).toBe(1234);
    expect(back.companyName).toBe(s.companyName);
    expect(back.workers).toHaveLength(3);
    expect(back.workers[0].toolTier).toBe(2);
    expect(back.workers[0].certs.awareness).toBe(Infinity);
  });

  it("rejects garbage codes", () => {
    expect(importSave("not a save code")).toBeNull();
    expect(importSave("")).toBeNull();
    expect(importSave("aGVsbG8gd29ybGQ=")).toBeNull(); // valid base64, not a save
  });
});

describe("v0.10 loyalty distress rule", () => {
  // An idle firm: no projects, so no wages move — only interest and the
  // daily loyalty drift touch the state.
  const idleFirm = (cash: number) => {
    const s = fresh();
    s.projects = [];
    s.cash = cash;
    for (const w of s.workers) if (!w.isPlayer) w.loyalty = 50;
    return s;
  };

  it("holds steady through ordinary negative cash (progress-billing lag)", () => {
    const s = idleFirm(-1000);
    expect(creditLimitFor(s.reputation)).toBeGreaterThanOrEqual(4000);
    advance(s, daysToMinutes(5));
    for (const w of s.workers) if (!w.isPlayer) expect(w.loyalty).toBe(50);
    expect(s.workers).toHaveLength(3); // nobody walked
  });

  it("drains only when the firm is past half its credit line", () => {
    const s = idleFirm(0);
    s.cash = -0.9 * creditLimitFor(s.reputation);
    advance(s, daysToMinutes(3));
    for (const w of s.workers) if (!w.isPlayer) expect(w.loyalty).toBeLessThan(50);
    expect(s.bankruptcies ?? 0).toBe(0); // distressed, not bankrupt
    expect(s.workers).toHaveLength(3); // worn down, not gone
  });
});

describe("bidding and saves", () => {
  it("can't bid while a project is running", () => {
    const s = fresh();
    expect(submitBid(s, s.tenders[0].id, "fair").ok).toBe(false);
  });

  it("survives a save and load, including never-expiring certs", () => {
    const s = fresh();
    const back = deserialize(serialize(s))!;
    expect(back.workers[0].certs.awareness).toBe(Infinity);
    expect(back.cash).toBe(s.cash);
  });
});

describe("v0.10.1 inspection timing", () => {
  it("inspects a small gig the same day", () => {
    const s = newGame({ playerName: "Jay", companyName: "Test Co", trait: "safetyMinded", seed: 11, careerStart: true });
    const gig = s.tenders[0];
    expect(acceptGig(s, gig.id).ok).toBe(true);
    const p = projectsOf(s)[0];
    p.framed = p.totalSqFt;
    advance(s, 300); // 5 game hours: the same-day visit (due +3h) resolves
    expect(inspectedFramedOf(p) > 0 || (p.inspectionsFailed ?? 0) > 0).toBe(true);
  });

  it("books a big project for the next shift, not the same afternoon", () => {
    const s = fresh(11); // starter project is 2,400 sq ft
    const p = projectsOf(s)[0];
    p.framed = p.totalSqFt;
    advance(s, 300);
    expect(p.inspectionDueAt).toBeDefined();
    expect(inspectedFramedOf(p)).toBe(0);
    expect(p.inspectionsFailed ?? 0).toBe(0);
    advance(s, daysToMinutes(2)); // by the next shift it has resolved
    expect(inspectedFramedOf(p) > 0 || (p.inspectionsFailed ?? 0) > 0).toBe(true);
  });
});

describe("v1.0 the living city: plots", () => {
  it("generates deterministic plots with fields inside their enums", () => {
    expect(generatePlot(createRng(99), "commercial")).toEqual(generatePlot(createRng(99), "commercial"));
    const soils = ["clay", "sand", "till", "silt"];
    const beds = ["none", "deep", "shallow"];
    const uses = ["greenfield", "farmland", "demolished", "gasStation"];
    const slopes = ["flat", "gentle", "steep"];
    let gasStations = 0;
    for (let seed = 0; seed < 300; seed++) {
      const p = generatePlot(createRng(seed), seed % 2 ? "residential" : "commercial");
      expect(soils).toContain(p.soil);
      expect(beds).toContain(p.bedrock);
      expect(uses).toContain(p.pastUse);
      expect(slopes).toContain(p.slope);
      expect(p.protectedTrees).toBeLessThanOrEqual(p.trees);
      if (p.trees === 0) expect(p.protectedTrees).toBe(0);
      expect(p.investigated).toBe(false);
      if (p.pastUse === "gasStation") gasStations++;
    }
    // ~8% of 300: present, but rare.
    expect(gasStations).toBeGreaterThan(0);
    expect(gasStations).toBeLessThan(60);
  });

  it("prices difficult ground into the estimate factor", () => {
    const clean: Plot = {
      seed: 1, slope: "flat", trees: 0, protectedTrees: 0, soil: "till",
      bedrock: "none", water: "low", pastUse: "greenfield", servicesRisk: false, investigated: false,
    };
    expect(plotCostFactor(clean)).toBe(1);
    expect(plotCostFactor(undefined)).toBe(1);
    const nasty: Plot = { ...clean, slope: "steep", bedrock: "shallow", water: "high", pastUse: "gasStation", protectedTrees: 2 };
    // 1 + 0.06 steep + 0.05 shallow rock + 0.04 high water + 0.07 gas station + 2 x 0.01 protected trees
    expect(plotCostFactor(nasty)).toBeCloseTo(1.24, 10);
  });

  it("every tender sits on a plot", () => {
    const s = fresh();
    const tenders = generateTenders(s, createRng(3), 10);
    expect(tenders).toHaveLength(10);
    for (const t of tenders) expect(t.plot).toBeDefined();
  });

  it("investigation costs $350, reveals the plot, and can't repeat", () => {
    const s = fresh();
    const t = s.tenders.find((x) => x.plot)!;
    const before = s.cash;
    expect(investigatePlot(s, t.id).ok).toBe(true);
    expect(s.cash).toBe(before - 350);
    expect(t.plot!.investigated).toBe(true);
    expect(investigatePlot(s, t.id).ok).toBe(false);
    expect(s.cash).toBe(before - 350);
  });
});

describe("v1.0 excavation", () => {
  const digTender = (sqft = 6000): Tender => ({
    id: 999,
    name: "Clinic rooms, Testsite",
    kind: "commercial",
    totalSqFt: sqft,
    ceilingShare: 0.3,
    estimatedCost: estimateCost(sqft),
    quirk: SITE_QUIRKS[0],
    gcId: "harbourline",
    gcName: "Harbourline Construction",
    plot: generatePlot(createRng(5), "commercial"),
  });

  it("gates framing on excavation for mid commercial, and digging unblocks it", () => {
    const s = fresh();
    const p = projectFromTender(s, digTender(), 20000);
    expect(p.requiresDig).toBe(true);
    expect(dugOf(p)).toBe(0);
    s.projects = [p];
    s.lumberFloor = 30;
    s.boardsFloor = 500;
    s.time = 7 * 60;
    const [player, apprentice, labourer] = s.workers;
    player.task = "frameWalls";
    apprentice.task = "frameWalls";
    labourer.task = "idle";
    advance(s, 2 * 60);
    expect(framedOf(p)).toBe(0); // nothing frames on an undug site
    player.task = "excavate";
    apprentice.task = "excavate";
    labourer.task = "excavate";
    advance(s, 2 * 60);
    expect(dugOf(p)).toBeGreaterThan(0);
    const dug = dugOf(p);
    player.task = "frameWalls";
    apprentice.task = "frameWalls";
    labourer.task = "idle";
    advance(s, 2 * 60);
    expect(framedOf(p)).toBeGreaterThan(0);
    expect(framedOf(p)).toBeLessThanOrEqual(dug + 1e-9); // and never past the hole
  });

  it("counts excavation as a fifth phase for dig projects only", () => {
    const s = fresh();
    const p = projectFromTender(s, digTender(), 20000);
    p.dug = p.totalSqFt * 0.5;
    p.framed = p.totalSqFt * 0.5;
    p.insulated = 0;
    p.hungWalls = 0;
    p.hungCeilings = 0;
    p.taped = 0;
    expect(projectCompletion(p)).toBeCloseTo(0.2, 6); // (0.5 + 0.5) / 5
  });

  it("leaves residential work untouched: no dig, dug reads as full", () => {
    const s = fresh();
    const p = projectsOf(s)[0]; // 2,400 sq ft residential starter
    expect(p.requiresDig).toBeFalsy();
    expect(dugOf(p)).toBe(p.totalSqFt);
  });
});

describe("v1.0 city needs and the map", () => {
  it("a completion stands as a building and lifts housing", () => {
    const s = fresh(3);
    const city = cityOf(s);
    const housingBefore = city.housing;
    const popBefore = city.population;
    const p = projectsOf(s)[0];
    p.framed = p.totalSqFt;
    p.insulated = p.totalSqFt;
    p.inspectedFramed = p.totalSqFt;
    p.hungWalls = p.totalSqFt * (1 - p.ceilingShare);
    p.hungCeilings = p.totalSqFt * p.ceilingShare;
    p.inspectedHung = p.totalSqFt;
    p.taped = p.totalSqFt - 1;
    s.workers[0].task = "tape";
    s.time = 7 * 60;
    advance(s, 60);
    expect(p.completed).toBe(true);
    expect(city.buildings).toHaveLength(1);
    expect(city.buildings[0].name).toBe(p.name);
    expect(city.housing).toBe(Math.min(100, housingBefore + 4));
    expect(city.population).toBeGreaterThan(popBefore);
  });

  it("the city tab renders the isometric map with the new building on it", () => {
    const s = fresh(3);
    const city = cityOf(s);
    city.buildings.push({ name: "Basement finish, Riverside", kind: "residential", sqFt: 2400, day: 3 });
    const html = renderGame(s, "city", null);
    expect(html).toContain("<svg");
    expect(html).toContain("New Halston");
    expect(html).toContain("Basement finish, Riverside");
  });
});

describe("insulation behaviour (v1.0.1)", () => {
  it("rises when framed area exists and the worker is on site", () => {
    const s = fresh();
    const p = projectsOf(s)[0];
    p.framed = p.totalSqFt / 2;
    p.insulated = 0;
    assignTask(s, s.workers[2].id, "insulate");
    advance(s, 120);
    expect(insulatedOf(p)).toBeGreaterThan(0);
  });

  it("stalls completely while the worker is away at training", () => {
    const s = fresh();
    const p = projectsOf(s)[0];
    p.framed = p.totalSqFt / 2;
    p.insulated = 0;
    const w = s.workers[2];
    assignTask(s, w.id, "insulate");
    w.trainingUntil = s.time + 60 * 24;
    advance(s, 120);
    expect(insulatedOf(p)).toBe(0);
  });

  it("cannot outrun framing", () => {
    const s = fresh();
    const p = projectsOf(s)[0];
    p.framed = 0;
    p.insulated = 0;
    for (const x of s.workers) assignTask(s, x.id, "idle");
    assignTask(s, s.workers[2].id, "insulate");
    advance(s, 120);
    expect(insulatedOf(p)).toBe(0);
  });

  it("site card explains a training stall and an insulation catch-up stall", () => {
    const s = fresh();
    const p = projectsOf(s)[0];
    p.framed = p.totalSqFt / 2;
    p.insulated = p.totalSqFt / 2;
    const w = s.workers[2];
    assignTask(s, w.id, "insulate");
    w.trainingUntil = s.time + 60 * 24;
    const html = renderGame(s, "site", null);
    expect(html).toContain("away at training");
    expect(html).toContain("Insulation waits on framing");
  });
});

describe("v1.1 liability & integrity", () => {
  /**
   * Force an incident: put the apprentice on ceiling work with a
   * long-expired card and total exhaustion (multiplier ≈ ×98/hour),
   * then scan rng states until the roll lands. Returns true when an
   * incident has fired.
   */
  const forceIncident = (s: ReturnType<typeof fresh>): boolean => {
    const w = s.workers.find((x) => x.role === "apprentice")!;
    w.certs.workingAtHeights = 1; // expired from day 1
    w.task = "hangCeilings";
    const before = s.totals?.incidents ?? 0;
    for (let i = 0; i < 6000 && (s.totals?.incidents ?? 0) === before; i++) {
      s.rngState = 90000 + i * 613;
      w.fatigue = 100;
      advance(s, 15);
    }
    return (s.totals?.incidents ?? 0) > before;
  };

  it("risk rises when a worker is injured (+10 injury, +6 stop-work)", () => {
    const s = fresh();
    expect(riskOf(s)).toBe(0);
    expect(forceIncident(s)).toBe(true);
    expect(riskOf(s)).toBeGreaterThanOrEqual(16);
  });

  it("risk decays on clean days, and faster inside a recovery program", () => {
    const s = fresh();
    s.projects = []; // idle firm: no wages, no incidents, no cert creep
    for (const w of s.workers) w.task = "idle";
    s.lastOverheadDay = dayOf(s.time); // pin day 1's gate: count only day changes
    s.riskScore = 20;
    advance(s, daysToMinutes(3));
    expect(riskOf(s)).toBeCloseTo(18.5, 5); // −0.5/day × 3
    s.recoveryUntil = s.time + daysToMinutes(10);
    advance(s, daysToMinutes(2));
    expect(riskOf(s)).toBeCloseTo(15.5, 5); // −1.5/day × 2
  });

  it("charges the premium once per 30 days at the clean rate", () => {
    const s = fresh();
    s.projects = [];
    for (const w of s.workers) w.task = "idle";
    // v1.3: the monthly owner draw also lands on day 30; pin it so
    // this test counts the premium alone.
    personalOf(s).lastBudgetDay = 30;
    s.time = 29 * 1440 - 15; // last step of day 29
    const before = s.cash;
    advance(s, 30); // crosses into day 30
    // 2 covered workers (apprentice + labourer; player excluded) × $48 × (1 + 0/60)
    expect(before - s.cash).toBe(96);
    advance(s, daysToMinutes(1)); // day 31: no second charge
    expect(before - s.cash).toBe(96);
    expect(s.lastPremiumDay).toBe(30);
  });

  it("scales the premium with the claims record", () => {
    const s = fresh();
    s.projects = [];
    for (const w of s.workers) w.task = "idle";
    personalOf(s).lastBudgetDay = 30; // v1.3: pin the day-30 owner draw
    s.riskScore = 60;
    // Pin "yesterday's incident" so the day-29 gate's decay can't move
    // the score before the day-30 premium is computed.
    s.lastIncidentTime = 27 * 1440;
    s.time = 29 * 1440 - 15;
    const before = s.cash;
    advance(s, 30);
    // 2 × $48 × (1 + 60/60) = $192
    expect(before - s.cash).toBe(192);
  });

  it("investigation: stops the site, charges the foreman, dings the GC, starts recovery", () => {
    const s = fresh();
    s.cash = 1e6;
    s.gcRep = { harbourline: 10, mapleCity: 10, trueNorth: 10, cornerstone: 10 };
    s.reputation = 10;
    expect(hire(s, "foreman").ok).toBe(true);
    const foreman = s.workers[s.workers.length - 1];
    const p = projectsOf(s)[0];
    expect(assignProject(s, foreman.id, p.id).ok).toBe(true);
    foreman.task = "idle";
    s.riskScore = 60; // one more injury: 60 + 16 = 76 ≥ 65
    expect(forceIncident(s)).toBe(true);
    expect(s.log.some((l) => l.title === "Ministry investigation")).toBe(true);
    expect(s.riskScore).toBe(45); // post-investigation reset point
    expect(foreman.chargedUntil).toBeGreaterThan(s.time);
    expect(isAvailable(foreman, s.time)).toBe(false);
    expect(p.stopWorkUntil).toBeGreaterThan(s.time);
    expect(s.recoveryUntil).toBeGreaterThan(s.time);
    expect(s.unlockedCards).toContain("liability");
    // Incident -2 and investigation -3 on the awarding GC; no termination.
    expect(gcRepOf(s, "cornerstone")).toBeLessThanOrEqual(5);
    expect(gcRepOf(s, "cornerstone")).toBeGreaterThan(0);
    expect(projectsOf(s)).toContain(p);
    expect(s.history?.some((e) => /Ministry investigation/.test(e.text) && /charged/.test(e.text))).toBe(true);

    // Cooldown: even at extreme risk there is no second investigation
    // within 60 days.
    advance(s, daysToMinutes(11)); // the injured worker returns
    s.riskScore = 90;
    expect(forceIncident(s)).toBe(true);
    expect(s.log.filter((l) => l.title === "Ministry investigation")).toHaveLength(1);
    expect(s.lastInvestigationDay).not.toBe(dayOf(s.time));
  });

  it("recovery program cuts the incident multiplier by 40%", () => {
    const s = fresh();
    const w = s.workers[1];
    w.task = "hangCeilings";
    const base = incidentMult(s, w, 1);
    expect(base).toBeGreaterThan(0);
    s.recoveryUntil = s.time + daysToMinutes(14);
    expect(incidentMult(s, w, 1)).toBeCloseTo(base * 0.6, 10);
  });

  it("bribe: paying moves the inspection, costs $300, raises risk, arms discovery", () => {
    const s = fresh();
    const p = projectsOf(s)[0];
    p.inspectionDueAt = s.time + 5000;
    s.pendingChoice = {
      id: "bribe",
      title: "A quiet word",
      body: "...",
      options: [
        { id: "refuse", label: "Refuse — we wait our turn" },
        { id: "pay", label: "Pay the $300" },
      ],
    };
    const before = s.cash;
    expect(resolveChoice(s, "bribe", "pay").ok).toBe(true);
    expect(s.cash).toBe(before - 300);
    expect(riskOf(s)).toBe(15);
    expect(p.inspectionDueAt).toBe(s.time);
    expect(s.bribeRiskDay).toBe(dayOf(s.time));
    expect(s.pendingChoice).toBeNull();
  });

  it("bribe: refusing clears the choice and costs nothing", () => {
    const s = fresh();
    s.pendingChoice = {
      id: "bribe",
      title: "A quiet word",
      body: "...",
      options: [
        { id: "refuse", label: "Refuse — we wait our turn" },
        { id: "pay", label: "Pay the $300" },
      ],
    };
    const before = s.cash;
    expect(resolveChoice(s, "bribe", "refuse").ok).toBe(true);
    expect(s.cash).toBe(before);
    expect(riskOf(s)).toBe(0);
    expect(s.pendingChoice).toBeNull();
    expect(resolveChoice(s, "bribe", "refuse").ok).toBe(false); // nothing waiting
    expect(resolveChoice(s, "bribe", "bogus").ok).toBe(false);
  });

  it("dumping: proper costs $450; dumping is free, risky, and traceable", () => {
    const mk = () => {
      const s = fresh();
      s.pendingChoice = {
        id: "dumping",
        title: "Excess soil",
        body: "...",
        options: [
          { id: "proper", label: "Pay $450 — dispose of it properly" },
          { id: "dump", label: "Dump it in the lot — free" },
        ],
        projectId: "p1",
      };
      return s;
    };
    const proper = mk();
    expect(resolveChoice(proper, "dumping", "proper").ok).toBe(true);
    expect(proper.cash).toBe(6000 - 450);
    expect(proper.dumpRiskDay).toBeUndefined();
    expect(riskOf(proper)).toBe(0);

    const dumped = mk();
    expect(resolveChoice(dumped, "dumping", "dump").ok).toBe(true);
    expect(dumped.cash).toBe(6000);
    expect(riskOf(dumped)).toBe(12);
    expect(dumped.dumpRiskDay).toBe(dayOf(dumped.time));
    expect(dumped.dumpProjectId).toBe("p1");
  });

  it("shortcut: accepting banks $600, raises risk, and marks the project", () => {
    const s = fresh();
    const p = projectsOf(s)[0];
    s.pendingChoice = {
      id: "shortcut",
      title: "The undocumented shortcut",
      body: "...",
      options: [
        { id: "refuse", label: "Refuse — document everything" },
        { id: "accept", label: "Accept — save the $600" },
      ],
      projectId: p.id,
    };
    expect(resolveChoice(s, "shortcut", "accept").ok).toBe(true);
    expect(s.cash).toBe(6000 + 600);
    expect(riskOf(s)).toBe(10);
    expect(p.shortcut).toBe(true);
  });

  it("sabotage hits a chased mid-flight project once, damaging property only", () => {
    const s = fresh(13);
    s.cash = 1e6;
    const tender: Tender = {
      id: 555,
      name: "Office floor reno, Testsite",
      kind: "commercial",
      totalSqFt: 3000,
      ceilingShare: 0.3,
      estimatedCost: estimateCost(3000),
      quirk: SITE_QUIRKS[0],
      gcId: "harbourline",
      gcName: "Harbourline Construction",
      rivalPressure: 0.15,
    };
    const p = projectFromTender(s, tender, 12000);
    p.framed = p.totalSqFt * 0.5;
    p.insulated = p.totalSqFt * 0.5; // completion 0.25 — inside the window
    s.projects = [p];
    for (const w of s.workers) w.task = "idle";
    let hit = false;
    for (let i = 0; i < 400 && !hit; i++) {
      // Keep the job mid-flight (change orders grow the scope) and
      // answer any integrity choice the clean way so generation
      // isn't blocked while one waits.
      p.framed = p.totalSqFt * 0.5;
      p.insulated = p.totalSqFt * 0.5;
      if (s.pendingChoice) resolveChoice(s, s.pendingChoice.id, s.pendingChoice.options[0].id);
      s.rngState = 777000 + i * 104729;
      advance(s, daysToMinutes(1));
      hit = p.sabotaged === true;
    }
    expect(hit).toBe(true);
    expect(p.stopWorkUntil).toBeGreaterThan(s.time - daysToMinutes(1));
    // Property and schedule only: nobody was hurt, ever.
    expect(s.totals?.incidents ?? 0).toBe(0);
    expect(s.workers.every((w) => w.injuredUntil === undefined)).toBe(true);
    expect(s.history?.some((e) => /Sabotage at/.test(e.text))).toBe(true);
  });

  it("renders a pending choice on the site tab with its option buttons", () => {
    const s = fresh();
    s.pendingChoice = {
      id: "bribe",
      title: "A quiet word",
      body: "For $300, your re-inspection could move up.",
      options: [
        { id: "refuse", label: "Refuse — we wait our turn" },
        { id: "pay", label: "Pay the $300" },
      ],
    };
    const html = renderGame(s, "site", null);
    expect(html).toContain("A quiet word");
    expect(html).toContain('data-action="choice"');
    expect(html).toContain("Pay the $300");
  });

  it("shows qualitative scrutiny on the record tab once risk is elevated", () => {
    const s = fresh();
    expect(renderGame(s, "record", null)).not.toContain("Scrutiny");
    s.riskScore = 30;
    expect(renderGame(s, "record", null)).toContain("Elevated");
    s.riskScore = 60;
    expect(renderGame(s, "record", null)).toContain("High");
    s.riskScore = 80;
    expect(renderGame(s, "record", null)).toContain("Severe");
  });

  it("has the liability learning card with real Ontario detail", () => {
    const card = cardById("liability");
    expect(card).toBeDefined();
    expect(card!.realWorld).toMatch(/Occupational Health and Safety Act/);
    expect(card!.realWorld).toMatch(/WSIB/);
    expect(card!.realWorld).toMatch(/experience-rated/);
  });
});

describe("v1.2 the live shift", () => {
  it("scores strikes: dead centre perfect, edges worthless", () => {
    expect(strikeScore(50)).toBe(100);
    expect(strikeScore(47)).toBe(94);
    expect(strikeScore(44)).toBe(88);
    expect(strikeScore(40)).toBe(48);
    expect(strikeScore(30)).toBe(18);
    expect(strikeScore(0)).toBe(0);
    expect(strikeScore(100)).toBe(0);
    expect(strikeScore(40)).toBeGreaterThan(strikeScore(30));
  });

  it("grades rounds in bands", () => {
    expect(roundScore([50, 50, 50, 50, 50])).toBe(100);
    expect(roundScore([])).toBe(0);
    expect(roundGrade(39)).toBe("Rough");
    expect(roundGrade(40)).toBe("Clean");
    expect(roundGrade(69)).toBe("Clean");
    expect(roundGrade(70)).toBe("Smooth");
    expect(roundGrade(89)).toBe("Smooth");
    expect(roundGrade(90)).toBe("Glass");
  });

  it("starts a shift with safe + flow + the first applicable work objective", () => {
    const s = fresh();
    expect(startLiveShift(s).ok).toBe(true);
    const live = s.liveShift!;
    expect(live.flow).toBe(30);
    expect(live.objectives.map((o) => o.kind)).toEqual(["safe", "flow", "frame"]);
    expect(live.objectives[2].target).toBe(800); // min(800, 2,400 sq ft starter)
    expect(startLiveShift(s).ok).toBe(false); // already running
  });

  it("refuses to start without an active project", () => {
    const s = fresh();
    s.projects = [];
    expect(startLiveShift(s).ok).toBe(false);
  });

  it("chooseTalk sets the talk once; the quality talk flags the project", () => {
    const s = fresh();
    startLiveShift(s);
    expect(chooseTalk(s, "nonsense").ok).toBe(false);
    expect(chooseTalk(s, "quality").ok).toBe(true);
    expect(s.liveShift!.talkId).toBe("quality");
    // v1.52.2 QA adaptation: the quality flag lands at settlement
    // after a real shift, not free at the talk.
    expect(projectsOf(s)[0].liveQuality).toBeUndefined();
    expect(chooseTalk(s, "safety").ok).toBe(false); // one talk per shift
  });

  it("production talk lifts field output against a no-talk twin", () => {
    const plain = fresh(11);
    const boosted = fresh(11);
    startLiveShift(plain);
    startLiveShift(boosted);
    chooseTalk(boosted, "production");
    plain.time = 7 * 60;
    boosted.time = 7 * 60;
    advance(plain, 30);
    advance(boosted, 30);
    expect(framedOf(projectsOf(boosted)[0])).toBeGreaterThan(framedOf(projectsOf(plain)[0]));
  });

  it("safety talk cuts the incident multiplier by 35% on the focused project", () => {
    const plain = fresh(11);
    const talked = fresh(11);
    startLiveShift(plain);
    startLiveShift(talked);
    chooseTalk(talked, "safety");
    const a = incidentMult(plain, plain.workers[1], 1);
    const b = incidentMult(talked, talked.workers[1], 1);
    expect(b).toBeCloseTo(a * 0.65, 10);
  });

  it("flow rises while the crew makes progress, and peak tracks it", () => {
    const s = fresh();
    s.time = 7 * 60;
    startLiveShift(s);
    chooseTalk(s, "production");
    advance(s, 60);
    expect(s.liveShift!.flow).toBeGreaterThan(30);
    expect(s.liveShift!.flowPeak).toBeGreaterThanOrEqual(s.liveShift!.flow);
  });

  it("the frame objective latches once the target area is framed", () => {
    const s = fresh();
    startLiveShift(s);
    const p = projectsOf(s)[0];
    p.framed = s.liveShift!.snapshot.framed + 800;
    advance(s, 15);
    expect(s.liveShift!.objectives.find((o) => o.kind === "frame")!.done).toBe(true);
  });

  it("prompts stream after the talk and expire into their default at a flow cost", () => {
    const s = fresh();
    for (const w of s.workers) w.task = "idle"; // no progress: flow moves only via the prompt
    startLiveShift(s);
    chooseTalk(s, "production");
    s.liveShift!.nextPromptAt = s.time;
    advance(s, 15);
    const prompt = s.liveShift!.prompt;
    expect(prompt).not.toBeNull();
    expect(prompt!.id).toBe(LIVE_PROMPTS[0].id); // templates cycle in order
    advance(s, 60); // past the 45-minute expiry
    expect(s.liveShift!.prompt).toBeNull();
    // Delivery default (sign) is +5 flow; the timeout penalty is −10.
    expect(s.liveShift!.flow).toBe(25);
  });

  it("resolving the overtime prompt pays the crew and lifts flow", () => {
    const s = fresh();
    startLiveShift(s);
    chooseTalk(s, "safety");
    const t = LIVE_PROMPTS.find((x) => x.id === "overtime")!;
    s.liveShift!.prompt = { id: t.id, title: t.title, body: t.body, options: t.options, expiresAt: s.time + 45 };
    const cash = s.cash;
    expect(resolveLivePrompt(s, "approve").ok).toBe(true);
    expect(s.cash).toBe(cash - 120);
    expect(s.liveShift!.flow).toBe(42); // 30 + 12
    expect(s.liveShift!.prompt).toBeNull();
    expect(resolveLivePrompt(s, "approve").ok).toBe(false); // nothing waiting
    expect(resolveLivePrompt(s, "bogus").ok).toBe(false);
  });

  it("mini-game: a perfect round tapes by hand and marks the job hands-on", () => {
    const s = fresh();
    const p = projectsOf(s)[0];
    p.inspectedHung = p.totalSqFt;
    p.taped = 0;
    startLiveShift(s);
    expect(playMiniGameRound(s, [50, 50, 50, 50, 50]).ok).toBe(true);
    expect(p.taped).toBe(320); // min(gap 2,400, 120 + 100×2)
    expect(p.handsOn).toBe(true);
    expect(s.liveShift!.mgRounds).toBe(1);
    expect(s.liveShift!.mgBest).toBe(100);
  });

  it("mini-game: a rough round tapes less, is not hands-on, and rounds cap at three", () => {
    const s = fresh();
    const p = projectsOf(s)[0];
    p.inspectedHung = p.totalSqFt;
    p.taped = 0;
    expect(playMiniGameRound(s, [50, 50, 50, 50, 50]).ok).toBe(false); // no live shift yet
    startLiveShift(s);
    expect(playMiniGameRound(s, [0, 0, 0, 0, 0]).ok).toBe(true);
    expect(p.taped).toBe(120); // 120 + 0×2
    expect(p.handsOn).toBeFalsy();
    expect(playMiniGameRound(s, [50, 50, 50, 50, 50]).ok).toBe(true);
    expect(playMiniGameRound(s, [50, 50, 50, 50, 50]).ok).toBe(true);
    expect(playMiniGameRound(s, [50, 50, 50, 50, 50]).ok).toBe(false); // cap
  });

  it("mini-game refuses when too little inspected board is waiting", () => {
    const s = fresh();
    const p = projectsOf(s)[0];
    p.inspectedHung = 50;
    p.taped = 0;
    startLiveShift(s);
    expect(playMiniGameRound(s, [50, 50, 50, 50, 50]).ok).toBe(false);
  });

  it("finish level 5 is awarded only to hands-on work", () => {
    const drive = (handsOn: boolean) => {
      const s = fresh(3);
      const p = projectsOf(s)[0];
      s.workers[0].xp.qualityControl = xpForLevel(50); // raw roll always reaches 5
      p.framed = p.totalSqFt;
      p.insulated = p.totalSqFt;
      p.inspectedFramed = p.totalSqFt;
      p.hungWalls = p.totalSqFt * (1 - p.ceilingShare);
      p.hungCeilings = p.totalSqFt * p.ceilingShare;
      p.inspectedHung = p.totalSqFt;
      p.taped = p.totalSqFt - 1;
      if (handsOn) p.handsOn = true;
      s.workers[0].task = "tape";
      s.time = 7 * 60;
      advance(s, 60);
      expect(p.completed).toBe(true);
      return { s, p };
    };
    expect(drive(false).p.finishLevel).toBe(4); // capped without hands-on
    const earned = drive(true);
    expect(earned.p.finishLevel).toBe(5);
    expect(earned.s.log.some((l) => l.body.includes("glass-smooth, done by hand"))).toBe(true); // v1.17 unlock log may top the list
  });

  it("endLiveShift pays per objective, scores safety at the end, and clears", () => {
    const s = fresh();
    startLiveShift(s);
    s.liveShift!.startedAt = s.time - 61; // v1.52.1: safety scores over a real stretch
    s.liveShift!.objectives.find((o) => o.kind === "flow")!.done = true;
    const cash = s.cash;
    expect(endLiveShift(s).ok).toBe(true);
    expect(s.liveShift).toBeNull();
    // Flow done + safe held (no incidents) = 2 × $150; frame open, so no sweep bonus.
    expect(s.cash).toBe(cash + 300);
    expect(endLiveShift(s).ok).toBe(false);
  });

  it("endLiveShift pays the GC bonus on a clean sweep", () => {
    const s = fresh();
    startLiveShift(s);
    for (const o of s.liveShift!.objectives) o.done = true;
    const before = gcRepOf(s, "cornerstone");
    endLiveShift(s);
    expect(gcRepOf(s, "cornerstone")).toBe(before + 1);
  });

  it("site tab offers the shift; the live view replaces the tabs while it runs", () => {
    const s = fresh();
    expect(renderGame(s, "site", null)).toContain("Start Live Shift");
    startLiveShift(s);
    const html = renderGame(s, "site", null);
    expect(html).toContain("Toolbox talk");
    expect(html).toContain("Shift objectives");
    expect(html).not.toContain('data-action="tab"');
    chooseTalk(s, "production");
    expect(renderGame(s, "crew", null)).toContain("End shift"); // tab arg ignored mid-shift
  });
});

describe("v1.3 trades life", () => {
  /** An idle firm at the last step of day 29, one advance from the
   * day-30 monthly machinery (premium + budget). */
  const idleToDay30 = () => {
    const s = fresh();
    s.projects = [];
    for (const w of s.workers) w.task = "idle";
    s.time = 29 * 1440 - 15;
    return s;
  };

  it("monthly budget: the draw moves, the bills land, the note is kept", () => {
    const s = idleToDay30();
    advance(s, 30); // crosses into day 30
    // Company: premium $96 (2 covered × $48) + the $3,200 draw.
    expect(s.cash).toBe(6000 - 96 - 3200);
    // Personal: $800 start + $3,200 draw − ($1,100 rent + $550 food + $350 standard).
    expect(personalOf(s).cash).toBe(2000);
    expect(personalOf(s).lastBudgetDay).toBe(30);
    expect(s.lastBudgetNote).toContain("drew $3,200");
    expect(s.log.some((l) => l.title === "Paycheque & bills")).toBe(true);
  });

  it("lifestyle creep arrives at reputation 16 and bills at the creep rate next month", () => {
    const s = idleToDay30();
    s.reputation = 16;
    advance(s, 30);
    expect(personalOf(s).lifestyle).toBe("creep");
    expect(personalOf(s).cash).toBe(2000); // this month still billed standard
    expect(s.log.some((l) => l.title === "Lifestyle creep")).toBe(true);
    advance(s, daysToMinutes(30)); // to the day-60 budget
    // $2,000 + $3,200 − ($1,100 + $550 + $1,100 creep)
    expect(personalOf(s).cash).toBe(2450);
  });

  it("the lean lock prevents creep at any reputation", () => {
    const s = idleToDay30();
    expect(setLifestyle(s, "lean").ok).toBe(true);
    expect(personalOf(s).leanLock).toBe(true);
    s.reputation = 20;
    advance(s, 30);
    expect(personalOf(s).lifestyle).toBe("lean");
    // $800 + $3,200 − ($1,100 + $550 + $0 lean)
    expect(personalOf(s).cash).toBe(2350);
    expect(setLifestyle(s, "bogus").ok).toBe(false);
  });

  it("personal debt stress: interest lands and the worry wears", () => {
    const s = idleToDay30();
    personalOf(s).cash = -5000;
    s.bodyWear = 10;
    advance(s, 30);
    // Both gates are rest days (−2 wear each); day 30: −5,000 + 3,200
    // − 2,000 = −3,800, then interest round(3,800 × 0.02) = 76 and
    // the money-stress +6: wear 10 − 2 − 2 + 6 = 12.
    expect(personalOf(s).cash).toBe(-3876);
    expect(bodyOf(s)).toBe(12);
  });

  it("truck purchases draw on the right wallet in both stages", () => {
    const s = fresh(); // owner stage: personal pocket
    expect(buyTruck(s, 1).ok).toBe(false); // $800 personal < $3,500
    personalOf(s).cash = 5000;
    expect(buyTruck(s, 1).ok).toBe(true);
    expect(personalOf(s).cash).toBe(1500);
    expect(truckOf(s)).toEqual({ tier: 1, condition: 70 }); // a beater is a beater
    expect(buyTruck(s, 1).ok).toBe(false); // must beat the current tier
    expect(buyTruck(s, 2).ok).toBe(false); // $1,500 < $12,000

    const p = newGame({ playerName: "Jay", companyName: "Test Co", trait: "safetyMinded", seed: 5, careerStart: true });
    expect(buyTruck(p, 1).ok).toBe(false); // $400 gig cash < $3,500
    p.cash = 4000;
    expect(buyTruck(p, 1).ok).toBe(true); // prologue: the single wallet pays
    expect(p.cash).toBe(500);
    expect(truckOf(p).tier).toBe(1);
  });

  it("truck multipliers: reliable wheels pay, a truck in the shop costs", () => {
    const s = fresh();
    expect(truckRateMult(s)).toBe(1);
    expect(truckFatigueMult(s)).toBe(1.08); // no truck: the commute grinds
    truckOf(s).tier = 2;
    expect(truckRateMult(s)).toBe(1.05);
    expect(truckFatigueMult(s)).toBe(0.85);
    s.truckDownUntil = s.time + daysToMinutes(2);
    expect(truckRateMult(s)).toBe(0.8);
  });

  it("twin states: a tier-2 truck frames more and tires less than no truck", () => {
    const twin = (tier: 0 | 2) => {
      const s = fresh(42);
      if (tier > 0) truckOf(s).tier = tier;
      const [player, apprentice, labourer] = s.workers;
      player.task = "frameWalls";
      apprentice.task = "idle";
      labourer.task = "idle";
      s.lumberFloor = 100;
      return s;
    };
    const none = twin(0);
    const reliable = twin(2);
    advance(none, 120);
    advance(reliable, 120);
    expect(framedOf(projectsOf(reliable)[0])).toBeGreaterThan(framedOf(projectsOf(none)[0]));
    expect(reliable.workers[0].fatigue).toBeLessThan(none.workers[0].fatigue);
  });

  it("twin states: a truck in the shop slows the player", () => {
    const twin = (down: boolean) => {
      const s = fresh(42);
      truckOf(s).tier = 2;
      if (down) s.truckDownUntil = s.time + daysToMinutes(2);
      const [player, apprentice, labourer] = s.workers;
      player.task = "frameWalls";
      apprentice.task = "idle";
      labourer.task = "idle";
      s.lumberFloor = 100;
      return s;
    };
    const up = twin(false);
    const down = twin(true);
    advance(up, 120);
    advance(down, 120);
    expect(framedOf(projectsOf(down)[0])).toBeLessThan(framedOf(projectsOf(up)[0]));
  });

  it("maintenance restores the truck and brings a down truck home", () => {
    const s = fresh();
    truckOf(s).tier = 1;
    truckOf(s).condition = 40;
    expect(maintainTruck(s).ok).toBe(true);
    expect(personalOf(s).cash).toBe(800 - 180);
    expect(truckOf(s).condition).toBe(100);
    expect(maintainTruck(s).ok).toBe(false); // nothing to fix
    truckOf(s).condition = 30;
    s.truckDownUntil = s.time + 5000;
    personalOf(s).cash = 800;
    expect(maintainTruck(s).ok).toBe(true);
    expect(s.truckDownUntil).toBeUndefined();
  });

  it("wear rises on worked days, decays on rest days; home moves the other way", () => {
    const worked = fresh();
    worked.playerWorkedDay = dayOf(worked.time); // day 1
    worked.lastOverheadDay = dayOf(worked.time); // pin day 1's gate
    worked.time = 23 * 60; // 23:00 on day 1
    advance(worked, 120); // the day-2 gate reads yesterday
    expect(bodyOf(worked)).toBeCloseTo(0.55);
    expect(homeOf(worked)).toBeCloseTo(68.4);

    const rested = fresh();
    rested.bodyWear = 10;
    rested.homeBalance = 50;
    rested.lastOverheadDay = dayOf(rested.time);
    rested.time = 23 * 60;
    advance(rested, 120);
    expect(bodyOf(rested)).toBe(8);
    expect(homeOf(rested)).toBe(55);
  });

  it("twin states: a wrecked body (wear 85) frames less than a fresh one", () => {
    const twin = (wear: number) => {
      const s = fresh(42);
      s.bodyWear = wear;
      const [player, apprentice, labourer] = s.workers;
      player.task = "frameWalls";
      apprentice.task = "idle";
      labourer.task = "idle";
      s.lumberFloor = 100;
      return s;
    };
    const fit = twin(0);
    const wrecked = twin(85);
    advance(fit, 120);
    advance(wrecked, 120);
    expect(framedOf(projectsOf(wrecked)[0])).toBeLessThan(framedOf(projectsOf(fit)[0]));
    // …and the injury-risk fold agrees.
    expect(incidentMult(wrecked, wrecked.workers[0], 1)).toBeGreaterThan(
      incidentMult(fit, fit.workers[0], 1),
    );
  });

  it("physio takes wear off, costs personal money, and keeps a 7-day cooldown", () => {
    const s = fresh();
    s.bodyWear = 50;
    expect(seePhysio(s).ok).toBe(true);
    expect(bodyOf(s)).toBe(34);
    expect(personalOf(s).cash).toBe(800 - 90);
    expect(seePhysio(s).ok).toBe(false); // cooldown
    s.lastPhysioDay = dayOf(s.time) - 7;
    expect(seePhysio(s).ok).toBe(true);
    expect(bodyOf(s)).toBe(18);

    const p = newGame({ playerName: "Jay", companyName: "Test Co", trait: "safetyMinded", seed: 5, careerStart: true });
    p.bodyWear = 20;
    expect(seePhysio(p).ok).toBe(true); // prologue: the single wallet pays
    expect(p.cash).toBe(400 - 90);
    expect(bodyOf(p)).toBe(4);
  });

  it("home balance drives the player's XP multiplier", () => {
    const s = fresh();
    s.homeBalance = 70;
    expect(homeXpMult(s)).toBe(1.05);
    s.homeBalance = 50;
    expect(homeXpMult(s)).toBe(1);
    s.homeBalance = 20;
    expect(homeXpMult(s)).toBe(0.92);
  });

  it("the hoist line stops stocking cold while it lasts", () => {
    const s = fresh();
    const p = projectsOf(s)[0];
    applyHoistLine(s, p);
    expect(s.hoistUntil).toBe(s.time + 120);
    expect(s.log.some((l) => l.title === "Hoist line")).toBe(true);
    const [player, apprentice, labourer] = s.workers;
    player.task = "idle";
    apprentice.task = "idle";
    labourer.task = "stockFloors";
    const boards = s.boardsFloor;
    const lumber = s.lumberFloor ?? 0;
    advance(s, 60); // 06:30–07:30: inside the hoist window, before events wake
    expect(s.boardsFloor).toBe(boards);
    expect(s.lumberFloor ?? 0).toBe(lumber);
  });

  it("the hoist line fires as a daily event on commercial sites", () => {
    const s = fresh(9);
    s.cash = 1_000_000;
    const p = projectsOf(s)[0];
    p.kind = "commercial";
    p.totalSqFt = 3000;
    p.requiresDig = false;
    p.plot = undefined;
    p.quirk = SITE_QUIRKS.find((q) => q.id === "muddy")!; // stockMult < 0.9: no rain event
    for (const w of s.workers) w.task = "idle";
    let fired = false;
    for (let i = 0; i < 300 && !fired; i++) {
      s.rngState = 1234567 + i * 104729;
      if (s.pendingChoice) resolveChoice(s, s.pendingChoice.id, s.pendingChoice.options[0].id);
      advance(s, daysToMinutes(1));
      fired = s.log.some((l) => l.title === "Hoist line");
    }
    expect(fired).toBe(true);
  });

  it("other-trade damage cuts finished board; a negotiator backcharges instead", () => {
    const s = fresh();
    const p = projectsOf(s)[0];
    p.hungWalls = 350;
    p.hungCeilings = 150;
    p.taped = 100;
    p.inspectedHung = 500;
    expect(applyOtherTradeDamage(s, p)).toBe("damaged"); // player negotiation is level 4
    expect(projectHung(p)).toBeCloseTo(380);
    expect(p.inspectedHung).toBeCloseTo(380);
    expect(s.history!.some((h) => h.fault === "employer")).toBe(true);

    const s2 = fresh();
    const p2 = projectsOf(s2)[0];
    p2.hungWalls = 350;
    p2.hungCeilings = 150;
    s2.workers[0].xp.negotiation = xpForLevel(7);
    const cash = s2.cash;
    expect(applyOtherTradeDamage(s2, p2)).toBe("backcharged");
    expect(s2.cash).toBe(cash + 180);
    expect(projectHung(p2)).toBe(500);
  });

  it("RFIs pause the job, teach supervision, and the third one earns GC rep", () => {
    const s = fresh();
    const p = projectsOf(s)[0];
    const supXp = s.workers[0].xp.supervision;
    applyRfi(s, p);
    expect(p.rfiCount).toBe(1);
    expect(p.stopWorkUntil).toBe(s.time + 240);
    expect(s.workers[0].xp.supervision).toBe(supXp + 20);
    const rep = gcRepOf(s, p.gcId!);
    applyRfi(s, p);
    applyRfi(s, p);
    expect(p.rfiCount).toBe(3);
    expect(gcRepOf(s, p.gcId!)).toBe(rep + 1);
    expect(s.log.some((l) => l.title === "Paperwork noticed")).toBe(true);
  });

  it("completion leaves a warranty callback ticking in the pool", () => {
    let found: ReturnType<typeof fresh> | undefined;
    for (let seed = 1; seed <= 40 && !found; seed++) {
      const s = fresh(seed);
      const p = projectsOf(s)[0];
      p.framed = p.totalSqFt;
      p.insulated = p.totalSqFt;
      p.hungWalls = p.totalSqFt * 0.75;
      p.hungCeilings = p.totalSqFt * 0.25;
      p.taped = p.totalSqFt;
      advance(s, 60); // past 07:00: billing only runs inside shift time
      if (p.completed && (s.callbacks?.length ?? 0) > 0) found = s;
    }
    expect(found).toBeDefined();
    const cb = found!.callbacks![0];
    expect(cb.name).toBe(projectsOf(found!)[0].name);
    expect(cb.dueDay - dayOf(found!.time)).toBeGreaterThanOrEqual(45);
    expect(cb.dueDay - dayOf(found!.time)).toBeLessThanOrEqual(90);
    expect(cb.fired).toBe(false);
  });

  it("a due callback fires as a choice carrying its GC and job name", () => {
    const s = fresh();
    s.projects = [];
    for (const w of s.workers) w.task = "idle";
    s.callbacks = [{ name: "Maple St", gcId: "cornerstone", dueDay: dayOf(s.time), fired: false }];
    let seen = false;
    for (let i = 0; i < 60 && !seen; i++) {
      s.rngState = 777000 + i * 31337;
      advance(s, daysToMinutes(1));
      seen = s.pendingChoice?.id === "callback";
    }
    expect(seen).toBe(true);
    expect(s.pendingChoice!.gcId).toBe("cornerstone");
    expect(s.pendingChoice!.refName).toBe("Maple St");
    expect(s.callbacks[0].fired).toBe(true);
  });

  it("an unfired callback expires quietly 30 days past due", () => {
    const s = fresh();
    s.projects = [];
    for (const w of s.workers) w.task = "idle";
    s.callbacks = [{ name: "Old Job", dueDay: dayOf(s.time) - 31, fired: false }];
    s.lastOverheadDay = dayOf(s.time);
    s.time = 23 * 60;
    advance(s, 120);
    expect(s.callbacks[0].fired).toBe(true);
    expect(s.pendingChoice ?? null).toBeNull();
  });

  it("callback answers: refuse costs the GC 2 rep; fixing costs $260 and can earn 1 back", () => {
    const choice = {
      id: "callback",
      title: "Warranty callback",
      body: "Nail pops.",
      options: [
        { id: "fix", label: "Fix it — $260" },
        { id: "refuse", label: "Refuse — not our problem" },
      ],
      gcId: "cornerstone" as const,
      refName: "Maple St",
    };
    const s = fresh();
    s.reputation = 10; // room for the standings to move (they clamp at 0)
    s.pendingChoice = { ...choice };
    const rep = gcRepOf(s, "cornerstone");
    const cash = s.cash;
    expect(resolveChoice(s, "callback", "refuse").ok).toBe(true);
    expect(gcRepOf(s, "cornerstone")).toBe(rep - 2);
    expect(s.cash).toBe(cash);

    let honoured = false;
    for (let seed = 1; seed <= 60 && !honoured; seed++) {
      const s2 = fresh();
      s2.reputation = 10;
      s2.pendingChoice = { ...choice };
      s2.rngState = seed * 7919 + 13;
      const c2 = s2.cash;
      const r2 = gcRepOf(s2, "cornerstone");
      expect(resolveChoice(s2, "callback", "fix").ok).toBe(true);
      expect(s2.cash).toBe(c2 - 260); // the fix always bills
      honoured = gcRepOf(s2, "cornerstone") === r2 + 1; // the goodwill is a coin flip
    }
    expect(honoured).toBe(true);
  });

  it("the economy rotates on schedule and drags supplier prices with it", () => {
    const toDay152 = (setup: (s: ReturnType<typeof fresh>) => void) => {
      const s = fresh();
      s.projects = [];
      for (const w of s.workers) w.task = "idle";
      setup(s);
      s.lastOverheadDay = 151;
      s.time = 151 * 1440; // first step lands in day 152
      advance(s, 15);
      return s;
    };
    const grown = toDay152((s) => {
      s.economy = { phase: "steady", sinceDay: 1, turns: 0 };
    });
    expect(economyOf(grown).phase).toBe("growth");
    expect(economyOf(grown).sinceDay).toBe(152);
    expect(grown.supplier.basePrice).toBeCloseTo(16 * 1.03);
    expect(grown.supplier.lumberBasePrice).toBeCloseTo(50 * 1.03);
    expect(grown.log.some((l) => l.title === "The economy turns: growth")).toBe(true);

    const steadied = toDay152((s) => {
      s.economy = { phase: "slowdown", sinceDay: 1, turns: 4 };
      s.supplier.basePrice = 20;
      s.supplier.lumberBasePrice = 60;
    });
    expect(economyOf(steadied).phase).toBe("steady");
    expect(steadied.supplier.basePrice).toBeCloseTo(19.5); // drifts toward 16
    expect(steadied.supplier.lumberBasePrice).toBeCloseTo(58.5); // drifts toward 50
  });

  it("the economy moves tender counts and bid win chances", () => {
    const s = fresh();
    expect(generateTenders(s, createRng(5), 3)).toHaveLength(3);
    economyOf(s).phase = "boom";
    expect(generateTenders(s, createRng(5), 3)).toHaveLength(4);
    economyOf(s).phase = "slowdown";
    expect(generateTenders(s, createRng(5), 3)).toHaveLength(2);

    economyOf(s).phase = "steady";
    const base = winChance(s, "fair");
    economyOf(s).phase = "boom";
    expect(winChance(s, "fair")).toBeCloseTo(base - 0.05);
    economyOf(s).phase = "slowdown";
    expect(winChance(s, "fair")).toBeCloseTo(base + 0.08);
  });

  it("union shops get a new collective agreement: wages up 3%, on a 90-day cooldown", () => {
    const s = fresh();
    s.cash = 1_000_000;
    s.projects = [];
    for (const w of s.workers) w.task = "idle";
    s.labourModel = "union";
    const labourer = s.workers.find((w) => w.role === "labourer")!;
    labourer.wagePerHour = 20;
    let fired = false;
    for (let i = 0; i < 500 && !fired; i++) {
      s.rngState = 500001 + i * 7919;
      advance(s, daysToMinutes(1));
      fired = s.log.some((l) => l.title === "New collective agreement");
    }
    expect(fired).toBe(true);
    expect(labourer.wagePerHour).toBeCloseTo(20.6);
    expect(s.lastAgreementDay).toBeDefined();
  });

  it("the organizing drive fires once in an open shop; recognizing brings the union in kindly", () => {
    const s = fresh();
    s.cash = 100_000;
    expect(hire(s, "labourer").ok).toBe(true); // 3 non-player workers now
    s.projects = [];
    for (const w of s.workers) w.task = "idle";
    const labourer = s.workers.find((w) => w.role === "labourer")!;
    const wage = labourer.wagePerHour;
    s.time = 30 * 1440 + 390; // day 31, 06:30
    s.lastOverheadDay = 30;
    let fired = false;
    for (let i = 0; i < 500 && !fired; i++) {
      s.rngState = 900001 + i * 104729;
      advance(s, daysToMinutes(1));
      fired = s.pendingChoice?.id === "organizing";
    }
    expect(fired).toBe(true);
    expect(s.organizingDone).toBe(true);
    const loyalty = labourer.loyalty ?? 70; // captured late: loyalty drifts during the scan
    expect(resolveChoice(s, "organizing", "recognize").ok).toBe(true);
    expect(labourModelOf(s)).toBe("union");
    expect(labourer.wagePerHour).toBeCloseTo(wage * 1.25);
    expect(labourer.loyalty).toBe(Math.min(100, loyalty + 6));
  });

  it("resisting the drive: sometimes it fizzles, sometimes the union is imposed", () => {
    const choice = {
      id: "organizing",
      title: "An organizing drive",
      body: "Cards are circulating.",
      options: [
        { id: "recognize", label: "Recognize the union voluntarily" },
        { id: "resist", label: "Resist the drive" },
      ],
    };
    let fizzled = false;
    let imposed = false;
    for (let seed = 1; seed <= 200 && !(fizzled && imposed); seed++) {
      const s = fresh();
      s.reputation = 10;
      s.pendingChoice = { ...choice };
      s.rngState = seed * 104729 + 7;
      const labourer = s.workers.find((w) => w.role === "labourer")!;
      const wage = labourer.wagePerHour;
      const loyalty = labourer.loyalty ?? 70;
      expect(resolveChoice(s, "organizing", "resist").ok).toBe(true);
      if (labourModelOf(s) === "union") {
        imposed = true;
        expect(s.reputation).toBe(9); // the fight cost standing
        expect(labourer.wagePerHour).toBeCloseTo(wage * 1.25);
        expect(labourer.loyalty).toBe(loyalty - 2);
      } else {
        fizzled = true;
        expect(labourer.wagePerHour).toBe(wage);
        expect(labourer.loyalty).toBe(loyalty - 4);
      }
    }
    expect(fizzled).toBe(true);
    expect(imposed).toBe(true);
  });

  it("Life tab renders the paycheque, truck, body and home cards for an owner", () => {
    const s = fresh();
    const html = renderGame(s, "life", null);
    expect(html).toContain("Off the clock");
    expect(html).toContain("$800"); // starting personal cash
    expect(html).toContain("Beater"); // first truck buy button
    expect(html).toContain("Your body");
    expect(html).toContain("Home front");
    expect(html).toContain("Steady"); // economy chip in the top bar
    expect(html).toContain('data-tab="life"');
  });

  it("Life tab renders in the prologue on the single-wallet note", () => {
    const s = newGame({ playerName: "Jay", companyName: "Test Co", trait: "safetyMinded", seed: 5, careerStart: true });
    const html = renderGame(s, "life", null);
    expect(html).toContain("One wallet for now");
    expect(html).toContain("Your body");
    expect(html).toContain("Home front");
  });
});

describe("v1.4 education, markets & ledgers", () => {
  /** Advance across the midnight that starts `day`, firing exactly
   * that day's gate (the pin keeps teleported time from firing the
   * previous day's gate too). */
  const startDay = (s: GameState, day: number): void => {
    s.time = day * 1440 - 15;
    s.lastOverheadDay = day - 1;
    advance(s, 30);
  };
  const idleFirm = (s: GameState): void => {
    s.projects = [];
    for (const w of s.workers) w.task = "idle";
  };

  it("people lazy-init with the story spine's starting opinions", () => {
    const s = fresh();
    // v1.23: the founding fathers joined the ledger.
    expect(PERSON_INFO.map((p) => p.id)).toEqual(["bev", "brent", "dana", "gord", "crowe", "venn", "thibault"]);
    expect(peopleOf(s).bev).toMatchObject({ company: "Interiors Plus", opinion: 25 });
    expect(peopleOf(s).brent).toMatchObject({ company: "QuickHang Bros", opinion: -5 });
    expect(peopleOf(s).dana).toMatchObject({ company: "Harbourline", opinion: 5 });
    expect(peopleOf(s).gord).toMatchObject({ company: "Supplier", opinion: 10 });
  });

  it("adjustOpinion clamps to ±100 and caps the ledger at 10 entries", () => {
    const s = fresh();
    expect(adjustOpinion(s, "bev", 10, "Kind words")).toBe(35);
    expect(adjustOpinion(s, "bev", -500, "Disaster")).toBe(-100);
    expect(adjustOpinion(s, "bev", 500, "Redemption")).toBe(100);
    for (let i = 0; i < 15; i++) adjustOpinion(s, "dana", 1, `Moment ${i}`);
    const entries = ledgerOf(s).dana;
    expect(entries).toHaveLength(10);
    expect(entries[0].reason).toBe("Moment 5"); // the oldest five were dropped
    expect(entries[9].reason).toBe("Moment 14");
  });

  it("NPC moves: gated to after day 60, change company, log + ledger, 120-day cooldown", () => {
    const early = fresh();
    early.time = 50 * 1440;
    expect(tryNpcMove(early, createRng(1))).toBe(false);

    let movedState: GameState | undefined;
    let movedWho = "";
    for (let seed = 1; seed < 5000 && !movedState; seed++) {
      const s = fresh();
      s.time = 99 * 1440 + 7 * 60; // dayOf is 1-based: this is day 100
      const before = JSON.parse(JSON.stringify(peopleOf(s))) as typeof s.people;
      if (tryNpcMove(s, createRng(seed))) {
        movedState = s;
        for (const who of ["brent", "dana", "gord"]) {
          if (peopleOf(s)[who].company !== before?.[who].company) movedWho = who;
        }
      }
    }
    expect(movedState).toBeDefined();
    expect(movedWho).not.toBe("");
    const person = peopleOf(movedState!)[movedWho];
    expect(person.movedDay).toBe(100);
    expect(ledgerOf(movedState!)[movedWho].some((e) => e.reason.startsWith("Moved to"))).toBe(true);
    expect(movedState!.log.some((l) => l.title.includes("has moved to"))).toBe(true);
    // Cooldown: ten days later, no seed moves that person again.
    movedState!.time = 109 * 1440 + 7 * 60; // day 110
    const company = person.company;
    for (let seed = 1; seed < 500; seed++) tryNpcMove(movedState!, createRng(seed * 7));
    expect(peopleOf(movedState!)[movedWho].company).toBe(company);
  });

  it("dana's trust adds +0.03 to Harbourline inspection pass chance — only while she's there", () => {
    const s = fresh();
    const p = projectsOf(s)[0];
    p.gcId = "harbourline";
    const base = inspectionPassChance(s, p, "closein");
    adjustOpinion(s, "dana", 35, "Earned it"); // 5 + 35 = 40
    expect(inspectionPassChance(s, p, "closein")).toBeCloseTo(Math.min(0.95, base + 0.03), 5);
    peopleOf(s).dana.company = "True North";
    expect(inspectionPassChance(s, p, "closein")).toBeCloseTo(base, 5);
  });

  it("gord's goodwill takes 3% off prices — until he retires", () => {
    const s = fresh();
    s.supplier.stock = 2000; // no scarcity in the way
    const base = boardPrice(s);
    expect(base).toBe(s.supplier.basePrice);
    adjustOpinion(s, "gord", 20, "Good years"); // 10 + 20 = 30
    expect(boardPrice(s)).toBeCloseTo(base * 0.97, 2);
    peopleOf(s).gord.company = "Retired";
    expect(boardPrice(s)).toBe(base);
  });

  it("orders feed gord's ledger: every tenth +2, a rush day −1", () => {
    const s = fresh();
    s.cash = 100000;
    for (let i = 0; i < 9; i++) expect(orderBoards(s, 5).ok).toBe(true);
    expect(peopleOf(s).gord.opinion).toBe(10);
    expect(orderBoards(s, 5).ok).toBe(true); // the tenth order
    expect(s.orderCount).toBe(10);
    expect(peopleOf(s).gord.opinion).toBe(12);
    expect(orderBoards(s, 5, { rush: true }).ok).toBe(true);
    expect(peopleOf(s).gord.opinion).toBe(11);
    expect(orderBoards(s, 5, { rush: true }).ok).toBe(true); // same day: capped
    expect(peopleOf(s).gord.opinion).toBe(11);
  });

  it("training feeds bev's ledger, at most once a week", () => {
    const s = fresh();
    const [, apprentice, labourer] = s.workers;
    // v1.52.2 QA adaptation: valid cards can't be re-bought early.
    delete apprentice.certs.whmis;
    delete labourer.certs.whmis;
    expect(train(s, apprentice.id, "whmis").ok).toBe(true);
    expect(peopleOf(s).bev.opinion).toBe(26);
    expect(train(s, labourer.id, "whmis").ok).toBe(true);
    expect(peopleOf(s).bev.opinion).toBe(26); // same week: no second point
  });

  it("bev mentors monthly at opinion ≥ 50: +25 XP to a hand's weakest field skill", () => {
    const s = fresh();
    idleFirm(s);
    peopleOf(s).bev.opinion = 60;
    const field = ["framing", "boardHanging", "taping", "insulation"] as const;
    const totalXp = (): number =>
      s.workers.filter((w) => !w.isPlayer).reduce((sum, w) => sum + field.reduce((a, f) => a + w.xp[f], 0), 0);
    const before = totalXp();
    startDay(s, 30);
    expect(totalXp()).toBe(before + 25);
    expect(s.log.some((l) => l.title === "Bev's advice")).toBe(true);
    // Below 50 she keeps her evenings.
    const s2 = fresh();
    idleFirm(s2);
    peopleOf(s2).bev.opinion = 49;
    const before2 = s2.workers.filter((w) => !w.isPlayer).reduce((sum, w) => sum + field.reduce((a, f) => a + w.xp[f], 0), 0);
    startDay(s2, 30);
    expect(s2.workers.filter((w) => !w.isPlayer).reduce((sum, w) => sum + field.reduce((a, f) => a + w.xp[f], 0), 0)).toBe(before2);
  });

  it("brent's mood moves rival pressure on every tender", () => {
    const meanPressure = (opinion: number): number => {
      const s = fresh(7);
      peopleOf(s).brent.opinion = opinion;
      const rng = createRng(1234);
      const pressures: number[] = [];
      for (let i = 0; i < 120; i++) for (const t of generateTenders(s, rng, 3)) pressures.push(t.rivalPressure ?? 0);
      return pressures.reduce((a, b) => a + b, 0) / pressures.length;
    };
    const neutral = meanPressure(-5);
    expect(meanPressure(-60)).toBeGreaterThan(neutral + 0.015);
    expect(meanPressure(30)).toBeLessThan(neutral - 0.01);
  });

  it("brent remembers bids: a pressured win sours him, a QuickHang loss pleases him", () => {
    let won = false;
    for (let i = 0; i < 500 && !won; i++) {
      const s = fresh(42);
      s.reputation = 5;
      s.gcRep = { harbourline: 5, mapleCity: 5, trueNorth: 5, cornerstone: 5 };
      const t = s.tenders[0];
      t.rivalPressure = 0.15;
      s.rngState = 5000 + i * 131;
      const res = submitBid(s, t.id, "tight");
      if (res.ok && res.message === "Contract won!") {
        won = true;
        expect(peopleOf(s).brent.opinion).toBe(-8); // −5 − 3
      }
    }
    expect(won).toBe(true);

    let lost = false;
    for (let i = 0; i < 2000 && !lost; i++) {
      const s = fresh(42);
      s.reputation = 5;
      s.gcRep = { harbourline: 5, mapleCity: 5, trueNorth: 5, cornerstone: 5 };
      s.rngState = 9000 + i * 57;
      const res = submitBid(s, s.tenders[0].id, "rich");
      if (res.ok && res.message?.includes("QuickHang")) {
        lost = true;
        expect(peopleOf(s).brent.opinion).toBe(-2); // −5 + 3
      }
    }
    expect(lost).toBe(true);
  });

  it("a Harbourline completion lands in dana's ledger", () => {
    const s = fresh(3);
    const p = projectsOf(s)[0];
    p.gcId = "harbourline";
    p.gcName = "Harbourline";
    p.framed = p.totalSqFt;
    p.insulated = p.totalSqFt;
    p.inspectedFramed = p.totalSqFt;
    p.hungWalls = p.totalSqFt * (1 - p.ceilingShare);
    p.hungCeilings = p.totalSqFt * p.ceilingShare;
    p.inspectedHung = p.totalSqFt;
    p.taped = p.totalSqFt - 1;
    s.workers[0].task = "tape";
    s.time = 7 * 60;
    advance(s, 60);
    expect(p.completed).toBe(true);
    expect(peopleOf(s).dana.opinion).toBe(9); // 5 + 4
    expect(ledgerOf(s).dana.some((e) => e.reason === "Ran a clean job for Harbourline")).toBe(true);
  });

  it("night school: enrol, progress a day at a time, grant XP, tuition scales on repeat", () => {
    const s = fresh();
    idleFirm(s);
    const player = s.workers[0];
    const cash = s.cash;
    expect(enrollCourse(s, "estimating").ok).toBe(true);
    expect(s.cash).toBe(cash - 450);
    expect(s.course).toMatchObject({ id: "estimating", daysLeft: 12 });
    expect(enrollCourse(s, "business").ok).toBe(false); // one at a time
    const xpBefore = player.xp.estimating;
    for (let day = 1; day <= 12; day++) startDay(s, day);
    expect(s.course).toBeNull();
    expect(player.xp.estimating).toBe(xpBefore + xpForLevel(4));
    expect(s.courseRepeats?.estimating).toBe(1);
    expect(s.log.some((l) => l.title === "Course complete")).toBe(true);
    expect(courseTuition(s, courseById("estimating")!)).toBe(563); // 450 × 1.25, rounded
    const cash2 = s.cash;
    expect(enrollCourse(s, "estimating").ok).toBe(true);
    expect(s.cash).toBe(cash2 - 563);
  });

  it("night school evenings add +0.2 body wear a day", () => {
    const twin = (enrolled: boolean): number => {
      const s = fresh(3);
      if (enrolled) expect(enrollCourse(s, "blueprint").ok).toBe(true);
      s.workers[0].task = "frameWalls"; // a worked day either way
      startDay(s, 1);
      return bodyOf(s);
    };
    expect(twin(true)).toBeCloseTo(twin(false) + 0.2, 5);
  });

  it("COR: safety and scrutiny blockers, fee, audit countdown, certification", () => {
    const low = fresh();
    low.workers[0].xp.safety = 0; // no foundation, no course
    const blocked = applyForCor(low);
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) expect(blocked.reason).toMatch(/Safety/);

    const dirty = fresh();
    dirty.riskScore = 40; // a record that won't survive scrutiny
    expect(riskOf(dirty)).toBeGreaterThanOrEqual(35);
    const blocked2 = applyForCor(dirty);
    expect(blocked2.ok).toBe(false);
    if (!blocked2.ok) expect(blocked2.reason).toMatch(/audit/);

    const s = fresh(); // the owner-start player has Safety 10
    idleFirm(s);
    const cash = s.cash;
    expect(applyForCor(s).ok).toBe(true);
    expect(s.cash).toBe(cash - 1200);
    expect(s.corAudit).toMatchObject({ daysLeft: 10 });
    expect(applyForCor(s).ok).toBe(false); // already auditing
    for (let day = 1; day <= 10; day++) startDay(s, day);
    expect(s.corAudit).toBeNull();
    expect(s.corCertified).toBe(true);
    expect(s.history?.some((h) => h.text.includes("COR certified"))).toBe(true);
    expect(applyForCor(s).ok).toBe(false); // already certified
  });

  it("COR gating: big tenders from True North and Harbourline require it; holders bid stronger", () => {
    const s = fresh(9);
    s.reputation = 20;
    s.gcRep = { harbourline: 20, mapleCity: 20, trueNorth: 20, cornerstone: 20 };
    const rng = createRng(99);
    let gated = 0;
    let ungatedBig = 0;
    for (let i = 0; i < 200; i++) {
      for (const t of generateTenders(s, rng, 3)) {
        if (t.kind === "commercial" && t.totalSqFt >= 15000 && (t.gcId === "trueNorth" || t.gcId === "harbourline")) {
          expect(t.requiresCor).toBe(true);
          gated++;
        } else {
          expect(t.requiresCor).toBeUndefined();
          if (t.kind === "commercial" && t.totalSqFt >= 15000) ungatedBig++;
        }
      }
    }
    expect(gated).toBeGreaterThan(0);
    expect(ungatedBig).toBeGreaterThan(0);

    const blockedState = fresh();
    blockedState.reputation = 5; // capacity for a second project, so
    blockedState.gcRep = { harbourline: 5, mapleCity: 5, trueNorth: 5, cornerstone: 5 }; // the COR gate is what speaks
    const tender = blockedState.tenders[0];
    tender.requiresCor = true;
    const res = submitBid(blockedState, tender.id, "fair");
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.reason).toBe("This GC requires COR certification.");
    const without = bidWinChance(blockedState, tender, "fair");
    blockedState.corCertified = true;
    expect(bidWinChance(blockedState, tender, "fair")).toBeCloseTo(Math.min(0.95, without + 0.04), 5);
  });

  it("specialty certs exist and speed their work: energy advisor insulates, firestopping tapes", () => {
    expect(CERTS.map((c) => c.id)).toContain("energyAdvisor");
    expect(CERTS.map((c) => c.id)).toContain("firestopping");
    expect(certById("energyAdvisor").cost).toBe(650);
    expect(certById("firestopping").cost).toBe(550);

    const run = (task: "insulate" | "tape", cert?: "energyAdvisor" | "firestopping"): GameState => {
      const s = fresh(11);
      const p = projectsOf(s)[0];
      p.framed = p.totalSqFt;
      p.inspectedFramed = p.totalSqFt;
      p.insulated = 0;
      p.hungWalls = p.totalSqFt * (1 - p.ceilingShare);
      p.hungCeilings = p.totalSqFt * p.ceilingShare;
      p.inspectedHung = p.totalSqFt;
      p.taped = 0;
      const [player, apprentice, labourer] = s.workers;
      player.task = "idle";
      labourer.task = "idle";
      apprentice.task = task;
      if (cert) apprentice.certs[cert] = Infinity;
      s.time = 7 * 60;
      advance(s, 120);
      return s;
    };
    const plainIns = projectsOf(run("insulate"))[0];
    const fastIns = projectsOf(run("insulate", "energyAdvisor"))[0];
    expect(insulatedOf(fastIns)).toBeGreaterThan(insulatedOf(plainIns));
    expect(insulatedOf(fastIns) / insulatedOf(plainIns)).toBeCloseTo(1.25, 1);
    const plainTape = projectsOf(run("tape"))[0];
    const fastTape = projectsOf(run("tape", "firestopping"))[0];
    expect(fastTape.taped).toBeGreaterThan(plainTape.taped);
    expect(fastTape.taped / plainTape.taped).toBeCloseTo(1.15, 1);
  });

  it("shortage: planned days ahead, gord warns only his friends, prices spike while it bites", () => {
    // dailyWorld draws from a per-day rng seeded by (seed, day), so
    // the day a shortage gets planned is a property of the seed:
    // find it with a probe state, then replay it on real ones.
    const probe = fresh(42);
    probe.cash = 1e7;
    idleFirm(probe);
    let planDay = -1;
    for (let day = 1; day <= 1500 && planDay < 0; day++) {
      startDay(probe, day);
      if (probe.shortagePlan) planDay = day;
    }
    expect(planDay).toBeGreaterThan(0);
    const kind = probe.shortagePlan!.kind;

    const warned = fresh(42);
    warned.cash = 1e7;
    idleFirm(warned);
    peopleOf(warned).gord.opinion = 30;
    for (let day = 1; day <= planDay; day++) startDay(warned, day);
    expect(warned.shortagePlan?.kind).toBe(kind);
    expect(warned.log.some((l) => l.body.includes("shortage is coming"))).toBe(true);

    const unwarned = fresh(42);
    unwarned.cash = 1e7;
    idleFirm(unwarned);
    for (let day = 1; day <= planDay; day++) startDay(unwarned, day);
    expect(unwarned.shortagePlan?.kind).toBe(kind);
    expect(unwarned.log.some((l) => l.body.includes("shortage is coming"))).toBe(false);

    // Three days later it lands: stock quartered, price +30%.
    startDay(unwarned, planDay + 1);
    startDay(unwarned, planDay + 2);
    if (kind === "boards") unwarned.supplier.stock = 1000;
    else unwarned.supplier.lumberStock = 300;
    startDay(unwarned, planDay + 3);
    expect(unwarned.shortage?.kind).toBe(kind);
    if (kind === "boards") {
      expect(unwarned.supplier.stock).toBeLessThan(400);
      unwarned.supplier.stock = 2000;
      expect(boardPrice(unwarned)).toBeCloseTo(unwarned.supplier.basePrice * 1.3, 2);
    } else {
      expect(unwarned.supplier.lumberStock ?? 0).toBeLessThan(120);
      unwarned.supplier.lumberStock = 300;
      expect(lumberPrice(unwarned)).toBeCloseTo((unwarned.supplier.lumberBasePrice ?? 60) * 1.3, 2);
    }
  });

  it("tariffs raise the board price 15% while the episode lasts", () => {
    const s = fresh();
    s.supplier.stock = 2000;
    s.tariffUntilDay = dayOf(s.time) + 10;
    expect(boardPrice(s)).toBeCloseTo(s.supplier.basePrice * 1.15, 2);
    s.tariffUntilDay = dayOf(s.time) - 1; // expired
    expect(boardPrice(s)).toBe(s.supplier.basePrice);
  });

  it("poaching: matching costs +20% wage and buys loyalty; letting go loses the hand", () => {
    const setup = (): GameState => {
      const s = fresh();
      const worker = s.workers[1];
      worker.loyalty = 30;
      worker.xp.taping = xpForLevel(12);
      s.pendingChoice = {
        id: "poach",
        title: "A headhunter calls",
        body: "An offer.",
        options: [
          { id: "match", label: "Match the offer (+20% wage)" },
          { id: "letgo", label: "Let them go" },
        ],
        workerId: worker.id,
        refName: "Atlas Drywall",
      };
      return s;
    };
    const matched = setup();
    const wage = matched.workers[1].wagePerHour;
    expect(resolveChoice(matched, "poach", "match").ok).toBe(true);
    expect(matched.workers[1].wagePerHour).toBeCloseTo(wage * 1.2, 2);
    expect(matched.workers[1].loyalty).toBe(42);
    expect(matched.workers).toHaveLength(3);

    const gone = setup();
    const name = gone.workers[1].name;
    expect(resolveChoice(gone, "poach", "letgo").ok).toBe(true);
    expect(gone.workers.map((w) => w.name)).not.toContain(name);
    expect(gone.log.some((l) => l.body.includes("left for Atlas Drywall"))).toBe(true);
    expect(peopleOf(gone).bev.opinion).toBe(23); // 25 − 2: a good hand (level 12) was lost
  });

  it("a fixed callback honours dana and counts toward the record", () => {
    const s = fresh();
    s.pendingChoice = {
      id: "callback",
      title: "Warranty callback",
      body: "Nail pops.",
      options: [
        { id: "fix", label: "Fix it properly ($260)" },
        { id: "refuse", label: "Refuse — not our problem" },
      ],
      gcId: "harbourline",
      refName: "Some job",
    };
    expect(resolveChoice(s, "callback", "fix").ok).toBe(true);
    expect(s.callbacksHonoured).toBe(1);
    expect(peopleOf(s).dana.opinion).toBe(7); // 5 + 2
  });

  it("Record renders People and What you've learned; Life renders night school and COR", () => {
    const s = fresh();
    s.unlockedCards = [CARDS[0].id, CARDS[1].id];
    adjustOpinion(s, "bev", 5, "A good season");
    const record = renderGame(s, "record", null);
    expect(record).toContain("People");
    expect(record).toContain("Bev");
    expect(record).toContain("Interiors Plus");
    expect(record).toContain("A good season");
    expect(record).toContain("What you've learned");
    expect(record).toContain(`2 of ${CARDS.length}`);
    expect(record).toContain(CARDS[0].title);

    const life = renderGame(s, "life", null);
    expect(life).toContain("Night school");
    expect(life).toContain("Estimating Mastery");
    expect(life).toContain('data-action="course"');
    expect(life).toContain("COR certification");
    expect(life).toContain('data-action="cor"');
  });

  it("course catalogue is complete and priced as designed", () => {
    expect(COURSES.map((c) => c.id)).toEqual(["estimating", "business", "blueprint", "safetyLead"]);
    expect(courseById("safetyLead")?.note).toBe("Required for COR");
    expect(courseById("estimating")?.grants.estimating).toBe(xpForLevel(4));
    expect(courseById("business")?.grants.negotiation).toBe(xpForLevel(3));
  });
});

describe("v1.5 towns, developments, legacy & retirement", () => {
  /** A fully-worked project, one advance away from completion. */
  const finishedProject = (s: GameState, town: string) => {
    const tender: Tender = {
      id: s.nextId++,
      name: "Test build, Testville",
      kind: "residential",
      totalSqFt: 1000,
      ceilingShare: 0.3,
      estimatedCost: estimateCost(1000),
      quirk: SITE_QUIRKS[0],
      gcId: "cornerstone",
      gcName: "Cornerstone Homes",
      town,
    };
    const p = projectFromTender(s, tender, tender.estimatedCost);
    p.framed = p.totalSqFt;
    p.insulated = p.totalSqFt;
    p.hungWalls = p.totalSqFt * (1 - p.ceilingShare);
    p.hungCeilings = p.totalSqFt * p.ceilingShare;
    p.taped = p.totalSqFt;
    (s.projects ??= []).push(p);
    return p;
  };

  it("switching towns regenerates tenders stamped for the new town and switches the active city", () => {
    const s = fresh();
    expect(townOf(s)).toBe("halston");
    expect(switchTown(s, "portsable").ok).toBe(true);
    expect(townOf(s)).toBe("portsable");
    expect(activeCity(s).name).toBe("Port Sable");
    expect(s.tenders.length).toBeGreaterThan(0);
    expect(s.tenders.every((t) => t.town === "portsable")).toBe(true);
    // Port Sable's city is its own object; Halston is untouched.
    expect(s.portCity?.population).toBe(620);
    expect(cityOf(s).name).toBe("New Halston");
    expect(switchTown(s, "halston").ok).toBe(true);
    expect(s.tenders.every((t) => t.town === "halston")).toBe(true);
    expect(activeCity(s).name).toBe("New Halston");
  });

  it("a completion in Port Sable grows Port Sable's buildings, not Halston's", () => {
    const s = fresh();
    switchTown(s, "portsable");
    const halstonBuildings = cityOf(s).buildings.length;
    finishedProject(s, "portsable");
    advance(s, 60); // into the shift; checkBilling completes the job
    expect(s.portCity?.buildings).toHaveLength(1);
    expect(cityOf(s).buildings).toHaveLength(halstonBuildings);
  });

  it("funding a legacy project moves cash, amenity, meters and score — once per town", () => {
    const s = fresh();
    s.cash = 50000;
    const jobsBefore = activeCity(s).jobs;
    expect(fundLegacy(s, "foodbank").ok).toBe(true);
    expect(s.cash).toBe(44000);
    expect(activeCity(s).amenities).toContain("Food bank warehouse");
    expect(activeCity(s).jobs).toBe(Math.min(100, jobsBefore + 2));
    expect(legacyOf(s)).toBe(8);
    // Same town again: refused.
    expect(fundLegacy(s, "foodbank").ok).toBe(false);
    // The other town can still fund its own.
    switchTown(s, "portsable");
    expect(fundLegacy(s, "foodbank").ok).toBe(true);
    expect(activeCity(s).amenities).toContain("Food bank warehouse");
    expect(legacyOf(s)).toBe(16);
    // Cash-only rule: a drained wallet can't fund, credit or no.
    s.cash = 100;
    expect(fundLegacy(s, "library").ok).toBe(false);
  });

  it("completions add legacy", () => {
    const s = fresh();
    const before = legacyOf(s);
    finishedProject(s, "halston");
    advance(s, 60);
    expect(legacyOf(s)).toBe(before + 1);
  });

  it("runs the full development lifecycle with consistent profit math", () => {
    const s = fresh();
    s.reputation = 20;
    s.projects = [];
    s.project = null;
    for (const w of s.workers) w.task = "idle";
    ensureDevelopments(s);
    expect(s.developments).toHaveLength(3);
    expect(s.developments?.every((d) => d.stage === "land")).toBe(true);
    const dev = s.developments![0];
    expect(dev.buildSqFt).toBeGreaterThanOrEqual(6000);
    expect(dev.buildSqFt).toBeLessThanOrEqual(24000);
    expect(dev.landCost).toBeGreaterThanOrEqual(dev.buildSqFt * 1.8 - 1);
    expect(dev.landCost).toBeLessThanOrEqual(dev.buildSqFt * 2.6 + 1);

    // Land is cash-only: an empty wallet fails even with a big line.
    s.cash = 0;
    expect(creditLimitFor(s.reputation)).toBeGreaterThan(dev.landCost);
    expect(buyLand(s, dev.id).ok).toBe(false);

    s.cash = 1000000;
    const cashBefore = s.cash;
    expect(buyLand(s, dev.id).ok).toBe(true);
    expect(dev.stage).toBe("bidding");
    expect(dev.bids).toHaveLength(3);
    expect(new Set(dev.bids!.map((b) => b.firm)).size).toBe(3);
    for (const b of dev.bids!) {
      expect(b.price).toBeGreaterThan(dev.buildSqFt * 2.9 * 0.92 - 1);
      expect(b.price).toBeLessThan(dev.buildSqFt * 3.6 * 1.12 + 1);
      expect(b.days).toBeGreaterThanOrEqual(10);
      expect(b.reliability).toBeGreaterThanOrEqual(0.55);
      expect(b.reliability).toBeLessThanOrEqual(0.97);
    }
    expect(chooseBid(s, dev.id, 0).ok).toBe(true);
    expect(dev.stage).toBe("building");
    const bid = dev.bids![0];

    // Advance day by day until it sells; check the final day's cash.
    let prevCash = s.cash;
    let guard = 0;
    while (dev.stage !== "sold" && guard++ < 400) {
      prevCash = s.cash;
      advance(s, 1440);
    }
    expect(dev.stage).toBe("sold");
    expect(dev.salePrice).toBeGreaterThan(0);
    expect(dev.profit).toBe(dev.salePrice! - dev.landCost - bid.price);
    // Final day: cash moved by the sale, minus that day's draw and
    // the $25 office overhead (rep 20 rates an office).
    const finalDelta = s.cash - prevCash;
    expect(Math.abs(finalDelta - (dev.salePrice! - bid.price / bid.days - 25))).toBeLessThan(2);
    // Total: paid the land, paid every day's draw, received the sale.
    const expected =
      cashBefore - dev.landCost - dev.daysElapsed * (bid.price / bid.days) + dev.salePrice! - 25 * dev.daysElapsed;
    expect(Math.abs(s.cash - expected)).toBeLessThan(2);
    expect(legacyOf(s)).toBe(dev.profit! > 0 ? 5 : 1);
  });

  it("retirement is blocked below 40 legacy and resets the company above it", () => {
    const s = fresh();
    expect(requestRetire(s).ok).toBe(false);
    expect(prestigeMult(s)).toBe(1);

    s.legacyScore = 45;
    s.cash = 12345;
    expect(requestRetire(s).ok).toBe(true);
    expect(s.pendingChoice?.id).toBe("retire");
    expect(resolveChoice(s, "retire", "cancel").ok).toBe(true);
    expect(s.cash).toBe(12345); // cancelling changes nothing

    expect(requestRetire(s).ok).toBe(true);
    expect(resolveChoice(s, "retire", "confirm").ok).toBe(true);
    expect(s.prestige).toEqual({ retirements: 1, bankedLegacy: 45 });
    expect(s.cash).toBe(6000 + 1500); // fresh stake + per-retirement bonus
    expect(s.legacyScore ?? 0).toBe(0);
    expect(projectsOf(s)).toHaveLength(1); // the starter contract
    expect(prestigeMult(s)).toBeCloseTo(1.02);

    const roundTripped = deserialize(serialize(s));
    expect(roundTripped).not.toBeNull();
    expect(roundTripped!.prestige).toEqual({ retirements: 1, bankedLegacy: 45 });
    expect(roundTripped!.cash).toBe(s.cash);
  });

  it("city render shows both town buttons and funded amenities; bids render the development lock", () => {
    const s = fresh();
    s.cash = 50000;
    let city = renderGame(s, "city", null);
    expect(city).toContain('data-action="town"');
    expect(city).toContain('data-id="halston"');
    expect(city).toContain('data-id="portsable"');
    fundLegacy(s, "skatepark");
    city = renderGame(s, "city", null);
    expect(city).toContain("Skate park");
    expect(city).toContain("Give back");

    const bidsHtml = renderGame(s, "bids", null);
    expect(bidsHtml).toContain("Reach General Contractor (rep 20) to develop your own projects.");
    const record = renderGame(s, "record", null);
    expect(record).toContain("Legacy");
    expect(record).toContain("Working contractor");
  });
});

describe("v1.6 character development", () => {
  it("creation melds the background into the start place — no trait menus", () => {
    // v1.47 Start Where: the background is part of the place,
    // printed on its card, not a separate pick.
    const html = renderCreation();
    expect(html).toContain('name="place"');
    expect(html).not.toContain('name="background"');
    expect(html).toContain("Family business");
    expect(html).not.toContain('name="trait"');
    expect(html).not.toContain('name="traitMinor"');
  });

  it("a background seeds the lean, the signal head start and one small bonus", () => {
    const money = newGame({ playerName: "Jay", companyName: "Test Co", background: "money", seed: 42 });
    expect(money.cash).toBe(6300); // $6,000 owner start + $300
    expect(money.playerTrait).toBe("moneyMotivated");
    expect(money.playerTraitMinor).toBeUndefined();
    expect(money.traitStage).toBe("developing");
    expect(money.traitSignals).toEqual({ moneyMotivated: 4 });

    const pro = newGame({ playerName: "Jay", companyName: "Test Co", background: "money", seed: 42, careerStart: true });
    expect(pro.cash).toBe(700); // $400 prologue start + $300

    const fam = newGame({ playerName: "Jay", companyName: "Test Co", background: "family", seed: 42 });
    expect(fam.playerTrait).toBe("networker");
    expect(peopleOf(fam).bev.opinion).toBe(35); // 25 default + 10 family warmth

    const shop = newGame({ playerName: "Jay", companyName: "Test Co", background: "shop", seed: 42 });
    expect(shop.playerTrait).toBe("skillOriented");
    expect(shop.workers[0].xp.framing - fam.workers[0].xp.framing).toBe(20);

    const second = newGame({ playerName: "Jay", companyName: "Test Co", background: "second", seed: 42 });
    expect(second.playerTrait).toBe("detailOriented");
    expect(second.workers[0].xp.estimating - fam.workers[0].xp.estimating).toBe(20);
  });

  it("a developing character runs the background trait at minor (half) strength", () => {
    const s = newGame({ playerName: "Jay", companyName: "Test Co", background: "shop", seed: 42 });
    expect(playerTraitMods(s)).toEqual(traitModsFor(undefined, "skillOriented"));
    expect(playerTraitMods(s).xpMult).toBeCloseTo(1.125);
    const m = newGame({ playerName: "Jay", companyName: "Test Co", background: "money", seed: 42 });
    expect(playerTraitMods(m).marginBonus).toBeCloseTo(0.025);
    // A formed (explicit-trait) start keeps the classic full blend.
    const formed = newGame({ playerName: "Jay", companyName: "Test Co", trait: "skillOriented", seed: 42 });
    expect(formed.traitStage).toBe("set");
    expect(playerTraitMods(formed).xpMult).toBeCloseTo(1.25);
  });

  it("pricing signals accumulate: tight bids shout money, the rest lean that way", () => {
    const s = newGame({ playerName: "Jay", companyName: "Test Co", background: "shop", seed: 42 });
    s.projects = []; // free the single owner-operator slot
    const t1 = s.tenders.find((t) => !t.requiresCor)!;
    submitBid(s, t1.id, "tight");
    expect(s.traitSignals?.moneyMotivated).toBe(2);
    s.projects = [];
    const t2 = s.tenders.find((t) => !t.requiresCor)!;
    submitBid(s, t2.id, "fair");
    expect(s.traitSignals?.moneyMotivated).toBe(3);
    expect(s.traitSignals?.skillOriented).toBe(4); // background seed untouched
  });

  it("training feeds skill-oriented and retires the old-school call", () => {
    const s = newGame({ playerName: "Jay", companyName: "Test Co", background: "money", seed: 42 });
    const r = train(s, s.workers[1].id, "firstAid");
    expect(r.ok).toBe(true);
    expect(s.traitSignals?.skillOriented).toBe(2);
    expect(s.trainedEver).toBe(true);
  });

  it("registration sets the primary trait to the signal winner", () => {
    const s = newGame({ playerName: "Jay", companyName: "Test Co", background: "money", seed: 5, careerStart: true });
    s.traitSignals = { safetyMinded: 9 };
    s.trainedEver = true; // keep the old-school +4 out of this assertion
    s.sponsorId = "harbourlineSub";
    s.apprenticeHours = 40;
    s.cash = 2000;
    const r = registerBusiness(s);
    expect(r.ok).toBe(true);
    expect(s.traitStage).toBe("primary");
    expect(s.playerTrait).toBe("safetyMinded");
    expect(s.workers[0].trait).toBe("safetyMinded");
    expect(s.traitSignals).toEqual({}); // secondary develops from later play
    expect(s.traitSetDay).toBe(dayOf(s.time));
  });

  it("an owner-start's primary sets at day 30, ties going to the background", () => {
    const s = newGame({ playerName: "Jay", companyName: "Test Co", background: "family", seed: 42 });
    s.time += daysToMinutes(29); // day 30
    checkTraitMilestones(s);
    expect(s.traitStage).toBe("primary");
    // Networker 4 (seed) vs Old school 4 (never trained): background wins.
    expect(s.playerTrait).toBe("networker");
    expect(playerTraitMods(s)).toEqual(traitModsFor("networker", undefined));
  });

  it("the secondary sets at reputation 8, never repeating the primary", () => {
    const s = newGame({ playerName: "Jay", companyName: "Test Co", background: "shop", seed: 42 });
    s.traitStage = "primary";
    s.playerTrait = "safetyMinded";
    s.workers[0].trait = "safetyMinded";
    s.traitSetDay = 1;
    s.reputation = 8;
    s.traitSignals = { safetyMinded: 9, networker: 5 };
    s.time += daysToMinutes(40); // 30+ days since the primary set
    checkTraitMilestones(s);
    expect(s.traitStage).toBe("set");
    expect(s.playerTraitMinor).toBe("networker");
    expect(s.traitSignals).toEqual({});
  });

  it("the secondary still lands by day 160 in a quiet career", () => {
    const s = newGame({ playerName: "Jay", companyName: "Test Co", background: "money", seed: 42 });
    s.traitStage = "primary";
    s.traitSetDay = 30;
    s.traitSignals = { passionate: 3 };
    s.time += daysToMinutes(165);
    checkTraitMilestones(s);
    expect(s.traitStage).toBe("set");
    expect(s.playerTraitMinor).toBe("passionate");
  });

  it("pre-v1.6 saves backfill to a set character with their traits untouched", () => {
    const s = newGame({ playerName: "Jay", companyName: "Test Co", trait: "bullHeaded", traitMinor: "networker", seed: 42 });
    delete s.traitStage;
    delete s.traitSignals;
    delete s.background;
    const back = deserialize(serialize(s))!;
    expect(back).not.toBeNull();
    expect(back!.traitStage).toBe("set");
    expect(back!.playerTrait).toBe("bullHeaded");
    expect(back!.playerTraitMinor).toBe("networker");
    expect(playerTraitMods(back!)).toEqual(traitModsFor("bullHeaded", "networker"));
  });

  it("development state survives a serialize round-trip", () => {
    const s = newGame({ playerName: "Jay", companyName: "Test Co", background: "second", seed: 42 });
    bumpSignal(s, "networker", 3);
    const back = deserialize(serialize(s))!;
    expect(back).not.toBeNull();
    expect(back!.traitStage).toBe("developing");
    expect(back!.background).toBe("second");
    expect(back!.traitSignals).toEqual({ detailOriented: 4, networker: 3 });
  });

  it("the character sheet shows the lean while developing, the traits once set", () => {
    const s = newGame({ playerName: "Jay", companyName: "Test Co", background: "money", seed: 42 });
    expect(renderGame(s, "crew", null)).toContain("Developing — leaning Money-motivated");
    setPrimaryTrait(s); // money seed 4 vs old-school 4: background wins the tie
    expect(s.playerTrait).toBe("moneyMotivated");
    const sheet = renderGame(s, "crew", null);
    expect(sheet).toContain("Money-motivated");
    expect(sheet).toContain("Secondary developing");
  });
});

describe("v1.7 inspections & site realities", () => {
  /** Put the starter project on the brink of a framing inspection
   * resolving on the next step — mid-day, so no daily gate draws
   * interfere, and the crew idle, so nothing moves but the roll. */
  const brink = (s: GameState, framed: number, insulated = 0): Project => {
    const p = projectsOf(s)[0];
    s.time = 10 * 60; // day 1, 10:00
    s.lastOverheadDay = dayOf(s.time);
    p.framed = framed;
    p.insulated = insulated;
    p.inspectedFramed = 0;
    p.inspectionKind = "framing";
    p.inspectionDueAt = s.time;
    for (const w of s.workers) w.task = "idle";
    return p;
  };

  /** Scan seeds for a game whose framing walk-through (2,000 sq ft
   * framed, nothing insulated) fails the roll and leaves only minor
   * faults pending inside the correction window. */
  const minorFaultGame = (): { s: GameState; p: Project } => {
    for (let seed = 1; seed < 200; seed++) {
      const s = fresh(seed);
      const p = brink(s, 2000);
      advance(s, 15);
      if (
        p.inspectionFaults?.length &&
        p.inspectionFaults.every((f) => f.severity === "minor") &&
        (p.inspectionsFailed ?? 0) === 0
      )
        return { s, p };
    }
    throw new Error("no seed produced pending minor faults");
  };

  it("a failed walk-through notes named faults — no instant rework or failure count", () => {
    const { s, p } = minorFaultGame();
    const faults = p.inspectionFaults!;
    expect(faults.length).toBeGreaterThanOrEqual(1);
    expect(faults.length).toBeLessThanOrEqual(3);
    for (const f of faults) {
      expect(FRAMING_FAULT_LABELS).toContain(f.label);
      expect(f.severity).toBe("minor");
      // each fault is a 3–8% slice of the visible 2,000 sq ft
      expect(f.sqFt).toBeGreaterThanOrEqual(59);
      expect(f.sqFt).toBeLessThanOrEqual(161);
    }
    expect(p.inspectionsFailed ?? 0).toBe(0);
    expect(framedOf(p)).toBe(2000); // nothing torn out yet
    expect(p.faultFixBy).toBe(600 + daysToMinutes(2));
    expect(s.log.some((l) => l.title === "Framing inspection — corrections noted")).toBe(true);
  });

  it("fixing every minor fault inside the window signs off — no re-inspection, no failure", () => {
    const { s, p } = minorFaultGame();
    for (const w of s.workers) w.task = "fixFaults";
    for (let i = 0; i < 30 && p.inspectionFaults?.length; i++) advance(s, 60);
    expect(p.inspectionFaults ?? []).toHaveLength(0);
    expect(inspectedFramedOf(p)).toBe(2000);
    expect(p.inspectionsFailed ?? 0).toBe(0);
    expect(p.inspectionDueAt).toBeUndefined();
    expect(s.log.some((l) => l.title === "Framing corrections accepted")).toBe(true);
  });

  it("the Site tab renders the correction sheet while faults are outstanding", () => {
    const { s, p } = minorFaultGame();
    const html = renderGame(s, "site", null);
    expect(html).toContain("corrections noted");
    expect(html).toContain(p.inspectionFaults![0].label);
    expect(html).toContain("Fix inspection faults");
  });

  it("letting the window lapse lands the old failure: rework, a counted failure, rebooking", () => {
    // Full scope framed, so the re-inspection rule can rebook after.
    let game: { s: GameState; p: Project } | null = null;
    for (let seed = 1; seed < 200 && !game; seed++) {
      const s = fresh(seed);
      const p = brink(s, 2400);
      advance(s, 15);
      if (p.inspectionFaults?.length && p.inspectionFaults.every((f) => f.severity === "minor"))
        game = { s, p };
    }
    expect(game).not.toBeNull();
    const { s, p } = game!;
    const rework = Math.round(((p.faultAttempted ?? 0) + (p.faultCovered ?? 0)) * 0.06);
    for (let i = 0; i < 200 && (p.inspectionsFailed ?? 0) === 0; i++) advance(s, 60);
    expect(p.inspectionsFailed ?? 0).toBe(1);
    expect(p.inspectionFaults ?? []).toHaveLength(0);
    expect(framedOf(p)).toBe(2400 - rework);
    let booked = false;
    for (let i = 0; i < 200 && !booked; i++) {
      advance(s, 15);
      booked = p.inspectionDueAt !== undefined;
    }
    expect(booked).toBe(true);
  });

  it("a major fault fails the phase on the spot", () => {
    let game: { s: GameState; p: Project } | null = null;
    for (let seed = 1; seed < 300 && !game; seed++) {
      const s = fresh(seed);
      const p = brink(s, 2000);
      advance(s, 15);
      if ((p.inspectionsFailed ?? 0) === 1 && !(p.inspectionFaults?.length)) game = { s, p };
    }
    expect(game).not.toBeNull();
    const { s, p } = game!;
    expect(framedOf(p)).toBeLessThan(2000); // rework landed immediately
    expect(
      s.log.some((l) => l.title === "Framing inspection failed" && l.body.includes("Major fault noted")),
    ).toBe(true);
  });

  it("covered work is faulted even on a pass, and fixing it tears the insulation out", () => {
    let game: { s: GameState; p: Project } | null = null;
    for (let seed = 1; seed < 200 && !game; seed++) {
      const s = fresh(seed);
      const p = brink(s, 2000, 1500); // 1,500 sq ft insulated over un-inspected framing
      advance(s, 15);
      if (p.inspectionFaults?.some((f) => f.covered) && inspectedFramedOf(p) === 500)
        game = { s, p };
    }
    expect(game).not.toBeNull();
    const { s, p } = game!;
    // the visible 500 sq ft was approved on the spot; the covered
    // 1,500 is outstanding as its own fault
    expect(p.inspectionFaults!.find((f) => f.covered)?.sqFt).toBe(1500);
    for (const w of s.workers) w.task = "fixFaults";
    for (let i = 0; i < 48 && p.inspectionFaults?.length; i++) advance(s, 60);
    expect(p.inspectionFaults ?? []).toHaveLength(0);
    expect(insulatedOf(p)).toBe(0); // torn back out
    expect(inspectedFramedOf(p)).toBe(500); // not signed off — it re-inspects
    let booked = false;
    for (let i = 0; i < 200 && !booked; i++) {
      advance(s, 15);
      booked = p.inspectionDueAt !== undefined;
    }
    expect(booked).toBe(true);
  });

  it("the Site tab warns when a worker insulates over un-inspected framing", () => {
    const s = fresh();
    const p = projectsOf(s)[0];
    p.framed = 2000;
    p.insulated = 500;
    p.inspectedFramed = 500;
    s.workers.find((x) => !x.isPlayer)!.task = "insulate";
    const html = renderGame(s, "site", null);
    expect(html).toContain("insulating over un-inspected framing");
    expect(html).toContain("can't sign off what he can't see");
  });

  it("a full day of yard practice now costs +16 fatigue, not +24", () => {
    // v1.16 adaptation: fatigue is demand ÷ body and breaks shed it
    // through the shift. An average body (all attributes 10) that
    // takes every break ends a practice day nearly fresh: +2/h over
    // 7 worked hours, shed at 09:30, lunch and 14:00.
    const s = fresh();
    const w = s.workers.find((x) => !x.isPlayer)!;
    for (const x of s.workers) x.task = "idle";
    w.task = "practice";
    w.trait = "safetyMinded"; // takes every break
    w.attrs = { strength: 10, dexterity: 10, stamina: 10, focus: 10 };
    w.attrBase = { ...w.attrs };
    w.fatigue = 0;
    s.time = 7 * 60;
    s.lastOverheadDay = dayOf(s.time);
    advance(s, 8 * 60); // one full shift of practice
    expect(w.fatigue).toBeCloseTo(1.5 * playerTraitMods(s).crewFatigueMult, 0);
    expect(w.fatigue).toBeLessThan(16);
  });

  it("a hanger blocked by the inspection gate rests instead of tiring", () => {
    const s = fresh();
    const p = projectsOf(s)[0];
    p.framed = 1000;
    p.insulated = 1000;
    p.inspectedFramed = 0; // nothing approved: hanging is gated shut
    s.boardsFloor = 100;
    const w = s.workers[0];
    for (const x of s.workers) x.task = "idle";
    w.task = "hangWalls";
    w.fatigue = 50;
    s.time = 10 * 60;
    s.lastOverheadDay = dayOf(s.time);
    advance(s, 2 * 60);
    expect(p.hungWalls).toBe(0); // still gated
    expect(w.fatigue).toBeLessThan(50); // waiting sheds fatigue now
    expect(w.fatigue).toBeGreaterThanOrEqual(31.9); // at −9/h, 2 h sheds 18
  });

  it("pending faults survive a serialize round-trip", () => {
    const { s, p } = minorFaultGame();
    const back = deserialize(serialize(s))!;
    const bp = projectsOf(back)[0];
    expect(bp.inspectionFaults).toEqual(p.inspectionFaults);
    expect(bp.faultFixBy).toBe(p.faultFixBy);
    expect(bp.faultAttempted).toBe(p.faultAttempted);
    expect(bp.faultKind).toBe("framing");
  });
});

describe("v1.8 earned, not picked: starting market & the Red Seal", () => {
  it("the market rides on the place card — credentials are not on the menu", () => {
    // v1.47 Start Where: market character is part of the
    // place, printed on the card; no separate market step.
    const html = renderCreation();
    expect(html).toContain("Soft market");
    expect(html).toContain("Fair market");
    expect(html).toContain("Hard market");
    expect(html).toContain("earned on the tools, not picked here");
    expect(html).not.toContain("<legend>Difficulty</legend>");
    expect(html).not.toContain(">Red Seal<");
    expect(html).not.toContain('name="difficulty"');
    // The underlying difficulty values are unchanged in the
    // place mapping, for save compatibility.
    expect(START_PLACES.map((p) => p.difficulty)).toContain("apprentice");
    expect(START_PLACES.map((p) => p.difficulty)).toContain("journeyperson");
    expect(START_PLACES.map((p) => p.difficulty)).toContain("redseal");
  });

  it("certification rank is derived from the cards actually held", () => {
    const s = fresh();
    const player = s.workers[0]; // owner-start foreman: tradeCert from day one
    expect(certificationRank(player, s.time)).toBe("Journeyperson");
    const hand = s.workers[2]; // the labourer holds no certificate
    expect(certificationRank(hand, s.time)).toBe("Apprentice");
    player.certs.redSeal = Infinity;
    expect(certificationRank(player, s.time)).toBe("Red Seal");
    delete player.certs.redSeal;
    player.certs.tradeCert = dayOf(s.time); // expired: validity needs exp > today
    expect(certificationRank(player, s.time)).toBe("Apprentice");
  });

  it("Red Seal enrolment is refused without a trade certificate — no training, no charge", () => {
    const s = fresh();
    const hand = s.workers[2];
    // field skills well past the bar, so only the certificate gate can speak
    for (const sk of ["framing", "boardHanging", "taping", "insulation"] as const) hand.xp[sk] = xpForLevel(10);
    const cash = s.cash;
    const res = train(s, hand.id, "redSeal");
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.reason).toMatch(/Trade Certificate/);
    expect(hand.trainingUntil).toBeUndefined();
    expect(hand.certs.redSeal).toBeUndefined();
    expect(s.cash).toBe(cash);
  });

  it("Red Seal enrolment is refused below the combined field-skill threshold", () => {
    const s = fresh();
    const player = s.workers[0]; // holds the trade certificate
    for (const sk of ["framing", "boardHanging", "taping", "insulation"] as const) player.xp[sk] = xpForLevel(2); // 8 combined
    const cash = s.cash;
    const res = train(s, player.id, "redSeal");
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.reason).toMatch(/24\+/);
    expect(player.trainingUntil).toBeUndefined();
    expect(player.certs.redSeal).toBeUndefined();
    expect(s.cash).toBe(cash);
  });

  it("the exam path: five days away, then the endorsement, +10 legacy and a record line", () => {
    const s = fresh(); // player field skills: 10 + 12 + 8 + 1 = 31 combined
    const player = s.workers[0];
    expect(redSealBlocker(s, player)).toBeNull();
    s.projects = [];
    for (const w of s.workers) w.task = "idle";
    const legacyBefore = legacyOf(s);
    const res = train(s, player.id, "redSeal");
    expect(res.ok).toBe(true);
    expect(s.cash).toBe(6000 - 2500);
    expect(player.trainingUntil).toBe(s.time + 120 * 60);
    advance(s, daysToMinutes(5) + 60); // completion resolves on the step after the deadline
    expect(player.trainingUntil).toBeUndefined();
    expect(certValid(player, "redSeal", s.time)).toBe(true);
    expect(certificationRank(player, s.time)).toBe("Red Seal");
    expect(legacyOf(s)).toBe(legacyBefore + 10);
    expect(s.history?.some((h) => h.kind === "milestone" && h.text.includes("Earned the Red Seal"))).toBe(true);
    expect(player.record.some((r) => r.includes("Red Seal Endorsement"))).toBe(true);
    // the endorsement never expires, so the exam is never re-sat
    expect(train(s, player.id, "redSeal").ok).toBe(false);
  });

  it("a Red Seal player bids +3% stronger on any tender", () => {
    const s = fresh();
    const tender = s.tenders[0];
    const before = bidWinChance(s, tender, "fair");
    s.workers[0].certs.redSeal = Infinity;
    expect(bidWinChance(s, tender, "fair")).toBeCloseTo(Math.min(0.95, before + 0.03), 5);
  });

  it("a Red Seal mentor carries one more apprentice than the ratio", () => {
    const s = fresh();
    const base = supervisionReport(s).apprenticeLimit;
    s.workers[0].certs.redSeal = Infinity; // the foreman on site
    expect(supervisionReport(s).apprenticeLimit).toBe(base + 1);
  });

  it("the endorsement survives a serialize round-trip via the __inf__ marker", () => {
    const s = fresh();
    s.workers[0].certs.redSeal = Infinity;
    const json = serialize(s);
    expect(json).toContain("__inf__");
    const back = deserialize(json);
    expect(back).not.toBeNull();
    expect(back!.workers[0].certs.redSeal).toBe(Infinity);
    expect(certificationRank(back!.workers[0], back!.time)).toBe("Red Seal");
  });
});

describe("v1.9 The Long Climb — reputation focus path", () => {
  it("headline = round((mean + best) / 2): the focus and spread cases", () => {
    const s = fresh();
    const set = (h: number, m: number, t: number, c: number): number => {
      s.gcRep = { harbourline: h, mapleCity: m, trueNorth: t, cornerstone: c };
      syncReputation(s);
      return s.reputation;
    };
    expect(set(24, 12, 12, 12)).toBe(20); // focused: mean 15, best 24
    expect(set(16, 16, 16, 16)).toBe(16); // spread: mean == best
    expect(set(0, 0, 0, 0)).toBe(0);
    expect(set(10, 0, 0, 0)).toBe(6); // mean 2.5, best 10 → round(6.25)
  });

  it("the headline never exceeds the best standing nor falls below the mean", () => {
    const s = fresh();
    const cases: [number, number, number, number][] = [
      [7, 3, 9, 1],
      [20, 20, 0, 5],
      [1, 2, 3, 100],
      [13, 13, 13, 12],
      [40, 8, 8, 8],
    ];
    for (const [a, b, c, d] of cases) {
      s.gcRep = { harbourline: a, mapleCity: b, trueNorth: c, cornerstone: d };
      syncReputation(s);
      const mean = (a + b + c + d) / 4;
      expect(s.reputation).toBeLessThanOrEqual(Math.max(a, b, c, d));
      expect(s.reputation).toBeGreaterThanOrEqual(Math.round(mean));
    }
  });

  it("focused standings unlock tier 4 (4 projects) and the developer gate", () => {
    const s = fresh();
    s.gcRep = { harbourline: 24, mapleCity: 12, trueNorth: 12, cornerstone: 12 };
    syncReputation(s);
    expect(s.reputation).toBe(20);
    expect(maxProjects(s)).toBe(4);
    expect(creditLimitFor(s.reputation)).toBe(40000);
    ensureDevelopments(s);
    expect((s.developments ?? []).length).toBeGreaterThan(0);
  });

  it("headline recomputed on load: a focused veteran's rep rises, a spread one is unchanged", () => {
    const s = fresh();
    s.gcRep = { harbourline: 24, mapleCity: 12, trueNorth: 12, cornerstone: 12 };
    s.reputation = 15; // as stored under the pre-v1.9 mean formula
    expect(deserialize(serialize(s))!.reputation).toBe(20);
    const s2 = fresh();
    s2.gcRep = { harbourline: 10, mapleCity: 10, trueNorth: 10, cornerstone: 10 };
    s2.reputation = 10;
    expect(deserialize(serialize(s2))!.reputation).toBe(10);
  });

  it("headline-only adjustments move every standing once gcRep exists", () => {
    const s = fresh();
    s.gcRep = { harbourline: 10, mapleCity: 10, trueNorth: 10, cornerstone: 10 };
    syncReputation(s);
    adjustGcRep(s, undefined, 1);
    expect(s.reputation).toBe(11);
    expect(gcRepOf(s, "mapleCity")).toBe(11);
    // A later per-GC adjustment re-derives from the moved standings —
    // the headline bump is not erased.
    adjustGcRep(s, "harbourline", 1);
    expect(s.reputation).toBe(12); // {12,11,11,11}: mean 11.25, best 12 → round(11.625)
    expect(gcRepOf(s, "trueNorth")).toBe(11);
  });
});

describe("v1.9 The Long Climb — subcontracting out", () => {
  /** A 4,000 sq ft client job with clean counters, ready to sub. */
  const makeSubbable = (s: GameState): Project => {
    const p = projectsOf(s)[0];
    p.totalSqFt = 4000;
    p.contractValue = 20000;
    p.ceilingShare = 0.25;
    p.framed = 0;
    p.insulated = 0;
    p.hungWalls = 0;
    p.hungCeilings = 0;
    p.taped = 0;
    p.inspectedFramed = 0;
    p.inspectedHung = 0;
    p.gcId = "harbourline";
    p.gcName = "Harbourline Construction";
    return p;
  };

  it("small jobs can't be subbed, and neither can finished phases", () => {
    const s = fresh();
    expect(subBlocker(s, projectsOf(s)[0], "framing")).toMatch(/2,500/);
    const p = makeSubbable(s);
    p.framed = 4000;
    expect(subBlocker(s, p, "framing")).toMatch(/already done/);
    expect(requestSubOffers(s, p.id, "whole").ok).toBe(false); // rep 0, and crew already started
  });

  it("offers: 3 distinct firms, price and days inside the bands", () => {
    const s = fresh();
    const p = makeSubbable(s);
    expect(requestSubOffers(s, p.id, "framing").ok).toBe(true);
    const offers = p.subOffers!;
    expect(offers.phase).toBe("framing");
    expect(offers.list).toHaveLength(3);
    expect(new Set(offers.list.map((o) => o.firm)).size).toBe(3);
    for (const o of offers.list) {
      expect(o.price).toBeGreaterThanOrEqual(Math.floor(4000 * 1.05 * 0.85) - 1);
      expect(o.price).toBeLessThanOrEqual(Math.ceil(4000 * 1.05 * 1.25) + 1);
      expect(o.days).toBeGreaterThanOrEqual(10);
      expect(o.days).toBeLessThanOrEqual(19);
      expect(o.reliability).toBeGreaterThanOrEqual(0.5);
      expect(o.reliability).toBeLessThanOrEqual(0.97);
    }
  });

  it("accept → daily draws and progress → clean completion, payments conserved", () => {
    const s = fresh();
    const p = makeSubbable(s);
    requestSubOffers(s, p.id, "framing");
    expect(acceptSub(s, p.id, 0).ok).toBe(true);
    const sub = p.subs![0];
    sub.reliability = 0.97; // a proven firm: no walk-off, clean finish
    const cashBefore = s.cash;
    dailySubs(s, 1);
    expect(sub.paidSoFar).toBeCloseTo(sub.priceTotal / sub.days, 6);
    expect(sub.doneSqFt).toBeGreaterThan(0);
    for (let day = 2; day <= 80 && sub.state === "active"; day++) dailySubs(s, day);
    expect(sub.state).toBe("done");
    expect(framedOf(p)).toBe(4000);
    expect(sub.paidSoFar).toBeCloseTo(sub.priceTotal, 0);
    expect(cashBefore - s.cash).toBeCloseTo(sub.priceTotal, 0);
  });

  it("a cheap sub can walk off: draws are lost and the remaining area returns to the crew", () => {
    let hit: { s: GameState; p: Project } | null = null;
    for (let seed = 1; seed <= 40 && !hit; seed++) {
      const s = fresh(seed);
      const p = makeSubbable(s);
      requestSubOffers(s, p.id, "framing");
      acceptSub(s, p.id, 0);
      const sub = p.subs![0];
      sub.reliability = 0.5; // the cheapest kind of firm
      sub.days = 40; // a long job: many days spent past the 40% mark
      for (let day = 1; day <= 40 && sub.state === "active"; day++) dailySubs(s, day);
      if (sub.state === "walked") hit = { s, p };
    }
    expect(hit).not.toBeNull();
    const { s, p } = hit!;
    const sub = p.subs![0];
    expect(sub.paidSoFar).toBeGreaterThan(0); // money went out…
    expect(framedOf(p)).toBeLessThan(4000); // …and the hole is the crew's again
    expect(subBlocksTask(p, "frameWalls")).toBe(false);
    expect((s.history ?? []).some((h) => h.text.includes(sub.firm) && h.text.includes("walked off"))).toBe(true);
  });

  it("sloppy completion reopens 5% as rework and costs standing with the GC", () => {
    let hit: { s: GameState; p: Project } | null = null;
    for (let seed = 1; seed <= 40 && !hit; seed++) {
      const s = fresh(seed);
      const p = makeSubbable(s);
      s.gcRep = { harbourline: 10, mapleCity: 10, trueNorth: 10, cornerstone: 10 };
      syncReputation(s);
      requestSubOffers(s, p.id, "framing");
      acceptSub(s, p.id, 0);
      const sub = p.subs![0];
      sub.reliability = 0.5; // a coin-flip firm
      for (let day = 1; day <= 60 && sub.state === "active"; day++) dailySubs(s, day);
      if (sub.state === "sloppy-done") hit = { s, p };
    }
    expect(hit).not.toBeNull();
    const { s, p } = hit!;
    const sub = p.subs![0];
    expect(framedOf(p)).toBe(4000 - Math.round(0.05 * sub.areaSqFt));
    expect(gcRepOf(s, "harbourline")).toBe(9); // your name is on the contract
  });

  it("whole-contract sub at rep 20: margin is the spread, not paid twice, and the sub completes every phase", () => {
    // v1.16 adaptation: breaks remove incident rolls from break
    // steps, shifting the RNG stream, so the pinned seed now lands
    // sloppy. Search seeds for a clean run like the neighbouring
    // sub tests instead of pinning one stream; every assertion
    // below is the original test's.
    let hit: { s: GameState; p: Project; cashBefore: number; cashAfter: number; repBefore: number; valueBefore: number } | null = null;
    for (let seed = 1; seed <= 40 && !hit; seed++) {
      const s = fresh(seed);
      s.gcRep = { harbourline: 24, mapleCity: 12, trueNorth: 12, cornerstone: 12 };
      syncReputation(s);
      if (s.reputation !== 20) continue;
      const p = makeSubbable(s);
      if (!requestSubOffers(s, p.id, "whole").ok) continue;
      const cashBefore = s.cash;
      const repBefore = s.reputation;
      if (!acceptSub(s, p.id, 0).ok) continue;
      const cashAfter = s.cash;
      const valueBefore = p.contractValue;
      const sub = p.subs![0];
      if (sub.phase !== "whole") continue;
      sub.reliability = 0.97;
      // Drive the real clock: inspections must book and resolve for
      // the sub's taping to proceed, exactly as in live play.
      for (let day = 0; day < sub.days + 40 && sub.state === "active"; day++)
        advance(s, daysToMinutes(1));
      if (sub.state === "done" && p.totalSqFt === 4000) hit = { s, p, cashBefore, cashAfter, repBefore, valueBefore };
    }
    expect(hit).not.toBeNull();
    const { p, cashBefore, cashAfter, repBefore } = hit!;
    expect(repBefore).toBe(20);
    // v1.52.2 QA adaptation: the 12% was banked at award AND kept as
    // the billing spread — margin paid twice. Now award moves no cash.
    expect(cashAfter).toBe(cashBefore);
    const sub = p.subs![0];
    expect(sub.phase).toBe("whole");
    expect(sub.state).toBe("done");
    expect(framedOf(p)).toBe(4000);
    expect(insulatedOf(p)).toBe(4000);
    expect(projectHung(p)).toBe(4000);
    expect(p.taped).toBe(4000);
    expect(sub.paidSoFar).toBeCloseTo(sub.priceTotal, 0);
  });

  it("the crew makes no progress on a subbed phase", () => {
    const s = fresh();
    const p = makeSubbable(s);
    requestSubOffers(s, p.id, "framing");
    acceptSub(s, p.id, 0);
    expect(subBlocksTask(p, "frameWalls")).toBe(true);
    s.lumberFloor = 50;
    s.time = 7 * 60;
    s.workers.forEach((w, i) => (w.task = i === 0 ? "frameWalls" : "idle"));
    advance(s, 15); // flush the day-0 daily gate: the sub's first day lands
    const subDay = framedOf(p);
    expect(subDay).toBeGreaterThan(0); // the sub worked; that progress is theirs
    advance(s, 120);
    expect(framedOf(p)).toBe(subDay); // the stood-down crew added nothing
    expect(s.lumberFloor).toBe(50); // and drew no material
  });

  it("an active sub survives a serialize round-trip", () => {
    const s = fresh();
    const p = makeSubbable(s);
    requestSubOffers(s, p.id, "taping");
    acceptSub(s, p.id, 0);
    dailySubs(s, 1);
    expect(p.subs![0].paidSoFar).toBeGreaterThan(0);
    const back = deserialize(serialize(s))!;
    const bp = projectsOf(back)[0];
    expect(bp.subs).toHaveLength(1);
    expect(bp.subs![0].state).toBe("active");
    expect(bp.subs![0].firm).toBe(p.subs![0].firm);
    expect(bp.subs![0].paidSoFar).toBeCloseTo(p.subs![0].paidSoFar, 6);
  });

  it("the Site card shows the Subcontracting section with offer buttons", () => {
    const s = fresh();
    makeSubbable(s);
    const html = renderGame(s, "site", null);
    expect(html).toContain("Subcontracting");
    expect(html).toContain('data-action="sub-offers"');
    expect(html).toContain('data-phase="framing"');
  });
});

describe("v1.10 first light: key art & portraits (presentation only)", () => {
  it("the creation screen leads with the watercolour key art", () => {
    const html = renderCreation();
    expect(html).toContain('class="art-hero"');
    expect(html).toContain('src="data:image/webp;base64,');
  });

  it("the people ledger shows a portrait for each of the named four", () => {
    const s = fresh();
    const html = renderGame(s, "record", null);
    for (const id of ["bev", "brent", "dana", "gord"]) {
      expect(PORTRAITS[id]).toContain("data:image/webp;base64,");
    }
    expect(html).toContain('class="portrait" src="data:image/webp;base64,');
  });
});

describe("v1.11 the painted town: tab header plates (presentation only)", () => {
  it("HEADERS carries a painted plate for all nine tabs", () => {
    for (const tab of ["site", "city", "crew", "skills", "bids", "events", "cards", "record", "life"]) {
      expect(HEADERS[tab]).toContain("data:image/webp;base64,");
    }
    expect(Object.keys(HEADERS)).toHaveLength(9);
  });

  it("tab pages lead with their painted header plate", () => {
    const s = fresh();
    for (const tab of ["site", "crew"] as const) {
      const html = renderGame(s, tab, null);
      expect(html).toContain('class="tab-header" src="data:image/webp;base64,');
    }
  });
});

describe("v1.12 gameplay ease (UX only)", () => {
  it("keeps an exported save code in the redrawn Record tab, near the top", () => {
    const s = fresh();
    const html = renderGame(s, "record", null, { saveCode: "TEST-SAVE-CODE-123" });
    expect(html).toContain('id="saveCode" rows="4" placeholder="Save code">TEST-SAVE-CODE-123</textarea>');
    expect(html.indexOf("Move your save")).toBeLessThan(html.indexOf("<h2>People</h2>"));
    expect(html.indexOf("Move your save")).toBeLessThan(html.indexOf("<h2>The ledger</h2>"));
  });

  it("puts Materials above project cards and explains the yard-to-floor step", () => {
    // v1.44 adaptation: Materials lives on the Yard & Orders face;
    // project cards on Active Work. The yard-to-floor teaching
    // still rides with Materials.
    // v1.45 adaptation: the project stands as a folded job row —
    // its name leads the summary, not an <h2>.
    const s = fresh();
    const p = projectsOf(s)[0];
    expect(renderGame(s, "site", null)).toContain(`<strong>${p.name.split(",")[0]}</strong>`);
    expect(renderGame(s, "site", null)).not.toContain("<h2>Materials</h2>");
    setSiteView(s, "yard");
    const html = renderGame(s, "site", null);
    expect(html).toContain("<h2>Materials</h2>");
    expect(html).toContain("<strong>Stock floors</strong> is the yard-to-floor step");
    expect(html).toContain("deliveries land in the yard first");
  });

  it("re-renders a worker's Training disclosure open from view state", () => {
    const s = fresh();
    const worker = s.workers[1];
    const closed = renderGame(s, "crew", null);
    expect(closed).toContain(`<details data-training-worker="${worker.id}">`);
    const open = renderGame(s, "crew", null, { openTrainingWorkerIds: [worker.id] });
    expect(open).toContain(`<details data-training-worker="${worker.id}" open>`);
  });

  it("names the nobody-assigned, lumber-exhausted and supervision stalls on Site", () => {
    const unassigned = fresh();
    const first = projectsOf(unassigned)[0];
    const second = { ...first, id: "p-unassigned", name: "Unassigned job", framed: 100 };
    unassigned.projects = [first, second];
    for (const w of unassigned.workers) w.projectId = first.id;
    expect(renderGame(unassigned, "site", null)).toContain("Nobody is assigned to this job");

    const lumber = fresh();
    const lp = projectsOf(lumber)[0];
    lp.framed = 500;
    lumber.lumberFloor = 0;
    lumber.lumberYard = 5;
    lumber.workers[0].task = "frameWalls";
    const lumberHtml = renderGame(lumber, "site", null);
    expect(lumberHtml).toContain("Framing is out of lumber on the floor");
    expect(lumberHtml).toContain("Stock floors to move bundles from the yard");

    const supervised = fresh();
    supervised.workers[0].role = "journeyperson";
    delete supervised.workers[0].certs.supervisor;
    for (const w of supervised.workers) w.task = "frameWalls";
    expect(renderGame(supervised, "site", null)).toContain("Supervision is over capacity");
  });

  it("marks subcontractor-held Crew tasks disabled with the reason", () => {
    const s = fresh();
    const p = projectsOf(s)[0];
    p.totalSqFt = 4000;
    p.framed = 0;
    expect(requestSubOffers(s, p.id, "framing").ok).toBe(true);
    expect(acceptSub(s, p.id, 0).ok).toBe(true);
    const firm = p.subs![0].firm;
    const html = renderGame(s, "crew", null);
    // v1.45 adaptation: tasks are picker options now — same
    // closure, same reason in words. v1.52.1: the reason stands in
    // the label itself, not only the hover title a phone can't see.
    expect(html).toMatch(/<option value="frameWalls"[^>]*disabled[^>]*title="Subbed out — [^"]+ holds this phase">Frame walls — Subbed out — [^<]+ holds this phase<\/option>/);
    expect(html).toContain(firm);
  });

  it("shows only built phases as scope chips on tender and gig cards", () => {
    const s = fresh();
    s.tenders = [{ ...s.tenders[0], kind: "commercial", totalSqFt: 5000 }];
    const tenderHtml = renderGame(s, "bids", null);
    for (const phase of ["Excavation", "Framing", "Insulation", "Drywall hang", "Drywall tape"]) {
      expect(tenderHtml).toContain(`<span class="chip scope-chip">${phase}</span>`);
    }
    expect(tenderHtml).not.toContain("Plumbing");

    s.careerStage = "labourer";
    s.tenders = [{ ...s.tenders[0], kind: "residential", totalSqFt: 500 }];
    const gigHtml = renderGame(s, "bids", null);
    expect(gigHtml).toContain('<span class="chip scope-chip">Framing</span>');
    expect(gigHtml).not.toContain('<span class="chip scope-chip">Excavation</span>');
  });

  it("leads crew cards with specialist identity and de-emphasizes off-trade tasks", () => {
    const s = fresh();
    const worker = s.workers[1];
    worker.task = "idle";
    for (const skill of Object.keys(worker.xp) as (keyof typeof worker.xp)[]) worker.xp[skill] = 0;
    worker.xp.framing = xpForLevel(10);
    const html = renderGame(s, "crew", null);
    expect(html).toContain('<span class="specialist">Framer · Framing Lv 10</span>');
    // v1.45 adaptation: specialty/off-trade ride the task
    // picker's options, specialty also named in words.
    expect(html).toContain(`<select data-action="task" data-value-field="t" data-w="${worker.id}"`);
    expect(html).toContain(`<option value="frameWalls" class="specialty">Frame walls · specialty</option>`);
    expect(html).toContain(`<option value="tape" class="off-trade">Tape</option>`);
  });
});
describe("v1.13 site to site (the juggle, slice 1)", () => {
  const career = (seed = 42) =>
    newGame({ playerName: "Jay", companyName: "Test Co", trait: "safetyMinded", seed, careerStart: true });

  it("posts three different days of work, not three sizes", () => {
    const s = career(9);
    expect(s.tenders).toHaveLength(3);
    const archs = s.tenders.map((t) => t.gig!.archetype);
    expect(new Set(archs).size).toBe(3);
    const scopes = s.tenders.map((t) => t.gig!.scope.join("+"));
    expect(new Set(scopes).size).toBe(3);
    for (const t of s.tenders) {
      expect(t.gig!.pay).toBeGreaterThan(0);
      expect(t.gig!.promiseDays).toBeGreaterThanOrEqual(1);
      expect(Math.hypot(t.gig!.x, t.gig!.y)).toBeGreaterThanOrEqual(1.9);
    }
    // The full deck across seeds covers all four archetypes.
    const seen = new Set<string>();
    for (let seed = 1; seed <= 12; seed++)
      for (const t of generateGigs(career(seed), createRng(seed), 3)) seen.add(t.gig!.archetype);
    expect(seen).toEqual(new Set(["repair", "service", "board", "reno"]));
  });

  it("holds two gigs and refuses a third", () => {
    const s = career(9);
    expect(acceptGig(s, s.tenders[0].id).ok).toBe(true);
    expect(acceptGig(s, s.tenders[0].id).ok).toBe(true);
    expect(activeProjects(s).filter((p) => p.solo)).toHaveLength(2);
    const third = acceptGig(s, s.tenders[0].id);
    expect(third.ok).toBe(false);
    expect(third.ok ? "" : third.reason).toContain("holding 2 gigs");
    for (const p of activeProjects(s)) expect(p.gig!.promiseDay).toBe(dayOf(s.time) + p.gig!.promiseDays);
  });

  it("partial scopes arrive with the un-sold phases already standing", () => {
    const s = career(9);
    // Force a tape-only service call onto the board.
    s.tenders = s.tenders.map((t) => ({
      ...t,
      gig: { ...t.gig!, archetype: "service" as const, scope: ["tape" as const], promiseDays: 2 },
    }));
    expect(acceptGig(s, s.tenders[0].id).ok).toBe(true);
    const p = activeProjects(s)[0];
    expect(projectCompletion(p)).toBe(0); // not 75% before you arrive
    expect(gigNextTask(p)).toBe("tape");
    const player = s.workers[0];
    player.projectId = p.id;
    player.task = "tape";
    for (let i = 0; i < 48 && !p.completed; i++) advance(s, 60);
    expect(p.completed).toBe(true);
    expect(s.gigRecord?.gigs).toBe(1);
    expect(s.wordOfMouth).toBe(52); // kept promise feeds the street
  });

  it("travel costs gas and clock, blocks work en route, and lands on site", () => {
    const s = career(9);
    acceptGig(s, s.tenders[0].id);
    acceptGig(s, s.tenders[0].id);
    const [a, b] = activeProjects(s);
    // Finish the auto-drive to the first gig.
    advance(s, 60);
    expect(s.playerSiteId).toBe(a.id);
    const cashBefore = s.cash;
    const r = travelToGig(s, b.id);
    expect(r.ok).toBe(true);
    expect(s.cash).toBeLessThan(cashBefore);
    expect(cashBefore - s.cash).toBeGreaterThanOrEqual(4);
    expect(cashBefore - s.cash).toBeLessThanOrEqual(18);
    expect(s.travel!.minutes).toBeGreaterThanOrEqual(15);
    expect(s.travel!.minutes).toBeLessThanOrEqual(45);
    // No teleport from the Crew tab.
    expect(assignProject(s, s.workers[0].id, a.id).ok).toBe(false);
    advance(s, 60);
    expect(s.travel).toBeNull();
    expect(s.playerSiteId).toBe(b.id);
  });

  it("cash gates the hop plainly, and the current site still pays (no soft-lock)", () => {
    const s = career(9);
    s.tenders = s.tenders.map((t) => ({
      ...t,
      gig: { ...t.gig!, archetype: "service" as const, scope: ["tape" as const], promiseDays: 4 },
    }));
    acceptGig(s, s.tenders[0].id);
    acceptGig(s, s.tenders[0].id);
    const [a, b] = activeProjects(s);
    advance(s, 60); // arrive at a
    expect(s.playerSiteId).toBe(a.id);
    s.cash = 0;
    const r = travelToGig(s, b.id);
    expect(r.ok).toBe(false);
    expect(r.ok ? "" : r.reason).toContain("Not enough for gas — finish and get paid, or wait");
    // Stranded, not stuck: work the site under your boots to cash.
    const player = s.workers[0];
    player.projectId = a.id;
    player.task = "tape";
    for (let i = 0; i < 72 && !a.completed; i++) advance(s, 60);
    expect(a.completed).toBe(true);
    expect(s.cash).toBeGreaterThan(0);
    expect(travelToGig(s, b.id).ok).toBe(true);
  });

  it("promises escalate in telegraphed stages to a walk-off", () => {
    const s = career(9);
    acceptGig(s, s.tenders[0].id);
    const p = activeProjects(s)[0];
    p.gig!.promiseDay = dayOf(s.time); // due today
    advance(s, 60);
    expect(s.log.some((l) => l.title === "Promise due today")).toBe(true);
    p.gig!.promiseDay = dayOf(s.time) - 1;
    advance(s, 60);
    expect(p.gig!.penaltyStage).toBe(1);
    p.gig!.promiseDay = dayOf(s.time) - 3;
    const wom = s.wordOfMouth!;
    advance(s, 60);
    expect(p.gig!.penaltyStage).toBe(2);
    expect(s.wordOfMouth).toBe(wom - 5);
    p.gig!.promiseDay = dayOf(s.time) - 6;
    const cash = s.cash;
    advance(s, 60);
    expect(p.completed).toBe(true);
    expect(p.gigWalkedOff).toBe(true);
    expect(s.cash).toBe(cash); // no pay
    expect(s.juggleStats!.walkOffs).toBe(1);
    expect(s.tenders.length).toBe(3); // board topped back up
  });

  it("late completion pays docked, and colliding promises read as strain", () => {
    const s = career(9);
    s.tenders = s.tenders.map((t) => ({
      ...t,
      gig: { ...t.gig!, archetype: "service" as const, scope: ["tape" as const], promiseDays: 4 },
    }));
    acceptGig(s, s.tenders[0].id);
    acceptGig(s, s.tenders[0].id);
    const [a, b] = activeProjects(s);
    a.gig!.promiseDay = dayOf(s.time);
    b.gig!.promiseDay = dayOf(s.time);
    expect(juggleStrain(s).level).toBe(2);
    a.gig!.penaltyStage = 1;
    const cash = s.cash;
    advance(s, 60); // arrive
    const player = s.workers[0];
    player.projectId = a.id;
    player.task = "tape";
    for (let i = 0; i < 72 && !a.completed; i++) advance(s, 60);
    expect(a.completed).toBe(true);
    expect(s.cash).toBeCloseTo(cash + Math.round(a.contractValue * 0.9), 0);
    expect(s.juggleStats!.dockedPay).toBe(Math.round(a.contractValue * 0.1));
  });

  it("dispatch, week strip, and gig cards show the terms before commitment", () => {
    const s = career(9);
    const board = renderGame(s, "bids", null);
    expect(board).toContain("Promise: done by end of day");
    expect(board).toContain("the client walks and pays nothing");
    expect(board).toContain("gas.");
    expect(board).toContain("hold 2 gigs at once");
    acceptGig(s, s.tenders[0].id);
    acceptGig(s, s.tenders[0].id);
    const [a, b] = activeProjects(s);
    a.gig!.promiseDay = dayOf(s.time) + 1;
    b.gig!.promiseDay = dayOf(s.time) + 1;
    const site = renderGame(s, "site", null);
    expect(site).toContain("Dispatch");
    expect(site).toContain("Suggested next move:");
    expect(site).toContain("2/2 gigs held");
    // v1.53 adaptation: calendar/week strip off the page; the
    // appetite dial rides in Dispatch instead.
    expect(site).not.toContain("week-strip");
    expect(site).not.toContain("The Calendar");
    expect(site).toContain('data-action="appetite"');
    expect(site).toContain("Double-booked");
    expect(site).toContain("Drive there");
    expect(site).toContain("Word of mouth");
  });

  it("a pre-v1.13 prologue save backfills with a generous promise", () => {
    const s = career(9);
    acceptGig(s, s.tenders[0].id);
    const raw = JSON.parse(serialize(s)) as GameState;
    // Strip every v1.13 field, as a v1.12 save would lack them.
    delete raw.playerSiteId;
    delete raw.travel;
    delete raw.wordOfMouth;
    delete raw.juggleStats;
    for (const p of raw.projects ?? []) delete p.gig;
    for (const t of raw.tenders) delete t.gig;
    const loaded = deserialize(JSON.stringify(raw))!;
    const p = activeProjects(loaded)[0];
    expect(p.gig).toBeDefined();
    expect(gigScopeOf(p)).toEqual(["framing", "insulation", "hang", "tape"]);
    expect(p.gig!.promiseDay).toBe(dayOf(loaded.time) + 4);
    expect(loaded.playerSiteId).toBe(p.id);
    expect(loaded.wordOfMouth).toBe(50);
    expect(() => renderGame(loaded, "site", null)).not.toThrow();
    expect(() => renderGame(loaded, "bids", null)).not.toThrow();
  });
});


describe("v1.14 the service board (the juggle, slice 2)", () => {
  const ownerWithGig = (seed = 42) => {
    const s = fresh(seed);
    const t = s.serviceBoard![0];
    expect(acceptGig(s, t.id).ok).toBe(true);
    return { s, p: heldGigs(s)[0] };
  };

  it("the board and held gigs survive registration, promises intact", () => {
    const s = newGame({ playerName: "Jay", companyName: "Test Co", trait: "safetyMinded", seed: 9, careerStart: true });
    acceptGig(s, s.tenders[0].id);
    const held = activeProjects(s)[0];
    const promiseDay = held.gig!.promiseDay;
    const unaccepted = s.tenders.map((t) => t.id);
    s.sponsorId = "harbourlineSub";
    s.apprenticeHours = 40;
    s.cash = 5000;
    expect(registerBusiness(s).ok).toBe(true);
    expect(s.careerStage).toBe("owner");
    // Held gig rides through, promise still ticking; nobody teleported.
    expect(heldGigs(s).map((p) => p.id)).toContain(held.id);
    expect(held.gig!.promiseDay).toBe(promiseDay);
    expect(s.workers[0].travel?.toProjectId ?? s.workers[0].siteId ?? s.playerSiteId).toBe(held.id);
    // Unaccepted postings moved to the service board, topped to 3;
    // the plan room holds tenders only.
    expect(s.serviceBoard!.length).toBe(3);
    for (const id of unaccepted) expect(s.serviceBoard!.map((t) => t.id)).toContain(id);
    expect(s.tenders.every((t) => t.gig === undefined)).toBe(true);
    expect(gigSlotCap(s)).toBe(3);
    expect(renderGame(s, "bids", null)).toContain("Service board");
  });

  it("held slots and postings scale with reputation and word of mouth", () => {
    const s = fresh();
    const at = (rep: number, wom: number) => {
      s.reputation = rep;
      s.wordOfMouth = wom;
      return [gigSlotCap(s), servicePostingCap(s)];
    };
    expect(at(0, 50)).toEqual([3, 3]);
    expect(at(8, 50)).toEqual([4, 4]);
    expect(at(14, 50)).toEqual([5, 5]);
    expect(at(20, 50)).toEqual([6, 6]);
    expect(at(20, 90)).toEqual([6, 6]); // capped
    expect(at(0, 90)).toEqual([3, 4]); // street loves you: one more posting
    expect(at(0, 10)).toEqual([3, 2]); // thin name: thinner board
    const c = newGame({ playerName: "Jay", companyName: "Test Co", trait: "safetyMinded", seed: 9, careerStart: true });
    expect(gigSlotCap(c)).toBe(2);
    expect(servicePostingCap(c)).toBe(3);
  });

  it("word of mouth shapes the board: richer mix, rush premiums, better pay", () => {
    const sample = (wom: number) => {
      let rush = 0;
      let rich = 0;
      let payPerSqFt = 0;
      let n = 0;
      for (let seed = 1; seed <= 60; seed++) {
        const s = fresh(seed);
        s.wordOfMouth = wom;
        s.reputation = 10;
        for (const t of generateGigs(s, createRng(seed * 7919), 6)) {
          n++;
          if (t.gig!.rushPremium) rush++;
          if (t.gig!.archetype === "repair" || t.gig!.archetype === "reno") rich++;
          payPerSqFt += t.gig!.pay / t.totalSqFt;
        }
      }
      return { rush: rush / n, rich: rich / n, payPerSqFt: payPerSqFt / n };
    };
    const loved = sample(95);
    const thin = sample(10);
    expect(loved.rush).toBeGreaterThan(thin.rush);
    expect(loved.rich).toBeGreaterThan(thin.rich);
    expect(loved.payPerSqFt).toBeGreaterThan(thin.payPerSqFt);
  });

  it("rush postings carry premium, tight promise and terms on the card", () => {
    const s = fresh(3);
    s.wordOfMouth = 95;
    let rushTender: Tender | undefined;
    for (let seed = 1; seed <= 40 && !rushTender; seed++) {
      rushTender = generateGigs(s, createRng(seed * 104729), 6).find((t) => t.gig!.rushPremium);
    }
    expect(rushTender).toBeDefined();
    expect(rushTender!.gig!.urgency).not.toBe("standard");
    expect(rushTender!.gig!.materials).toBe("client");
    s.serviceBoard = [rushTender!];
    const bids = renderGame(s, "bids", null);
    expect(bids).toContain("rush premium +");
    expect(bids).toContain("supplies the material");
    expect(bids).toContain("the client walks and pays nothing");
    expect(bids).toContain("Word of mouth 95/100");
  });

  it("crews travel: hop quoted, gas paid, no work until arrival, truck bends the quote", () => {
    const { s, p } = ownerWithGig();
    const apprentice = s.workers[1];
    const cashBefore = s.cash;
    const res = assignProject(s, apprentice.id, p.id);
    expect(res.ok).toBe(true);
    expect(apprentice.travel).toBeTruthy();
    expect(s.cash).toBeLessThan(cashBefore);
    expect(s.juggleStats!.trips).toBe(1);
    const hungBefore = p.hungWalls + p.hungCeilings;
    advance(s, 10); // still driving (hop is 15+ min)
    expect(p.hungWalls + p.hungCeilings).toBe(hungBefore);
    advance(s, 60); // arrived, tools out
    expect(apprentice.travel).toBeNull();
    expect(apprentice.siteId).toBe(p.id);
    // Truck tier/condition modifies owner hops.
    const from = { x: 0, y: 0 };
    const to = { x: 6, y: 4 };
    s.truck = { tier: 0, condition: 90 };
    const beater = travelQuoteFor(s, from, to);
    s.truck = { tier: 3, condition: 90 };
    const newTruck = travelQuoteFor(s, from, to);
    expect(newTruck.gas).toBeLessThan(beater.gas);
    expect(newTruck.minutes).toBeLessThanOrEqual(beater.minutes);
    s.truck = { tier: 3, condition: 10 };
    expect(travelQuoteFor(s, from, to).gas).toBeGreaterThan(newTruck.gas);
  });

  it("cash gates crew hops at the credit limit, and a crew on a gig can always finish and get paid", () => {
    const { s, p } = ownerWithGig();
    // Second gig held, apprentice standing on the first, nearly done.
    acceptGig(s, s.serviceBoard![0].id);
    const other = heldGigs(s).find((x) => x.id !== p.id)!;
    const apprentice = s.workers[1];
    apprentice.projectId = p.id;
    apprentice.siteId = p.id;
    apprentice.travel = null;
    p.framed = p.totalSqFt;
    p.insulated = p.totalSqFt;
    p.inspectedFramed = p.totalSqFt;
    p.hungWalls = p.totalSqFt * (1 - p.ceilingShare);
    p.hungCeilings = p.totalSqFt * p.ceilingShare;
    p.inspectedHung = p.totalSqFt;
    p.taped = p.totalSqFt - 40;
    apprentice.task = "tape";
    // Firm at the credit limit: no hop is affordable.
    s.cash = -creditLimitFor(s.reputation);
    s.lastOverheadDay = dayOf(s.time); // bankruptcy is a day-end reckoning
    const blocked = travelWorkerToGig(s, apprentice.id, other.id);
    expect(blocked.ok).toBe(false);
    // But the gig under their feet completes and pays — no soft-lock.
    advance(s, 120);
    expect(p.completed).toBe(true);
    expect(s.cash).toBeGreaterThan(-creditLimitFor(s.reputation));
    expect(travelWorkerToGig(s, apprentice.id, other.id).ok).toBe(true);
  });

  it("service gigs are their own lane: they never eat a contract slot", () => {
    const { s } = ownerWithGig();
    // Two contract slots at rep 5: starter + held gig, bid still open.
    s.reputation = 5;
    s.gcRep = { harbourline: 5, mapleCity: 5, trueNorth: 5, cornerstone: 5 };
    expect(maxProjects(s)).toBe(2);
    const res = submitBid(s, s.tenders[0].id, "fair");
    expect(res.ok).toBe(true); // win or lose, the gig ate no slot
  });

  it("strain is shared across both boards", () => {
    const { s, p } = ownerWithGig();
    p.gig!.promiseDay = dayOf(s.time) + 1;
    // One service promise pressing on a live contract: strained.
    expect(juggleStrain(s).level).toBe(1);
    // Same promise with no contract work: steady.
    s.projects = (s.projects ?? []).filter((x) => x.id === p.id);
    expect(juggleStrain(s).level).toBe(0);
    // Overdue against contract work: overwhelmed.
    const { s: s2, p: p2 } = ownerWithGig(7);
    p2.gig!.promiseDay = dayOf(s2.time) - 1;
    expect(juggleStrain(s2).level).toBe(2);
  });

  it("owner service completion pays cash and name, never GC standing or legacy", () => {
    const { s, p } = ownerWithGig();
    const apprentice = s.workers[1];
    apprentice.projectId = p.id;
    apprentice.siteId = p.id;
    p.framed = p.totalSqFt;
    p.insulated = p.totalSqFt;
    p.inspectedFramed = p.totalSqFt;
    p.hungWalls = p.totalSqFt * (1 - p.ceilingShare);
    p.hungCeilings = p.totalSqFt * p.ceilingShare;
    p.inspectedHung = p.totalSqFt;
    p.taped = p.totalSqFt - 30;
    apprentice.task = "tape";
    const repBefore = s.reputation;
    const legacyBefore = legacyOf(s);
    const doneBefore = s.projectsCompletedTotal ?? 0;
    const womBefore = s.wordOfMouth ?? 50;
    const boardsBefore = s.boardsFloor;
    s.workers[0].task = "idle";
    s.workers[2].task = "idle";
    advance(s, 120);
    expect(p.completed).toBe(true);
    expect(s.reputation).toBe(repBefore);
    expect(legacyOf(s)).toBe(legacyBefore);
    expect(s.projectsCompletedTotal ?? 0).toBe(doneBefore);
    expect(s.wordOfMouth!).toBeGreaterThan(womBefore);
    expect(s.juggleStats!.serviceCompleted).toBe(1);
    expect(s.juggleStats!.serviceIncome!).toBeGreaterThan(0);
    expect(s.boardsFloor).toBe(boardsBefore); // client supplied material
  });

  it("a lone service hand is not crushed by supervision; the third hand needs a lead", () => {
    const { s, p } = ownerWithGig();
    const apprentice = s.workers[1];
    apprentice.projectId = p.id;
    apprentice.siteId = p.id;
    apprentice.task = "tape";
    const report = supervisionReport(s, p);
    expect(report.capacity).toBeGreaterThanOrEqual(2);
    expect(report.efficiency).toBe(1);
    expect(report.apprenticeEfficiency).toBe(1);
  });

  it("asking around is free once a day, and dispatch shows crews and hops", () => {
    const { s } = ownerWithGig();
    expect(refreshServiceBoard(s).ok).toBe(true);
    expect(refreshServiceBoard(s).ok).toBe(false);
    expect(gigBoardOf(s).length).toBe(servicePostingCap(s));
    const site = renderGame(s, "site", null);
    expect(site).toContain("Dispatch");
    expect(site).toContain("service gigs held");
    expect(site).toContain("Crew:");
    const crew = renderGame(s, "crew", null);
    expect(crew).toContain("gas");
    expect(crew).toContain("At:");
  });

  it("a pre-v1.14 owner save backfills board, word of mouth and worker locations", () => {
    const { s, p } = ownerWithGig();
    const raw = JSON.parse(serialize(s)) as GameState;
    delete raw.serviceBoard;
    delete raw.wordOfMouth;
    delete raw.juggleStats;
    delete raw.playerSiteId;
    delete raw.travel;
    for (const w of raw.workers) {
      delete w.siteId;
      delete w.travel;
    }
    const loaded = deserialize(JSON.stringify(raw))!;
    expect(loaded.serviceBoard!.length).toBeGreaterThan(0);
    expect(loaded.wordOfMouth).toBe(50);
    expect(loaded.juggleStats).toBeDefined();
    expect(loaded.workers.every((w) => w.siteId !== undefined)).toBe(true);
    // The held gig's promise ticks in owner stage: slip it and the dock lands.
    const gig = heldGigs(loaded).find((x) => x.id === p.id)!;
    gig.gig!.promiseDay = dayOf(loaded.time) - 1;
    advance(loaded, 60);
    expect(gig.gig!.penaltyStage).toBe(1);
    expect(() => renderGame(loaded, "bids", null)).not.toThrow();
    expect(() => renderGame(loaded, "site", null)).not.toThrow();
    expect(() => renderGame(loaded, "crew", null)).not.toThrow();
  });
});

describe("v1.15 side work & the mall", () => {
  /** Catch up `minutes` of game absence (1 real second = 1 game minute). */
  const away = (s: GameState, minutes: number) => {
    s.lastSavedReal = 0;
    return catchUpOffline(s, minutes * 1000)!;
  };

  it("focus defaults to the player's strongest field trade and can be set", () => {
    const s = fresh();
    const player = s.workers[0];
    player.xp.taping = xpForLevel(30);
    expect(focusOf(s)).toBe("taping");
    expect(setSideFocus(s, "framing").ok).toBe(true);
    expect(focusOf(s)).toBe("framing");
    // Defaults: player hires out, crew stays home.
    expect(assignmentOf(s, player)).toBe("side");
    expect(assignmentOf(s, s.workers[1])).toBe("home");
  });

  it("personal side work pays XP, sq ft, a hired-hand wage and a grade", () => {
    const s = fresh();
    s.time = 7 * 60; // shift start
    const player = s.workers[0];
    const focus = focusOf(s);
    const xpBefore = player.xp[focus];
    const summary = away(s, 8 * 60); // one full shift away
    const side = summary.report!.side!;
    expect(side).toBeDefined();
    expect(side.workers).toEqual([player.name]);
    expect(side.sqFt).toBeGreaterThan(0);
    expect(side.wages).toBeGreaterThan(0);
    expect(side.grade).toBeGreaterThanOrEqual(35);
    expect(side.grade).toBeLessThanOrEqual(98);
    // 2.5 XP/h — a quarter of online field work, under half of practice.
    const gained = player.xp[focus] - xpBefore;
    expect(gained).toBeCloseTo(side.xp, 0);
    expect(gained / 8).toBeLessThanOrEqual(3);
    expect(summary.report!.shiftHours).toBe(8);
  });

  it("offline work counts shift hours only, never raw absence", () => {
    expect(shiftHoursBetween(6 * 60 + 30, 120)).toBe(1.5); // 06:30–08:30
    expect(shiftHoursBetween(20 * 60, 10 * 60)).toBe(0); // 20:00–06:00
    expect(shiftHoursBetween(7 * 60, 14 * 1440)).toBe(112); // the cap: 14 shifts
    const s = fresh();
    s.time = 20 * 60;
    const summary = away(s, 10 * 60); // all night, no shift
    expect(summary.report!.side).toBeUndefined();
    expect(summary.report!.shiftHours).toBe(0);
  });

  it("assigned crew are absent from online work; unassigned crew are untouched", () => {
    const home = fresh(9);
    const awayState = fresh(9);
    for (const s of [home, awayState]) {
      s.time = 7 * 60;
      s.lumberFloor = 200;
      for (const w of s.workers) w.task = "frameWalls";
      setAssignment(s, s.workers[0].id, "home");
    }
    setAssignment(awayState, awayState.workers[1].id, "side");
    // v1.16 adaptation: break pace finishes the starter framing
    // inside 8 h either way, so compare over 4 h where the absent
    // hand's missing output still shows.
    away(home, 4 * 60);
    const summary = away(awayState, 4 * 60);
    expect(framedOf(projectsOf(awayState)[0])).toBeLessThan(framedOf(projectsOf(home)[0]));
    expect(summary.report!.side!.workers).toEqual([awayState.workers[1].name]);
    // Supervision does not count the absent hand either.
    const r = supervisionReport(awayState, projectsOf(awayState)[0], new Set([awayState.workers[1].id]));
    expect(r.supervised).toBeLessThan(supervisionReport(awayState, projectsOf(awayState)[0]).supervised);
  });

  it("the mall unlocks on city demand and zones move only in absence", () => {
    const s = fresh();
    expect(ensureOfflineProject(s)).toBeUndefined();
    cityOf(s).housing = 68; // residential growth demands commerce
    const mall = ensureOfflineProject(s)!;
    expect(mall).toBeDefined();
    expect(mall.zones.map((z) => z.name)).toEqual(["Structure & shell", "Interiors", "Fit-out & finishing"]);
    for (const w of s.workers) expect(setOfflineAssignment(s, w.id, "mall").ok).toBe(true);
    s.time = 7 * 60;
    const summary = away(s, 14 * 1440); // a capped absence
    expect(mall.zones[0].pct).toBeGreaterThan(0);
    expect(mallTotalPct(mall)).toBeGreaterThan(0);
    expect(mallTotalPct(mall)).toBeLessThan(15); // low-single-digit %/day, era not weekend
    expect(summary.report!.mall!.wages).toBeGreaterThan(0);
    expect(summary.report!.mall!.zoneDeltas[0].to).toBeGreaterThan(0);
    // Online time does not move it.
    const pct = mallTotalPct(mall);
    advance(s, 1440);
    expect(mallTotalPct(mall)).toBe(pct);
  });

  it("mall completion moves the city, banks legacy and stands as a building", () => {
    const s = fresh();
    cityOf(s).population = 1000;
    const mall = ensureOfflineProject(s)!;
    mall.zones[0].pct = 100;
    mall.zones[1].pct = 100;
    mall.zones[2].pct = 99;
    const jobsBefore = cityOf(s).jobs;
    const housingBefore = cityOf(s).housing;
    const legacyBefore = legacyOf(s);
    for (const w of s.workers) setAssignment(s, w.id, "mall");
    s.time = 7 * 60;
    const summary = away(s, 3 * 1440);
    expect(mall.completedDay).toBeDefined();
    expect(summary.report!.mall!.completed).toBe(true);
    expect(cityOf(s).jobs).toBe(Math.min(100, jobsBefore + 8));
    expect(cityOf(s).housing).toBe(Math.max(10, housingBefore - 4));
    expect(legacyOf(s)).toBe(legacyBefore + 15);
    expect(cityOf(s).buildings.some((b) => b.name === mall.name)).toBe(true);
    // Nobody stays assigned to a finished mall.
    expect(s.workers.every((w) => assignmentOf(s, w) !== "mall")).toBe(true);
    expect(renderGame(s, "city", null)).toContain(mall.name);
  });

  it("return fatigue is scaled, capped, and never pushed past 65", () => {
    const s = fresh();
    s.time = 7 * 60;
    s.workers[0].fatigue = 0;
    away(s, 14 * 1440);
    expect(s.workers[0].fatigue).toBeCloseTo(18, 0); // cap, not 35
    const tired = fresh();
    tired.time = 7 * 60;
    tired.workers[0].fatigue = 60;
    away(tired, 14 * 1440);
    expect(tired.workers[0].fatigue).toBeLessThanOrEqual(65);
    expect(tired.workers[0].fatigue).toBeGreaterThan(60);
  });

  it("the return report headlines a slipped promise before side-work rewards", () => {
    const s = newGame({ playerName: "Jay", companyName: "Test Co", trait: "safetyMinded", seed: 5, careerStart: true });
    expect(acceptGig(s, s.tenders[0].id).ok).toBe(true);
    const gig = heldGigs(s)[0];
    gig.gig!.promiseDay = dayOf(s.time) - 1; // already a day late at departure
    s.travel = null;
    s.workers[0].travel = null;
    s.time = 7 * 60;
    const summary = away(s, 1440); // player moonlights by default; nobody works the gig
    const report = summary.report!;
    expect(report.headlines.length).toBeGreaterThan(0);
    expect(report.headlines[0]).toContain("docked");
    const html = renderGame(s, "site", null, { returnReport: report });
    expect(html).toContain("Welcome back");
    expect(html.indexOf("docked")).toBeLessThan(html.indexOf("Side work"));
    expect(html).toContain("dismiss-report");
  });

  it("old saves backfill: defaults read clean, malformed fields drop, board tops up", () => {
    const s = fresh();
    const raw = JSON.parse(serialize(s));
    delete raw.sideWork;
    delete raw.offlineProject;
    raw.tenders = raw.tenders.slice(0, 3); // a v1.14 board
    const loaded = deserialize(JSON.stringify(raw))!;
    expect(loaded.tenders.length).toBe(5);
    expect(assignmentOf(loaded, loaded.workers[0])).toBe("side");
    expect(assignmentOf(loaded, loaded.workers[1])).toBe("home");
    expect(focusOf(loaded)).toBeDefined();
    raw.sideWork = { focus: "alchemy", assignments: { 1: "moon" } };
    const cleaned = deserialize(JSON.stringify(raw))!;
    expect(cleaned.sideWork!.focus).toBeUndefined();
    expect(cleaned.sideWork!.assignments![1]).toBeUndefined();
    expect(() => renderGame(loaded, "crew", null)).not.toThrow();
    // v1.44 adaptation: the away plan is its own Crew face.
    setCrewView(loaded, "away");
    expect(renderGame(loaded, "crew", null)).toContain("While you're away");
  });

  it("tender board: five base, floor three, boom six, always one biddable", () => {
    const s = fresh();
    expect(s.tenders).toHaveLength(5);
    expect(s.tenders.some((t) => isBiddableTender(s, t))).toBe(true);
    expect(tenderBoardSize(s)).toBe(5);
    economyOf(s).phase = "boom";
    expect(tenderBoardSize(s)).toBe(6);
    economyOf(s).phase = "slowdown";
    expect(tenderBoardSize(s)).toBe(4);
    s.time = 300 * 1440; // winter
    expect(tenderBoardSize(s)).toBe(3); // winter + slowdown floor
    economyOf(s).phase = "steady";
    expect(tenderBoardSize(s)).toBe(4);
    // Top-up fills without discarding cards under consideration.
    s.time = 7 * 60;
    economyOf(s).phase = "steady";
    const kept = s.tenders.slice(0, 2);
    s.tenders = [...kept];
    expect(topUpTenderBoard(s)).toBe(3);
    expect(s.tenders).toHaveLength(5);
    expect(s.tenders[0]).toBe(kept[0]);
    expect(s.tenders[1]).toBe(kept[1]);
    // An all-out-of-reach board swaps one card for a biddable one.
    s.tenders = s.tenders.map((t) => ({ ...t, kind: "commercial" as const, totalSqFt: 40000, requiresCor: true }));
    expect(s.tenders.some((t) => isBiddableTender(s, t))).toBe(false);
    topUpTenderBoard(s);
    expect(s.tenders.some((t) => isBiddableTender(s, t))).toBe(true);
    // Daily rollover self-heals a thin board.
    s.tenders = s.tenders.slice(0, 1);
    s.lastOverheadDay = dayOf(s.time);
    advance(s, 1440);
    expect(s.tenders.length).toBeGreaterThanOrEqual(3);
  });
});

/* ---------- v1.16 The Body ---------- */
import {
  ACHIEVEMENTS,
  TASK_DEMANDS,
  attrOf,
  bandName,
  breakAt,
  breakLoyaltyDelta,
  decayAttributes,
  deriveAttributes,
  evaluateAchievements,
  fatigueRatePerHour,
  growAttributes,
  mismatchRiskMult,
  sheetReading,
  strainBodyFactor,
} from "../src/game/attributes";
import { setBreakPolicy } from "../src/game/actions";

describe("v1.16 The Body — attributes & fatigue", () => {
  it("derives starting bodies from role, trait and skills; backfills old saves", () => {
    const bull = makeWorker(50, "Bull", "journeyperson", "bullHeaded");
    const detail = makeWorker(51, "Dee", "journeyperson", "detailOriented");
    expect(attrOf(bull, "strength")).toBeGreaterThan(attrOf(detail, "strength"));
    expect(attrOf(detail, "focus")).toBeGreaterThan(attrOf(bull, "focus"));
    expect(bull.attrBase).toEqual(bull.attrs);
    // Old save: strip the body, round-trip, derivation restores it.
    const s = fresh();
    for (const w of s.workers) {
      w.attrs = undefined;
      w.attrBase = undefined;
    }
    const back = deserialize(serialize(s))!;
    for (const w of back.workers) {
      expect(w.attrs).toBeDefined();
      expect(w.attrBase).toEqual(w.attrs);
      expect(attrOf(w, "stamina")).toBeGreaterThan(5);
    }
    // Malformed values are re-derived, never trusted.
    const bad = fresh();
    (bad.workers[0] as { attrs: unknown }).attrs = { strength: "ox" };
    const healed = deserialize(serialize(bad))!;
    expect(typeof attrOf(healed.workers[0], "strength")).toBe("number");
  });

  it("fatigue is demand ÷ body: average body tires at the old flat rate", () => {
    const w = makeWorker(60, "Avg", "journeyperson", "networker");
    w.attrs = { strength: 10, dexterity: 10, stamina: 10, focus: 10 };
    expect(fatigueRatePerHour(w, TASK_DEMANDS.frameWalls)).toBeCloseTo(5, 5);
    expect(fatigueRatePerHour(w, { ...TASK_DEMANDS.tape, intensity: 0.4 })).toBeCloseTo(2, 5);
    // Taping asks dexterity+focus, hardly strength (Richard's example).
    const strong = makeWorker(61, "Ox", "journeyperson", "bullHeaded");
    strong.attrs = { strength: 16, dexterity: 7, stamina: 10, focus: 7 };
    const deft = makeWorker(62, "Deft", "journeyperson", "detailOriented");
    deft.attrs = { strength: 7, dexterity: 16, stamina: 10, focus: 16 };
    expect(fatigueRatePerHour(deft, TASK_DEMANDS.tape)).toBeLessThan(
      fatigueRatePerHour(strong, TASK_DEMANDS.tape),
    );
    expect(fatigueRatePerHour(strong, TASK_DEMANDS.hangCeilings)).toBeLessThan(
      fatigueRatePerHour(deft, TASK_DEMANDS.hangCeilings),
    );
    // Mismatch is incident pressure, never a block.
    expect(mismatchRiskMult(strong, TASK_DEMANDS.tape)).toBeGreaterThan(1);
    expect(mismatchRiskMult(deft, TASK_DEMANDS.tape)).toBeLessThan(1);
  });

  it("break beats land in the shift and compliance is character", () => {
    const mk = (trait: Parameters<typeof makeWorker>[3]) => makeWorker(70, "Hand", "journeyperson", trait);
    const bull = mk("bullHeaded");
    const old = mk("oldSchool");
    const safe = mk("safetyMinded");
    const passion = mk("passionate");
    // Flexible: bull skips coffee, passion skips afternoon, all eat.
    expect(breakAt(bull, "flexible", 575)).toBeNull();
    expect(breakAt(bull, "flexible", 730)?.kind).toBe("lunch");
    expect(breakAt(passion, "flexible", 575)?.kind).toBe("morning");
    expect(breakAt(passion, "flexible", 845)).toBeNull();
    // Strict: everyone keeps every beat; old-school lunch runs long.
    expect(breakAt(bull, "strict", 575)?.kind).toBe("morning");
    expect(breakAt(old, "strict", 760)?.kind).toBe("lunch");
    // Push: short lunch, no coffee — except old-school full lunch
    // and safety-minded taking every break regardless.
    expect(breakAt(bull, "push", 575)).toBeNull();
    expect(breakAt(bull, "push", 740)).toBeNull();
    expect(breakAt(old, "push", 740)?.kind).toBe("lunch");
    expect(breakAt(safe, "push", 575)?.kind).toBe("morning");
    expect(breakAt(safe, "push", 740)?.kind).toBe("lunch");
    // Outside beats: no break.
    expect(breakAt(safe, "strict", 600)).toBeNull();
  });

  it("break policy is a lever with a loyalty bill, doubled by union push", () => {
    const s = fresh();
    expect(setBreakPolicy(s, "push").ok).toBe(true);
    expect(s.breakPolicy).toBe("push");
    expect(setBreakPolicy(s, "strict").ok).toBe(true);
    const safe = makeWorker(71, "Safe", "journeyperson", "safetyMinded");
    const bull = makeWorker(72, "Bull", "journeyperson", "bullHeaded");
    expect(breakLoyaltyDelta(safe, "strict", false)).toBeGreaterThan(0);
    expect(breakLoyaltyDelta(safe, "push", false)).toBeLessThan(breakLoyaltyDelta(bull, "push", false));
    expect(breakLoyaltyDelta(bull, "push", true)).toBeLessThan(breakLoyaltyDelta(bull, "push", false));
    // Rendered on the Crew tab (v1.44: Breaks under Policies &
    // Hire, the body sheet in the roster drawer).
    setCrewView(s, "policies");
    expect(renderGame(s, "crew", null)).toContain("Breaks");
    setCrewView(s, "roster");
    expect(renderGame(s, "crew", null)).toContain("The body");
  });

  it("growth resists and never caps; decay ebbs unused attributes on worked days only", () => {
    const w = makeWorker(80, "Grow", "journeyperson", "skillOriented");
    w.attrs = { strength: 10, dexterity: 10, stamina: 10, focus: 10 };
    w.attrBase = { ...w.attrs };
    growAttributes(w, TASK_DEMANDS.tape, 100, 5);
    const firstGain = attrOf(w, "dexterity") - 10;
    expect(firstGain).toBeGreaterThan(0);
    // Same hours at a honed attribute gain less: resistance.
    w.attrs.dexterity = 18;
    growAttributes(w, TASK_DEMANDS.tape, 100, 6);
    expect(attrOf(w, "dexterity") - 18).toBeLessThan(firstGain);
    expect(attrOf(w, "dexterity")).toBeGreaterThan(18); // no cap
    // Decay: worked day 6 taping (dex/focus/stamina used), strength
    // unused and above baseline ebbs; used attributes do not.
    w.attrs.strength = 11.01;
    w.attrBase.strength = 10;
    const dexBefore = attrOf(w, "dexterity");
    const slips = decayAttributes(w, 6);
    expect(attrOf(w, "strength")).toBeCloseTo(10.998, 3);
    expect(attrOf(w, "dexterity")).toBe(dexBefore);
    expect(slips).toHaveLength(1); // 11.01 → 10.998 slips Sturdy → Average
    expect(slips[0].attr).toBe("strength");
    // A day not worked: no decay at all.
    const strBefore = attrOf(w, "strength");
    decayAttributes(w, 99);
    expect(attrOf(w, "strength")).toBe(strBefore);
    // Baseline is the floor.
    w.attrs.strength = 10.005;
    decayAttributes(w, 6);
    expect(attrOf(w, "strength")).toBe(10);
  });

  it("offline absence never decays, and side work grows the focus body", () => {
    const s = fresh(11);
    const player = s.workers[0];
    player.attrs = { strength: 14, dexterity: 10, stamina: 10, focus: 10 };
    player.attrBase = { strength: 10, dexterity: 10, stamina: 10, focus: 10 };
    player.workedDay = dayOf(s.time);
    s.time = 7 * 60;
    s.lastSavedReal = Date.now() - 3 * 24 * 3600 * 1000; // 3 real days → capped absence
    const dexBefore = attrOf(player, "dexterity");
    catchUpOffline(s);
    // Strength unused the whole absence: no rot offline.
    expect(attrOf(player, "strength")).toBe(14);
    // Focus trade body maintained/grown by side work.
    const focus = attrOf(player, "focus");
    expect(focus).toBeGreaterThanOrEqual(10);
    expect(attrOf(player, "dexterity")).toBeGreaterThanOrEqual(dexBefore);
  });

  it("bands resolve into numbers as supervision grows; own body always exact", () => {
    const s = fresh();
    const crew = s.workers[1];
    crew.attrs = { strength: 14.4, dexterity: 10, stamina: 10, focus: 10 };
    const player = s.workers[0];
    player.xp.supervision = xpForLevel(1);
    expect(sheetReading(s, crew, "strength").label).toBe("Powerful");
    expect(sheetReading(s, crew, "strength").exact).toBe(false);
    player.xp.supervision = xpForLevel(6);
    expect(sheetReading(s, crew, "strength").label).toContain("~");
    player.xp.supervision = xpForLevel(10);
    expect(sheetReading(s, crew, "strength").label).toContain("14.4");
    expect(sheetReading(s, player, "strength").exact).toBe(true);
    expect(bandName("stamina", 18)).toBe("Iron lungs");
    expect(bandName("focus", 5)).toBe("Scattered");
  });

  it("strain reads stamina and focus", () => {
    const s = fresh();
    const player = s.workers[0];
    player.attrs = { strength: 10, dexterity: 10, stamina: 16, focus: 16 };
    const honed = strainBodyFactor(s);
    player.attrs = { strength: 10, dexterity: 10, stamina: 6, focus: 6 };
    const thin = strainBodyFactor(s);
    expect(honed).toBeLessThan(1);
    expect(thin).toBeGreaterThan(1);
    player.attrs = { strength: 10, dexterity: 10, stamina: 10, focus: 10 };
    expect(strainBodyFactor(s)).toBeCloseTo(1, 5);
  });

  it("achievements unlock retroactively and render with the codex", () => {
    const s = fresh();
    s.projectsCompletedTotal = 10;
    s.reputation = 12;
    const freshUnlocks = evaluateAchievements(s);
    const ids = freshUnlocks.map((a) => a.id);
    expect(ids).toContain("tenProjects");
    expect(ids).toContain("rep12");
    expect(ids).toContain("registered");
    // Second pass: nothing re-unlocks.
    expect(evaluateAchievements(s)).toHaveLength(0);
    expect(ACHIEVEMENTS.length).toBeGreaterThanOrEqual(18);
    const html = renderGame(s, "record", null);
    expect(html).toContain("Achievements");
    expect(html).toContain("Ten buildings standing");
    expect(html).toContain("Codex");
    expect(html).toContain("Learning cards");
    expect(html).toContain("Finishes by level");
  });

  it("deriveAttributes is deterministic and skill-aware", () => {
    const a = makeWorker(90, "Same", "journeyperson", "oldSchool");
    const b = makeWorker(90, "Same", "journeyperson", "oldSchool");
    expect(deriveAttributes(a)).toEqual(deriveAttributes(b));
    const taper = makeWorker(91, "Taper", "journeyperson", "detailOriented");
    taper.xp.taping = xpForLevel(20);
    taper.xp.layout = xpForLevel(15);
    expect(deriveAttributes(taper).dexterity).toBeGreaterThan(attrOf(a, "dexterity"));
  });
});

describe("v1.17 Delegation — automation unlocks", () => {
  const away = (s: GameState, minutes: number) => {
    s.lastSavedReal = 0;
    return catchUpOffline(s, minutes * 1000)!;
  };
  /** Earn a policy the honest way: meet the terms, let a step pass. */
  const earn = (s: GameState) => advance(s, 15);

  it("policies are earned, announced, and refuse to switch on before then", () => {
    const s = fresh();
    expect(setPolicyEnabled(s, "standingOrders", true).ok).toBe(false);
    expect(setPolicyEnabled(s, "bidPolicy", true).ok).toBe(false);
    s.reputation = 2;
    earn(s);
    expect(s.delegation?.unlocked?.standingOrders).toBeDefined();
    expect(s.history?.some((h) => h.text.includes("Delegation earned: Standing orders"))).toBe(true);
    expect(s.log.some((l) => l.title === "Delegation earned")).toBe(true);
    // Earned but still off until the player opts in.
    expect(s.delegation!.standingOrders.enabled).toBe(false);
    expect(setPolicyEnabled(s, "standingOrders", true).ok).toBe(true);
    // Bid policy needs Established contractor.
    expect(s.delegation?.unlocked?.bidPolicy).toBeUndefined();
    s.reputation = 12;
    earn(s);
    expect(s.delegation?.unlocked?.bidPolicy).toBeDefined();
  });

  it("foreman's board needs a foreman or PM; dispatch needs a name on the street", () => {
    const s = fresh();
    earn(s);
    expect(s.delegation?.unlocked?.foremanBoard).toBeUndefined();
    s.cash = 20000;
    expect(hire(s, "foreman").ok).toBe(true);
    earn(s);
    expect(s.delegation?.unlocked?.foremanBoard).toBeDefined();
    expect(s.delegation?.unlocked?.serviceDispatch).toBeUndefined();
    s.wordOfMouth = 55;
    earn(s);
    expect(s.delegation?.unlocked?.serviceDispatch).toBeDefined();
  });

  it("policies off = identical play (unlock bookkeeping aside)", () => {
    const a = fresh(11);
    const b = fresh(11);
    b.reputation = 2; // will earn standing orders, never switch it on
    a.reputation = 2;
    advance(a, daysToMinutes(3));
    advance(b, daysToMinutes(3));
    expect(b.cash).toBeCloseTo(a.cash, 6);
    expect(b.rngState).toBe(a.rngState);
    expect(projectCompletion(projectsOf(b)[0])).toBeCloseTo(projectCompletion(projectsOf(a)[0]), 9);
    expect(b.delegation!.standingOrders.enabled).toBe(false);
  });

  it("standing orders reorder below the floor and respect the cash guard", () => {
    const s = fresh();
    s.reputation = 2;
    s.cash = 20000;
    earn(s);
    setPolicyEnabled(s, "standingOrders", true);
    s.boardsYard = 0; s.boardsFloor = 0; s.lumberYard = 0; s.lumberFloor = 0; s.orders = [];
    advance(s, 15);
    expect(s.orders.length).toBeGreaterThan(0);
    expect(s.delegation!.stats!.orders).toBeGreaterThan(0);
    expect(s.log.some((l) => l.title === "Policy: standing order")).toBe(true);
    // Cash guard: reserve above the account holds the order and says why.
    const t = fresh();
    t.reputation = 2;
    t.cash = 500;
    earn(t);
    setPolicyEnabled(t, "standingOrders", true);
    setPolicyRule(t, "standingOrders", "cashReserve", "5000");
    t.boardsYard = 0; t.boardsFloor = 0; t.lumberYard = 0; t.lumberFloor = 0; t.orders = [];
    advance(t, 15);
    expect(t.orders).toHaveLength(0);
    expect(t.delegation!.paused!.standingOrders).toContain("cash guard");
  });

  it("foreman's board fills idle hands, manual assignment wins, sub-blocks respected", () => {
    const s = fresh();
    s.cash = 30000;
    hire(s, "foreman");
    earn(s);
    setPolicyEnabled(s, "foremanBoard", true);
    s.time = 7 * 60;
    s.lumberFloor = 100;
    const apprentice = s.workers.find((w) => w.role === "apprentice")!;
    apprentice.task = "idle";
    advance(s, 15);
    expect(apprentice.task).not.toBe("idle");
    expect(s.delegation!.stats!.assignments).toBeGreaterThan(0);
    // Manual wins: a hand productively on the player's chosen task stays.
    const p = projectsOf(s)[0];
    p.framed = p.totalSqFt; p.inspectedFramed = p.totalSqFt; p.insulated = 0;
    apprentice.task = "insulate";
    advance(s, 15);
    expect(apprentice.task).toBe("insulate");
    // Sub-block: framing subbed out, idle hand is never put on framing.
    const t = fresh();
    t.cash = 30000;
    hire(t, "foreman");
    earn(t);
    setPolicyEnabled(t, "foremanBoard", true);
    t.time = 7 * 60;
    t.lumberFloor = 100;
    const tp = projectsOf(t)[0];
    tp.subs = [{ phase: "framing", firm: "Sub Co", rate: 1, reliability: 0.9, state: "active", progress: 0, total: tp.totalSqFt, paid: 0 } as never];
    const hand = t.workers.find((w) => w.role === "apprentice")!;
    hand.task = "idle";
    advance(t, 15);
    expect(hand.task).not.toBe("frameWalls");
  });

  it("service dispatch accepts by rules, one a day, strain ceiling binds", () => {
    const s = fresh();
    s.wordOfMouth = 60;
    s.cash = 20000;
    earn(s);
    setPolicyEnabled(s, "serviceDispatch", true);
    setPolicyRule(s, "serviceDispatch", "minPayPerHour", "0");
    setPolicyRule(s, "serviceDispatch", "allowRush", "1");
    setPolicyRule(s, "serviceDispatch", "minPromiseDays", "1");
    const heldBefore = heldGigs(s).length;
    advance(s, 15);
    expect(heldGigs(s).length).toBe(heldBefore + 1);
    expect(s.delegation!.stats!.gigsAccepted).toBe(1);
    advance(s, 60); // same day: cadence cap
    expect(s.delegation!.stats!.gigsAccepted).toBe(1);
    // Strain ceiling: an overdue promise against live contracts is
    // level 2; dispatch (ceiling 1) holds and says why.
    const held = heldGigs(s)[0];
    held.gig!.promiseDay = dayOf(s.time) - 1;
    s.delegation!.lastDispatchDay = undefined;
    advance(s, daysToMinutes(1));
    expect(s.delegation!.stats!.gigsAccepted).toBe(1);
    expect(s.delegation!.paused!.serviceDispatch).toContain("strain");
  });

  it("bid policy bids once a day within slot and cash guards, never COR-gated", () => {
    const s = fresh();
    s.reputation = 12;
    s.cash = 30000;
    earn(s);
    setPolicyEnabled(s, "bidPolicy", true);
    advance(s, 15);
    expect(s.delegation!.stats!.bidsSubmitted).toBe(1);
    advance(s, 120);
    expect(s.delegation!.stats!.bidsSubmitted).toBe(1); // cadence
    // Cash guard holds.
    const t = fresh();
    t.reputation = 12;
    t.cash = 100;
    earn(t);
    setPolicyEnabled(t, "bidPolicy", true);
    setPolicyRule(t, "bidPolicy", "cashReserve", "5000");
    advance(t, 15);
    expect(t.delegation!.stats!.bidsSubmitted).toBe(0);
    expect(t.delegation!.paused!.bidPolicy).toContain("cash");
  });

  it("policies execute during offline catch-up and report themselves", () => {
    const s = fresh();
    s.reputation = 12;
    s.wordOfMouth = 60;
    s.cash = 40000;
    hire(s, "foreman");
    earn(s);
    for (const id of ["standingOrders", "foremanBoard", "serviceDispatch", "bidPolicy"] as const)
      setPolicyEnabled(s, id, true);
    setPolicyRule(s, "serviceDispatch", "minPayPerHour", "0");
    setPolicyRule(s, "serviceDispatch", "allowRush", "1");
    setPolicyRule(s, "serviceDispatch", "minPromiseDays", "1");
    s.boardsYard = 0; s.boardsFloor = 0;
    for (const w of s.workers) if (!w.isPlayer) w.task = "idle";
    s.time = 7 * 60;
    const summary = away(s, 3 * 1440);
    const pol = summary.report!.policies!;
    expect(pol).toBeDefined();
    expect(pol.orders + pol.assignments + pol.gigsAccepted + pol.bidsSubmitted).toBeGreaterThan(0);
    expect(pol.lines.length).toBeGreaterThan(0);
  });

  it("old saves backfill defaults off; malformed or unearned-on state is dropped", () => {
    const s = fresh();
    const raw = JSON.parse(serialize(s));
    delete raw.delegation;
    const loaded = deserialize(JSON.stringify(raw))!;
    expect(loaded.delegation).toBeUndefined();
    raw.delegation = { standingOrders: "yes" };
    expect(deserialize(JSON.stringify(raw))!.delegation).toBeUndefined();
    // Enabled but never earned: forced off on load.
    const t = fresh();
    t.reputation = 2;
    advance(t, 15);
    setPolicyEnabled(t, "standingOrders", true);
    const raw2 = JSON.parse(serialize(t));
    raw2.delegation.unlocked = {};
    const loaded2 = deserialize(JSON.stringify(raw2))!;
    expect(loaded2.delegation!.standingOrders.enabled).toBe(false);
  });

  it("delegation card renders locked terms and earned controls on the Crew tab", () => {
    const s = fresh();
    setCrewView(s, "policies"); // v1.44: delegation lives under Policies & Hire
    const locked = renderGame(s, "crew", null);
    expect(locked).toContain("Delegation");
    expect(locked).toContain("Earned at reputation 2");
    expect(locked).toContain("Established contractor (reputation 12)");
    s.reputation = 2;
    advance(s, 15);
    const earned = renderGame(s, "crew", null);
    expect(earned).toContain("Earned · off");
    setPolicyEnabled(s, "standingOrders", true);
    expect(renderGame(s, "crew", null)).toContain("Board floor");
  });
});

describe("v1.18 Groundwork — trade identity, surveying, clearing, lots", () => {
  const withSubdivision = (seed = 42) => {
    const s = fresh(seed);
    s.reputation = 5;
    s.cash = 40000;
    s.time = 7 * 60; // shift start
    expect(buySubdivision(s).ok).toBe(true);
    return s;
  };

  it("workers carry trade identity; labourers are undecided, cards lead with trade+stage", () => {
    const s = fresh();
    for (const w of s.workers) expect(w.trade).toBeDefined();
    const labourer = s.workers.find((w) => w.role === "labourer");
    if (labourer) expect(labourer.trade).toBe("undecided");
    const html = renderGame(s, "crew", null);
    expect(html).toMatch(/Apprentice|Journeyperson|Foreman|Labourer/);
    // A hired apprentice arrives as who they are.
    s.cash = 10000;
    const before = s.workers.length;
    expect(hire(s, "apprentice").ok).toBe(true);
    expect(s.workers.length).toBe(before + 1);
    expect(s.workers[s.workers.length - 1].trade).toBeDefined();
    expect(s.workers[s.workers.length - 1].trade).not.toBe("undecided");
  });

  it("subdivision unlocks at rep 5, cash only, eight raw lots", () => {
    const s = fresh();
    s.cash = 40000;
    expect(buySubdivision(s).ok).toBe(false); // rep gate
    s.reputation = 5;
    s.cash = 1000;
    expect(buySubdivision(s).ok).toBe(false); // cash only, no credit
    s.cash = 40000;
    expect(buySubdivision(s).ok).toBe(true);
    expect(s.subdivision!.lots).toHaveLength(8);
    expect(s.cash).toBe(40000 - 8000);
    expect(buySubdivision(s).ok).toBe(false); // one at a time
    for (const lot of s.subdivision!.lots) {
      expect(lot.done.survey).toBe(0);
      expect(lot.log).toHaveLength(0);
    }
  });

  it("order is law: survey before clear before dig, each verified and logged", () => {
    const s = withSubdivision();
    const player = s.workers.find((w) => w.isPlayer)!;
    const lot = s.subdivision!.lots[0];
    expect(assignGroundwork(s, player.id, lot.id).ok).toBe(true);
    expect(player.task).toBe("surveyLot");
    // Work shifts until the lot is excavated (faults may send the
    // crew back; the order never changes).
    for (let day = 0; day < 40 && (lot.check?.excavate as string | undefined) !== "passed"; day++) {
      advance(s, 8 * 60);
      advance(s, 16 * 60); // overnight to next shift
      if (!player.lotId && (lot.check?.excavate as string | undefined) !== "passed") assignGroundwork(s, player.id, lot.id);
    }
    expect(lot.check?.survey).toBe("passed");
    expect(lot.check?.clear).toBe("passed");
    expect(lot.check?.excavate).toBe("passed");
    expect(lot.plot.investigated).toBe(true);
    const passed = lot.log.filter((e) => !e.fault).map((e) => e.task);
    expect(passed).toEqual(["survey", "clear", "excavate"]);
    expect(lot.log[0].workers).toContain(player.name);
  });

  it("specialists stay specialists: a framer cannot survey or dig, anyone can clear", () => {
    const s = withSubdivision();
    const lot = s.subdivision!.lots[0];
    const framer = s.workers.find((w) => !w.isPlayer)!;
    framer.trade = "framing";
    framer.role = "journeyperson";
    const refused = assignGroundwork(s, framer.id, lot.id);
    expect(refused.ok).toBe(false);
    if (!refused.ok) expect(refused.reason).toContain("surveyors' work");
    // Once surveyed, clearing is anyone's labour.
    lot.done.survey = lot.required.survey;
    lot.check = { survey: "passed" };
    expect(assignGroundwork(s, framer.id, lot.id).ok).toBe(true);
    expect(framer.task).toBe("clearLot");
    // But the dig refuses him again.
    lot.done.clear = lot.required.clear;
    lot.check = { survey: "passed", clear: "passed" };
    const refused2 = assignGroundwork(s, framer.id, lot.id);
    expect(refused2.ok).toBe(false);
    if (!refused2.ok) expect(refused2.reason).toContain("operators' work");
  });

  it("apprentices assist a lead: no lead, no progress; lead arrives, dirt moves", () => {
    const s = withSubdivision();
    const lot = s.subdivision!.lots[0];
    const apprentice = s.workers.find((w) => !w.isPlayer)!;
    apprentice.trade = "surveying";
    apprentice.role = "apprentice";
    expect(assignGroundwork(s, apprentice.id, lot.id).ok).toBe(true);
    advance(s, 4 * 60);
    expect(lot.done.survey).toBe(0); // mustered, unsigned grade
    const player = s.workers.find((w) => w.isPlayer)!;
    expect(assignGroundwork(s, player.id, lot.id).ok).toBe(true);
    advance(s, 4 * 60);
    expect(lot.done.survey).toBeGreaterThan(0);
  });

  it("carrying costs bill daily once land is owned", () => {
    const s = withSubdivision();
    const cashBefore = s.cash;
    advance(s, 2 * 1440);
    // Two day-rolls of carry (8 lots × $6) at minimum leave the till,
    // alongside any wages/overhead — check the lot ledger directly.
    const invested = s.subdivision!.lots.reduce((sum, l) => sum + l.invested, 0);
    expect(invested).toBeGreaterThanOrEqual(8 * 6);
    expect(s.cash).toBeLessThan(cashBefore);
  });

  it("old saves backfill trade and groundwork skills; malformed subdivision dropped", () => {
    const s = fresh();
    const raw = JSON.parse(serialize(s));
    for (const w of raw.workers) {
      delete w.trade;
      delete w.xp.surveying;
      delete w.xp.excavation;
    }
    const loaded = deserialize(JSON.stringify(raw))!;
    for (const w of loaded.workers) {
      expect(w.trade).toBeDefined();
      expect(w.xp.surveying).toBeGreaterThanOrEqual(0);
      expect(w.xp.excavation).toBeGreaterThanOrEqual(0);
    }
    raw.subdivision = { lots: "eight, honest" };
    expect(deserialize(JSON.stringify(raw))!.subdivision).toBeUndefined();
  });

  it("city tab shows the subdivision, the order, and the sellable gate", () => {
    const s = fresh();
    expect(renderGame(s, "city", null)).toContain("Build from the ground up");
    const t = withSubdivision();
    const html = renderGame(t, "city", null);
    expect(html).toContain("Lot 1");
    expect(html).toContain("Surveying");
    expect(html).toContain("not sellable and not livable");
    expect(html).toContain("Build log");
  });

  it("unassigning stands a worker down; assigning a task leaves the lot", () => {
    const s = withSubdivision();
    const player = s.workers.find((w) => w.isPlayer)!;
    const lot = s.subdivision!.lots[0];
    assignGroundwork(s, player.id, lot.id);
    expect(player.lotId).toBe(lot.id);
    expect(unassignGroundwork(s, player.id).ok).toBe(true);
    expect(player.lotId).toBeUndefined();
    expect(player.task).toBe("idle");
    assignGroundwork(s, player.id, lot.id);
    assignTask(s, player.id, "idle");
    expect(player.lotId).toBeUndefined();
  });
});

describe("v1.19 Underground — services, forming, pouring, cure", () => {
  const withSubdivision = (seed = 42) => {
    const s = fresh(seed);
    s.reputation = 5;
    s.cash = 60000;
    s.time = 7 * 60; // shift start, spring
    expect(buySubdivision(s).ok).toBe(true);
    return s;
  };
  /** Mark tasks verified up to (not including) `upto`. */
  const advanceLotTo = (lot: NonNullable<ReturnType<typeof fresh>["subdivision"]>["lots"][number], upto: string) => {
    const order = ["survey", "clear", "excavate", "plumbing", "electrical", "forming", "pouring", "backfill"] as const;
    lot.check = { ...(lot.check ?? {}) };
    for (const t of order) {
      if (t === upto) break;
      lot.done[t] = lot.required[t];
      lot.check[t] = "passed";
    }
    if (upto !== "survey") lot.plot.investigated = true;
  };

  it("order is law underground: pipe before conduit, nothing covered before inspection", () => {
    const s = withSubdivision();
    const lot = s.subdivision!.lots[0];
    advanceLotTo(lot, "plumbing");
    expect(nextGroundTask(lot)).toBe("plumbing");
    const player = s.workers.find((w) => w.isPlayer)!;
    expect(assignGroundwork(s, player.id, lot.id).ok).toBe(true);
    expect(player.task).toBe("pipeLot"); // sewer/water deeper first
    // A plumbing fault sends the crew back — electrical is not
    // offered while the pipe is unverified.
    lot.done.plumbing = lot.required.plumbing;
    lot.check = { ...lot.check, plumbing: "fault" };
    lot.done.plumbing = lot.required.plumbing - 10;
    expect(nextGroundTask(lot)).toBe("plumbing");
  });

  it("licence gate: apprentice plumber assists, journeyperson leads, framer refused", () => {
    const s = withSubdivision();
    const lot = s.subdivision!.lots[0];
    advanceLotTo(lot, "plumbing");
    const apprentice = s.workers.find((w) => !w.isPlayer)!;
    apprentice.trade = "plumbing";
    apprentice.role = "apprentice";
    expect(assignGroundwork(s, apprentice.id, lot.id).ok).toBe(true);
    advance(s, 4 * 60);
    expect(lot.done.plumbing).toBe(0); // no lead, no pipe
    const lead = s.workers.find((w) => !w.isPlayer && w.id !== apprentice.id)!;
    lead.trade = "plumbing";
    lead.role = "journeyperson";
    expect(assignGroundwork(s, lead.id, lot.id).ok).toBe(true);
    advance(s, 4 * 60);
    expect(lot.done.plumbing).toBeGreaterThan(0);
    // Specialists stay specialists.
    const framer = s.workers.find((w) => w.isPlayer)!;
    framer.isPlayer = false;
    framer.trade = "framing";
    framer.role = "journeyperson";
    const refused = assignGroundwork(s, framer.id, lot.id);
    expect(refused.ok).toBe(false);
    if (!refused.ok) expect(refused.reason).toContain("plumbers' work");
    // But forming is carpentry: the framer may form, not pour.
    advanceLotTo(lot, "forming");
    expect(assignGroundwork(s, framer.id, lot.id).ok).toBe(true);
    expect(framer.task).toBe("formLot");
    advanceLotTo(lot, "pouring");
    const refusedPour = assignGroundwork(s, framer.id, lot.id);
    expect(refusedPour.ok).toBe(false);
    if (!refusedPour.ok) expect(refusedPour.reason).toContain("concrete work");
  });

  it("materials bill as they're buried; wet trenches rent the pump", () => {
    const s = withSubdivision();
    const lot = s.subdivision!.lots[0];
    advanceLotTo(lot, "plumbing");
    lot.plot.water = "high";
    const player = s.workers.find((w) => w.isPlayer)!;
    assignGroundwork(s, player.id, lot.id);
    const investedBefore = lot.invested;
    advance(s, 4 * 60);
    expect(lot.done.plumbing).toBeGreaterThan(0);
    // Equipment + pumping + pipe/fittings all land in the lot ledger.
    expect(lot.invested - investedBefore).toBeGreaterThan(lot.done.plumbing * 4);
  });

  it("cure is real time: crew stands down, backfill waits, then the log closes the foundation", () => {
    // Find a seed where the foundation check passes first try.
    let s = withSubdivision(1);
    let lot = s.subdivision!.lots[0];
    for (let seed = 1; seed < 60; seed++) {
      s = withSubdivision(seed);
      lot = s.subdivision!.lots[0];
      advanceLotTo(lot, "pouring");
      lot.done.pouring = lot.required.pouring;
      const player = s.workers.find((w) => w.isPlayer)!;
      assignGroundwork(s, player.id, lot.id);
      advance(s, 15);
      if (lot.check?.pouring === "passed") break;
    }
    expect(lot.check?.pouring).toBe("passed");
    expect(lot.cureUntil).toBeGreaterThan(s.time);
    expect(lotStageLabel(lot, s.time)).toContain("Curing");
    const player = s.workers.find((w) => w.isPlayer)!;
    expect(player.lotId).toBeUndefined(); // crew free during cure
    const refused = assignGroundwork(s, player.id, lot.id);
    expect(refused.ok).toBe(false);
    if (!refused.ok) expect(refused.reason).toContain("curing");
    // Wait out the cure (spring: 3 days).
    advance(s, 3 * 1440);
    expect(lot.cureUntil).toBeUndefined();
    expect(lot.log.some((e) => e.result.includes("Cured"))).toBe(true);
    expect(assignGroundwork(s, player.id, lot.id).ok).toBe(true);
    expect(player.task).toBe("backfillLot");
    for (let day = 0; day < 20 && (lot.check?.backfill as string | undefined) !== "passed"; day++) {
      advance(s, 8 * 60);
      advance(s, 16 * 60);
      if (!player.lotId && (lot.check?.backfill as string | undefined) !== "passed") assignGroundwork(s, player.id, lot.id);
    }
    expect(lot.check?.backfill).toBe("passed");
    // v1.20: the climb continues — framing is next, not the terminus.
    expect(nextGroundTask(lot)).toBe("framing");
    expect(lotStageLabel(lot, s.time)).toMatch(/ready to frame|Framing/);
  });

  it("winter stretches the cure", () => {
    let cured: { until: number; at: number } | null = null;
    for (let seed = 1; seed < 60 && !cured; seed++) {
      const s = withSubdivision(seed);
      s.time = 300 * 1440 + 7 * 60; // winter
      const lot = s.subdivision!.lots[0];
      advanceLotTo(lot, "pouring");
      lot.done.pouring = lot.required.pouring;
      const player = s.workers.find((w) => w.isPlayer)!;
      assignGroundwork(s, player.id, lot.id);
      const at = s.time;
      advance(s, 15);
      if (lot.check?.pouring === "passed" && lot.cureUntil) cured = { until: lot.cureUntil, at };
    }
    expect(cured).not.toBeNull();
    expect((cured!.until - cured!.at) / 1440).toBeGreaterThan(4);
  });

  it("a failed pressure test can flood the trench — and it bills", () => {
    let flooded = false;
    for (let seed = 1; seed < 200 && !flooded; seed++) {
      const s = withSubdivision(seed);
      const lot = s.subdivision!.lots[0];
      advanceLotTo(lot, "plumbing");
      lot.done.plumbing = lot.required.plumbing;
      const player = s.workers.find((w) => w.isPlayer)!;
      assignGroundwork(s, player.id, lot.id);
      const cashBefore = s.cash;
      advance(s, 15);
      const entry = lot.log.find((e) => e.fault && e.result.includes("flooded the trench"));
      if (entry) {
        flooded = true;
        expect(lot.check?.plumbing).toBe("fault");
        expect(lot.done.plumbing).toBeLessThan(lot.required.plumbing);
        expect(s.cash).toBeLessThan(cashBefore - 400); // damage, not a shrug
        expect(nextGroundTask(lot)).toBe("plumbing"); // rework before cover
      }
    }
    expect(flooded).toBe(true);
  });

  it("full run solo: every task in order in the build log", () => {
    const s = withSubdivision(7);
    const lot = s.subdivision!.lots[0];
    const player = s.workers.find((w) => w.isPlayer)!;
    assignGroundwork(s, player.id, lot.id);
    for (let day = 0; day < 90 && (lot.check?.backfill as string | undefined) !== "passed"; day++) {
      advance(s, 8 * 60);
      advance(s, 16 * 60);
      if (!player.lotId && (lot.check?.backfill as string | undefined) !== "passed") assignGroundwork(s, player.id, lot.id);
    }
    expect(lot.check?.backfill).toBe("passed");
    const passed = lot.log.filter((e) => !e.fault && !e.result.includes("Cured")).map((e) => e.task);
    expect(passed.slice(0, 8)).toEqual(["survey", "clear", "excavate", "plumbing", "electrical", "forming", "pouring", "backfill"]);
  });

  it("v1.18 saves backfill the Slice 2 checklist and skills", () => {
    const s = withSubdivision();
    const raw = JSON.parse(serialize(s));
    for (const lot of raw.subdivision.lots) {
      for (const t of ["plumbing", "electrical", "forming", "pouring", "backfill"]) {
        delete lot.required[t];
        delete lot.done[t];
      }
      lot.cureUntil = "soon, honest";
    }
    for (const w of raw.workers) {
      delete w.xp.plumbing;
      delete w.xp.electrical;
      delete w.xp.forming;
      delete w.xp.pouring;
    }
    const loaded = deserialize(JSON.stringify(raw))!;
    for (const lot of loaded.subdivision!.lots) {
      expect(lot.required.plumbing).toBeGreaterThan(0);
      expect(lot.required.backfill).toBeGreaterThan(0);
      expect(lot.done.pouring).toBe(0);
      expect(lot.cureUntil).toBeUndefined();
    }
    for (const w of loaded.workers) {
      expect(w.xp.plumbing).toBeGreaterThanOrEqual(0);
      expect(w.xp.electrical).toBeGreaterThanOrEqual(0);
      expect(w.xp.forming).toBeGreaterThanOrEqual(0);
      expect(w.xp.pouring).toBeGreaterThanOrEqual(0);
    }
  });

  it("city tab shows underground work and the climb rows", () => {
    const s = withSubdivision();
    const lot = s.subdivision!.lots[0];
    advanceLotTo(lot, "plumbing");
    const html = renderGame(s, "city", null);
    expect(html).toContain("Underground plumbing");
    expect(html).toContain("Backfill &amp; grade");
    expect(html).toContain("Framing");
    // v1.20: the climb rows are workable, not locked later slices.
    expect(html).toContain("Rough-in plumbing");
    expect(html).toContain("Deficiencies closed");
    expect(html).not.toContain("later slice");
    expect(html).toContain("not sellable and not livable");
  });
});

describe("v1.20 Climb the House — framing to final inspection", () => {
  const withSubdivision = (seed = 42) => {
    const s = fresh(seed);
    s.reputation = 5;
    s.cash = 200000;
    s.time = 7 * 60; // shift start, spring
    expect(buySubdivision(s).ok).toBe(true);
    return s;
  };
  const ORDER = [
    "survey", "clear", "excavate", "plumbing", "electrical", "forming", "pouring", "backfill",
    "framing", "roofing", "roughPlumbing", "roughHvac", "roughElectrical", "insulation", "drywall",
    "painting", "cabinetry", "appliances", "hvacSet", "finishing", "finalInspection", "deficiencies",
  ] as const;
  const advanceLotTo = (lot: NonNullable<ReturnType<typeof fresh>["subdivision"]>["lots"][number], upto: string) => {
    lot.check = { ...(lot.check ?? {}) };
    for (const t of ORDER) {
      if (t === upto) break;
      lot.done[t] = lot.required[t];
      lot.check[t] = "passed";
    }
    lot.plot.investigated = true;
  };

  it("framing draws lumber from yard stock and stalls without it", () => {
    const s = withSubdivision();
    const lot = s.subdivision!.lots[0];
    advanceLotTo(lot, "framing");
    expect(nextGroundTask(lot)).toBe("framing");
    expect(lotStageLabel(lot, s.time)).toMatch(/ready to frame|Framing/);
    const player = s.workers.find((w) => w.isPlayer)!;
    expect(assignGroundwork(s, player.id, lot.id).ok).toBe(true);
    expect(player.task).toBe("frameLot");
    s.lumberYard = 0;
    s.lumberFloor = 0;
    advance(s, 4 * 60);
    expect(lot.done.framing).toBe(0); // no lumber, no frame
    s.lumberYard = 40;
    advance(s, 4 * 60);
    expect(lot.done.framing).toBeGreaterThan(0);
    expect(s.lumberYard).toBeLessThan(40); // bundles consumed
  });

  it("rough-ins are inspected before cover: fault blocks insulation, licence gate holds", () => {
    const s = withSubdivision();
    const lot = s.subdivision!.lots[0];
    advanceLotTo(lot, "roughPlumbing");
    expect(nextGroundTask(lot)).toBe("roughPlumbing");
    // A rough-in fault keeps the order at rough-in — insulation
    // is never offered over uninspected pipe (covered-work rule).
    lot.done.roughPlumbing = lot.required.roughPlumbing - 100;
    lot.check = { ...lot.check, roughPlumbing: "fault" };
    expect(nextGroundTask(lot)).toBe("roughPlumbing");
    const apprentice = s.workers.find((w) => !w.isPlayer)!;
    apprentice.trade = "plumbing";
    apprentice.role = "apprentice";
    expect(assignGroundwork(s, apprentice.id, lot.id).ok).toBe(true);
    advance(s, 4 * 60);
    expect(lot.done.roughPlumbing).toBe(lot.required.roughPlumbing - 100); // no lead, no rough-in
    const lead = s.workers.find((w) => !w.isPlayer && w.id !== apprentice.id)!;
    lead.trade = "plumbing";
    lead.role = "journeyperson";
    expect(assignGroundwork(s, lead.id, lot.id).ok).toBe(true);
    advance(s, 60);
    expect(lot.done.roughPlumbing).toBeGreaterThan(lot.required.roughPlumbing - 100);
    expect(nextGroundTask(lot)).toBe("roughPlumbing");
    // Specialists stay specialists above ground too.
    const painter = s.workers.find((w) => w.isPlayer)!;
    painter.isPlayer = false;
    painter.trade = "painting";
    painter.role = "journeyperson";
    const refused = assignGroundwork(s, painter.id, lot.id);
    expect(refused.ok).toBe(false);
    if (!refused.ok) expect(refused.reason).toContain("plumbers' work");
  });

  it("cabinetry and appliance leads: apprentice assists, matching journeyperson signs", () => {
    const s = withSubdivision();
    const lot = s.subdivision!.lots[0];
    advanceLotTo(lot, "cabinetry");
    const apprentice = s.workers.find((w) => !w.isPlayer)!;
    apprentice.trade = "cabinetry";
    apprentice.role = "apprentice";
    expect(assignGroundwork(s, apprentice.id, lot.id).ok).toBe(true);
    advance(s, 4 * 60);
    expect(lot.done.cabinetry).toBe(0);
    // Cabinetry is carpentry-adjacent: a journeyperson framer leads.
    const framer = s.workers.find((w) => !w.isPlayer && w.id !== apprentice.id)!;
    framer.trade = "framing";
    framer.role = "journeyperson";
    expect(assignGroundwork(s, framer.id, lot.id).ok).toBe(true);
    advance(s, 4 * 60);
    expect(lot.done.cabinetry).toBeGreaterThan(0);
    // Appliances: connections are plumber/electrician work.
    advanceLotTo(lot, "appliances");
    const refused = assignGroundwork(s, framer.id, lot.id);
    expect(refused.ok).toBe(false);
    if (!refused.ok) expect(refused.reason).toContain("appliance hookups");
    const electrician = s.workers.find((w) => w.isPlayer)!;
    electrician.isPlayer = false;
    electrician.trade = "electrical";
    electrician.role = "journeyperson";
    expect(assignGroundwork(s, electrician.id, lot.id).ok).toBe(true);
    s.time += 16 * 60; // next shift — the day's hours are spent
    advance(s, 4 * 60);
    expect(lot.done.appliances).toBeGreaterThan(0);
  });

  it("drywall draws boards from stock and sets the finish level", () => {
    const s = withSubdivision();
    const lot = s.subdivision!.lots[0];
    advanceLotTo(lot, "drywall");
    const player = s.workers.find((w) => w.isPlayer)!;
    assignGroundwork(s, player.id, lot.id);
    s.boardsYard = 0;
    s.boardsFloor = 0;
    advance(s, 4 * 60);
    expect(lot.done.drywall).toBe(0);
    s.boardsYard = 200;
    lot.done.drywall = lot.required.drywall;
    // Verification may fault; rework and retry until it passes.
    for (let i = 0; i < 30 && lot.check?.drywall !== "passed"; i++) {
      lot.done.drywall = lot.required.drywall;
      advance(s, 15);
    }
    expect(lot.check?.drywall).toBe("passed");
    expect(lot.finishLevel).toBeGreaterThanOrEqual(2);
    expect(lot.finishLevel).toBeLessThanOrEqual(4);
    expect(lot.log.some((e) => e.task === "drywall" && e.result.includes("Finish Level"))).toBe(true);
  });

  it("insulation fault is a tear-out: a quarter of the task comes back out", () => {
    let torn = false;
    for (let seed = 1; seed < 200 && !torn; seed++) {
      const s = withSubdivision(seed);
      const lot = s.subdivision!.lots[0];
      advanceLotTo(lot, "insulation");
      lot.done.insulation = lot.required.insulation;
      const player = s.workers.find((w) => w.isPlayer)!;
      assignGroundwork(s, player.id, lot.id);
      advance(s, 15);
      if (lot.check?.insulation === "fault") {
        torn = true;
        expect(lot.done.insulation).toBe(lot.required.insulation - Math.round(lot.required.insulation * 0.25));
        expect(nextGroundTask(lot)).toBe("insulation"); // board never covers it
      }
    }
    expect(torn).toBe(true);
  });

  it("final inspection writes the deficiency list; closing it completes the house", () => {
    let s = withSubdivision(1);
    let lot = s.subdivision!.lots[0];
    for (let seed = 1; seed < 200; seed++) {
      s = withSubdivision(seed);
      lot = s.subdivision!.lots[0];
      advanceLotTo(lot, "finalInspection");
      lot.done.finalInspection = lot.required.finalInspection;
      const player = s.workers.find((w) => w.isPlayer)!;
      assignGroundwork(s, player.id, lot.id);
      advance(s, 15);
      if (lot.check?.finalInspection === "passed" && (lot.deficiencies?.length ?? 0) > 0) break;
    }
    expect(lot.check?.finalInspection).toBe("passed");
    expect(lot.deficiencies!.length).toBeGreaterThan(0);
    expect(lot.required.deficiencies).toBe(lot.deficiencies!.length * 15);
    expect(nextGroundTask(lot)).toBe("deficiencies");
    expect(lot.log.some((e) => e.result.includes("Deficiency list"))).toBe(true);
    const player = s.workers.find((w) => w.isPlayer)!;
    if (!player.lotId) assignGroundwork(s, player.id, lot.id);
    for (let i = 0; i < 30 && lot.check?.deficiencies !== "passed"; i++) {
      lot.done.deficiencies = lot.required.deficiencies;
      advance(s, 15);
    }
    expect(lot.check?.deficiencies).toBe("passed");
    expect(nextGroundTask(lot)).toBeNull();
    expect(lotStageLabel(lot, s.time)).toBe("Complete — awaiting sale");
    expect(lot.completeDay).toBeGreaterThan(0);
    const refused = assignGroundwork(s, player.id, lot.id);
    expect(refused.ok).toBe(false);
    if (!refused.ok) expect(refused.reason).toContain("awaiting sale");
    const html = renderGame(s, "city", null);
    expect(html).toContain("Complete — awaiting sale");
  });

  it("winter storms bill the open frame until the house is closed in", () => {
    let stormed = false;
    for (let seed = 1; seed < 40 && !stormed; seed++) {
      const s = withSubdivision(seed);
      s.time = 300 * 1440 + 7 * 60; // winter
      const lot = s.subdivision!.lots[0];
      advanceLotTo(lot, "roofing"); // framed, roof not on: open to the sky (v1.26)
      const investedBefore = lot.invested;
      for (let day = 0; day < 40 && !stormed; day++) {
        advance(s, 1440);
        if (lot.log.some((e) => e.result.includes("Winter storm"))) stormed = true;
      }
      if (stormed) expect(lot.invested).toBeGreaterThan(investedBefore);
    }
    expect(stormed).toBe(true);
  });

  it("full climb solo: foundation to Complete — awaiting sale, every task in order", () => {
    const s = withSubdivision(7);
    const lot = s.subdivision!.lots[0];
    advanceLotTo(lot, "framing");
    s.lumberYard = 200;
    s.boardsYard = 400;
    const player = s.workers.find((w) => w.isPlayer)!;
    assignGroundwork(s, player.id, lot.id);
    for (let day = 0; day < 150 && nextGroundTask(lot); day++) {
      advance(s, 8 * 60);
      advance(s, 16 * 60);
      if (!player.lotId && nextGroundTask(lot)) assignGroundwork(s, player.id, lot.id);
    }
    expect(nextGroundTask(lot)).toBeNull();
    expect(lotStageLabel(lot, s.time)).toBe("Complete — awaiting sale");
    const passed = lot.log
      .filter((e) => !e.fault && !e.result.includes("Deficiency list"))
      .map((e) => e.task);
    expect(passed).toEqual([
      "framing", "roofing", "roughPlumbing", "roughHvac", "roughElectrical", "insulation", "drywall",
      "painting", "cabinetry", "appliances", "hvacSet", "finishing", "finalInspection", "deficiencies",
    ]);
  });

  it("v1.19 saves backfill the climb checklist and skills", () => {
    const s = withSubdivision();
    const raw = JSON.parse(serialize(s));
    for (const lot of raw.subdivision.lots) {
      for (const t of ["framing", "roughPlumbing", "roughElectrical", "insulation", "drywall", "painting", "cabinetry", "appliances", "finishing", "finalInspection", "deficiencies"]) {
        delete lot.required[t];
        delete lot.done[t];
      }
      lot.deficiencies = "a list, honest";
      lot.finishLevel = "glass";
    }
    for (const w of raw.workers) {
      delete w.xp.painting;
      delete w.xp.cabinetry;
      delete w.xp.appliances;
      delete w.xp.finishing;
    }
    const loaded = deserialize(JSON.stringify(raw))!;
    for (const lot of loaded.subdivision!.lots) {
      expect(lot.required.framing).toBeGreaterThan(0);
      expect(lot.required.deficiencies).toBeGreaterThan(0);
      expect(lot.done.painting).toBe(0);
      expect(lot.deficiencies).toBeUndefined();
      expect(lot.finishLevel).toBeUndefined();
    }
    for (const w of loaded.workers) {
      expect(w.xp.painting).toBeGreaterThanOrEqual(0);
      expect(w.xp.cabinetry).toBeGreaterThanOrEqual(0);
      expect(w.xp.appliances).toBeGreaterThanOrEqual(0);
      expect(w.xp.finishing).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("v1.21 Sellable & Livable — sale, occupancy, build needs, founding", () => {
  const withSubdivision = (seed = 42) => {
    const s = fresh(seed);
    s.reputation = 5;
    s.cash = 200000;
    s.time = 7 * 60;
    expect(buySubdivision(s).ok).toBe(true);
    return s;
  };
  const ORDER = [
    "survey", "clear", "excavate", "plumbing", "electrical", "forming", "pouring", "backfill",
    "framing", "roofing", "roughPlumbing", "roughHvac", "roughElectrical", "insulation", "drywall",
    "painting", "cabinetry", "appliances", "hvacSet", "finishing", "finalInspection", "deficiencies",
  ] as const;
  const completeLot = (s: ReturnType<typeof fresh>, idx = 0) => {
    const lot = s.subdivision!.lots[idx];
    lot.check = {};
    for (const t of ORDER) {
      lot.done[t] = lot.required[t];
      lot.check[t] = "passed";
      lot.log.push({ task: t, day: 1, workers: ["Jay"], result: "Verified." });
    }
    lot.plot.investigated = true;
    lot.finishLevel = 3;
    lot.deficiencies = ["paint touch-ups in the hall"];
    lot.completeDay = 1;
    return lot;
  };

  it("the gate holds: incomplete houses cannot list; complete houses price off the log", () => {
    const s = withSubdivision();
    const lot = s.subdivision!.lots[0];
    const refused = listHouse(s, lot.id);
    expect(refused.ok).toBe(false);
    if (!refused.ok) expect(refused.reason).toContain("isn't sellable");
    completeLot(s);
    const cleanAsk = askingPriceFor(s, lot);
    expect(cleanAsk).toBeGreaterThan(lot.footprintSqFt * 25);
    // Faults in the book price down; finish level prices up.
    lot.log.push({ task: "plumbing", day: 1, workers: [], result: "Pressure test failed — flooded the trench.", fault: true });
    lot.log.push({ task: "framing", day: 1, workers: [], result: "Framing inspection fault: out of plumb.", fault: true });
    expect(logQuality(lot).score).toBeLessThan(90);
    expect(askingPriceFor(s, lot)).toBeLessThan(cleanAsk);
    lot.log = lot.log.filter((e) => !e.fault);
    lot.finishLevel = 4;
    expect(askingPriceFor(s, lot)).toBeGreaterThan(cleanAsk);
    // Housing demand: a town short on housing pays up.
    cityOf(s).housing = 30;
    const hungry = askingPriceFor(s, lot);
    cityOf(s).housing = 85;
    expect(askingPriceFor(s, lot)).toBeLessThan(hungry);
    expect(listHouse(s, lot.id).ok).toBe(true);
    expect(lot.sale?.askingPrice).toBeGreaterThan(0);
    expect(listHouse(s, lot.id).ok).toBe(false); // already listed
  });

  it("offers arrive over days, accept pays deposit, closing pays balance, family moves in", () => {
    const s = withSubdivision(7);
    const lot = completeLot(s);
    cityOf(s).housing = 35; // hungry town, buyers come
    expect(listHouse(s, lot.id).ok).toBe(true);
    let days = 0;
    while (!lot.sale?.offer && days < 90) {
      advance(s, 1440);
      days++;
    }
    expect(lot.sale?.offer).toBeDefined();
    expect(lot.sale!.offer!.amount).toBeGreaterThan(lot.sale!.askingPrice * 0.85);
    expect(lot.sale!.offer!.amount).toBeLessThanOrEqual(lot.sale!.askingPrice * 1.03);
    const cashBefore = s.cash;
    const popBefore = cityOf(s).population;
    expect(acceptHouseOffer(s, lot.id).ok).toBe(true);
    expect(s.cash).toBeGreaterThan(cashBefore); // deposit landed
    expect(lot.sale?.soldDay).toBeDefined();
    // Sold is not livable yet.
    expect(lot.sale?.occupiedDay).toBeUndefined();
    for (let d = 0; d < 40 && lot.sale?.occupiedDay === undefined; d++) advance(s, 1440);
    expect(lot.sale?.closedDay).toBeDefined();
    expect(lot.sale?.occupiedDay).toBeDefined();
    expect(cityOf(s).population).toBeGreaterThan(popBefore);
    expect(cityOf(s).buildings.some((b) => b.name.includes("Lot 1"))).toBe(true);
    expect(lot.log.some((e) => e.result.includes("family moved in"))).toBe(true);
    expect(s.subdivisionRecord?.housesSold).toBe(1);
    expect(s.subdivisionRecord?.housesOccupied).toBe(1);
    // Occupied homes carry nothing.
    expect(lotCarryPerDay(lot)).toBe(0);
  });

  it("declined and expired offers leave the house carrying at the complete rate", () => {
    const s = withSubdivision(11);
    const lot = completeLot(s);
    expect(lotCarryPerDay(lot)).toBe(22);
    listHouse(s, lot.id);
    lot.sale!.offer = { amount: 30000, family: "Reid", day: 1, expiresDay: 6 };
    expect(declineHouseOffer(s, lot.id).ok).toBe(true);
    expect(lot.sale?.offer).toBeUndefined();
    lot.sale!.offer = { amount: 30000, family: "Reid", day: 1, expiresDay: 0 };
    advance(s, 2 * 1440);
    // Expired unanswered (a fresh offer may already have replaced it).
    expect(s.log.some((e) => e.title.includes("Offer expired"))).toBe(true);
    expect(lot.sale?.offer?.amount).not.toBe(30000);
    // Carrying billed at the sharpened rate while complete-unsold.
    const investedBefore = lot.invested;
    advance(s, 1440);
    expect(lot.invested - investedBefore).toBeGreaterThanOrEqual(22);
  });

  it("build-needs lane: crew muster and sub fixed-price both work the next task in order", () => {
    const s = withSubdivision(3);
    const needs = buildNeeds(s);
    expect(needs.length).toBe(3); // bounded lane
    expect(needs[0].task).toBe("survey");
    expect(needs[0].subPrice).toBeGreaterThan(0);
    // Crew side: idle eligible hands muster (player leads survey).
    expect(crewBuildNeed(s, needs[0].lotId).ok).toBe(true);
    expect(s.workers.some((w) => w.lotId === needs[0].lotId)).toBe(true);
    // Sub side on lot 2: fixed price, progress accrues, log names the firm.
    const lot2 = s.subdivision!.lots[1];
    expect(subBuildNeed(s, lot2.id).ok).toBe(true);
    expect(lot2.sub?.task).toBe("survey");
    expect(subBuildNeed(s, lot2.id).ok).toBe(false); // already subbed
    for (let d = 0; d < 20 && lot2.check?.survey !== "passed"; d++) {
      advance(s, 8 * 60);
      advance(s, 16 * 60);
    }
    expect(lot2.check?.survey).toBe("passed");
    expect(lot2.sub).toBeUndefined(); // settled and stood down
    expect(lot2.log.some((e) => e.task === "survey" && e.workers.length > 0)).toBe(true);
    // Bids tab shows the lane.
    expect(renderGame(s, "bids", null)).toContain("Build needs");
  });

  it("second subdivision only after sell-through; track record seasons developer terms", () => {
    const s = withSubdivision(5);
    expect(buySubdivision(s).ok).toBe(false); // not sold through
    for (let i = 0; i < 8; i++) {
      const lot = completeLot(s, i);
      lot.sale = {
        listedDay: 1, askingPrice: 36000, soldDay: 2, salePrice: 35500,
        family: "Reid", closingDay: 9, closedDay: 9, occupiedDay: 12, familySize: 3,
      };
    }
    s.subdivisionRecord = { housesSold: 8, housesOccupied: 8, qualitySum: 720, profit: 60000 };
    const terms = developerTerms(s);
    expect(terms.landMult).toBeLessThan(1);
    expect(terms.saleMult).toBeGreaterThan(1);
    s.cash = 100000;
    expect(buySubdivision(s).ok).toBe(true);
    expect(s.subdivision?.generation).toBe(2);
    expect(s.subdivision!.lots).toHaveLength(8);
    expect(s.subdivision!.lots[0].id).toContain("lot2-");
    expect(s.subdivision!.lots[0].sale).toBeUndefined();
  });

  it("founding lean seeds excavation or framing; the place carries first dibs", () => {
    const basement = newGame({ playerName: "Jay", companyName: "Test Co", background: "family", founding: "basement", seed: 1 });
    const frame = newGame({ playerName: "Jay", companyName: "Test Co", background: "family", founding: "frame", seed: 1 });
    const pB = basement.workers.find((w) => w.isPlayer)!;
    const pF = frame.workers.find((w) => w.isPlayer)!;
    expect(pB.xp.excavation).toBeGreaterThan(pF.xp.excavation);
    expect(pF.xp.framing).toBeGreaterThan(pB.xp.framing);
    expect(basement.founding).toBe("basement");
    // v1.47: first dibs melded into the place (Halston digs,
    // the Field frames) — no separate first-dibs pick.
    const html = renderCreation();
    expect(html).toContain("New Halston");
    expect(html).toContain("The Field");
    expect(html).not.toContain('name="founding"');
    expect(startPlaceById("halston").founding).toBe("basement");
    expect(startPlaceById("field").founding).toBe("frame");
  });

  it("old saves backfill; malformed sale state dropped, never trusted", () => {
    const s = withSubdivision(9);
    const lot = completeLot(s);
    listHouse(s, lot.id);
    const raw = JSON.parse(serialize(s));
    delete raw.founding;
    delete raw.subdivisionRecord;
    const loaded = deserialize(JSON.stringify(raw))!;
    expect(loaded.subdivision!.lots[0].sale?.askingPrice).toBe(lot.sale!.askingPrice);
    raw.subdivision.lots[0].sale = { askingPrice: "a million, honest" };
    raw.subdivision.lots[1].sub = { price: "cheap", task: "survey" };
    raw.founding = "castle";
    const cleaned = deserialize(JSON.stringify(raw))!;
    expect(cleaned.subdivision!.lots[0].sale).toBeUndefined();
    expect(cleaned.subdivision!.lots[1].sub).toBeUndefined();
    expect(cleaned.founding).toBeUndefined();
  });
});

describe("v1.22 first industry: factory, farm & town trade", () => {
  const away = (s: GameState, minutes: number) => {
    s.lastSavedReal = 0;
    return catchUpOffline(s, minutes * 1000)!;
  };
  /** A firm the town knows, with demand for industry. */
  const industrial = (seed = 42) => {
    const s = fresh(seed);
    s.reputation = 3;
    cityOf(s).population = 915; // +15: farm demanded, factory too
    cityOf(s).jobs = 50;
    return s;
  };

  it("factory and farm unlock relatively early; a fresh town demands neither", () => {
    const s = fresh();
    expect(ensureMegaProjects(s)).toEqual([]);
    expect(tradeActive(s)).toBe(false);
    const t = industrial();
    const unlocked = ensureMegaProjects(t);
    expect(unlocked).toContain("factory");
    expect(unlocked).toContain("farm");
    expect(unlocked).not.toContain("mall"); // rooftops not there yet
    expect(t.industry!.factory!.zones.map((z) => z.name)).toEqual([
      "Site & shell",
      "Production floor",
      "Fit-out & services",
    ]);
    expect(t.industry!.farm!.zones.map((z) => z.name)).toEqual([
      "Land & drainage",
      "Barns & silos",
      "Fit-out & packing",
    ]);
    // Reputation floor: an unknown firm is not handed an era.
    const unknown = fresh();
    cityOf(unknown).population = 940;
    expect(ensureMegaProjects(unknown)).not.toContain("factory");
  });

  it("one project at a time: the player picks, zones move only in absence", () => {
    const s = industrial();
    ensureMegaProjects(s);
    expect(setActiveMegaProject(s, "farm").ok).toBe(true);
    for (const w of s.workers) expect(setOfflineAssignment(s, w.id, "project").ok).toBe(true);
    expect(assignmentOf(s, s.workers[1])).toBe("project");
    s.time = 7 * 60;
    const summary = away(s, 14 * 1440);
    const farm = s.industry!.farm!;
    const factory = s.industry!.factory!;
    expect(projectTotalPct(farm)).toBeGreaterThan(0);
    expect(projectTotalPct(farm)).toBeLessThan(15); // reduced offline rate
    expect(projectTotalPct(factory)).toBe(0); // not the chosen one
    expect(summary.report!.mall!.kind).toBe("farm");
    expect(summary.report!.mall!.wages).toBeGreaterThan(0);
    const pct = projectTotalPct(farm);
    advance(s, 1440);
    expect(projectTotalPct(farm)).toBe(pct); // online time does not move it
    // Dusk tile + trade ledger render on the City tab.
    const html = renderGame(s, "city", null);
    expect(html).toContain(farm.name);
    expect(html).toContain("Town trade");
    expect(html).toContain("Self-sufficiency");
  });

  it("factory completion brings jobs and housing hunger; farm settles", () => {
    const s = industrial();
    ensureMegaProjects(s);
    const factory = s.industry!.factory!;
    factory.zones[0].pct = 100;
    factory.zones[1].pct = 100;
    factory.zones[2].pct = 99;
    const jobsBefore = cityOf(s).jobs;
    const housingBefore = cityOf(s).housing;
    const legacyBefore = legacyOf(s);
    setActiveMegaProject(s, "factory");
    for (const w of s.workers) setAssignment(s, w.id, "project");
    s.time = 7 * 60;
    const summary = away(s, 3 * 1440);
    expect(factory.completedDay).toBeDefined();
    expect(summary.report!.mall!.completed).toBe(true);
    expect(cityOf(s).jobs).toBe(Math.min(100, jobsBefore + 10));
    expect(cityOf(s).housing).toBe(Math.max(10, housingBefore - 5));
    expect(legacyOf(s)).toBe(legacyBefore + 15);
    expect(cityOf(s).buildings.some((b) => b.name === factory.name)).toBe(true);
    expect(s.workers.every((w) => assignmentOf(s, w) !== "project")).toBe(true);

    const f = industrial(7);
    ensureMegaProjects(f);
    const farm = f.industry!.farm!;
    farm.zones.forEach((z) => (z.pct = 100));
    farm.zones[2].pct = 99;
    const farmJobs = cityOf(f).jobs;
    const farmHousing = cityOf(f).housing;
    setActiveMegaProject(f, "farm");
    for (const w of f.workers) setAssignment(f, w.id, "project");
    f.time = 7 * 60;
    away(f, 3 * 1440);
    expect(farm.completedDay).toBeDefined();
    expect(cityOf(f).jobs).toBe(Math.min(100, farmJobs + 6));
    expect(cityOf(f).housing).toBe(Math.min(100, farmHousing + 2));
  });

  it("trade starts from scratch: imports bill, exports scale, share settles daily", () => {
    const s = industrial();
    ensureMegaProjects(s);
    // Nothing standing: everything imported, nothing exported, red ink.
    const early = tradeFigures(s);
    expect(early.exports).toBe(0);
    expect(early.imports).toBe(26 + 26 + 19 + 19);
    expect(early.net).toBeLessThan(0);
    // Tariffs and shortages bite the import lines (v1.4 markets).
    s.tariffUntilDay = dayOf(s.time) + 10;
    expect(tradeFigures(s).imports).toBeGreaterThan(early.imports);
    s.tariffUntilDay = undefined;
    s.shortage = { kind: "boards", untilDay: dayOf(s.time) + 5 };
    expect(tradeFigures(s).imports).toBeGreaterThan(early.imports);
    s.shortage = null;
    // Both standing complete: exports outrun imports.
    for (const proj of [s.industry!.factory!, s.industry!.farm!]) {
      proj.zones.forEach((z) => (z.pct = 100));
      proj.completedDay = dayOf(s.time);
    }
    const mature = tradeFigures(s);
    expect(mature.exports).toBe(160);
    expect(mature.net).toBeGreaterThan(0);
    // Daily settlement credits the firm's share and writes the ledger.
    const cashBefore = s.cash;
    advance(s, 1440);
    expect(s.industry!.ledger!.imports).toBeGreaterThan(0);
    expect(s.industry!.ledger!.exports).toBeGreaterThan(0);
    expect(s.cash).not.toBe(cashBefore);
    // No industry, no trade: a fresh town's cash is untouched by it.
    const plain = fresh();
    dailyTrade(plain);
    expect(plain.industry).toBeUndefined();
  });

  it("localizing a component ends its imports and eases yard prices", () => {
    const s = industrial();
    ensureMegaProjects(s);
    const factory = s.industry!.factory!;
    factory.zones.forEach((z) => (z.pct = 100));
    factory.completedDay = dayOf(s.time);
    // Farm still rising: point crew at the finished factory's components.
    expect(setComponentTarget(s, "boardPlant").ok).toBe(true);
    expect(setActiveMegaProject(s, "factory").ok).toBe(true);
    expect(buildableComponent(s)?.id).toBe("boardPlant");
    const importsBefore = tradeFigures(s).imports;
    const priceBefore = boardPrice(s);
    for (const w of s.workers) setAssignment(s, w.id, "project");
    s.time = 7 * 60;
    // 120 units at ~1.15/hand/day: a few capped absences for 3 hands.
    let summary = away(s, 14 * 1440);
    for (let i = 0; i < 4 && !componentLocal(s, "boardPlant"); i++) {
      for (const w of s.workers) setAssignment(s, w.id, "project");
      summary = away(s, 14 * 1440);
    }
    expect(componentLocal(s, "boardPlant")).toBe(true);
    expect(summary.report!.trade!.localized).toContain("Board plant");
    // Market episodes may have landed during the absences; clear
    // them so the import-line arithmetic is exact.
    s.shortage = null;
    s.tariffUntilDay = undefined;
    expect(tradeFigures(s).imports).toBe(importsBefore - 26);
    expect(boardPrice(s)).toBeLessThan(priceBefore);
    expect(selfSufficiency(s)).toEqual({ local: 1, total: 4, pct: 25 });
    const html = renderGame(s, "site", null, { returnReport: summary.report! });
    expect(html).toContain("Town trade");
  });

  it("old saves backfill; malformed industry drops, never trusted", () => {
    const s = industrial();
    ensureMegaProjects(s);
    const raw = JSON.parse(serialize(s));
    delete raw.industry;
    const loaded = deserialize(JSON.stringify(raw))!;
    expect(loaded.industry).toBeUndefined();
    expect(() => renderGame(loaded, "city", null)).not.toThrow();
    raw.industry = {
      active: "castle",
      target: "moon",
      factory: { kind: "factory", zones: [{ pct: 50 }, { pct: "lots" }, { pct: 0 }] },
      farm: { kind: "farm", name: "X", town: "halston", unlockedDay: 1, zones: [
        { id: "land", name: "Land & drainage", pct: 10 },
        { id: "barns", name: "Barns & silos", pct: 0 },
        { id: "fitout", name: "Fit-out & packing", pct: 0 },
      ] },
      components: { boardPlant: { local: "yes", pct: 140 }, moon: { local: true } },
      ledger: { imports: "many", exports: 0, firmShare: 0 },
    };
    const cleaned = deserialize(JSON.stringify(raw))!;
    expect(cleaned.industry!.active).toBeUndefined();
    expect(cleaned.industry!.target).toBeUndefined();
    expect(cleaned.industry!.factory).toBeUndefined();
    expect(cleaned.industry!.farm).toBeDefined();
    expect(cleaned.industry!.components!.boardPlant!.local).toBeUndefined();
    expect(cleaned.industry!.components!.boardPlant!.pct).toBeUndefined();
    expect(cleaned.industry!.ledger).toBeUndefined();
  });
});

describe("v1.23 the founding fathers — daily contracts", () => {
  /** Accept today's daily and snap its scope done, so the next
   * step's completion check closes it. */
  const acceptAndFinish = (s: GameState) => {
    const contract = ensureDaily(s)!;
    expect(acceptDaily(s).ok).toBe(true);
    const p = activeDailyProject(s)!;
    const total = p.totalSqFt;
    p.framed = total;
    p.inspectedFramed = total;
    p.insulated = total;
    p.hungWalls = total * (1 - p.ceilingShare);
    p.hungCeilings = total * p.ceilingShare;
    p.inspectedHung = total;
    p.taped = total;
    advance(s, 15);
    expect(p.completed).toBe(true);
    return contract;
  };

  it("a founder drafts each morning, funded 90% by the founders in a young town", () => {
    const s = fresh();
    s.time = 7 * 60;
    const contract = ensureDaily(s)!;
    expect(contract.day).toBe(1);
    expect(FOUNDERS.map((f) => f.id)).toContain(contract.founderId);
    expect(contract.founderShare).toBe(0.9);
    expect(contract.value).toBeGreaterThan(0);
    expect(ensureDaily(s)).toBe(contract); // same draft all day
    // Tomorrow drafts fresh; yesterday's card is gone.
    advance(s, 1440);
    const next = ensureDaily(s)!;
    expect(next.day).toBe(2);
  });

  it("drafting touches no sim RNG — ignoring dailies is v1.22 exactly", () => {
    const a = fresh(11);
    const b = fresh(11);
    for (let d = 0; d < 5; d++) {
      ensureDaily(a); // drafted and ignored
      advance(a, 1440);
      advance(b, 1440);
    }
    expect(a.rngState).toBe(b.rngState);
    expect(a.cash).toBe(b.cash);
    expect(a.reputation).toBe(b.reputation);
    expect(cityOf(a)).toEqual(cityOf(b));
    expect(a.log.map((l) => l.title)).toEqual(b.log.map((l) => l.title));
  });

  it("declining costs nothing — no cash, no opinion, no second draft", () => {
    const s = fresh();
    s.time = 7 * 60;
    const contract = ensureDaily(s)!;
    const cash = s.cash;
    const opinion = peopleOf(s)[contract.founderId].opinion;
    const wom = s.wordOfMouth ?? 50;
    expect(declineDaily(s).ok).toBe(true);
    expect(s.cash).toBe(cash);
    expect(peopleOf(s)[contract.founderId].opinion).toBe(opinion);
    expect(s.wordOfMouth ?? 50).toBe(wom);
    expect(ensureDaily(s)).toBeUndefined();
    advance(s, 1440);
    expect(ensureDaily(s)?.day).toBe(2);
  });

  it("accept escrows the player's share; completion pays, nudges the meter, warms regard", () => {
    const s = fresh();
    s.time = 7 * 60;
    const contract = ensureDaily(s)!;
    const cashBefore = s.cash;
    const meterBefore = cityOf(s)[contract.meter];
    const opinionBefore = peopleOf(s)[contract.founderId].opinion;
    const playerPaid = Math.round(contract.value * (1 - contract.founderShare));
    const done = acceptAndFinish(s);
    expect(done.id).toBe(contract.id);
    // Escrow out, founders' share in; wages/gas may also have moved,
    // so read the funding ledger for the exact split.
    const daily = dailyOf(s);
    expect(daily.completed).toBe(1);
    expect(daily.streak).toBe(1);
    expect(daily.playerFunded).toBe(playerPaid);
    expect(daily.founderFunded).toBe(contract.value - playerPaid);
    expect(cityOf(s)[contract.meter]).toBeCloseTo(
      Math.min(100, meterBefore + contract.meterGain),
      5,
    );
    expect(peopleOf(s)[contract.founderId].opinion).toBe(opinionBefore + 3);
    expect(s.cash).toBeGreaterThan(cashBefore); // founder subsidy lands
    expect(ensureDaily(s)).toBeUndefined(); // settled for today
  });

  it("an unfinished day lapses with the player's share refunded in full", () => {
    const s = fresh();
    s.time = 7 * 60;
    const contract = ensureDaily(s)!;
    const playerPaid = Math.round(contract.value * (1 - contract.founderShare));
    expect(acceptDaily(s).ok).toBe(true);
    const p = activeDailyProject(s)!;
    for (const w of s.workers) w.task = "idle";
    const cashAfterAccept = s.cash;
    advance(s, 1440); // the day rolls; nobody worked it
    expect(p.completed).toBe(true);
    // Refund landed (other daily flows may move cash too, but the
    // escrow is back and no dock/penalty was taken).
    expect(s.log.some((l) => l.title === "Founders' contract lapsed")).toBe(true);
    expect(dailyOf(s).completed).toBe(0);
    expect(s.cash).toBeGreaterThan(cashAfterAccept + playerPaid - 200);
    expect(ensureDaily(s)?.day).toBe(2);
  });

  it("streaks count consecutive days; the seventh is marked with legacy and boards", () => {
    const s = fresh();
    s.time = 7 * 60;
    s.cash = 100000;
    for (let d = 0; d < 7; d++) {
      acceptAndFinish(s);
      if (d < 6) advance(s, 1440 - 15);
    }
    const daily = dailyOf(s);
    expect(daily.streak).toBe(7);
    expect(daily.bestStreak).toBe(7);
    expect(daily.completed).toBe(7);
    expect(s.boardsYard).toBeGreaterThanOrEqual(15);
    // Weekly marks earn boards and regard; legacy waits for 28.
    expect(legacyOf(s)).toBe(0);
    expect(currentStreak(s)).toBe(7);
    // A skipped day quietly lapses the streak — no other penalty.
    advance(s, 1440 * 2);
    expect(currentStreak(s)).toBe(0);
  });

  it("the funding split inverts as the town matures, then the torch passes", () => {
    const young = fresh();
    expect(founderShareFor(young)).toBe(0.9);
    const grown = fresh();
    grown.reputation = 20;
    grown.legacyScore = 80;
    cityOf(grown).population = 1400;
    expect(townMaturity(grown)).toBeGreaterThan(0.8);
    expect(founderShareFor(grown)).toBe(0.1);
    // Torch needs the arc walked: no completions, no passing.
    expect(checkTorch(grown)).toBe(false);
    grown.time = 7 * 60;
    grown.cash = 100000;
    acceptAndFinish(grown);
    expect(checkTorch(grown)).toBe(true);
    expect(dailyOf(grown).torchPassedDay).toBeDefined();
    expect(founderShareFor(grown)).toBe(0);
    expect(checkTorch(grown)).toBe(false); // once only
  });

  it("policies never accept dailies; the return report mentions the waiting contract", () => {
    const s = fresh();
    s.time = 7 * 60;
    s.lastSavedReal = 0;
    const summary = catchUpOffline(s, 3 * 1440 * 1000)!;
    expect(activeDailyProject(s)).toBeUndefined();
    expect(dailyOf(s).completed).toBe(0);
    expect(summary.report!.notes.some((n) => n.includes("founders' contract waits"))).toBe(true);
  });

  it("the Bids tab shows the card with its funding split; founders stand in the ledger", () => {
    const s = fresh();
    s.time = 7 * 60;
    const contract = ensureDaily(s)!;
    const html = renderGame(s, "bids", null);
    expect(html).toContain("The founding fathers");
    expect(html).toContain(contract.title);
    expect(html).toContain("90% by the founders");
    expect(html).toContain("daily-accept");
    const record = renderGame(s, "record", null);
    for (const f of FOUNDERS) expect(record).toContain(f.name);
  });

  it("save backfill: pre-v1.23 saves grow founders; malformed daily state drops", () => {
    const s = fresh();
    const raw = JSON.parse(serialize(s));
    delete raw.daily;
    delete raw.people.crowe;
    const cleaned = deserialize(JSON.stringify(raw))!;
    expect(cleaned.daily).toBeUndefined();
    expect(peopleOf(cleaned).crowe).toBeDefined();
    expect(ensureDaily(cleaned)).toBeDefined();

    const bad = JSON.parse(serialize(s));
    bad.daily = { streak: "many", drafted: { day: 1, value: -5, founderShare: 2, founderId: "moon", scope: [] } };
    const dropped = deserialize(JSON.stringify(bad))!;
    expect(dropped.daily).toBeUndefined();
  });
});

describe("v1.24 the founding (town stages)", () => {
  const founding = (seed = 42, choice: "basement" | "frame" = "basement") =>
    newGame({ playerName: "Jay", companyName: "Test Co", background: "shop", founding: choice, seed, careerStart: true, foundingStart: true });
  const city = (population: number, buildings = 0) => ({
    name: "New Halston", population, housing: 55, jobs: 50, power: 60, water: 60,
    buildings: Array.from({ length: buildings }, (_, i) => ({ name: `B${i}`, kind: "residential", sqFt: 1000, day: 1 })),
  });

  it("stages derive from population and standing; Halston grandfathers at Town", () => {
    expect(townStageFor(city(36), { buildings: 0, legacy: 0 })).toBe("field");
    expect(townStageFor(city(50), { buildings: 0, legacy: 0 })).toBe("hamlet");
    expect(townStageFor(city(140), { buildings: 0, legacy: 0 })).toBe("village");
    expect(townStageFor(city(420), { buildings: 0, legacy: 0 })).toBe("town");
    expect(townStageFor(city(900), { buildings: 0, legacy: 0 })).toBe("town");
    expect(townStageFor(city(620), { buildings: 0, legacy: 0 })).toBe("town");
    // City and Metropolis ask for standing, not just headcount.
    expect(townStageFor(city(2000), { buildings: 3, legacy: 0 })).toBe("town");
    expect(townStageFor(city(2000), { buildings: 14, legacy: 0 })).toBe("city");
    expect(townStageFor(city(5000), { buildings: 30, legacy: 40 })).toBe("city");
    expect(townStageFor(city(5000), { buildings: 30, legacy: 80 })).toBe("metropolis");
    expect(TOWN_STAGES.map((s) => s.id)).toEqual(["field", "hamlet", "village", "town", "city", "metropolis"]);
    // A grandfathered career reads Town and keeps every system.
    const s = fresh();
    expect(isFoundingStart(s)).toBe(false);
    expect(townStageOf(s)).toBe("town");
    expect(stageGateOpen(s, "village")).toBe(true);
    expect(stageGateOpen(s, "town")).toBe(true);
    expect(settlersPerDay(s)).toBe(0);
    const next = nextStageTerms(s)!;
    expect(next.next.id).toBe("city");
    expect(next.terms[0]).toMatchObject({ label: "Population", current: 900, target: 1600, met: false });
  });

  it("the founding start: Field scale, founders present, first structure waiting", () => {
    const s = founding(7, "basement");
    expect(isFoundingStart(s)).toBe(true);
    expect(s.careerStage).toBe("labourer");
    expect(s.city?.population).toBe(36);
    expect(foundingStageOf(s)).toBe("field");
    expect(s.foundingTown).toEqual({ stageSeen: "field", settlersArrived: 0 });
    for (const f of FOUNDERS) expect(peopleOf(s)[f.id]).toBeDefined();
    const first = activeProjects(s).find((p) => p.firstStructure)!;
    expect(first.name).toContain("first basement");
    expect(first.solo).toBe(true);
    expect(first.gcName).toBe("The founding fathers");
    expect(s.workers[0].projectId).toBe(first.id);
    // Work from day one: gig board plus a founders' daily.
    expect(s.tenders.length).toBe(3);
    expect(ensureDaily(s)).toBeDefined();
    const frame = founding(7, "frame");
    expect(activeProjects(frame).find((p) => p.firstStructure)?.name).toContain("first structure");
    // Creation screen offers the start.
    expect(renderCreation()).toContain("The Founding");
  });

  it("raising the first structure logs it into the town and houses people", () => {
    const s = founding(11, "frame");
    const first = activeProjects(s).find((p) => p.firstStructure)!;
    const player = s.workers[0];
    const popBefore = s.city!.population;
    const cashBefore = s.cash;
    for (let i = 0; i < 24 * 30 && !first.completed; i++) {
      const total = first.totalSqFt;
      const inspF = inspectedFramedOf(first);
      const inspH = inspectedHungOf(first);
      const hung = first.hungWalls + first.hungCeilings;
      if (framedOf(first) < total * 0.999) player.task = "frameWalls";
      else if (insulatedOf(first) < total * 0.999) player.task = "insulate";
      else if (hung < total * 0.999) {
        if (first.hungWalls < inspF * (1 - first.ceilingShare) * 0.999) player.task = "hangWalls";
        else if (first.hungCeilings < inspF * first.ceilingShare * 0.999) player.task = "hangCeilings";
        else if (first.taped < inspH * 0.999) player.task = "tape";
        else player.task = "idle";
      } else if (first.taped < total * 0.999) player.task = "tape";
      else player.task = "idle";
      advance(s, 60);
    }
    expect(first.completed).toBe(true);
    expect(first.gigWalkedOff).toBeUndefined();
    expect(s.foundingTown?.firstStructureDay).toBeGreaterThan(0);
    expect(s.city!.buildings.some((b) => b.name === first.name)).toBe(true);
    expect(s.city!.population).toBeGreaterThan(popBefore + 14);
    expect(s.cash).toBeGreaterThan(cashBefore);
    expect(s.history?.some((e) => /first structure stands/.test(e.text))).toBe(true);
  });

  it("stage gates bind founding starts only, without soft-locking work", () => {
    const s = founding(5);
    // Register early (test shortcut): a Hamlet firm has no plan room
    // and no service board, but dailies and posted cards remain.
    s.gigRecord = { gigs: 3, quality: 240, speed: 230, safety: 285, waste: 250 };
    startInterview(s);
    for (let i = 0; i < 3; i++) {
      const iv = s.interview!;
      answerInterview(s, INTERVIEW_QUESTIONS[iv.qlist![iv.step]].answer);
    }
    chooseSponsor(s, "unionHall");
    s.apprenticeHours = 40;
    s.cash = 2000;
    expect(registerBusiness(s).ok).toBe(true);
    expect(s.careerStage).toBe("owner");
    expect(s.tenders).toHaveLength(0); // no plan room before Town
    expect(submitBid(s, 999, "fair").ok).toBe(false);
    expect(refreshTenders(s).ok).toBe(false);
    expect(refreshServiceBoard(s).ok).toBe(false); // no service board before Village
    expect(switchTown(s, "portsable").ok).toBe(false); // you live within it
    expect(ensureDaily(s)).toBeDefined(); // founders' work never dries up
    // The settlement grows into its systems.
    s.city!.population = 150;
    expect(foundingStageOf(s)).toBe("village");
    expect(stageGateOpen(s, "village")).toBe(true);
    expect(stageGateOpen(s, "town")).toBe(false);
    expect(refreshServiceBoard(s).ok).toBe(true);
    expect(s.serviceBoard!.length).toBeGreaterThan(0);
    s.city!.population = 430;
    expect(stageGateOpen(s, "town")).toBe(true);
    expect(refreshTenders(s).ok).toBe(true);
    expect(s.tenders.length).toBeGreaterThan(0);
    expect(switchTown(s, "portsable").ok).toBe(true);
  });

  it("settlers arrive overnight and stage-ups are moments", () => {
    const s = founding(3);
    expect(settlersPerDay(s)).toBeGreaterThan(0);
    const pop0 = s.city!.population;
    advance(s, 60 * 24 * 10);
    expect(s.city!.population).toBeGreaterThan(pop0);
    expect(s.foundingTown!.settlersArrived).toBeGreaterThan(0);
    // Hamlet moment: history, legacy, founders' regard.
    expect(s.foundingTown!.stageSeen).toBe("hamlet");
    expect(s.history?.some((e) => /became a Hamlet/.test(e.text))).toBe(true);
    expect(legacyOf(s)).toBeGreaterThanOrEqual(2);
    // A grandfathered town hears no settler clock.
    const g = fresh(3);
    const gpop = g.city!.population;
    advance(g, 60 * 24 * 6);
    expect(g.city!.population).toBe(gpop);
  });

  it("city and life tabs read the stage; save backfill drops malformed founding state", () => {
    const s = founding(9);
    const cityHtml = renderGame(s, "city", null);
    expect(cityHtml).toContain("The Field");
    expect(cityHtml).toContain("Next:");
    expect(cityHtml).toContain("Your home");
    const lifeHtml = renderGame(s, "life", null);
    expect(lifeHtml).toContain("Home in New Halston");
    expect(lifeHtml).toContain("surveyed lots");
    const bidsHtml = renderGame(s, "bids", null);
    expect(bidsHtml).toContain("The founding fathers");

    // Round-trip keeps the founding arc.
    const back = deserialize(serialize(s))!;
    expect(back.foundingStart).toBe(true);
    expect(back.foundingTown?.stageSeen).toBe("field");
    expect(activeProjects(back).some((p) => p.firstStructure)).toBe(true);

    // Pre-v1.24 saves: absent reads grandfathered, boards ungated.
    const raw = JSON.parse(serialize(fresh(9)));
    delete raw.foundingStart;
    delete raw.foundingTown;
    const cleaned = deserialize(JSON.stringify(raw))!;
    expect(cleaned.foundingStart).toBeUndefined();
    expect(stageGateOpen(cleaned, "town")).toBe(true);

    // Malformed founding state drops; a corrupt stage never gates.
    const bad = JSON.parse(serialize(s));
    bad.foundingTown = { stageSeen: "moon", settlersArrived: "many" };
    bad.projects[0].firstStructure = "yes";
    const dropped = deserialize(JSON.stringify(bad))!;
    expect(dropped.foundingTown).toEqual({ stageSeen: "field", settlersArrived: 0 });
    expect(activeProjects(dropped).some((p) => p.firstStructure)).toBe(false);
  });
});

describe("v1.25 the calendar — binding phase scheduling", () => {
  const career = (seed = 42) =>
    newGame({ playerName: "Jay", companyName: "Test Co", trait: "safetyMinded", seed, careerStart: true });
  const earn = (s: GameState) => advance(s, 15);

  it("pins phases inside the two-week horizon, refuses outside it and duplicates", () => {
    const s = career(9);
    acceptGig(s, s.tenders[0].id);
    const p = activeProjects(s)[0];
    const task = gigNextTask(p)!;
    const today = dayOf(s.time);
    expect(pinPlan(s, "project", p.id, task, today + PLAN_HORIZON_DAYS - 1).ok).toBe(true);
    expect(pinPlan(s, "project", p.id, task, today + PLAN_HORIZON_DAYS).ok).toBe(false);
    expect(pinPlan(s, "project", p.id, task, today - 1).ok).toBe(false);
    expect(pinPlan(s, "project", p.id, task, today + PLAN_HORIZON_DAYS - 1).ok).toBe(false); // duplicate
    // v1.52.2 QA adaptation: pinning replans, so auto pins ride
    // alongside the manual one; unpinning removes the manual pin
    // and the foreman replans the rest.
    expect(s.calendar!.pins.filter((x) => !x.auto)).toHaveLength(1);
    expect(unpinPlan(s, s.calendar!.pins.find((x) => !x.auto)!.id).ok).toBe(true);
    expect(s.calendar!.pins.filter((x) => !x.auto)).toHaveLength(0);
    // Planner rows offer the held gig's remaining phases.
    expect(plannablePhases(s).some((r) => r.id === p.id)).toBe(true);
    // v1.53 adaptation: no planner card; dial + buffer line remain.
    const html = renderGame(s, "site", null);
    expect(html).not.toContain("The Calendar");
    expect(html).not.toContain('data-action="plan-pin"');
    expect(html).toContain('data-action="appetite"');
    expect(html).toContain("Buffer is not laziness");
  });

  it("double booking warns with a strain forecast and raises strain — allowed, never blocked", () => {
    const s = career(9);
    acceptGig(s, s.tenders[0].id);
    acceptGig(s, s.tenders[0].id);
    const [a, b] = activeProjects(s);
    const today = dayOf(s.time);
    // One body in the prologue: two sites pinned today is the gamble.
    expect(pinPlan(s, "project", a.id, gigNextTask(a)!, today).ok).toBe(true);
    const r = pinPlan(s, "project", b.id, gigNextTask(b)!, today);
    expect(r.ok).toBe(true);
    expect(r.ok ? r.message : "").toContain("Double-booked");
    expect(r.ok ? r.message : "").toContain("strain forecast");
    expect(juggleStrain(s).level).toBeGreaterThanOrEqual(1);
    expect(juggleStrain(s).reason).toContain("Double-booked by your own stacking");
    // Unpinning restores the promise-only reading.
    unpinPlan(s, s.calendar!.pins[1].id);
    expect(juggleStrain(s).reason).not.toContain("Double-booked by your own stacking");
  });

  it("short scheduling warns with the inspection date math", () => {
    const s = fresh();
    const p = projectsOf(s)[0];
    p.framed = p.totalSqFt;
    p.inspectedFramed = 0;
    p.inspectionDueAt = s.time + daysToMinutes(3);
    p.inspectionKind = "framing";
    const today = dayOf(s.time);
    const r = pinPlan(s, "project", p.id, "insulate", today);
    expect(r.ok).toBe(true);
    expect(r.ok ? r.message : "").toContain("Short schedule");
    expect(r.ok ? r.message : "").toContain(`day ${today + 3}`);
    // Planning past a promise is named too.
    const c = career(9);
    acceptGig(c, c.tenders[0].id);
    const g = activeProjects(c)[0];
    const late = pinPlan(c, "project", g.id, gigNextTask(g)!, g.gig!.promiseDay! + 1);
    expect(late.ok ? late.message : "").toContain("Planned past the promise");
    expect(pinBufferDays(c, c.calendar!.pins[0])).toBe(-1);
  });

  it("binding is earned with a foreman/PM; advisory is the default", () => {
    const s = fresh();
    expect(setCalendarBinding(s, true).ok).toBe(false);
    s.cash = 30000;
    hire(s, "foreman");
    expect(setCalendarBinding(s, true).ok).toBe(true);
    expect(s.calendar!.binding).toBe(true);
    expect(setCalendarBinding(s, false).ok).toBe(true);
    const c = career(9);
    expect(setCalendarBinding(c, true).ok).toBe(false); // prologue: advisory only
  });

  it("binding plan prefers pinned work; manual assignment still wins", () => {
    const s = fresh();
    s.cash = 30000;
    hire(s, "foreman");
    earn(s);
    setCalendarBinding(s, true);
    s.time = 7 * 60;
    s.lumberFloor = 100;
    s.boardsFloor = 100;
    const p = projectsOf(s)[0];
    // Framing done and inspected; insulation and hanging both open.
    // The board's fit would pick by skill — the pin must decide.
    p.framed = p.totalSqFt;
    p.inspectedFramed = p.totalSqFt;
    p.insulated = p.totalSqFt;
    const today = dayOf(s.time);
    expect(pinPlan(s, "project", p.id, "hangWalls", today).ok).toBe(true);
    const apprentice = s.workers.find((w) => w.role === "apprentice")!;
    apprentice.task = "idle";
    advance(s, 15);
    expect(apprentice.task).toBe("hangWalls");
    expect(s.calendar!.pins[0].honouredDay).toBe(today);
    expect(s.calendar!.stats!.kept).toBeGreaterThanOrEqual(1);
    // Manual wins: a hand productively on the player's task is
    // never yanked onto a pin.
    const labourer = s.workers.find((w) => w.role === "labourer")!;
    labourer.task = "tape";
    p.inspectedHung = p.totalSqFt * 0.5;
    p.hungWalls = p.totalSqFt * 0.5;
    advance(s, 15);
    expect(labourer.task).toBe("tape");
  });

  it("unhonoured pins slip a day with the reason named", () => {
    const s = career(9);
    acceptGig(s, s.tenders[0].id);
    const p = activeProjects(s)[0];
    const today = dayOf(s.time);
    pinPlan(s, "project", p.id, gigNextTask(p)!, today);
    // Park the player idle so nobody honours the pin, roll a day.
    s.workers[0].task = "idle";
    advance(s, daysToMinutes(1) + 60);
    const pin = s.calendar!.pins.find((x) => x.projectId === p.id);
    expect(pin).toBeDefined();
    expect(pin!.day).toBeGreaterThan(today);
    expect(pin!.slipped).toBeGreaterThanOrEqual(1);
    expect(s.calendar!.stats!.slipped).toBeGreaterThanOrEqual(1);
    expect(s.log.some((l) => l.title === "Plan slipped")).toBe(true);
  });

  it("buffered promise kept earns the whisper; unbuffered does not", () => {
    const run = (buffered: boolean) => {
      const s = career(9);
      s.tenders = s.tenders.map((t) => ({
        ...t,
        gig: { ...t.gig!, archetype: "service" as const, scope: ["tape" as const], promiseDays: 3 },
      }));
      acceptGig(s, s.tenders[0].id);
      const p = activeProjects(s)[0];
      const today = dayOf(s.time);
      if (buffered) pinPlan(s, "project", p.id, "tape", today); // promise is +3: 3d buffer
      const player = s.workers[0];
      player.projectId = p.id;
      player.task = "tape";
      for (let i = 0; i < 72 && !p.completed; i++) advance(s, 60);
      expect(p.completed).toBe(true);
      return s;
    };
    const withBuffer = run(true);
    const without = run(false);
    expect(withBuffer.wordOfMouth).toBe((without.wordOfMouth ?? 50) + 1);
    expect(withBuffer.calendar!.stats!.buffered).toBe(1);
    expect(withBuffer.log.some((l) => l.body.includes("Planned with buffer"))).toBe(true);
  });

  it("offline: binding plan executes in absence and the report notes adherence", () => {
    const s = fresh();
    s.cash = 30000;
    hire(s, "foreman");
    earn(s);
    setCalendarBinding(s, true);
    s.lumberFloor = 100;
    const p = projectsOf(s)[0];
    const today = dayOf(s.time);
    pinPlan(s, "project", p.id, "frameWalls", today);
    for (const w of s.workers) if (!w.isPlayer && w.role !== "foreman") w.task = "idle";
    s.lastSavedReal = 0;
    const summary = catchUpOffline(s, daysToMinutes(2) * 1000)!;
    expect(summary.report?.plan).toBeDefined();
    expect(summary.report!.plan!.kept).toBeGreaterThanOrEqual(1);
    const html = renderGame(s, "site", null, { returnReport: summary.report });
    expect(html).toContain("The foreman's plan, while you were away"); // v1.53 adaptation: calendar off the page
  });

  it("lot pins warn on order, binding musters idle hands to the lot", () => {
    const s = fresh();
    s.reputation = 6;
    s.cash = 40000;
    expect(buySubdivision(s).ok).toBe(true);
    const lot = s.subdivision!.lots[0];
    const today = dayOf(s.time);
    // Pinning excavation before surveying is short scheduling.
    const early = pinPlan(s, "lot", lot.id, "excavate", today + 1);
    expect(early.ok).toBe(true);
    expect(early.ok ? early.message : "").toContain("Short schedule");
    unpinPlan(s, s.calendar!.pins[0].id);
    hire(s, "foreman");
    earn(s);
    setCalendarBinding(s, true);
    expect(pinPlan(s, "lot", lot.id, "survey", today).ok).toBe(true);
    for (const w of s.workers) if (!w.isPlayer && w.role !== "foreman") w.task = "idle";
    s.time = Math.max(s.time, today * 1440 - 1440 + 7 * 60);
    advance(s, 15);
    expect(s.workers.some((w) => w.lotId === lot.id)).toBe(true);
  });

  it("no pins = identical play; malformed calendar drops on load", () => {
    const a = fresh(11);
    const b = fresh(11);
    advance(a, daysToMinutes(5));
    advance(b, daysToMinutes(5));
    expect(serialize({ ...b, lastSavedReal: 0 })).toBe(serialize({ ...a, lastSavedReal: 0 }));
    // Round-trip keeps pins; garbage pins filter out.
    const s = career(9);
    acceptGig(s, s.tenders[0].id);
    const p = activeProjects(s)[0];
    pinPlan(s, "project", p.id, gigNextTask(p)!, dayOf(s.time) + 1);
    const back = deserialize(serialize(s))!;
    expect(back.calendar!.pins).toHaveLength(1);
    const raw = JSON.parse(serialize(s));
    raw.calendar.pins.push({ id: "x", day: "soon", kind: "moon" });
    raw.calendar.binding = "yes";
    const cleaned = deserialize(JSON.stringify(raw))!;
    expect(cleaned.calendar!.pins).toHaveLength(1);
    expect(cleaned.calendar!.binding).toBeUndefined();
    const bad = JSON.parse(serialize(s));
    bad.calendar = { pins: "many" };
    expect(deserialize(JSON.stringify(bad))!.calendar).toBeUndefined();
    // Pre-v1.25 save: absent calendar, advisory nothing.
    const old = JSON.parse(serialize(fresh(9)));
    delete old.calendar;
    expect(deserialize(JSON.stringify(old))!.calendar).toBeUndefined();
    expect(planWarnings(s, s.calendar!.pins[0])).toBeDefined();
  });
});

describe("v1.26 Roof & Air — HVAC trade + roofing phase", () => {
  const withSubdivision = (seed = 42) => {
    const s = fresh(seed);
    s.reputation = 5;
    s.cash = 200000;
    s.time = 7 * 60;
    expect(buySubdivision(s).ok).toBe(true);
    return s;
  };
  const passThrough = (lot: NonNullable<ReturnType<typeof fresh>["subdivision"]>["lots"][number], upto: string) => {
    lot.check = { ...(lot.check ?? {}) };
    for (const t of GROUND_ORDER) {
      if (t === upto) break;
      lot.done[t] = lot.required[t];
      lot.check[t] = "passed";
    }
    lot.plot.investigated = true;
  };

  it("order slots: roof after framing, duct between pipe and wire, set after appliances", () => {
    const s = withSubdivision();
    const lot = s.subdivision!.lots[0];
    passThrough(lot, "roofing");
    expect(nextGroundTask(lot)).toBe("roofing");
    passThrough(lot, "roughHvac");
    expect(nextGroundTask(lot)).toBe("roughHvac");
    passThrough(lot, "hvacSet");
    expect(nextGroundTask(lot)).toBe("hvacSet");
    const order = GROUND_ORDER as readonly string[];
    expect(order.indexOf("roofing")).toBe(order.indexOf("framing") + 1);
    expect(order.indexOf("roughHvac")).toBe(order.indexOf("roughPlumbing") + 1);
    expect(order.indexOf("roughElectrical")).toBe(order.indexOf("roughHvac") + 1);
    expect(order.indexOf("hvacSet")).toBe(order.indexOf("appliances") + 1);
    const html = renderGame(s, "city", null);
    expect(html).toContain("Roofing — sheathing, underlay, shingles, flashing");
    expect(html).toContain("Rough-in HVAC — duct, lines, vents");
    expect(html).toContain("Furnace &amp; AC — set, charge, commission");
  });

  it("grandfathering: a house past the insertion point owes no roof; a framed house does", () => {
    const s = withSubdivision();
    const lot = s.subdivision!.lots[0];
    passThrough(lot, "insulation"); // rough-ins done pre-v1.26 style
    const raw = JSON.parse(serialize(s));
    for (const l of raw.subdivision.lots) {
      delete l.required.roofing; delete l.done.roofing;
      delete l.required.roughHvac; delete l.done.roughHvac;
      delete l.required.hvacSet; delete l.done.hvacSet;
      if (l.check) { delete l.check.roofing; delete l.check.roughHvac; delete l.check.hvacSet; }
    }
    // Lot 2 is merely framed: it owes its roof next.
    const lot2 = raw.subdivision.lots[1];
    lot2.done = { ...lot2.done };
    for (const t of GROUND_ORDER) {
      if (t === "roofing") break;
      lot2.done[t] = lot2.required[t] ?? 100;
    }
    lot2.check = { survey: "passed", clear: "passed", excavate: "passed", plumbing: "passed", electrical: "passed", forming: "passed", pouring: "passed", backfill: "passed", framing: "passed" };
    for (const t of ["roughPlumbing", "roughElectrical", "insulation", "drywall"]) lot2.done[t] = 0;
    const loaded = deserialize(JSON.stringify(raw))!;
    const l0 = loaded.subdivision!.lots[0];
    expect(l0.check?.roofing).toBe("passed");
    expect(l0.check?.roughHvac).toBe("passed");
    expect(l0.log.some((e) => e.result.includes("grandfathered"))).toBe(true);
    expect(nextGroundTask(l0)).toBe("insulation");
    const l1 = loaded.subdivision!.lots[1];
    expect(l1.check?.roofing).toBeUndefined();
    expect(nextGroundTask(l1)).toBe("roofing");
    // Skills seed from kin on old saves.
    const raw2 = JSON.parse(serialize(fresh()));
    for (const w of raw2.workers) { delete w.xp.roofing; delete w.xp.hvac; }
    const loaded2 = deserialize(JSON.stringify(raw2))!;
    for (const w of loaded2.workers) {
      expect(w.xp.roofing).toBeGreaterThanOrEqual(0);
      expect(w.xp.hvac).toBeGreaterThanOrEqual(0);
    }
  });

  it("roofing is roofers' work: framer assists, plumber refused, lead gates, heights card warned", () => {
    const s = withSubdivision();
    const lot = s.subdivision!.lots[0];
    passThrough(lot, "roofing");
    const apprentice = makeWorker(901, "Apprentice Roofer", "apprentice", "oldSchool", { time: s.time });
    apprentice.trade = "roofing";
    const lead = makeWorker(902, "Lead Roofer", "journeyperson", "oldSchool", { time: s.time });
    lead.trade = "roofing";
    const framer = makeWorker(903, "Framer", "journeyperson", "oldSchool", { time: s.time });
    framer.trade = "framing";
    const plumber = makeWorker(904, "Plumber", "journeyperson", "oldSchool", { time: s.time });
    plumber.trade = "plumbing";
    s.workers.push(apprentice, lead, framer, plumber);
    expect(tradeStageLabel(lead)).toBe("Journeyperson Roofer");
    expect(groundBlocker(framer, "roofing")).toBeNull();
    expect(assignGroundwork(s, plumber.id, lot.id).ok).toBe(false);
    // Apprentice alone: no lead, no shingles.
    expect(assignGroundwork(s, apprentice.id, lot.id).ok).toBe(true);
    advance(s, 4 * 60);
    expect(lot.done.roofing).toBe(0);
    // Lead arrives without a heights card: warned, then progress.
    delete lead.certs.workingAtHeights;
    const warned = assignGroundwork(s, lead.id, lot.id);
    expect(warned.ok).toBe(true);
    if (warned.ok) expect(warned.message).toContain("Working at Heights");
    advance(s, 4 * 60);
    expect(lot.done.roofing).toBeGreaterThan(0);
    // Rain window: precipitation stalls the roof cold.
    const before = lot.done.roofing;
    s.weatherUntil = s.time + 24 * 60;
    advance(s, 4 * 60);
    expect(lot.done.roofing).toBe(before);
  });

  it("a failed roof inspection can leak — and it bills", () => {
    let leaked = false;
    for (let seed = 1; seed < 120 && !leaked; seed++) {
      const s = withSubdivision(seed);
      const lot = s.subdivision!.lots[0];
      passThrough(lot, "roofing");
      lot.done.roofing = lot.required.roofing - 5;
      const player = s.workers.find((w) => w.isPlayer)!;
      assignGroundwork(s, player.id, lot.id);
      for (let h = 0; h < 8 && lot.check?.roofing !== "passed" && !lot.log.some((e) => e.fault && e.result.includes("leak")); h++)
        advance(s, 60);
      if (lot.log.some((e) => e.fault && e.result.includes("leak"))) {
        leaked = true;
        expect(lot.check?.roofing).toBe("fault");
        expect(nextGroundTask(lot)).toBe("roofing");
      }
    }
    expect(leaked).toBe(true);
  });

  it("HVAC gates: apprentice hangs duct under a lead; electrician refused; set is HVAC work", () => {
    const s = withSubdivision();
    const lot = s.subdivision!.lots[0];
    passThrough(lot, "roughHvac");
    const apprentice = makeWorker(911, "Apprentice HVAC", "apprentice", "detailOriented", { time: s.time });
    apprentice.trade = "hvac";
    const lead = makeWorker(912, "Lead HVAC", "journeyperson", "detailOriented", { time: s.time });
    lead.trade = "hvac";
    const electrician = makeWorker(913, "Electrician", "journeyperson", "detailOriented", { time: s.time });
    electrician.trade = "electrical";
    s.workers.push(apprentice, lead, electrician);
    expect(tradeStageLabel(lead)).toBe("Journeyperson HVAC hand");
    expect(assignGroundwork(s, electrician.id, lot.id).ok).toBe(false);
    expect(assignGroundwork(s, apprentice.id, lot.id).ok).toBe(true);
    advance(s, 4 * 60);
    expect(lot.done.roughHvac).toBe(0); // no lead, no duct sign-off
    expect(assignGroundwork(s, lead.id, lot.id).ok).toBe(true);
    advance(s, 4 * 60);
    expect(lot.done.roughHvac).toBeGreaterThan(0);
    expect(groundBlocker(electrician, "hvacSet")).not.toBeNull();
    expect(groundBlocker(lead, "hvacSet")).toBeNull();
  });

  it("furnace no-heat archetype: winter-weighted owner board, never the prologue, worked and paid", () => {
    const s = fresh(3);
    s.time = 300 * 1440 + 7 * 60; // winter
    let hvacCards = 0;
    for (let i = 0; i < 40; i++) {
      const board = generateGigs(s, createRng(1000 + i), 6);
      hvacCards += board.filter((t) => t.gig?.archetype === "hvac").length;
    }
    expect(hvacCards).toBeGreaterThan(10);
    const card = generateGigs(s, createRng(7), 6).find((t) => t.gig?.archetype === "hvac")
      ?? (() => { for (let i = 0; i < 50; i++) { const c = generateGigs(s, createRng(500 + i), 6).find((t) => t.gig?.archetype === "hvac"); if (c) return c; } })();
    expect(card).toBeDefined();
    expect(card!.gig!.scope).toEqual(["hvac"]);
    expect(card!.gig!.urgency).toBe("emergency");
    expect(card!.gig!.promiseDays).toBe(1);
    // Prologue board never posts it.
    const careerState = newGame({ playerName: "Jay", companyName: "Test Co", trait: "safetyMinded", seed: 3, careerStart: true });
    careerState.time = 300 * 1440 + 7 * 60;
    for (let i = 0; i < 20; i++) {
      const board = generateGigs(careerState, createRng(2000 + i), 3);
      expect(board.some((t) => t.gig?.archetype === "hvac")).toBe(false);
    }
    // Accept and work the call to completion.
    s.serviceBoard = [card!];
    s.cash = 50000;
    // Licence gate: no HVAC lead, no furnace call.
    const refused = acceptGig(s, card!.id);
    expect(refused.ok).toBe(false);
    if (!refused.ok) expect(refused.reason).toContain("HVAC journeyperson");
    s.workers.find((w) => w.isPlayer)!.xp.hvac = xpForLevel(13);
    expect(acceptGig(s, card!.id).ok).toBe(true);
    const p = activeProjects(s).find((x) => x.gig?.archetype === "hvac")!;
    expect(gigNextTask(p)).toBe("hvacCall");
    const player = s.workers.find((w) => w.isPlayer)!;
    expect(travelWorkerToGig(s, player.id, p.id).ok).toBe(true);
    expect(assignTask(s, player.id, "hvacCall").ok).toBe(true);
    for (let day = 0; day < 5 && !p.completed; day++) advance(s, 1440);
    expect(p.completed).toBe(true);
    expect(s.juggleStats?.serviceIncome ?? 0).toBeGreaterThan(0);
  });
});

describe("v1.27 The Magnate — tech tree & challenges", () => {
  const magnateState = (seed = 42) => {
    const s = fresh(seed);
    s.reputation = 20;
    s.legacyScore = 40;
    s.subdivisionRecord = { housesSold: 8, housesOccupied: 8, qualitySum: 720, profit: 50000 };
    s.cash = 600000;
    return s;
  };

  it("gates the stage on rep, legacy and town standing — earned, never picked", () => {
    const s = fresh();
    expect(isMagnate(s)).toBe(false);
    expect(magnateTerms(s).some((t) => !t.met)).toBe(true);
    expect(startResearch(s, "droneSurvey").ok).toBe(false);
    const m = magnateState();
    expect(isMagnate(m)).toBe(true);
    // City stage substitutes for families housed.
    const city = fresh();
    city.reputation = 20;
    city.legacyScore = 40;
    city.city = {
      name: "New Halston", population: 1700, housing: 60, jobs: 60, power: 60, water: 60,
      buildings: Array.from({ length: 14 }, (_, i) => ({ name: `B${i}`, kind: "commercial" as const, sqFt: 5000, day: 1 })),
    };
    expect(isMagnate(city)).toBe(true);
    // Recognition latches with legacy on the day roll.
    const events = dailyMagnate(m, 100);
    expect(m.magnate?.sinceDay).toBe(100);
    expect(events.some((e) => e.title === "The magnate stage" && e.legacy === 10)).toBe(true);
    expect(dailyMagnate(m, 101).some((e) => e.title === "The magnate stage")).toBe(false);
  });

  it("research is cash up front, one at a time, prerequisites in order", () => {
    const s = magnateState();
    expect(researchBlocker(s, "massTimber")).toContain("Panelized walls");
    const cashBefore = s.cash;
    expect(startResearch(s, "panelizedWalls").ok).toBe(true);
    expect(s.cash).toBe(cashBefore - 45000);
    expect(startResearch(s, "droneSurvey").ok).toBe(false); // office busy
    const doneDay = s.magnate!.research!.doneDay;
    expect(doneDay - s.magnate!.research!.startedDay).toBe(21);
    dailyMagnate(s, doneDay - 1);
    expect(hasTech(s, "panelizedWalls")).toBe(false);
    const events = dailyMagnate(s, doneDay);
    expect(hasTech(s, "panelizedWalls")).toBe(true);
    expect(s.magnate?.research).toBeNull();
    expect(events.some((e) => e.title.includes("Panelized walls"))).toBe(true);
    expect(startResearch(s, "panelizedWalls").ok).toBe(false); // already online
    expect(startResearch(s, "massTimber").ok).toBe(true); // prereq met
    const broke = magnateState();
    broke.cash = 1000;
    expect(researchBlocker(broke, "droneSurvey")).toContain("no credit");
  });

  it("effects are bounded, legible, and read 1 before the stage", () => {
    const plain = fresh();
    expect(techFramingMult(plain)).toBe(1);
    expect(techSurveyMult(plain)).toBe(1);
    expect(techSaleMult(plain)).toBe(1);
    expect(techDeficiencyMult(plain)).toBe(1);
    expect(techBidBonus(plain)).toBe(0);
    expect(dailyMagnate(plain, 50)).toEqual([]);
    const s = magnateState();
    s.magnate = { sinceDay: 1, tech: { panelizedWalls: 2, roboticLayout: 3, digitalModels: 4, radiantHeating: 5, renewables: 6, droneSurvey: 7 } };
    expect(techFramingMult(s)).toBeCloseTo(1.155);
    expect(techLumberMult(s)).toBeCloseTo(0.9);
    expect(techSurveyMult(s)).toBeCloseTo(1.25);
    expect(techDeficiencyMult(s)).toBeCloseTo(0.56);
    expect(techBidBonus(s)).toBeCloseTo(0.02);
    expect(techSaleMult(s)).toBeCloseTo(1.025 * 1.035);
    expect(energyScoreOf(s)).toBeGreaterThan(55);
    // Bid chance and asking price move by exactly the posted terms.
    const tender = s.tenders[0];
    const withTech = bidWinChance(s, tender, "fair");
    s.magnate.tech = {};
    expect(withTech - bidWinChance(s, tender, "fair")).toBeCloseTo(0.02);
  });

  it("challenges track progress and bank legacy only once magnate", () => {
    const s = magnateState();
    const street = CHALLENGES.find((c) => c.id === "buildAStreet")!;
    expect(street.progress(s)).toBe(8);
    const legacyBefore = s.legacyScore ?? 0;
    const events = dailyMagnate(s, 200);
    expect(s.magnate?.challenges?.buildAStreet).toBe(200);
    expect(events.some((e) => e.title.includes("Build a street") && e.legacy === 15)).toBe(true);
    // Banked once, never twice.
    expect(dailyMagnate(s, 201).some((e) => e.title.includes("Build a street"))).toBe(false);
    expect(legacyBefore).toBe(40); // dailyMagnate reports; sim applies
    // Pre-magnate progress banks nothing.
    const early = fresh();
    early.subdivisionRecord = { housesSold: 8, housesOccupied: 8, qualitySum: 720, profit: 1 };
    expect(dailyMagnate(early, 200)).toEqual([]);
    expect(early.magnate).toBeUndefined();
  });

  it("research lands through the ordinary day roll in advance()", () => {
    const s = magnateState(7);
    expect(startResearch(s, "droneSurvey").ok).toBe(true);
    const doneDay = s.magnate!.research!.doneDay;
    for (let d = 0; d < 14 && !hasTech(s, "droneSurvey"); d++) advance(s, 1440);
    expect(hasTech(s, "droneSurvey")).toBe(true);
    expect(s.magnate?.tech?.droneSurvey).toBe(doneDay);
    expect(s.magnate?.sinceDay).toBeDefined();
  });

  it("old saves backfill locked; malformed magnate state drops wholesale", () => {
    const s = magnateState();
    s.magnate = { sinceDay: 90, tech: { droneSurvey: 95 }, challenges: { buildAStreet: 96 } };
    const round = deserialize(serialize(s))!;
    expect(round.magnate?.tech?.droneSurvey).toBe(95);
    const old = JSON.parse(serialize(fresh())) as Record<string, unknown>;
    delete old.magnate;
    const loaded = deserialize(JSON.stringify(old))!;
    expect(loaded.magnate).toBeUndefined();
    expect(isMagnate(loaded)).toBe(false);
    const corrupt = JSON.parse(serialize(s)) as { magnate: unknown };
    corrupt.magnate = { tech: { freeLunch: 1 }, research: { id: "nope", startedDay: 1, doneDay: 2 } };
    expect(deserialize(JSON.stringify(corrupt))!.magnate).toBeUndefined();
  });

  it("the Record tab shows terms, tree and challenges", () => {
    const locked = renderGame(fresh(), "record", null);
    expect(locked).toContain("The Magnate");
    expect(locked).toContain("Panelized walls");
    expect(locked).toContain("Build a street");
    expect(locked).toContain("Headline reputation");
    const open = renderGame(magnateState(), "record", null);
    expect(open).toContain('data-action="research"');
    expect(open).toContain("Magnate");
    expect(TECH_TREE).toHaveLength(12); // 8 Act I + 4 Binding-era (v1.43)
  });
});

describe("v1.28 The Ledger — statistics, compacting, contextual help", () => {
  it("records a day-end snapshot at rollover, once per day", () => {
    const s = fresh();
    advance(s, 60 * 24 * 3);
    const snaps = s.books?.snapshots ?? [];
    expect(snaps.length).toBeGreaterThanOrEqual(2);
    expect(snaps.map((x) => x.day)).toEqual([...snaps.map((x) => x.day)].sort((a, b) => a - b));
    expect(new Set(snaps.map((x) => x.day)).size).toBe(snaps.length);
    const last = snaps[snaps.length - 1];
    expect(last.population).toBeGreaterThan(0);
    expect(last.reputation).toBe(s.reputation);
    // Idempotent: re-recording the same or an older day is a no-op.
    const n = snaps.length;
    recordSnapshot(s, last.day);
    recordSnapshot(s, last.day - 1);
    expect(s.books!.snapshots).toHaveLength(n);
  });

  it("ring is bounded at the cap, oldest dropped", () => {
    const s = fresh();
    for (let d = 1; d <= SNAPSHOT_CAP + 50; d++) recordSnapshot(s, d);
    expect(s.books!.snapshots).toHaveLength(SNAPSHOT_CAP);
    expect(s.books!.snapshots[0].day).toBe(51);
    expect(s.books!.snapshots[SNAPSHOT_CAP - 1].day).toBe(SNAPSHOT_CAP + 50);
  });

  it("billed-per-day is the difference of the lifetime counter", () => {
    const series = metricSeries(
      [
        { day: 1, cash: 0, billed: 1000, reputation: 1, population: 900, legacy: 0 },
        { day: 2, cash: 0, billed: 3500, reputation: 1, population: 900, legacy: 0 },
        { day: 3, cash: 0, billed: 3500, reputation: 2, population: 905, legacy: 1 },
      ],
      "billedPerDay",
    );
    expect(series.map((x) => x.value)).toEqual([0, 2500, 0]);
  });

  it("compacting is opt-in and leaves small numbers whole", () => {
    expect(compactNumber(12_400, false)).toBe("12,400");
    expect(compactNumber(9_999, true)).toBe("9,999");
    expect(compactNumber(12_400, true)).toBe("12.4K");
    expect(compactNumber(1_000_000, true)).toBe("1M");
    expect(compactNumber(2_540_000, true)).toBe("2.5M");
    expect(compactNumber(3_200_000_000, true)).toBe("3.2B");
    expect(formatMoney(-45_000, true)).toBe("-$45K");
    expect(formatMoney(45_000, false)).toBe("$45,000");
    const s = fresh();
    s.cash = 123_456;
    expect(renderGame(s, "site", null)).toContain("$123,456");
    expect(setCompactNumbers(s, true).ok).toBe(true);
    const html = renderGame(s, "site", null);
    expect(html).toContain("$123K");
    expect(html).toContain('title="$123,456"');
  });

  it("explainers show once, dismiss for good, and persist", () => {
    const s = fresh();
    // v1.44: six prose notes joined the nine first-encounter ones;
    // the credit note rides Finances on the Schedule & Books face.
    expect(EXPLAINERS).toHaveLength(15);
    setSiteView(s, "books");
    expect(renderGame(s, "site", null)).toContain("The operating line");
    expect(dismissExplainer(s, "credit").ok).toBe(true);
    expect(helpSeen(s, "credit")).toBe(true);
    expect(renderGame(s, "site", null)).not.toContain("The operating line");
    const round = deserialize(serialize(s))!;
    expect(helpSeen(round, "credit")).toBe(true);
    expect(dismissExplainer(s, "nope" as never).ok).toBe(false);
    dismissHelp(s, "strain");
    setSiteView(s, "work"); // strain note rides dispatch on Active Work
    expect(renderGame(s, "site", null)).not.toContain("promises crowding each other raise strain");
  });

  it("Record shows trajectory, range/metric controls, and the glossary", () => {
    const s = fresh();
    const empty = renderGame(s, "record", null);
    expect(empty).toContain("Trajectory");
    expect(empty).toContain("recording begins");
    expect(empty).toContain("Glossary");
    expect(empty).toContain("Holdback");
    expect(GLOSSARY.length).toBeGreaterThanOrEqual(15);
    for (let d = 1; d <= 40; d++) {
      s.cash = 1000 * d;
      recordSnapshot(s, d);
    }
    const html = renderGame(s, "record", null, { ledgerRange: 30, ledgerMetric: "cash" });
    expect(html).toContain("ledger-chart");
    expect(html).toContain("Peak");
    expect(html).toContain('data-action="ledger-range"');
    expect(html).toContain('data-action="ledger-metric"');
    expect(html).toContain('data-action="compact-toggle"');
    expect(html).toContain("aria-label=\"Cash from day 11 to day 40");
  });

  it("old saves backfill empty; malformed books drop or filter", () => {
    const old = JSON.parse(serialize(fresh())) as Record<string, unknown>;
    delete old.books;
    const loaded = deserialize(JSON.stringify(old))!;
    expect(loaded.books).toBeUndefined();
    advance(loaded, 60 * 24 * 2);
    expect((loaded.books?.snapshots.length ?? 0)).toBeGreaterThanOrEqual(1);
    const corrupt = JSON.parse(serialize(fresh())) as { books: unknown };
    corrupt.books = { snapshots: "nope", sinceDay: 1 };
    expect(deserialize(JSON.stringify(corrupt))!.books).toBeUndefined();
    const mixed = JSON.parse(serialize(fresh())) as { books: unknown };
    mixed.books = {
      sinceDay: 3,
      compactNumbers: "yes",
      seenHelp: { credit: 5, bogus: 2, strain: "x" },
      snapshots: [
        { day: 3, cash: 100, billed: 0, reputation: 1, population: 900, legacy: 0 },
        { day: "x", cash: 1, billed: 0, reputation: 1, population: 1, legacy: 0 },
      ],
    };
    const cleaned = deserialize(JSON.stringify(mixed))!;
    expect(cleaned.books?.snapshots).toHaveLength(1);
    expect(cleaned.books?.compactNumbers).toBeUndefined();
    expect(cleaned.books?.seenHelp).toEqual({ credit: 5 });
  });
});

describe("v1.29 Iron & Grades — equipment fleet + material grades", () => {
  const withSubdivision = (seed = 42) => {
    const s = fresh(seed);
    s.reputation = 5;
    s.cash = 80000;
    s.time = 7 * 60;
    expect(buySubdivision(s).ok).toBe(true);
    return s;
  };

  it("defaults are renting and standard: no fleet, no piles, nothing stored", () => {
    const s = fresh();
    advance(s, 3 * 1440);
    expect(s.fleet).toBeUndefined();
    expect(s.gradePiles).toBeUndefined();
    expect(s.supplier.premiumStock).toBeUndefined();
  });

  it("buy, service and sell iron; breakevens are stated and sane", () => {
    const s = fresh();
    s.cash = 80000;
    expect(buyEquipment(s, "excavator").ok).toBe(true);
    expect(s.fleet!.units).toHaveLength(1);
    expect(s.cash).toBe(80000 - EQUIPMENT.excavator.buyPrice);
    const unit = s.fleet!.units[0];
    expect(unit.condition).toBe(100);
    expect(unit.site).toBe("yard");
    // Breakeven = price / (rent − maintenance − upkeep), worked days.
    expect(breakevenDays("excavator")).toBe(
      Math.ceil(9900 / (180 - 30 - 6)),
    );
    for (const kind of ["excavator", "pumpTruck", "trenchBox", "scaffold", "telehandler"] as const) {
      expect(breakevenDays(kind)).toBeGreaterThan(30);
      expect(breakevenDays(kind)).toBeLessThan(200);
    }
    // Service restores condition and takes the unit down a day.
    unit.condition = 35;
    const cashBefore = s.cash;
    expect(serviceEquipment(s, unit.id).ok).toBe(true);
    expect(unit.condition).toBe(100);
    expect(unit.downUntil).toBeGreaterThan(s.time);
    expect(s.cash).toBeLessThan(cashBefore);
    // Sell at condition-scaled value.
    const cash2 = s.cash;
    expect(sellEquipment(s, unit.id).ok).toBe(true);
    expect(s.fleet!.units).toHaveLength(0);
    expect(s.cash).toBeGreaterThan(cash2);
  });

  it("operator gate: owned excavator without an operator rents; the owner arriving puts it to work", () => {
    const s = withSubdivision();
    const lot = s.subdivision!.lots[0];
    lot.done.survey = lot.required.survey;
    lot.check = { survey: "passed" };
    expect(buyEquipment(s, "excavator").ok).toBe(true);
    const unit = s.fleet!.units[0];
    unit.site = lot.id; // already floated over
    const framer = s.workers.find((w) => !w.isPlayer)!;
    framer.trade = "framing";
    framer.role = "journeyperson";
    expect(assignGroundwork(s, framer.id, lot.id).ok).toBe(true);
    const investedBefore = lot.invested;
    advance(s, 60); // one shift hour of clearing, operated rental bills
    expect(lot.done.clear).toBeGreaterThan(0);
    expect(unit.condition).toBe(100); // owned iron never turned a wheel
    expect(s.fleet!.stats?.rentSaved ?? 0).toBe(0);
    expect(lot.invested).toBeGreaterThan(investedBefore);
    // The owner is the operator: owned iron works, wears, saves rent.
    const player = s.workers.find((w) => w.isPlayer)!;
    expect(assignGroundwork(s, player.id, lot.id).ok).toBe(true);
    advance(s, 60);
    expect(unit.condition).toBeLessThan(100);
    expect(s.fleet!.stats!.rentSaved).toBeGreaterThan(0);
    expect(s.fleet!.stats!.maintenancePaid).toBeGreaterThan(0);
  });

  it("transport: floating iron to another site charges the fee and rents until it lands", () => {
    const s = withSubdivision();
    expect(buyEquipment(s, "trenchBox").ok).toBe(true);
    const unit = s.fleet!.units[0];
    const player = s.workers.find((w) => w.isPlayer)!;
    const cashBefore = s.cash;
    const dispatch = dispatchEquipment(s, "trenchBox", "lot-a", [player]);
    expect(dispatch.mode).toBe("rent"); // on the float
    expect(s.cash).toBe(cashBefore - EQUIPMENT.trenchBox.transportFee);
    expect(unit.site).toBe("lot-a");
    expect(unit.transitUntil).toBeGreaterThan(s.time);
    // Still in transit: rent, no second fee.
    const cash2 = s.cash;
    expect(dispatchEquipment(s, "trenchBox", "lot-a", [player]).mode).toBe("rent");
    expect(s.cash).toBe(cash2);
    // Landed: owned mode at the bonus rate.
    s.time = unit.transitUntil! + 1;
    const landed = dispatchEquipment(s, "trenchBox", "lot-a", [player]);
    expect(landed.mode).toBe("owned");
    expect(landed.rateMult).toBe(EQUIPMENT.trenchBox.rateBonus);
  });

  it("wear, maintenance and breakdown: rough iron quits and bills", () => {
    const s = fresh();
    s.cash = 80000;
    expect(buyEquipment(s, "pumpTruck").ok).toBe(true);
    const unit = s.fleet!.units[0];
    const rng = createRng(7);
    const cashBefore = s.cash;
    workEquipment(s, unit, 8, rng, undefined, 220);
    expect(unit.condition).toBeCloseTo(100 - EQUIPMENT.pumpTruck.wearPerHour * 8, 5);
    expect(s.cash).toBeCloseTo(cashBefore - EQUIPMENT.pumpTruck.maintPerDay, 5);
    expect(s.fleet!.stats!.rentSaved).toBeCloseTo(220, 5);
    // Neglected iron breaks: condition 5, worked shift-days.
    unit.condition = 5;
    let broke = false;
    for (let i = 0; i < 300 && !broke; i++) {
      s.time += 15;
      workEquipment(s, unit, 8, rng);
      broke = (s.fleet!.stats!.breakdowns ?? 0) > 0;
    }
    expect(broke).toBe(true);
    expect(unit.downUntil).toBeGreaterThan(s.time);
    // Down iron rents.
    const player = s.workers.find((w) => w.isPlayer)!;
    expect(dispatchEquipment(s, "pumpTruck", "lot-x", [player]).mode).toBe("rent");
  });

  it("grade pricing: economy cheaper, premium dearer and shelf-limited, Gord inside the base", () => {
    const s = fresh();
    s.cash = 80000;
    const standard = orderMaterials(s, "boards", 50);
    expect(standard.ok).toBe(true);
    const cashAfterStandard = s.cash;
    expect(orderMaterials(s, "boards", 50, { grade: "economy" }).ok).toBe(true);
    const economyCost = cashAfterStandard - s.cash;
    const cashAfterEconomy = s.cash;
    expect(orderMaterials(s, "boards", 50, { grade: "premium" }).ok).toBe(true);
    const premiumCost = cashAfterEconomy - s.cash;
    expect(economyCost).toBeLessThan(80000 - cashAfterStandard);
    expect(premiumCost).toBeGreaterThan(80000 - cashAfterStandard);
    expect(s.supplier.premiumStock!.boards).toBe(450);
    expect(s.orders.some((o) => o.grade === "premium")).toBe(true);
    expect(s.orders.some((o) => o.grade === "economy")).toBe(true);
    // The premium shelf empties and refuses.
    s.supplier.premiumStock!.boards = 10;
    const refused = orderMaterials(s, "boards", 50, { grade: "premium" });
    expect(refused.ok).toBe(false);
    if (!refused.ok) expect(refused.reason).toContain("premium shelf");
  });

  it("grade piles land on delivery and waste reads the floor mix", () => {
    const setup = (grade: "economy" | "premium") => {
      const s = fresh(11);
      s.cash = 80000;
      s.time = 7 * 60;
      const p = projectsOf(s)[0];
      p.framed = p.totalSqFt;
      p.insulated = p.totalSqFt;
      p.inspectedFramed = p.totalSqFt;
      p.inspectedHung = 0;
      p.hungWalls = 0;
      p.hungCeilings = 0;
      s.boardsFloor = 200;
      s.gradePiles = {
        boards: {
          yard: { economy: 0, standard: 0, premium: 0 },
          floor: { economy: grade === "economy" ? 200 : 0, standard: 0, premium: grade === "premium" ? 200 : 0 },
        },
        lumber: {
          yard: { economy: 0, standard: 0, premium: 0 },
          floor: { economy: 0, standard: 0, premium: 0 },
        },
      };
      const hanger = s.workers.find((w) => !w.isPlayer && w.role !== "labourer")!;
      for (const w of s.workers) w.task = "idle";
      hanger.task = "hangWalls";
      hanger.projectId = p.id;
      advance(s, 60);
      return { s, p, boardsUsed: 200 - s.boardsFloor };
    };
    const eco = setup("economy");
    const prem = setup("premium");
    expect(eco.p.hungWalls).toBeGreaterThan(0);
    expect(prem.p.hungWalls).toBeGreaterThan(0);
    // Same hands, same hour: economy board burns more sheets.
    expect(eco.boardsUsed).toBeGreaterThan(prem.boardsUsed);
    expect(gradeAvgOf(eco.p.gradeUse?.board)).toBeCloseTo(0, 5);
    expect(gradeAvgOf(prem.p.gradeUse?.board)).toBeCloseTo(2, 5);
  });

  it("grade multipliers read exactly 1 at standard and move at the ends", () => {
    expect(wasteGradeMult(1)).toBe(1);
    expect(deficiencyGradeMult(1)).toBe(1);
    expect(saleGradeMult(1)).toBe(1);
    expect(wasteGradeMult(0)).toBeGreaterThan(1);
    expect(wasteGradeMult(2)).toBeLessThan(1);
    expect(deficiencyGradeMult(0)).toBeGreaterThan(1);
    expect(deficiencyGradeMult(2)).toBeLessThan(1);
    expect(saleGradeMult(2)).toBeGreaterThan(1);
    expect(saleGradeMult(0)).toBeLessThan(1);
    expect(finishGradeCeiling(0)).toBe(3);
    expect(finishGradeCeiling(1)).toBe(5);
    expect(finishGradeCeiling(2)).toBe(5);
  });

  it("premium spec pays its bonus only when the board averages premium", () => {
    const complete = (boardAvg: number) => {
      const s = fresh(5);
      s.time = 7 * 60;
      const p = projectsOf(s)[0];
      p.specGrade = "premium";
      p.gradeUse = { board: { points: boardAvg * 1000, weight: 1000 } };
      p.framed = p.totalSqFt;
      p.insulated = p.totalSqFt;
      p.inspectedFramed = p.totalSqFt;
      p.inspectedHung = p.totalSqFt;
      p.hungWalls = p.totalSqFt * (1 - p.ceilingShare);
      p.hungCeilings = p.totalSqFt * p.ceilingShare;
      p.taped = p.totalSqFt;
      const receivablesBefore = s.receivables.length;
      advance(s, 15);
      return { s, p, newReceivables: s.receivables.slice(receivablesBefore) };
    };
    const met = complete(2);
    expect(met.p.completed).toBe(true);
    expect(met.newReceivables.some((r) => r.label.includes("premium-spec bonus"))).toBe(true);
    const unmet = complete(1);
    expect(unmet.p.completed).toBe(true);
    expect(unmet.newReceivables.some((r) => r.label.includes("premium-spec bonus"))).toBe(false);
  });

  it("standing orders buy the grade on the rule", () => {
    const s = fresh();
    s.reputation = 2;
    s.cash = 80000;
    advance(s, 15); // earn standing orders
    expect(setPolicyRule(s, "standingOrders", "grade", "premium").ok).toBe(true);
    expect(s.delegation!.standingOrders.grade).toBe("premium");
    expect(setPolicyEnabled(s, "standingOrders", true).ok).toBe(true);
    s.boardsYard = 0;
    s.boardsFloor = 0;
    s.orders = [];
    advance(s, 15);
    expect(s.orders.some((o) => o.grade === "premium")).toBe(true);
    // Back to standard clears the stamp.
    expect(setPolicyRule(s, "standingOrders", "grade", "standard").ok).toBe(true);
    expect(s.delegation!.standingOrders.grade).toBeUndefined();
  });

  it("lot consumable grade prices the work and writes the house's grade", () => {
    const run = (grade: "standard" | "premium") => {
      const s = withSubdivision(9);
      const lot = s.subdivision!.lots[0];
      // Jump the lot to underground plumbing.
      for (const t of ["survey", "clear", "excavate"] as const) {
        lot.done[t] = lot.required[t];
      }
      lot.check = { survey: "passed", clear: "passed", excavate: "passed" };
      if (grade !== "standard") expect(setLotMaterialGrade(s, lot.id, grade).ok).toBe(true);
      const player = s.workers.find((w) => w.isPlayer)!;
      expect(assignGroundwork(s, player.id, lot.id).ok).toBe(true);
      const investedBefore = lot.invested;
      advance(s, 4 * 60);
      return { s, lot, spent: lot.invested - investedBefore };
    };
    const standard = run("standard");
    const premium = run("premium");
    expect(standard.lot.done.plumbing).toBeGreaterThan(0);
    expect(premium.spent).toBeGreaterThan(standard.spent);
    expect(gradeAvgOf(premium.lot.gradeUse)).toBeCloseTo(2, 5);
    expect(standard.lot.gradeUse).toBeUndefined();
  });

  it("sale price reads the grade that went into the house", () => {
    const s = withSubdivision();
    const lot = s.subdivision!.lots[0];
    const standardPrice = askingPriceFor(s, lot);
    lot.gradeUse = { points: 2000, weight: 1000 }; // premium average
    const premiumPrice = askingPriceFor(s, lot);
    lot.gradeUse = { points: 0, weight: 1000 }; // economy average
    const economyPrice = askingPriceFor(s, lot);
    expect(premiumPrice).toBeGreaterThan(standardPrice);
    expect(economyPrice).toBeLessThan(standardPrice);
  });

  it("save round-trip keeps fleet and piles; malformed iron drops", () => {
    const s = fresh();
    s.cash = 80000;
    expect(buyEquipment(s, "scaffold").ok).toBe(true);
    expect(orderMaterials(s, "boards", 25, { grade: "premium" }).ok).toBe(true);
    advance(s, 24 * 60); // delivery lands, piles form
    const loaded = deserialize(serialize(s))!;
    expect(loaded.fleet!.units).toHaveLength(1);
    expect(loaded.fleet!.units[0].kind).toBe("scaffold");
    // v1.52.2 QA adaptation: no double-count, so premium may have
    // been stocked to the floor by delivery day — count both shelves.
    expect(
      loaded.gradePiles!.boards.yard.premium + loaded.gradePiles!.boards.floor.premium,
    ).toBeGreaterThan(0);
    const corrupt = JSON.parse(serialize(s)) as Record<string, unknown>;
    corrupt.fleet = { units: "several, honest" };
    corrupt.gradePiles = { boards: { yard: { economy: "x" } } };
    const cleaned = deserialize(JSON.stringify(corrupt))!;
    expect(cleaned.fleet).toBeUndefined();
    expect(cleaned.gradePiles).toBeUndefined();
    const mixed = JSON.parse(serialize(s)) as { fleet: { units: unknown[] } };
    mixed.fleet.units.push({ id: "x", kind: "crane", condition: 50, site: "yard" });
    expect(deserialize(JSON.stringify(mixed))!.fleet!.units).toHaveLength(1);
  });

  it("panels render: fleet breakevens, grade selector, premium spec chip", () => {
    const s = withSubdivision();
    const city = renderGame(s, "city", null);
    expect(city).toContain("Iron — equipment fleet");
    expect(city).toContain("Breakeven");
    expect(city).toContain("Excavator");
    expect(city).toContain("consumables");
    setSiteView(s, "yard"); // v1.44: grades live on Yard & Orders
    const site = renderGame(s, "site", null, { orderGrade: "premium" });
    expect(site).toContain("Premium · board $");
    expect(site).toContain("Premium shelf");
    s.tenders[0].specGrade = "premium";
    expect(renderGame(s, "bids", null)).toContain("Premium spec");
  });
});

describe("v1.30 The Supply Web — towns feeding towns, masonry & glazing", () => {
  const owner = (seed = 42) => {
    const s = fresh(seed);
    s.cash = 200000;
    s.reputation = 12;
    return s;
  };

  it("specialization derives from what stands: harbour, mill, farm", () => {
    const s = owner();
    // Port Sable's harbour imports cheap before anything is built.
    expect(townSpec(s, "portsable").components).toBeGreaterThan(townSpec(s, "halston").components);
    const before = townSpec(s, "halston").lumber;
    s.industry = {
      factory: {
        kind: "factory", name: "Halston Works", town: "halston", unlockedDay: 1,
        zones: [{ id: "shell", name: "Shell", pct: 100 }],
        completedDay: 50,
      },
      components: { lumberMill: { local: true } },
    };
    expect(townSpec(s, "halston").lumber).toBeGreaterThanOrEqual(before + 50);
    // The other town reads the mill only faintly — it stands in Halston.
    expect(townSpec(s, "portsable").lumber).toBeLessThan(townSpec(s, "halston").lumber);
  });

  it("no link, no price effect — defaults are exactly v1.29", () => {
    const s = owner();
    s.industry = {
      factory: {
        kind: "factory", name: "Halston Works", town: "halston", unlockedDay: 1,
        zones: [{ id: "shell", name: "Shell", pct: 100 }], completedDay: 50,
      },
      components: { lumberMill: { local: true }, boardPlant: { local: true } },
    };
    expect(supplyPriceMult(s, "boards")).toBe(1);
    expect(supplyPriceMult(s, "lumber")).toBe(1);
    expect(supplyShortageMult(s, "boards")).toBe(1.3);
    expect(supplyImportMult(s)).toBe(1);
    expect(supplyLeadHours(s, "boards")).toBe(0);
    expect(dailySupply(s, dayOf(s.time) + 1)).toEqual([]);
  });

  it("investment builds levels, flow prices materials, shortage mutes, upkeep bills", () => {
    const s = owner();
    s.industry = {
      factory: {
        kind: "factory", name: "Halston Works", town: "halston", unlockedDay: 1,
        zones: [{ id: "shell", name: "Shell", pct: 100 }], completedDay: 50,
      },
      components: { lumberMill: { local: true } },
    };
    const priceBefore = lumberPrice(s);
    expect(investSupply(s, "halston", "lumber").ok).toBe(true);
    expect(supplyLevel(s, "halston", "lumber")).toBe(1);
    expect(supplyFlow(s, "lumber").flow).toBeGreaterThan(0.3);
    expect(supplyPriceMult(s, "lumber")).toBeLessThan(1);
    expect(supplyPriceMult(s, "lumber")).toBeGreaterThanOrEqual(0.91);
    expect(lumberPrice(s)).toBeLessThan(priceBefore);
    expect(supplyShortageMult(s, "lumber")).toBeLessThan(1.3);
    expect(supplyShortageMult(s, "lumber")).toBeGreaterThanOrEqual(1.18);
    // Deepen to the siding; a fourth level does not exist.
    expect(investSupply(s, "halston", "lumber").ok).toBe(true);
    expect(investSupply(s, "halston", "lumber").ok).toBe(true);
    expect(investSupply(s, "halston", "lumber").ok).toBe(false);
    const cashBefore = s.cash;
    dailySupply(s, dayOf(s.time) + 1);
    expect(s.cash).toBe(cashBefore - 9); // level 3 × $3 upkeep
    expect(s.supply!.upkeepPaid).toBe(9);
  });

  it("cross-town flow loses to the road and adds lead time until the siding", () => {
    const s = owner(); // based in Halston
    expect(investSupply(s, "portsable", "components").ok).toBe(true);
    const flow = supplyFlow(s, "components");
    expect(flow.remote).toBe(true);
    expect(flow.source).toBe("portsable");
    expect(flow.flow).toBeCloseTo(0.3 * 0.6 * 0.65, 5);
    expect(supplyImportMult(s)).toBeLessThan(1);
    // Board sourced across the road: +4 h lead at level 1, gone at 3.
    expect(investSupply(s, "portsable", "board").ok).toBe(true);
    expect(supplyLeadHours(s, "boards")).toBe(4);
    expect(investSupply(s, "portsable", "board").ok).toBe(true);
    expect(investSupply(s, "portsable", "board").ok).toBe(true);
    expect(supplyLeadHours(s, "boards")).toBe(0);
  });

  it("food flow supports population only where housing can take it", () => {
    const s = owner();
    s.industry = {
      farm: {
        kind: "farm", name: "Halston Acres", town: "halston", unlockedDay: 1,
        zones: [{ id: "land", name: "Land", pct: 100 }], completedDay: 50,
      },
      components: { feedMill: { local: true }, coldStorage: { local: true } },
    };
    expect(investSupply(s, "halston", "food").ok).toBe(true);
    const popBefore = cityOf(s).population;
    dailySupply(s, dayOf(s.time) + 1);
    expect(cityOf(s).population).toBeGreaterThan(popBefore);
    cityOf(s).housing = 30;
    const pop2 = cityOf(s).population;
    dailySupply(s, dayOf(s.time) + 2);
    expect(cityOf(s).population).toBe(pop2);
  });

  it("lot packages: framing gate, deposit, lead, install, sale price", () => {
    const s = owner();
    s.reputation = 5;
    expect(buySubdivision(s).ok).toBe(true);
    const lot = s.subdivision!.lots[0];
    // No frame, no veneer — order of operations.
    expect(lotPackageBlocker(s, lot, "masonry")).toContain("Framing first");
    expect(orderLotPackage(s, lot.id, "masonry", "kowalski").ok).toBe(false);
    lot.done.framing = lot.required.framing;
    lot.check = { framing: "passed" };
    const askingBefore = askingPriceFor(s, lot);
    const cashBefore = s.cash;
    expect(orderLotPackage(s, lot.id, "masonry", "kowalski").ok).toBe(true);
    const pkg = lot.packages![0];
    expect(pkg.firm).toBe("Kowalski Masonry");
    expect(s.cash).toBe(cashBefore - pkg.depositPaid);
    expect(pkg.depositPaid).toBe(Math.round(pkg.price * 0.4));
    expect(orderLotPackage(s, lot.id, "masonry", "redbrick").ok).toBe(false); // already ordered
    // Lead time runs, then install days; balance lands on completion.
    let day = dayOf(s.time);
    for (let i = 0; i < 30 && pkg.state !== "installed" && pkg.state !== "fault"; i++) {
      day += 1;
      dailySupply(s, day);
    }
    expect(["installed", "fault"]).toContain(pkg.state);
    expect(pkg.doneDay).toBeDefined();
    expect(s.cash).toBe(cashBefore - pkg.price);
    expect(lot.log.some((e) => e.result.includes("Brick & block veneer"))).toBe(true);
    const mult = packageSaleMult(lot);
    expect(mult).toBeGreaterThan(1);
    expect(mult).toBeLessThanOrEqual(PACKAGE_DEFS.masonry.saleMult);
    expect(askingPriceFor(s, lot)).toBeGreaterThanOrEqual(askingBefore);
  });

  it("masonry install stalls in the rain; glazing does not", () => {
    const s = owner();
    s.reputation = 5;
    expect(buySubdivision(s).ok).toBe(true);
    const lot = s.subdivision!.lots[0];
    lot.done.framing = lot.required.framing;
    lot.check = { framing: "passed" };
    expect(orderLotPackage(s, lot.id, "masonry", "redbrick").ok).toBe(true);
    expect(orderLotPackage(s, lot.id, "glazing", "harbourglass").ok).toBe(true);
    const masonry = lot.packages!.find((p) => p.kind === "masonry")!;
    const glazing = lot.packages!.find((p) => p.kind === "glazing")!;
    const today = dayOf(s.time);
    masonry.state = "installing";
    glazing.state = "installing";
    const mLeft = masonry.installDaysLeft;
    const gLeft = glazing.installDaysLeft;
    s.weatherUntil = s.time + 60 * 24;
    const events = dailySupply(s, today + 1);
    expect(masonry.installDaysLeft).toBe(mLeft); // mortar waits
    expect(glazing.installDaysLeft).toBe(gLeft - 1); // glass goes in
    expect(events.some((e) => e.title.includes("Masonry waits"))).toBe(true);
  });

  it("project packages pay the upgrade bonus before completion, not after", () => {
    const s = owner();
    const p = projectsOf(s)[0];
    p.totalSqFt = 6000;
    p.contractValue = 100000;
    p.solo = false;
    expect(orderProjectPackage(s, p.id, "glazing", "clearline").ok).toBe(true);
    const pkg = p.packages![0];
    const cashBefore = s.cash;
    let day = dayOf(s.time);
    for (let i = 0; i < 30 && pkg.state !== "installed" && pkg.state !== "fault"; i++) {
      day += 1;
      dailySupply(s, day);
    }
    const bonus = Math.round(100000 * PACKAGE_DEFS.glazing.contractBonus * (pkg.state === "installed" ? 1 : 0.5));
    expect(s.cash).toBe(cashBefore - (pkg.price - pkg.depositPaid) + bonus);
    // Small work won't mobilize a specialist firm.
    const small = projectsOf(s)[0];
    small.packages = undefined;
    small.totalSqFt = 1200;
    expect(orderProjectPackage(s, small.id, "masonry", "kowalski").ok).toBe(false);
  });

  it("quotes: the proven firm costs more and lands later than the cheap one", () => {
    const [proven, cheap] = PACKAGE_DEFS.masonry.firms;
    const a = packageQuote("masonry", proven, 1200, true);
    const b = packageQuote("masonry", cheap, 1200, true);
    expect(a.price).toBeGreaterThan(b.price);
    expect(proven.leadDays).toBeGreaterThan(cheap.leadDays);
    expect(proven.reliability).toBeGreaterThan(cheap.reliability);
  });

  it("save round-trip keeps links and packages; malformed web drops", () => {
    const s = owner();
    expect(investSupply(s, "portsable", "components").ok).toBe(true);
    s.reputation = 5;
    expect(buySubdivision(s).ok).toBe(true);
    const lot = s.subdivision!.lots[0];
    lot.done.framing = lot.required.framing;
    lot.check = { framing: "passed" };
    expect(orderLotPackage(s, lot.id, "glazing", "clearline").ok).toBe(true);
    const loaded = deserialize(serialize(s))!;
    expect(supplyLevel(loaded, "portsable", "components")).toBe(1);
    expect(loaded.subdivision!.lots[0].packages).toHaveLength(1);
    const corrupt = JSON.parse(serialize(s)) as Record<string, unknown>;
    corrupt.supply = { investments: { halston: { lumber: "deep", board: 9 }, nowhere: { food: 2 } } };
    const cleaned = deserialize(JSON.stringify(corrupt))!;
    expect(supplyLevel(cleaned, "halston", "lumber")).toBe(0);
    expect(supplyLevel(cleaned, "halston", "board")).toBe(3); // clamped
    const mixed = JSON.parse(serialize(s)) as { subdivision: { lots: { packages: unknown[] }[] } };
    mixed.subdivision.lots[0].packages.push({ kind: "stucco", price: -5 });
    expect(deserialize(JSON.stringify(mixed))!.subdivision!.lots[0].packages).toHaveLength(1);
    // Pre-v1.30 save: no supply field at all, plays untouched.
    const old = JSON.parse(serialize(s)) as Record<string, unknown>;
    delete old.supply;
    const backfilled = deserialize(JSON.stringify(old))!;
    expect(backfilled.supply).toBeUndefined();
    expect(supplyPriceMult(backfilled, "boards")).toBe(1);
  });

  it("panels render: supply web on City, package quotes on the lot card", () => {
    const s = owner();
    s.reputation = 5;
    expect(buySubdivision(s).ok).toBe(true);
    const lot = s.subdivision!.lots[0];
    lot.done.framing = lot.required.framing;
    lot.check = { framing: "passed" };
    const city = renderGame(s, "city", null);
    expect(city).toContain("The supply web");
    expect(city).toContain("Port Sable");
    expect(city).toContain("specialization");
    expect(city).toContain("Kowalski Masonry");
    expect(city).toContain("Clearline Glass");
    expect(city).toContain("Specialist packages");
  });
});

describe("open doors (v1.31): Canadian French + accessibility", () => {
  it("chrome string table is complete in both languages, with English fallback", () => {
    expect(CHROME_KEYS.length).toBeGreaterThan(60);
    expect(missingFrKeys()).toEqual([]);
    expect(t("fr", "tab.crew")).toBe("Équipe");
    expect(t("en", "tab.crew")).toBe("Crew");
    // Unknown keys fall back visibly to the key itself, never blank.
    expect(t("fr", "no.such.key" as never)).toBe("no.such.key");
  });

  it("explainers, glossary and every learning card are translated whole", () => {
    expect(Object.keys(EXPLAINERS_FR)).toHaveLength(EXPLAINERS.length);
    expect(Object.keys(GLOSSARY_FR)).toHaveLength(GLOSSARY.length);
    expect(Object.keys(CARDS_FR)).toHaveLength(CARDS.length);
    for (const c of CARDS) {
      expect(CARDS_FR[c.id].title.length).toBeGreaterThan(3);
      expect(CARDS_FR[c.id].body.length).toBeGreaterThan(40);
      expect(CARDS_FR[c.id].hint.length).toBeGreaterThan(3);
    }
    // Terms of art keep English with a French gloss.
    expect(GLOSSARY_FR["Red Seal"].gloss).toContain("Sceau rouge");
    expect(GLOSSARY_FR["Holdback"].gloss).toBe("retenue");
    expect(PHRASE_COUNT).toBeGreaterThan(400);
  });

  it("numbers, money, clock, season and economy format per locale", () => {
    const norm = (x: string) => x.replace(/[\u202f\u00a0]/g, " ");
    expect(formatMoneyLang("en", 12345, false)).toBe("$12,345");
    expect(norm(formatMoneyLang("fr", 12345, false))).toBe("12 345 $");
    expect(norm(formatMoneyLang("fr", -1234.6, false))).toBe("-1 235 $");
    expect(formatMoneyLang("fr", 12400, true)).toBe("12,4k $");
    expect(formatMoneyLang("en", 12400, true)).toBe("$12.4K");
    expect(norm(formatNumber("fr", 1234567, false))).toBe("1 234 567");
    expect(formatClockLang("en", 7 * 60 + 30, 12)).toBe("Day 12 · 07:30");
    expect(formatClockLang("fr", 7 * 60 + 30, 12)).toBe("Jour 12 · 7 h 30");
    expect(seasonLabel("fr", "Winter")).toBe("Hiver");
    expect(economyLabel("fr", "slowdown")).toBe("Ralentissement");
    // Sim-composed English figures dress into fr-CA.
    expect(norm(localizeText("paid $1,234.50 at 12.5% for 2,400 sq ft"))).toContain("1 234,50 $");
    expect(localizeText("paid $1,234.50 at 12.5% for 2,400 sq ft")).toContain("12,5 %");
    expect(localizeText("paid $1,234.50 at 12.5% for 2,400 sq ft")).toContain("pi²");
  });

  it("phrase table translates segments and sentences, never proper nouns or code", () => {
    expect(localizeText("Materials")).toBe("Matériaux");
    expect(localizeText("Crew")).toBe("Équipe");
    // Word boundaries: "day" must not fire inside "today".
    expect(localizeText("today")).toBe("aujourd'hui");
    const html = localizeHtml(
      `<button data-action="hire" aria-label="Hire">Hire</button><textarea>Materials $1,000</textarea><p>Port Sable — Materials</p>`,
    );
    expect(html).toContain('data-action="hire"');
    expect(html).toContain('aria-label="Embaucher"');
    expect(html).toContain("<textarea>Materials $1,000</textarea>");
    expect(html).toContain("Port Sable — Matériaux");
  });

  it("settings persist in the save and malformed prefs backfill to defaults", () => {
    const s = fresh();
    expect(s.prefs).toBeUndefined();
    expect(setLanguage(s, "fr").ok).toBe(true);
    expect(setTextScale(s, 130).ok).toBe(true);
    expect(setHighContrast(s, true).ok).toBe(true);
    const back = deserialize(serialize(s))!;
    expect(back.prefs).toEqual({ language: "fr", textScale: 130, highContrast: true });
    // Old saves: no prefs at all reads as English/100%/standard.
    const old = deserialize(serialize(fresh()))!;
    expect(old.prefs).toBeUndefined();
    // Malformed fields drop one by one, never the career.
    const raw = JSON.parse(serialize(fresh()));
    raw.prefs = { language: "de", textScale: 999, highContrast: "yes" };
    const cleaned = deserialize(JSON.stringify(raw))!;
    expect(cleaned.prefs?.language).toBeUndefined();
    expect(cleaned.prefs?.textScale).toBeUndefined();
    expect(cleaned.prefs?.highContrast).toBeUndefined();
    raw.prefs = "fr";
    expect(deserialize(JSON.stringify(raw))!.prefs).toBeUndefined();
    expect(setLanguage(s, "de" as never).ok).toBe(false);
    expect(setTextScale(s, 200 as never).ok).toBe(false);
  });

  it("French render: chrome, settings, cards and glossary speak fr-CA; English is unchanged", () => {
    const s = fresh();
    const en = renderGame(s, "record", null);
    expect(en).toContain("Open doors — language and access");
    expect(en).toContain('aria-label="Main"');
    expect(en).not.toContain("Portes ouvertes");
    s.prefs = { language: "fr", textScale: 115, highContrast: true };
    s.unlockedCards = ["firstPunch"];
    const fr = renderGame(s, "record", null);
    expect(fr).toContain("Portes ouvertes — langue et accès");
    expect(fr).toContain('lang="fr-CA"');
    expect(fr).toContain("hc");
    expect(fr).toContain("ts115");
    expect(fr).toContain("Dossier de travail");
    expect(fr).toContain("Sceau rouge");
    expect(fr).toContain('data-action="pref-lang"');
    expect(fr).toContain('aria-pressed="true"');
    const cards = renderGame(s, "cards", null);
    expect(cards).toContain("La première liste de déficiences");
    expect(cards).toContain("Sur un vrai chantier");
    const site = renderGame(s, "site", "Bonjour");
    expect(site).toContain('aria-live="polite"');
    expect(site).toContain('aria-current="page"');
    const creation = renderCreation("fr");
    expect(creation).toContain("Au travail");
    expect(creation).toContain('data-action="creation-lang"');
    expect(renderCreation()).toContain("Start work");
  });

  it("status never rides on colour alone: symbols ride with the words", () => {
    const s = fresh();
    // Expired/missing cert chips and strain carry ⚠/✕/✓ marks.
    const crew = renderGame(s, "crew", null);
    expect(crew).toMatch(/[⚠✕✓]/);
    const site = renderGame(s, "site", null);
    expect(site).toContain("Strain: <strong>");
    expect(site).toMatch(/Strain: <strong>[✓⚠✕] /);
    // Bars are decorative; adjacent text carries the value.
    expect(site).toContain('aria-hidden="true"');
  });

  it("language is presentation only: identical sim either way", () => {
    const a = fresh(7);
    const b = fresh(7);
    setLanguage(b, "fr");
    setTextScale(b, 130);
    setHighContrast(b, true);
    advance(a, 60 * 24 * 30);
    advance(b, 60 * 24 * 30);
    const strip = (x: typeof a) => {
      const c = { ...x, prefs: undefined, lastSavedReal: 0 };
      return serialize(c as never);
    };
    expect(strip(b)).toBe(strip(a));
  });
});

describe("site sounds (v1.32): sound, haptics, notifications", () => {
  it("cue recipes are bounded, distinct and serious where it counts", () => {
    expect(CUE_IDS).toHaveLength(6);
    for (const cue of CUE_IDS) {
      expect(cueLength(cue)).toBeGreaterThan(0.03);
      expect(cueLength(cue)).toBeLessThan(1.2);
      expect(CUES[cue].vibrate.length).toBeGreaterThan(0);
      for (const tone of CUES[cue].tones) {
        expect(tone.gain).toBeGreaterThan(0);
        expect(tone.gain).toBeLessThanOrEqual(0.6);
        expect(tone.freq).toBeGreaterThan(50);
        expect(tone.freq).toBeLessThan(4000);
      }
      for (const burst of CUES[cue].noise) expect(burst.gain).toBeLessThanOrEqual(0.6);
    }
    // The incident alarm is the longest, lowest, hardest buzz —
    // serious, never comic. The hammer is the shortest tap.
    expect(cueLength("incident")).toBeGreaterThan(cueLength("levelUp"));
    expect(Math.max(...CUES.incident.vibrate)).toBeGreaterThan(
      Math.max(...CUES.levelUp.vibrate),
    );
    expect(cueLength("taskStart")).toBeLessThan(cueLength("inspection"));
    // No two cues share a vibration pattern.
    const patterns = CUE_IDS.map((c) => CUES[c].vibrate.join(","));
    expect(new Set(patterns).size).toBe(CUE_IDS.length);
  });

  it("log beats map to cues; ordinary log lines stay silent", () => {
    expect(cueForLog({ kind: "money", title: "Payment received" })).toBe("payment");
    expect(cueForLog({ kind: "money", title: "Sold — Lot 3" })).toBe("payment");
    expect(cueForLog({ kind: "info", title: "Framing inspection passed" })).toBe("inspection");
    expect(cueForLog({ kind: "warn", title: "Close-in inspection failed" })).toBe("inspection");
    expect(cueForLog({ kind: "warn", title: "Board inspection — corrections noted" })).toBe(
      "inspection",
    );
    expect(cueForLog({ kind: "info", title: "Framing passed — Lot 2" })).toBe("inspection");
    expect(cueForLog({ kind: "incident", title: "Incident: Jay hurt during hanging" })).toBe(
      "incident",
    );
    expect(cueForLog({ kind: "info", title: "Training complete" })).toBe("levelUp");
    expect(cueForLog({ kind: "info", title: "Achievement: First house" })).toBe("levelUp");
    expect(cueForLog({ kind: "info", title: "Delivery arrived" })).toBeNull();
    expect(cueForLog({ kind: "warn", title: "Rain delay" })).toBeNull();
    expect(cueForLog({ kind: "money", title: "Paycheque & bills" })).toBeNull();
  });

  it("only inspection results, research online and houses sold notify from the log", () => {
    const at = (title: string) => notificationForLog({ kind: "info", title, body: "b", time: 100 });
    expect(at("Framing inspection passed")?.key).toBe("log:100:Framing inspection passed");
    expect(at("Close-in inspection failed")).not.toBeNull();
    expect(at("Panelized walls — online")).not.toBeNull();
    expect(at("Sold — Lot 3")).not.toBeNull();
    expect(at("Payment received")).toBeNull();
    expect(at("Incident: Jay hurt during hanging")).toBeNull();
    expect(at("Research — Panelized walls")).toBeNull();
  });

  it("promises due tomorrow notify once per gig per due day, in either language", () => {
    const state = {
      projects: [
        { id: "p1", name: "Porch repair", completed: false, gig: { client: "Mrs. A", promiseDay: 11 } },
        { id: "p2", name: "Deck", completed: false, gig: { client: "Mr. B", promiseDay: 12 } },
        { id: "p3", name: "Done job", completed: true, gig: { client: "Ms. C", promiseDay: 11 } },
        { id: "p4", name: "Contract", completed: false },
      ],
    } as never;
    const en = promiseNotifications(state, 10, "en");
    expect(en).toHaveLength(1);
    expect(en[0].key).toBe("promise:p1:11");
    expect(en[0].title).toBe("Promise due tomorrow");
    expect(en[0].body).toContain("Mrs. A");
    const fr = promiseNotifications(state, 10, "fr");
    expect(fr[0].title).toBe("Promesse due demain");
    expect(fr[0].key).toBe(en[0].key);
  });

  it("the gate dedupes, spaces and caps — refused beats stay deliverable", () => {
    const gate = new NotificationGate(15_000, 3);
    expect(gate.allow("a", 0)).toBe(true);
    expect(gate.allow("a", 60_000)).toBe(false); // same beat, once per session
    expect(gate.allow("b", 5_000)).toBe(false); // too soon after the last ping
    expect(gate.allow("b", 16_000)).toBe(true); // refused, not forgotten
    expect(gate.allow("c", 32_000)).toBe(true);
    expect(gate.allow("d", 48_000)).toBe(false); // hourly ceiling (3)
    expect(gate.allow("d", 3_700_000)).toBe(true); // the hour rolled over
    gate.reset();
    expect(gate.allow("a", 3_800_000)).toBe(true); // new career, fresh dedupe
  });

  it("settings persist, malformed prefs backfill off, volume is bounded", () => {
    const s = fresh();
    expect(s.prefs).toBeUndefined();
    expect(setSound(s, true).ok).toBe(true);
    expect(setSoundVolume(s, 75).ok).toBe(true);
    expect(setHaptics(s, true).ok).toBe(true);
    expect(setNotifications(s, true).ok).toBe(true);
    const back = deserialize(serialize(s))!;
    expect(back.prefs).toEqual({
      sound: true,
      soundVolume: 75,
      haptics: true,
      notifications: true,
    });
    // Old saves: no prefs reads as silent, still, unpinged.
    expect(deserialize(serialize(fresh()))!.prefs).toBeUndefined();
    const raw = JSON.parse(serialize(fresh()));
    raw.prefs = { sound: "yes", soundVolume: 60, haptics: 1, notifications: "on" };
    const cleaned = deserialize(JSON.stringify(raw))!;
    expect(cleaned.prefs?.sound).toBeUndefined();
    expect(cleaned.prefs?.soundVolume).toBeUndefined();
    expect(cleaned.prefs?.haptics).toBeUndefined();
    expect(cleaned.prefs?.notifications).toBeUndefined();
    expect(setSoundVolume(s, 60 as never).ok).toBe(false);
  });

  it("settings render in both languages with the honest notification limit", () => {
    const s = fresh();
    const en = renderGame(s, "record", null);
    expect(en).toContain("Site sounds");
    expect(en).toContain("Haptics (vibration)");
    expect(en).toContain('data-action="pref-sound"');
    expect(en).toContain('data-action="pref-volume"');
    expect(en).toContain('data-action="pref-haptics"');
    expect(en).toContain('data-action="pref-notify"');
    expect(en).toContain("only while this tab is open");
    expect(en).toContain("no push service");
    // Off by default: every On button reads unpressed.
    expect(en).toContain('data-action="pref-sound" data-value="1" aria-pressed="false"');
    s.prefs = { language: "fr", sound: true, soundVolume: 75, haptics: true, notifications: true };
    const fr = renderGame(s, "record", null);
    expect(fr).toContain("Sons du chantier");
    expect(fr).toContain("Vibrations");
    expect(fr).toContain("seulement pendant que cet onglet est ouvert");
    expect(missingFrKeys()).toEqual([]);
  });

  it("totalLevels watches the whole crew's skill levels", () => {
    const s = fresh(7);
    const before = totalLevels(s);
    expect(before).toBeGreaterThan(0);
    const w = s.workers[0];
    const skill = Object.keys(w.xp)[0] as keyof typeof w.xp;
    w.xp[skill] = (w.xp[skill] ?? 0) + xpForLevel(30);
    expect(totalLevels(s)).toBeGreaterThan(before);
  });

  it("site sounds are presentation only: identical sim either way", () => {
    const a = fresh(7);
    const b = fresh(7);
    setSound(b, true);
    setSoundVolume(b, 100);
    setHaptics(b, true);
    setNotifications(b, true);
    advance(a, 60 * 24 * 30);
    advance(b, 60 * 24 * 30);
    const strip = (x: typeof a) => {
      const c = { ...x, prefs: undefined, lastSavedReal: 0 };
      return serialize(c as never);
    };
    expect(strip(b)).toBe(strip(a));
  });
});

describe("in the pocket (v1.33): installable PWA + offline cache", () => {
  it("manifest is valid, standalone and relative-safe for /Trades/", () => {
    const manifest = JSON.parse(manifestJson());
    expect(manifest.name).toBe("Trades Idle");
    expect(manifest.short_name).toBe("Trades Idle");
    expect(manifest.display).toBe("standalone");
    expect(manifest.lang).toBe("en-CA");
    expect(manifest.theme_color).toBe("#14181d");
    expect(manifest.background_color).toBe("#14181d");
    // Relative id/start/scope: installs from any folder.
    for (const field of ["id", "start_url", "scope"]) {
      expect(manifest[field]).toBe("./");
    }
    const icons = manifest.icons as { src: string; sizes: string; purpose: string }[];
    expect(icons.map((i) => i.src)).toEqual([
      "icon-192.png",
      "icon-512.png",
      "icon-maskable-512.png",
      "icon.svg",
    ]);
    for (const icon of icons) expect(icon.src.startsWith("/")).toBe(false);
    expect(icons.find((i) => i.src === "icon-192.png")?.sizes).toBe("192x192");
    expect(icons.find((i) => i.src === "icon-512.png")?.sizes).toBe("512x512");
    expect(icons.find((i) => i.purpose === "maskable")?.sizes).toBe("512x512");
  });

  it("cache name is tied to the package version, so it can never go stale", () => {
    // APP_VERSION is injected from package.json by the Vite
    // define (vite.config.ts); here we prove it arrived and the
    // cache name is built from it.
    expect(APP_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    expect(APP_VERSION).not.toBe("0.0.0");
    expect(cacheName(APP_VERSION)).toBe(`trades-idle-v${APP_VERSION}`);
    expect(cacheName("9.9.9")).toBe("trades-idle-v9.9.9");
    expect(serviceWorkerSource("9.9.9")).toContain('const CACHE = "trades-idle-v9.9.9"');
  });

  it("service worker precaches the shell and never strands an old build", () => {
    const sw = serviceWorkerSource();
    expect(sw).toContain(`const CACHE = "trades-idle-v${APP_VERSION}"`);
    for (const url of PRECACHE_URLS) expect(sw).toContain(JSON.stringify(url));
    // Relative shell only — nothing absolute, nothing cross-origin.
    for (const url of PRECACHE_URLS) {
      expect(url.startsWith("./")).toBe(true);
      expect(url).not.toContain("http");
    }
    expect(sw).toContain('addEventListener("install"');
    expect(sw).toContain('addEventListener("activate"');
    expect(sw).toContain('addEventListener("fetch"');
    expect(sw).toContain("skipWaiting");
    expect(sw).toContain("clients.claim");
    // Old caches are deleted on activate.
    expect(sw).toContain('key.startsWith("trades-idle-") && key !== CACHE');
    expect(sw).toContain("caches.delete(key)");
    // Navigations fall back to the cached shell offline.
    expect(sw).toContain('request.mode === "navigate"');
    expect(sw).toContain('.match("./index.html")');
    // Only GET, only http(s).
    expect(sw).toContain('request.method !== "GET"');
  });

  it("icons are real PNGs at the sizes the manifest promises", () => {
    const dims = (name: string): [number, number] => {
      const raw = atob(ICON_PNG_BASE64[name]);
      const byte = (i: number): number => raw.charCodeAt(i);
      // PNG magic, then IHDR width/height big-endian at 16/20.
      expect([byte(0), byte(1), byte(2), byte(3)]).toEqual([0x89, 0x50, 0x4e, 0x47]);
      const be32 = (i: number): number =>
        byte(i) * 2 ** 24 + byte(i + 1) * 2 ** 16 + byte(i + 2) * 2 ** 8 + byte(i + 3);
      return [be32(16), be32(20)];
    };
    expect(dims("icon-192.png")).toEqual([192, 192]);
    expect(dims("icon-512.png")).toEqual([512, 512]);
    expect(dims("icon-maskable-512.png")).toEqual([512, 512]);
    expect(ICON_SVG).toContain("<svg");
    expect(ICON_SVG).toContain("#ff8a1f");
  });

  it("install state: installed wins, prompt offers a button, else manual", () => {
    expect(installState({ hasPrompt: true, standalone: true })).toBe("installed");
    expect(installState({ hasPrompt: false, standalone: true })).toBe("installed");
    expect(installState({ hasPrompt: true, standalone: false })).toBe("button");
    expect(installState({ hasPrompt: false, standalone: false })).toBe("manual");
    expect(isIos("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)")).toBe(true);
    expect(isIos("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 5)).toBe(true);
    expect(isIos("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 0)).toBe(false);
    expect(isIos("Mozilla/5.0 (Linux; Android 14; Pixel 9)")).toBe(false);
    // No window in the test runner: guarded, reads as a plain tab.
    expect(isStandalone()).toBe(false);
  });

  it("settings offer install honestly, in both languages", () => {
    const s = fresh();
    const manual = renderGame(s, "record", null);
    expect(manual).toContain("In the pocket — install & offline");
    expect(manual).toContain("Install app");
    expect(manual).toContain("no cloud save");
    expect(manual).toContain(`Trades Idle v${APP_VERSION}`);
    expect(manual).not.toContain('data-action="pwa-install"');
    const button = renderGame(s, "record", null, { install: "button", offlineReady: true });
    expect(button).toContain('data-action="pwa-install"');
    expect(button).toContain("Install Trades Idle");
    expect(button).toContain("Offline cache ready.");
    const installed = renderGame(s, "record", null, { install: "installed" });
    expect(installed).toContain("playing from your home screen");
    expect(installed).not.toContain('data-action="pwa-install"');
    const ios = renderGame(s, "record", null, { install: "manual", installIos: true });
    expect(ios).toContain("Add to Home Screen");
    s.prefs = { language: "fr" };
    const fr = renderGame(s, "record", null, { install: "button" });
    expect(fr).toContain("Dans la poche — installation et hors ligne");
    expect(fr).toContain("Installer Trades Idle");
    expect(fr).toContain("sauvegarde infonuagique");
    expect(missingFrKeys()).toEqual([]);
  });

  it("install rendering is presentation only: state untouched", () => {
    const s = fresh(7);
    advance(s, 60 * 24 * 30);
    // One warm render first: the record page has always ensured
    // its ledger section on render (pre-v1.33 behaviour). The
    // install states themselves must change nothing further.
    renderGame(s, "record", null);
    const before = serialize(s);
    for (const install of ["button", "installed", "manual"] as const) {
      renderGame(s, "record", null, { install, installIos: true, offlineReady: true });
    }
    expect(serialize(s)).toBe(before);
    // And the sim itself: same seed, same month, identical career.
    const a = fresh(11);
    const b = fresh(11);
    advance(a, 60 * 24 * 30);
    advance(b, 60 * 24 * 30);
    const strip = (x: typeof a) => serialize({ ...x, lastSavedReal: 0 } as never);
    expect(strip(b)).toBe(strip(a));
  });
});

describe("v1.34 Heirlooms — named tool loot with history", () => {
  const player = (s: GameState) => s.workers.find((w) => w.isPlayer)!;

  it("milestones earn deterministically on the day roll, retroactive for veterans", () => {
    const s = fresh();
    expect(dailyHeirlooms(s, 10)).toEqual([]);
    expect(s.heirlooms).toBeUndefined();
    // Ten gigs, however they were finished, earn Bev's trowel.
    s.gigRecord = { gigs: 7, quality: 0, speed: 0, safety: 0, waste: 0 };
    s.juggleStats = { gasSpent: 0, trips: 0, penaltyStages: 0, walkOffs: 0, dockedPay: 0, serviceCompleted: 3 };
    expect(gigsFinished(s)).toBe(10);
    const events = dailyHeirlooms(s, 40);
    expect(events.map((e) => e.title)).toEqual(["Heirloom earned — Bev's first trowel"]);
    expect(s.heirlooms?.bevTrowel).toEqual({ earnedDay: 40, workerId: null, condition: 100 });
    // Earned once, never twice.
    expect(dailyHeirlooms(s, 41)).toEqual([]);
    // The rest of the case, milestone by milestone.
    s.gigRecord.gigs = 100;
    s.subdivisionRecord = { housesSold: 1, housesOccupied: 1, qualitySum: 90, profit: 1 };
    player(s).certs.redSeal = Infinity;
    s.daily = { streak: 0, bestStreak: 0, completed: 0, founderFunded: 0, playerFunded: 0, torchPassedDay: 50 };
    s.magnate = { sinceDay: 1, challenges: { buildAStreet: 60 } };
    const more = dailyHeirlooms(s, 61).map((e) => e.title);
    expect(more).toContain("Heirloom earned — The hundred-gig utility knife");
    expect(more).toContain("Heirloom earned — The level that set the first sill");
    expect(more).toContain("Heirloom earned — The Red Seal hammer");
    expect(more).toContain("Heirloom earned — The square that framed the founders' hall");
    expect(more).toContain("Heirloom earned — August Thibault's brass compass");
    expect(heirloomsEarned(s)).toBe(6);
    expect(HEIRLOOMS).toHaveLength(8);
  });

  it("city stage and the clean subdivision close the case", () => {
    const s = fresh();
    s.city = {
      name: "New Halston", population: 1700, housing: 60, jobs: 60, power: 60, water: 60,
      buildings: Array.from({ length: 14 }, (_, i) => ({ name: `B${i}`, kind: "commercial" as const, sqFt: 5000, day: 1 })),
    };
    expect(dailyHeirlooms(s, 90).map((e) => e.title)).toContain(
      "Heirloom earned — The city-stage laser level",
    );
    // A clean subdivision: eight lots, deficiencies passed, no
    // items, no fault lines. One fault spoils the whole street.
    const lot = (fault: boolean) =>
      ({
        check: { deficiencies: "passed" },
        deficiencies: [],
        log: fault ? [{ task: "framing", day: 1, workers: [], result: "x", fault: true }] : [],
      }) as never;
    s.subdivision = { lots: Array.from({ length: 8 }, () => lot(false)) } as never;
    expect(cleanSubdivision(s)).toBe(true);
    s.subdivision = { lots: [...Array.from({ length: 7 }, () => lot(false)), lot(true)] } as never;
    expect(cleanSubdivision(s)).toBe(false);
    s.subdivision = { lots: Array.from({ length: 8 }, () => lot(false)) } as never;
    expect(dailyHeirlooms(s, 91).map((e) => e.title)).toContain(
      "Heirloom earned — The clean-book plumb bob",
    );
  });

  it("equip is one per worker, swaps are stated, the case takes returns", () => {
    const s = fresh();
    expect(equipHeirloom(s, "bevTrowel", player(s).id).ok).toBe(false); // not earned
    s.heirlooms = {
      bevTrowel: { earnedDay: 1, workerId: null, condition: 100 },
      foundersSquare: { earnedDay: 2, workerId: null, condition: 100 },
    };
    const me = player(s);
    expect(equipHeirloom(s, "bevTrowel", me.id).ok).toBe(true);
    expect(equippedHeirloom(s, me.id)?.def.id).toBe("bevTrowel");
    const swap = equipHeirloom(s, "foundersSquare", me.id);
    expect(swap.ok).toBe(true);
    expect(swap.ok && swap.message).toContain("one heirloom per pair of hands");
    expect(s.heirlooms.bevTrowel?.workerId).toBeNull();
    expect(equippedHeirloom(s, me.id)?.def.id).toBe("foundersSquare");
    expect(equipHeirloom(s, "foundersSquare", null).ok).toBe(true);
    expect(equippedHeirloom(s, me.id)).toBeNull();
    expect(equipHeirloom(s, "foundersSquare", 9999).ok).toBe(false);
  });

  it("effects are bounded, story-tied, and read 1 with an empty case", () => {
    const s = fresh();
    const me = player(s);
    expect(heirloomPaceMult(s, me)).toBe(1);
    expect(heirloomXpMult(s, me)).toBe(1);
    expect(heirloomFatigueMult(s, me)).toBe(1);
    expect(heirloomQualityMult(s, [me.id])).toBe(1);
    expect(heirloomMentorXpMult(s, me, [me.id])).toBe(1);
    s.heirlooms = {
      foundersSquare: { earnedDay: 1, workerId: me.id, condition: 100 },
      cityLaserLevel: { earnedDay: 1, workerId: null, condition: 100 },
      firstHouseLevel: { earnedDay: 1, workerId: null, condition: 100 },
      redSealHammer: { earnedDay: 1, workerId: null, condition: 100 },
      cleanBookPlumbBob: { earnedDay: 1, workerId: null, condition: 100 },
      bevTrowel: { earnedDay: 1, workerId: null, condition: 100 },
    };
    expect(heirloomPaceMult(s, me)).toBeCloseTo(1.03);
    // Unequipped heirlooms do nothing: the case is not a buff.
    expect(heirloomXpMult(s, me)).toBe(1);
    expect(heirloomQualityMult(s, [me.id])).toBe(1);
    equipHeirloom(s, "redSealHammer", me.id);
    expect(heirloomQualityMult(s, [me.id])).toBeCloseTo(0.88);
    expect(heirloomQualityMult(s, [9999])).toBe(1); // not on this job
    // Condition scales strength, floored at 60%.
    expect(conditionFactor({ earnedDay: 1, condition: 100 })).toBe(1);
    expect(conditionFactor({ earnedDay: 1, condition: 0 })).toBeCloseTo(0.6);
    s.heirlooms.redSealHammer!.condition = 0;
    expect(heirloomQualityMult(s, [me.id])).toBeCloseTo(1 - 0.12 * 0.6);
    // Mentor: apprentices beside the carrier, never the carrier.
    const apprentice = { ...me, id: 777, isPlayer: false, role: "apprentice" as const };
    s.workers.push(apprentice);
    equipHeirloom(s, "bevTrowel", me.id);
    expect(heirloomMentorXpMult(s, apprentice, [me.id, apprentice.id])).toBeCloseTo(1.1);
    expect(heirloomMentorXpMult(s, apprentice, [apprentice.id])).toBe(1);
    expect(heirloomMentorXpMult(s, me, [me.id, apprentice.id])).toBe(1);
  });

  it("wear is slow and maintenance is light-touch", () => {
    const s = fresh();
    const me = player(s);
    s.heirlooms = { hundredGigKnife: { earnedDay: 1, workerId: me.id, condition: 100 } };
    wearHeirloom(s, me, 8); // a full shift
    expect(s.heirlooms.hundredGigKnife?.condition).toBeCloseTo(99.04);
    s.heirlooms.hundredGigKnife!.condition = 40;
    const cashBefore = s.cash;
    expect(maintainHeirloom(s, "hundredGigKnife").ok).toBe(true);
    expect(s.heirlooms.hundredGigKnife?.condition).toBe(100);
    expect(cashBefore - s.cash).toBe(25);
    expect(maintainHeirloom(s, "hundredGigKnife").ok).toBe(false); // already sharp
    expect(maintainHeirloom(s, "bevTrowel").ok).toBe(false); // not earned
  });

  it("heirlooms carry across retirement whole — no shop, no choice", () => {
    const s = fresh();
    s.legacyScore = 50;
    s.heirlooms = {
      bevTrowel: { earnedDay: 12, workerId: player(s).id, condition: 63 },
      augustCompass: { earnedDay: 200, workerId: null, condition: 100 },
    };
    expect(requestRetire(s).ok).toBe(true);
    expect(s.pendingChoice?.body).toContain("tool box handed down");
    expect(resolveChoice(s, "retire", "confirm").ok).toBe(true);
    expect(s.prestige?.retirements).toBe(1);
    expect(s.heirlooms?.bevTrowel).toEqual({ earnedDay: 12, workerId: null, condition: 63 });
    expect(s.heirlooms?.augustCompass?.earnedDay).toBe(200);
    expect(heirloomsEarned(s)).toBe(2);
  });

  it("the display case renders, crew cards name the carrier, French is whole", () => {
    const s = fresh();
    const locked = renderGame(s, "record", null);
    expect(locked).toContain("Heirlooms — the display case");
    expect(locked).toContain("Bev&#39;s first trowel");
    expect(locked).toContain("Finish 10 gigs with your own hands.");
    s.heirlooms = { bevTrowel: { earnedDay: 33, workerId: player(s).id, condition: 82 } };
    const record = renderGame(s, "record", null);
    expect(record).toContain("Earned day 33");
    expect(record).toContain("condition 82%");
    expect(record).toContain('data-action="heirloom-maintain"');
    expect(record).toContain("1 of 8 in the display case");
    const crew = renderGame(s, "crew", null);
    expect(crew).toContain("Bev&#39;s first trowel");
    s.prefs = { language: "fr" };
    const fr = renderGame(s, "record", null);
    expect(fr).toContain("Héritages — la vitrine");
    expect(fr).toContain("La première truelle de Bev");
    expect(fr).toContain("Aiguiser et huiler");
    expect(missingFrKeys()).toEqual([]);
    // Every def is bilingual in all four fields.
    for (const def of HEIRLOOMS) {
      expect(def.nameFr.length).toBeGreaterThan(3);
      expect(def.provenanceFr.length).toBeGreaterThan(20);
      expect(def.termsFr.length).toBeGreaterThan(10);
      expect(def.effectFr.length).toBeGreaterThan(10);
    }
  });

  it("old saves backfill empty; malformed records drop entry by entry", () => {
    const s = fresh();
    s.heirlooms = { bevTrowel: { earnedDay: 5, workerId: player(s).id, condition: 71 } };
    const round = deserialize(serialize(s))!;
    expect(round.heirlooms?.bevTrowel).toEqual({
      earnedDay: 5,
      workerId: player(s).id,
      condition: 71,
    });
    const old = JSON.parse(serialize(fresh())) as Record<string, unknown>;
    delete old.heirlooms;
    const loaded = deserialize(JSON.stringify(old))!;
    expect(loaded.heirlooms).toBeUndefined();
    expect(heirloomsEarned(loaded)).toBe(0);
    const corrupt = JSON.parse(serialize(s)) as { heirlooms: unknown };
    corrupt.heirlooms = {
      bevTrowel: { earnedDay: 5, workerId: 9999, condition: 400 },
      freeLunch: { earnedDay: 1 },
      foundersSquare: { earnedDay: "soon" },
      hundredGigKnife: { earnedDay: 9, workerId: player(s).id, condition: -5 },
      cityLaserLevel: { earnedDay: 10, workerId: player(s).id, condition: 50 },
    };
    const cleaned = deserialize(JSON.stringify(corrupt))!;
    expect(cleaned.heirlooms?.bevTrowel).toEqual({ earnedDay: 5, workerId: null, condition: 100 });
    expect(cleaned.heirlooms?.hundredGigKnife?.condition).toBe(0);
    // One per worker on load too: the second claim returns to the case.
    expect(cleaned.heirlooms?.cityLaserLevel?.workerId).toBeNull();
    expect(Object.keys(cleaned.heirlooms ?? {})).toHaveLength(3);
  });

  it("earning lands through the ordinary day roll in advance()", () => {
    const s = fresh(7);
    s.gigRecord = { gigs: 10, quality: 0, speed: 0, safety: 0, waste: 0 };
    advance(s, 60 * 24 * 3);
    expect(s.heirlooms?.bevTrowel).toBeDefined();
    expect(s.log.some((l) => l.title.includes("Heirloom earned"))).toBe(true);
    expect(s.history?.some((h) => h.text.includes("Heirloom earned"))).toBe(true);
  });
});

describe("v1.35 Story Beats — the people arc", () => {
  it("thresholds queue scenes in order, one presented at a time, never twice", () => {
    const s = fresh(); // owner start: registered, crew already hired
    expect(s.story).toEqual({ seen: {}, queue: [], answered: {} });
    const events = dailyStory(s, 2);
    expect(events.map((e) => e.title)).toEqual([
      "A moment — The papers are signed",
      "A moment — Somebody's first day",
    ]);
    expect(storyQueueLength(s)).toBe(2);
    expect(presentedBeat(s)?.id).toBe("registration");
    // Latched: the same thresholds never queue again.
    expect(dailyStory(s, 3)).toEqual([]);
    expect(storyQueueLength(s)).toBe(2);
    // Only the head can be answered.
    expect(answerStoryBeat(s, "firstHire", "teach").ok).toBe(false);
    expect(answerStoryBeat(s, "registration", "nonsense").ok).toBe(false);
    expect(answerStoryBeat(s, "registration", "thank").ok).toBe(true);
    expect(presentedBeat(s)?.id).toBe("firstHire");
    expect(s.story?.answered?.registration).toBe("thank");
    // Answered beats stay answered.
    expect(answerStoryBeat(s, "registration", "ask").ok).toBe(false);
  });

  it("every threshold has its person and its scene", () => {
    const s = fresh();
    s.story = { seen: {}, queue: [], answered: {} };
    s.reputation = 20;
    s.subdivisionRecord = { housesSold: 1, housesOccupied: 1, qualitySum: 90, profit: 1 };
    s.daily = { streak: 0, bestStreak: 0, completed: 0, founderFunded: 0, playerFunded: 0, torchPassedDay: 80 };
    s.magnate = { sinceDay: 90 };
    s.prestige = { retirements: 1, bankedLegacy: 50 };
    const proj = projectsOf(s)[0];
    if (proj) proj.inspectionsFailed = 1;
    dailyStory(s, 100);
    expect(s.story?.queue).toEqual([
      "registration", "firstHire", "firstFailedInspection",
      "firstHouseOccupied", "rep10", "rep20", "torch", "magnate", "retirement",
    ]);
    expect(STORY_BEATS).toHaveLength(17); // 9 Act I + 4 Act II (v1.41) + 4 Act III (v1.43)
    const people = STORY_BEATS.map((b) => b.person);
    for (const who of ["bev", "brent", "dana", "gord", "crowe", "venn"])
      expect(people).toContain(who);
    // Character beats have no wrong answer; consequence beats trade.
    expect(STORY_BEATS.filter((b) => b.kind === "character").map((b) => b.id)).toEqual([
      "registration", "firstHouseOccupied", "rep10", "retirement", "bevShelter", "gordSalvage",
      "bevCalm", "gordBound",
    ]);
  });

  it("a veteran career latches passed beats as seen, choices never replayed", () => {
    const s = fresh();
    s.story = undefined; // a pre-v1.35 save
    s.reputation = 25;
    s.subdivisionRecord = { housesSold: 3, housesOccupied: 2, qualitySum: 270, profit: 9 };
    expect(dailyStory(s, 300)).toEqual([]);
    const latched = s.story as unknown as { queue?: string[]; seen?: Record<string, number> };
    expect(latched.queue).toEqual([]);
    expect(Object.keys(latched.seen ?? {}).sort()).toEqual([
      "firstHire", "firstHouseOccupied", "registration", "rep10", "rep20",
    ]);
    // Future thresholds still present normally.
    s.magnate = { sinceDay: 310 };
    expect(dailyStory(s, 311).map((e) => e.title)).toEqual(["A moment — The account, upgraded"]);
    expect(presentedBeat(s)?.id).toBe("magnate");
  });

  it("choices land bounded consequences; dismissal applies the stated default", () => {
    const s = fresh();
    dailyStory(s, 2);
    const bevBefore = peopleOf(s).bev.opinion;
    const cashBefore = s.cash;
    expect(answerStoryBeat(s, "registration", "joke").ok).toBe(true);
    expect(peopleOf(s).bev.opinion).toBe(bevBefore + 2);
    expect(wordOfMouthOf(s)).toBe(52);
    expect(s.cash).toBe(cashBefore);
    expect(ledgerOf(s).bev.at(-1)?.reason).toContain("made her laugh");
    // Dismissal = the default ("teach"): Bev +4, crew loyalty +2.
    const loyaltyBefore = s.workers.filter((w) => !w.isPlayer).map((w) => w.loyalty ?? 70);
    expect(dismissStoryBeat(s, "firstHire").ok).toBe(true);
    expect(s.story?.answered?.firstHire).toBe("teach");
    expect(peopleOf(s).bev.opinion).toBe(bevBefore + 2 + 4);
    s.workers.filter((w) => !w.isPlayer).forEach((w, i) =>
      expect(w.loyalty).toBe(Math.min(100, loyaltyBefore[i] + 2)),
    );
    // Every effect in the book is bounded.
    for (const beat of STORY_BEATS)
      for (const o of beat.options) {
        for (const [, delta] of o.effect.opinion ?? []) expect(Math.abs(delta)).toBeLessThanOrEqual(6);
        expect(Math.abs(o.effect.wom ?? 0)).toBeLessThanOrEqual(3);
        expect(Math.abs(o.effect.cash ?? 0)).toBeLessThanOrEqual(500);
        expect(o.effect.legacy ?? 0).toBeLessThanOrEqual(3);
        expect(o.effect.loyalty ?? 0).toBeLessThanOrEqual(3);
      }
  });

  it("beats queue through offline catch-up and present on return", () => {
    const s = fresh(11);
    s.lastSavedReal = Date.now() - 1000 * 60 * 60 * 24 * 5; // five days away
    const report = catchUpOffline(s)!;
    expect(report).toBeTruthy();
    expect(storyQueueLength(s)).toBeGreaterThanOrEqual(2);
    expect(presentedBeat(s)?.id).toBe("registration");
    expect(report.report?.headlines.some((h) => h.includes("waiting on the Site tab"))).toBe(true);
    // Nothing was auto-answered in absence.
    expect(s.story?.answered).toEqual({});
  });

  it("the scene renders with portrait and default stated; French is whole", () => {
    const s = fresh();
    dailyStory(s, 2);
    const site = renderGame(s, "site", null);
    expect(site).toContain("The papers are signed");
    expect(site).toContain('data-action="story-answer"');
    expect(site).toContain('data-action="story-dismiss"');
    expect(site).toContain("Not now");
    expect(site).toContain("Pay the crew before I pay myself");
    expect(site).toContain("1 more waiting");
    s.prefs = { language: "fr" };
    const fr = renderGame(s, "site", null);
    expect(fr).toContain("Les papiers sont signés");
    expect(fr).toContain("Plus tard");
    expect(fr).toContain("Payer l&#39;équipe avant de me payer");
    expect(missingFrKeys()).toEqual([]);
    for (const beat of STORY_BEATS) {
      expect(beat.titleFr.length).toBeGreaterThan(3);
      expect(beat.bodyFr.length).toBeGreaterThan(60);
      expect(beat.options.length).toBeGreaterThanOrEqual(2);
      expect(beat.options.some((o) => o.id === beat.defaultOption)).toBe(true);
      for (const o of beat.options) {
        expect(o.labelFr.length).toBeGreaterThan(3);
        expect(o.outcomeFr.length).toBeGreaterThan(30);
      }
    }
    expect(storyBeatById("torch")?.person).toBe("crowe");
  });

  it("the people ledger reads standing from the systems that use it", () => {
    const s = fresh();
    adjustOpinion(s, "gord", 25, "Steady customer"); // 10 + 25 = 35 ≥ 30
    adjustOpinion(s, "bev", 30, "Ran clean gigs as a labourer");
    const record = renderGame(s, "record", null);
    expect(record).toContain("Last interaction — day");
    expect(record).toContain("Steady customer");
    expect(record).toContain("shaves 3% off every price");
    expect(record).toContain("sends work your way");
    expect(record).toContain("your standing there reads Lv");
    expect(record).toContain("the founders still fund");
    // After the torch, the founders' line says so.
    s.daily = { streak: 0, bestStreak: 0, completed: 0, founderFunded: 0, playerFunded: 0, torchPassedDay: 77 };
    expect(renderGame(s, "record", null)).toContain("the torch passed on day 77");
  });

  it("old saves backfill absent; malformed story records drop entry by entry", () => {
    const s = fresh();
    dailyStory(s, 2);
    answerStoryBeat(s, "registration", "ask");
    const round = deserialize(serialize(s))!;
    expect(round.story?.queue).toEqual(["firstHire"]);
    expect(round.story?.answered?.registration).toBe("ask");
    const old = JSON.parse(serialize(fresh())) as Record<string, unknown>;
    delete old.story;
    expect(deserialize(JSON.stringify(old))!.story).toBeUndefined();
    const corrupt = JSON.parse(serialize(s)) as { story: unknown };
    corrupt.story = {
      seen: { registration: 2, firstHire: 2, freeLunch: 1, rep10: "soon" },
      queue: ["firstHire", "firstHire", "registration", "magnate", 42],
      answered: { registration: "ask", bogus: "x", rep20: 7 },
    };
    const cleaned = deserialize(JSON.stringify(corrupt))!;
    expect(Object.keys(cleaned.story?.seen ?? {}).sort()).toEqual(["firstHire", "registration"]);
    // Queue: deduped, answered and unseen beats removed.
    expect(cleaned.story?.queue).toEqual(["firstHire"]);
    expect(cleaned.story?.answered).toEqual({ registration: "ask" });
    const wrecked = JSON.parse(serialize(s)) as { story: unknown };
    wrecked.story = "a novel";
    expect(deserialize(JSON.stringify(wrecked))!.story).toBeUndefined();
  });

  it("queueing lands through the ordinary day roll in advance()", () => {
    const s = fresh(7);
    advance(s, 60 * 24 * 3);
    expect(presentedBeat(s)?.id).toBe("registration");
    expect(s.log.some((l) => l.title.startsWith("A moment —"))).toBe(true);
    // Unanswered, the queue costs the sim nothing: answering late
    // is the same scene, not a penalty.
    expect(dismissStoryBeat(s, "registration").ok).toBe(true);
    expect(presentedBeat(s)?.id).toBe("firstHire");
  });
});

describe("v1.36 Hard Winters (scenario starts)", () => {
  const hard = (id: string, seed = 7) =>
    newGame({ playerName: "R", companyName: "C", seed, scenarioId: id, founding: "basement" });

  it("five starts, honest terms, no starting certification or trait", () => {
    expect(HARD_SCENARIOS.map((s) => s.id)).toEqual([
      "deepWinterCareer",
      "deepWinterFounding",
      "inTheHole",
      "oneTruckTown",
      "secondGeneration",
    ]);
    for (const def of HARD_SCENARIOS) {
      expect(def.terms && def.terms.length > 80).toBe(true);
      expect(def.termsFr && def.termsFr.length > 80).toBe(true);
      expect(def.nameFr).toBeTruthy();
      expect(def.descFr).toBeTruthy();
      expect(def.goalLabelFr).toBeTruthy();
      const s = hard(def.id);
      expect(s.scenario?.id).toBe(def.id);
      expect(s.scenario?.status).toBe("active");
      expect(s.scenario?.baseline).toBeDefined();
      // Earned, not picked: no Red Seal, no trade certificate,
      // no formed trait comes with any scenario.
      for (const w of s.workers) expect(w.certs.redSeal).toBeUndefined();
      if (def.base !== "owner")
        expect(s.workers[0].certs.tradeCert).toBeUndefined();
      // Only the background lean every start gets (signal 4) —
      // no formed trait is granted by the scenario.
      expect(Math.max(0, ...Object.values(s.traitSignals ?? {}))).toBeLessThanOrEqual(4);
    }
    const creation = renderCreation("en");
    expect(creation).toContain("More places — scenario starts");
    for (const def of HARD_SCENARIOS) {
      expect(creation).toContain(def.name);
      expect(creation).toContain(`value="${def.id}"`);
    }
    expect(creation).toContain("−$8,500");
    expect(creation).toContain("55%");
    expect(creation).toContain("empty heirloom case");
  });

  it("Deep Winter starts in January on a forced hard market, both bases", () => {
    const career = newGame({
      playerName: "R", companyName: "C", seed: 7,
      scenarioId: "deepWinterCareer", difficulty: "apprentice",
    });
    expect(career.careerStage).toBe("labourer");
    expect(career.difficulty).toBe("redseal"); // forced, selector ignored
    expect(career.seasonOffsetDays).toBe(270);
    expect(seasonOf(career)).toBe("Winter");
    expect(seasonOfDay(1)).toBe("Spring"); // standard phase untouched
    const founding = hard("deepWinterFounding");
    expect(founding.foundingStart).toBe(true);
    expect(founding.careerStage).toBe("labourer");
    expect(seasonOf(founding)).toBe("Winter");
    expect(cityOf(founding).population).toBe(36);
    expect(projectsOf(founding)[0].firstStructure).toBe(true);
    // Winter thins the boards from day one.
    expect(founding.tenders.filter((t) => t.gig).length).toBeLessThanOrEqual(3);
  });

  it("In the Hole carries the line and the half-finished promise", () => {
    const s = hard("inTheHole");
    expect(s.careerStage).toBe("owner");
    expect(s.cash).toBe(-8500);
    expect(s.reputation).toBe(3);
    expect(creditLimitFor(s.reputation)).toBe(13000);
    const p = projectsOf(s).find((x) => x.id === s.scenario?.projectId)!;
    expect(p.name).toContain("Inherited duplex");
    expect(p.totalSqFt).toBe(2400);
    expect(p.framed).toBe(2400);
    expect(p.insulated).toBe(1200);
    expect((p.hungWalls ?? 0) + (p.hungCeilings ?? 0)).toBe(1200);
    expect(p.taped).toBe(0);
    expect(p.contractValue).toBe(9500);
    expect(p.gig?.materials).toBe("client");
    expect(p.gig?.promiseDay).toBe(8);
    expect(s.workers.map((w) => w.task)).toEqual(["tape", "insulate", "hangWalls"]);
    const progress = scenarioProgress(s)!;
    expect(progress.conditions).toHaveLength(2);
    expect(progress.conditions[1].kind).toBe("debtFree");
    expect(progress.met).toBe(false);
  });

  it("One Truck Town thins the founders' purse and the first stake", () => {
    const s = hard("oneTruckTown");
    expect(s.foundingStart).toBe(true);
    expect(s.cash).toBe(250);
    expect(founderShareFor(s)).toBe(0.55);
    expect(projectsOf(s)[0].contractValue).toBe(713); // 75% of $950
    const standard = newGame({
      playerName: "R", companyName: "C", seed: 7, foundingStart: true, founding: "basement",
    });
    expect(founderShareFor(standard)).toBe(0.9);
    expect(projectsOf(standard)[0].contractValue).toBe(950);
  });

  it("Second Generation: legacy head start, empty case, exact terms", () => {
    const s = hard("secondGeneration");
    expect(s.careerStage).toBe("labourer");
    expect(s.cash).toBe(1900);
    expect(legacyOf(s)).toBe(20);
    expect(s.prestige).toEqual({ retirements: 1, bankedLegacy: 40 });
    expect(prestigeMult(s)).toBeCloseTo(1.02);
    expect(s.heirlooms).toEqual({});
    expect(heirloomsEarned(s)).toBe(0);
    // The retirement scene belongs to the previous generation.
    advance(s, 60 * 24 * 2);
    expect(s.story?.queue ?? []).not.toContain("retirement");
    const progress = scenarioProgress(s)!;
    expect(progress.conditions.map((c) => c.kind)).toEqual(["legacy", "registered"]);
    expect(progress.conditions[0].current).toBe(20);
  });

  it("goal progress tracks on Site and Record, in both languages", () => {
    const s = hard("inTheHole");
    expect(renderGame(s, "site", null)).toContain("Finish the inherited job");
    const record = renderGame(s, "record", null);
    expect(record).toContain("In the Hole");
    expect(record).toContain("Cash back to $0 or better");
    expect(record).toContain("legacy on completion");
    s.prefs = { ...(s.prefs ?? {}), language: "fr" };
    const fr = renderGame(s, "record", null);
    expect(fr).toContain("Dans le trou");
    expect(fr).toContain("Terminer le chantier hérité");
    const frCreation = renderCreation("fr");
    expect(frCreation).toContain("Plus d'endroits — départs en scénario");
    expect(frCreation).toContain("Deuxième génération");
    expect(missingFrKeys()).toEqual([]);
  });

  it("completion latches on the day roll, banks legacy once, writes history", () => {
    const s = hard("inTheHole");
    const p = projectsOf(s).find((x) => x.id === s.scenario?.projectId)!;
    p.completed = true;
    s.cash = 100;
    // No latch mid-day: the goal is recognized on the roll.
    advance(s, 60);
    expect(s.scenario?.status).toBe("active");
    advance(s, 60 * 24);
    expect(s.scenario?.status).toBe("won");
    expect(s.scenario?.resolvedDay).toBe(2);
    expect(legacyOf(s)).toBe(8);
    expect(s.history?.some((e) => /Completed the In the Hole scenario/.test(e.text))).toBe(true);
    advance(s, 60 * 24 * 3);
    expect(legacyOf(s)).toBe(8); // once, never twice
  });

  it("failure is soft: the goal lapses, the career continues", () => {
    const s = hard("deepWinterCareer");
    s.time = daysToMinutes(181);
    s.lastOverheadDay = 181;
    advance(s, 60 * 24);
    expect(s.scenario?.status).toBe("lost");
    expect(s.scenario?.resolvedDay).toBe(182);
    expect(legacyOf(s)).toBe(0);
    expect(s.history?.some((e) => /goal lapsed/.test(e.text))).toBe(true);
    // Meeting the goal after the lapse does not resurrect it.
    s.careerStage = "owner";
    s.reputation = 9;
    advance(s, 60 * 24);
    expect(s.scenario?.status).toBe("lost");
    expect(legacyOf(s)).toBe(0);
  });

  it("scenario state round-trips; old and malformed saves backfill", () => {
    for (const def of HARD_SCENARIOS) {
      const s = hard(def.id);
      const round = deserialize(serialize(s))!;
      expect(round.scenario?.id).toBe(def.id);
      expect(round.scenario?.baseline).toEqual(s.scenario?.baseline);
      expect(round.seasonOffsetDays).toBe(s.seasonOffsetDays);
    }
    // Second Generation's empty case survives as zero earned.
    const gen = deserialize(serialize(hard("secondGeneration")))!;
    expect(heirloomsEarned(gen)).toBe(0);
    expect(legacyOf(gen)).toBe(20);
    // Pre-v1.36 save: no scenario fields, reads as the sandbox.
    const old = JSON.parse(serialize(fresh())) as Record<string, unknown>;
    delete old.scenario;
    delete old.seasonOffsetDays;
    const loaded = deserialize(JSON.stringify(old))!;
    expect(loaded.scenario).toBeUndefined();
    expect(loaded.seasonOffsetDays).toBeUndefined();
    expect(scenarioProgress(loaded)).toBeNull();
    // Malformed scenario/season drop safely, never half-read.
    const corrupt = JSON.parse(serialize(hard("deepWinterCareer"))) as Record<string, unknown>;
    corrupt.scenario = { id: "freeLunch", startedDay: 1, status: "active" };
    corrupt.seasonOffsetDays = 9999;
    const cleaned = deserialize(JSON.stringify(corrupt))!;
    expect(cleaned.scenario).toBeNull();
    expect(cleaned.seasonOffsetDays).toBeUndefined();
    const corrupt2 = JSON.parse(serialize(hard("inTheHole"))) as { scenario: Record<string, unknown> };
    corrupt2.scenario.baseline = { cash: "lots" };
    expect(deserialize(JSON.stringify(corrupt2))!.scenario).toBeNull();
  });

  it("standard starts carry no scenario fields", () => {
    const career = newGame({ playerName: "R", companyName: "C", seed: 7, careerStart: true });
    expect(career.scenario).toBeUndefined();
    expect(career.seasonOffsetDays).toBeUndefined();
    expect(seasonOf(career)).toBe("Spring");
    const founding = newGame({
      playerName: "R", companyName: "C", seed: 7, foundingStart: true, founding: "basement",
    });
    expect(founding.scenario).toBeUndefined();
    expect(founding.seasonOffsetDays).toBeUndefined();
    const quick = fresh(7);
    expect(quick.scenario).toBeNull();
    expect(quick.seasonOffsetDays).toBeUndefined();
  });
});

describe("v1.37 The Town in Three Dimensions (isometric city)", () => {
  const passTasks = (lot: NonNullable<GameState["subdivision"]>["lots"][number], tasks: string[]) => {
    lot.check = { ...(lot.check ?? {}) };
    for (const t of tasks as (keyof typeof lot.done)[]) {
      lot.done[t] = lot.required[t];
      lot.check[t] = "passed";
    }
  };
  const withSubdivision = () => {
    const s = fresh(11);
    s.reputation = 5;
    s.cash = 40000;
    expect(buySubdivision(s).ok).toBe(true);
    return s;
  };

  it("derives a capped 8x6 scene with landmarks, purely", () => {
    const s = newGame({ playerName: "R", companyName: "C", seed: 7, foundingStart: true, founding: "basement" });
    const before = serialize({ ...s, lastSavedReal: 0 });
    const scene = deriveTownScene(s);
    expect(scene.tiles).toHaveLength(TOWN_TILE_CAP);
    expect(scene.stage).toBe("field");
    const kinds = scene.tiles.map((t) => t.kind);
    expect(kinds).toContain("tower");
    expect(kinds).toContain("hall");
    expect(kinds).toContain("home");
    // Pure derivation: same state, same town, no writes.
    expect(deriveTownScene(s)).toEqual(scene);
    expect(serialize({ ...s, lastSavedReal: 0 })).toBe(before);
    // Every tile is named in both languages.
    for (const tile of scene.tiles) {
      expect(tile.label.length).toBeGreaterThan(0);
      expect(tile.labelFr.length).toBeGreaterThan(0);
      expect(tile.detailFr.length).toBeGreaterThan(0);
    }
  });

  it("subdivision lots climb their street by build stage", () => {
    const s = withSubdivision();
    const lots = s.subdivision!.lots;
    passTasks(lots[1], ["survey", "clear"]);
    passTasks(lots[2], ["survey", "clear", "excavate", "plumbing", "electrical", "forming", "pouring"]);
    passTasks(lots[3], ["survey", "clear", "excavate", "plumbing", "electrical", "forming", "pouring", "backfill"]);
    passTasks(lots[4], ["survey", "clear", "excavate", "plumbing", "electrical", "forming", "pouring", "backfill", "framing"]);
    passTasks(lots[5], ["survey", "clear", "excavate", "plumbing", "electrical", "forming", "pouring", "backfill", "framing", "roofing"]);
    passTasks(lots[6], [...GROUND_ORDER]);
    passTasks(lots[7], [...GROUND_ORDER]);
    lots[7].sale = { listedDay: 10, askingPrice: 40000, occupiedDay: 30, family: "Tremblay", familySize: 4 };
    expect(lots.map((l) => lotVisualStage(l))).toEqual([
      "raw", "pit", "foundation", "framed", "roofed", "shell", "finished", "occupied",
    ]);
    const scene = deriveTownScene(s);
    const lotTiles = scene.tiles.filter((t) => t.kind === "lot");
    expect(lotTiles).toHaveLength(8);
    expect(lotTiles.every((t) => t.row === 3)).toBe(true);
    expect(lotTiles.map((t) => t.col)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(lotTiles[7].occupied).toBe(true);
    expect(lotTiles[7].detail).toContain("Tremblay");
    expect(lotTiles[7].detailFr).toContain("Occupée");
    const html = renderGame(s, "city", null);
    expect(html).toContain('data-action="town-tile"');
    expect(html).toContain("Lot 8");
  });

  it("mega-projects stand in their colours; completed ones stand once", () => {
    const s = fresh(3);
    s.offlineProject = {
      kind: "mall", name: "Halston Crossing Mall", town: "halston", unlockedDay: 5,
      zones: [
        { id: "structure", name: "Structure & shell", pct: 100 },
        { id: "interiors", name: "Interiors", pct: 50 },
        { id: "fitout", name: "Fit-out & finishing", pct: 0 },
      ],
    };
    s.industry = {
      factory: {
        kind: "factory", name: "Halston Works", town: "halston", unlockedDay: 5, completedDay: 90,
        zones: [{ id: "shell", name: "Site & shell", pct: 100 }],
      },
    };
    // Completed mega also stands in city.buildings — dedupe by name.
    cityOf(s).buildings.push({ name: "Halston Works", kind: "commercial", sqFt: 45000, day: 90 });
    const scene = deriveTownScene(s);
    const megas = scene.tiles.filter((t) => t.kind === "mega");
    expect(megas.map((t) => t.megaKind).sort()).toEqual(["factory", "mall"]);
    expect(megas.find((t) => t.megaKind === "mall")!.pct).toBeGreaterThan(0);
    expect(megas.find((t) => t.megaKind === "mall")!.pct).toBeLessThan(100);
    expect(megas.find((t) => t.megaKind === "factory")!.pct).toBe(100);
    expect(scene.tiles.filter((t) => t.label === "Halston Works")).toHaveLength(1);
  });

  it("Port Sable keeps its harbour; season and clock tint the scene", () => {
    const s = fresh(5);
    s.activeTown = "portsable";
    s.portCity = { name: "Port Sable", population: 620, housing: 48, jobs: 42, power: 55, water: 70, buildings: [], amenities: [] };
    const scene = deriveTownScene(s);
    expect(scene.tiles.filter((t) => t.kind === "water")).toHaveLength(6);
    expect(scene.tiles.some((t) => t.kind === "dock")).toBe(true);
    expect(scene.tiles.some((t) => t.kind === "hall")).toBe(false);
    // Winter night: season offset +270, clock at 22:00.
    s.seasonOffsetDays = 270;
    s.time = 22 * 60;
    const winter = deriveTownScene(s);
    expect(winter.season).toBe("Winter");
    expect(winter.light).toBe("night");
    const svg = renderTownSvg(winter, "en");
    expect(svg).toContain("#c8d2dc"); // snow ground
    expect(svg).toContain("#ffd98a"); // lit windows
    s.time = 10 * 60;
    expect(deriveTownScene(s).light).toBe("day");
    s.time = 19 * 60;
    expect(deriveTownScene(s).light).toBe("dusk");
  });

  it("stage densifies the ground; overflow buildings are counted", () => {
    const s = fresh(9);
    const founding = newGame({ playerName: "R", companyName: "C", seed: 9, foundingStart: true, founding: "frame" });
    const field = deriveTownScene(founding);
    expect(field.tiles.filter((t) => t.kind === "infill")).toHaveLength(0);
    cityOf(s).population = 5000;
    s.legacyScore = 90;
    for (let i = 0; i < 60; i++)
      cityOf(s).buildings.push({ name: `Block ${i}`, kind: i % 2 ? "commercial" : "residential", sqFt: 3000, day: i + 1 });
    const metro = deriveTownScene(s);
    expect(metro.stage).toBe("metropolis");
    expect(metro.tiles).toHaveLength(TOWN_TILE_CAP);
    expect(metro.overflow).toBeGreaterThan(0);
    const html = renderGame(s, "city", null);
    expect(html).toContain("beyond the frame");
  });

  it("flat grid is the same tiles as buttons; the choice persists", () => {
    const s = withSubdivision();
    expect(s.prefs?.townView).toBeUndefined(); // absent = isometric
    expect(renderGame(s, "city", null)).toContain("town-svg");
    expect(setTownView(s, "flat").ok).toBe(true);
    const flat = renderGame(s, "city", null);
    expect(flat).toContain("town-flat");
    expect(flat).toContain('data-action="town-view"');
    expect(flat).toContain("Lot 1");
    const back = deserialize(serialize(s))!;
    expect(back.prefs?.townView).toBe("flat");
    // Malformed pref drops to isometric, never the career.
    const raw = JSON.parse(serialize(s)) as { prefs: Record<string, unknown> };
    raw.prefs.townView = "hologram";
    expect(deserialize(JSON.stringify(raw))!.prefs?.townView).toBeUndefined();
    expect(setTownView(s, "hologram" as never).ok).toBe(false);
  });

  it("tiles are accessible buttons with French labels", () => {
    const s = withSubdivision();
    const scene = deriveTownScene(s);
    const svg = renderTownSvg(scene, "fr", "home");
    expect(svg).toContain('role="button"');
    expect(svg).toContain('tabindex="0"');
    expect(svg).toContain("Votre maison");
    expect(svg).toContain("Château d'eau");
    expect(svg).toContain('aria-pressed="true"');
    const flatFr = renderTownFlat(scene, "fr");
    expect(flatFr).toContain("<button");
    expect(flatFr).toContain("Votre maison");
    s.prefs = { language: "fr" };
    const html = renderGame(s, "city", null, { townTileId: "tower" });
    expect(html).toContain("La ville jusqu'ici");
    expect(html).toContain("Grille plane");
    expect(html).toContain("Château d'eau");
    expect(missingFrKeys()).toEqual([]);
  });

  it("presentation only: identical career with either view", () => {
    const run = (view: "iso" | "flat" | undefined) => {
      const s = fresh(21);
      if (view) setTownView(s, view);
      for (let d = 0; d < 30; d++) {
        advance(s, 60 * 24);
        deriveTownScene(s); // looking at the town changes nothing
      }
      return serialize({ ...s, prefs: undefined, lastSavedReal: 0 });
    };
    expect(run("flat")).toBe(run("iso"));
    expect(run(undefined)).toBe(run("iso"));
  });
});

describe("the codex complete (v1.38): learning corpus", () => {
  it("thirty-four cards on four shelves (30 + 4 Act II, v1.41), every term cross-linked to the glossary", () => {
    expect(CARDS).toHaveLength(36); // + bindingCard (v1.43)
    expect(new Set(CARDS.map((c) => c.id)).size).toBe(36);
    const shelves = codexShelves(fresh());
    expect(shelves.map((s) => s.theme)).toEqual(["site", "business", "town", "people"]);
    expect(shelves.reduce((n, s) => n + s.total, 0)).toBe(36);
    expect(shelves.every((s) => s.total >= 4)).toBe(true);
    const glossaryTerms = new Set(GLOSSARY.map((g) => g.term));
    for (const c of CARDS) for (const term of c.terms ?? []) expect(glossaryTerms.has(term)).toBe(true);
    expect(CARD_THEMES).toHaveLength(4);
  });

  it("a fresh career has collected nothing; encounters collect retroactively, writing nothing", () => {
    const s = fresh();
    expect(collectedCardIds(s).size).toBe(0);
    const before = serialize(s);
    // Veteran facts, stamped straight onto the save.
    s.juggleStats = { gasSpent: 40, trips: 3, penaltyStages: 0, walkOffs: 0, dockedPay: 0, serviceCompleted: 2 };
    s.breakPolicy = "strict";
    s.calendar = { pins: [], stats: { kept: 2, slipped: 0, buffered: 1 } };
    s.daily = { streak: 1, bestStreak: 1, completed: 1, founderFunded: 100, playerFunded: 10 };
    s.heirlooms = { bevTrowel: { earnedDay: 5 } };
    const collected = collectedCardIds(s);
    for (const id of ["gasCard", "serviceCard", "breakCard", "scheduling", "foundersCard", "heirloomCard"])
      expect(collected.has(id)).toBe(true);
    expect(cardCollected(s, "techCard")).toBe(false);
    // Derivation is a pure read: the save is untouched by looking.
    const stamped = serialize(s);
    collectedCardIds(s);
    codexShelves(s);
    expect(serialize(s)).toBe(stamped);
    expect(before).not.toBe(stamped);
  });

  it("lot, fleet, supply, grade and research encounters each collect their card", () => {
    const s = fresh();
    s.reputation = 5;
    s.cash = 50000;
    expect(buySubdivision(s).ok).toBe(true);
    expect(cardCollected(s, "orderOps")).toBe(true);
    const lot = s.subdivision!.lots[0];
    lot.check = { plumbing: "passed", roofing: "passed", hvacSet: "passed" };
    expect(cardCollected(s, "underground")).toBe(true);
    expect(cardCollected(s, "roofingCard")).toBe(true);
    expect(cardCollected(s, "hvacCard")).toBe(true);
    lot.check = { framing: "fault" };
    expect(cardCollected(s, "faultFix")).toBe(true);
    lot.materialGrade = "premium";
    expect(cardCollected(s, "gradesCard")).toBe(true);
    s.fleet = { units: [{ kind: "excavator" } as never] };
    expect(cardCollected(s, "equipmentCard")).toBe(true);
    s.supply = { investments: { portsable: { components: 1 } } };
    expect(cardCollected(s, "supplyCard")).toBe(true);
    s.magnate = { research: { id: "droneSurvey", startedDay: 1, doneDay: 11 } };
    expect(cardCollected(s, "techCard")).toBe(true);
    s.sideWork = { stats: { absences: 1, shiftHours: 8, sideSqFt: 0, sideWages: 0, mallWages: 0, mallShiftHours: 0 } };
    expect(cardCollected(s, "sideWorkCard")).toBe(true);
    s.foundingStart = true;
    s.city = { ...(s.city ?? { name: "New Halston", housing: 55, jobs: 50, power: 60, water: 60, buildings: [] }), population: 200 };
    expect(cardCollected(s, "townStageCard")).toBe(true);
  });

  it("every card is bilingual whole, and the shelves render grouped with counts", () => {
    expect(Object.keys(CARDS_FR)).toHaveLength(CARDS.length);
    for (const c of CARDS) {
      expect(CARDS_FR[c.id].title.length).toBeGreaterThan(3);
      expect(CARDS_FR[c.id].body.length).toBeGreaterThan(40);
      expect(CARDS_FR[c.id].realWorld.length).toBeGreaterThan(20);
      expect(CARDS_FR[c.id].hint.length).toBeGreaterThan(3);
    }
    expect(missingFrKeys()).toEqual([]);
    const s = fresh();
    s.unlockedCards = ["holdback"];
    const html = renderGame(s, "cards", null);
    for (const label of ["Site craft", "Business", "Town", "People"]) expect(html).toContain(label);
    expect(html).toContain("1/36");
    expect(html).toContain('href="#glossary-holdback"');
    const record = renderGame(s, "record", null);
    expect(record).toContain('id="glossary-holdback"');
    s.prefs = { language: "fr" };
    const fr = renderGame(s, "cards", null);
    expect(fr).toContain("Métier de chantier");
    expect(fr).toContain(CARDS_FR.holdback.title);
  });

  it("presentation only: deriving the codex daily changes no career", () => {
    const run = (look: boolean) => {
      const s = fresh(21);
      for (let d = 0; d < 30; d++) {
        advance(s, 60 * 24);
        if (look) {
          collectedCardIds(s);
          codexShelves(s);
          renderGame(s, "cards", null);
        }
      }
      return serialize({ ...s, lastSavedReal: 0 });
    };
    expect(run(true)).toBe(run(false));
  });
});

describe("town plates (v1.39): the painted towns", () => {
  it("both plates are embedded WebP data URIs inside the size budget", () => {
    for (const plate of [TOWN_PLATES.halston, TOWN_PLATES.portsable]) {
      expect(plate.startsWith("data:image/webp;base64,UklGR")).toBe(true);
      const bytes = Math.floor((plate.length - "data:image/webp;base64,".length) * 3 / 4);
      expect(bytes).toBeGreaterThan(50_000);
      expect(bytes).toBeLessThan(160_000);
    }
    expect(TOWN_PLATES.halston).not.toBe(TOWN_PLATES.portsable);
  });

  it("the City tab hangs the active town's plate above the isometric town", () => {
    const s = fresh();
    const halston = renderGame(s, "city", null);
    expect(halston).toContain('class="town-plate"');
    expect(halston).toContain(TOWN_PLATES.halston.slice(100, 220));
    expect(halston).not.toContain(TOWN_PLATES.portsable.slice(100, 220));
    expect(halston).toContain(esc(t("en", "town.plate.halston.alt" as never)));
    expect(halston).toContain(esc(t("en", "town.plate.halston.caption" as never)));
    expect(halston).toContain('loading="lazy"');
    expect(halston).toContain('decoding="async"');
    expect(halston).toContain('width="1152" height="384"');
    // Framed above the town map, not buried under it.
    expect(halston.indexOf('class="town-plate"')).toBeLessThan(halston.indexOf("town-svg"));

    expect(switchTown(s, "portsable").ok).toBe(true);
    const port = renderGame(s, "city", null);
    expect(port).toContain(TOWN_PLATES.portsable.slice(100, 220));
    expect(port).not.toContain(TOWN_PLATES.halston.slice(100, 220));
    expect(port).toContain(esc(t("en", "town.plate.portsable.alt" as never)));
    expect(port).toContain(esc(t("en", "town.plate.portsable.caption" as never)));
  });

  it("alt text and captions speak French, with no missing keys", () => {
    const s = fresh();
    s.prefs = { language: "fr" };
    const halston = renderGame(s, "city", null);
    expect(halston).toContain(esc(t("fr", "town.plate.halston.alt" as never)));
    expect(halston).toContain("Aquarelle de New Halston");
    expect(halston).toContain(esc(t("fr", "town.plate.halston.caption" as never)));
    switchTown(s, "portsable");
    const port = renderGame(s, "city", null);
    expect(port).toContain(esc(t("fr", "town.plate.portsable.alt" as never)));
    expect(port).toContain("Aquarelle de Port Sable");
    expect(port).toContain(esc(t("fr", "town.plate.portsable.caption" as never)));
    expect(missingFrKeys()).toEqual([]);
  });

  it("presentation only: looking at the plates changes no career", () => {
    const run = (look: boolean) => {
      const s = fresh(21);
      // Warm the City tab once in both arms: its pre-existing
      // mega-project announcements are part of play either way.
      renderGame(s, "city", null);
      for (let d = 0; d < 30; d++) {
        advance(s, 60 * 24);
        if (d === 14) switchTown(s, "portsable");
        if (d === 16) switchTown(s, "halston");
        if (look) renderGame(s, "city", null);
      }
      return serialize({ ...s, lastSavedReal: 0 });
    };
    expect(run(true)).toBe(run(false));
  });
});

describe("the turn (v1.40): Aegis Phase A", () => {
  const eligible = (seed = 7) => {
    const s = fresh(seed);
    s.reputation = 20;
    s.legacyScore = 60;
    s.cash = 80000;
    s.developments = [{
      id: 1, name: "First Flip", town: "halston", landCost: 20000,
      buildSqFt: 4000, kind: "residential", stage: "sold", progress: 4000,
      daysElapsed: 60, salePrice: 90000, profit: 20000,
    }];
    return s;
  };
  const crewUp = (s: ReturnType<typeof fresh>, n = 5) => {
    const traits = ["safetyMinded", "bullHeaded", "detailOriented", "oldSchool", "passionate"] as const;
    for (let i = 0; i < n; i++)
      s.workers.push(makeWorker(100 + i, `Hand${i}`, "journeyperson", traits[i % traits.length]));
    return s;
  };
  const turn = (s: ReturnType<typeof fresh>) => {
    advance(s, 60 * 24 * 2);
    expect(s.pendingChoice?.id).toBe("aegisTurn");
    const r = resolveChoice(s, "aegisTurn", "face");
    expect(r.ok).toBe(true);
    expect(isFractured(s)).toBe(true);
    return s;
  };

  it("the offer waits for all three terms, and deferral is free and patient", () => {
    const s = eligible();
    s.legacyScore = 59;
    advance(s, 60 * 24 * 3);
    expect(s.pendingChoice?.id).not.toBe("aegisTurn");
    expect(s.aegis).toBeUndefined();
    s.legacyScore = 60;
    advance(s, 60 * 24 * 2);
    expect(s.pendingChoice?.id).toBe("aegisTurn");
    expect(s.pendingChoice?.body).toContain("permanently");
    const r = resolveChoice(s, "aegisTurn", "defer");
    expect(r.ok).toBe(true);
    expect(isFractured(s)).toBe(false);
    advance(s, 60 * 24 * 10);
    expect(s.pendingChoice?.id).not.toBe("aegisTurn");
    // Other decisions may queue meanwhile; clear them as a
    // player would, then the offer returns on its cadence.
    for (let d = 0; d < 40 && s.pendingChoice?.id !== "aegisTurn"; d++) {
      if (s.pendingChoice) s.pendingChoice = null;
      advance(s, 60 * 24);
    }
    expect(s.pendingChoice?.id).toBe("aegisTurn");
  });

  it("the Fracturing transforms and persists: crew, cash, legacy, heirlooms, ledgers", () => {
    const s = crewUp(eligible());
    s.boardsYard = 1000;
    s.heirlooms = { bevTrowel: { earnedDay: 40, workerId: 100, condition: 90 } } as never;
    const cashBefore = s.cash;
    const legacyBefore = s.legacyScore ?? 0;
    const crewBefore = s.workers.length;
    turn(s);
    expect(s.workers.length).toBe(crewBefore);
    expect(s.workers.every((w) => w.resonant)).toBe(true);
    expect(s.workers[0].resonant).toBe("warden"); // safetyMinded player
    expect(s.cash).toBeGreaterThan(cashBefore - 20000);
    expect(s.legacyScore).toBeGreaterThanOrEqual(legacyBefore + 5);
    expect((s.heirlooms as Record<string, { workerId?: number }> | undefined)?.bevTrowel?.workerId).toBe(100);
    expect(s.aegis?.integrity?.halston).toBeGreaterThan(50);
    expect(s.boardsYard).toBeLessThan(1000);
    expect(s.history?.some((h) => h.text.includes("Fracturing"))).toBe(true);
    // Councils post reconstruction work, scarcity-priced.
    const tenders = generateTenders(s, createRng(99), 6);
    expect(tenders.every((t) => t.gcName.includes("Council"))).toBe(true);
    expect(salvagePriceMult(s)).toBeGreaterThan(1);
    expect(defenseRating(s, "halston")).toBeGreaterThan(40);
  });

  it("intrusions forecast, ask the muster, and resolve with bounded stakes", () => {
    const s = crewUp(eligible(11));
    turn(s);
    // Fast-forward to the first forecast.
    for (let d = 0; d < 30 && !s.aegis?.forecast; d++) advance(s, 60 * 24);
    expect(s.aegis?.forecast).toBeTruthy();
    const f = s.aegis!.forecast!;
    expect(f.breachDay - dayOf(s.time)).toBeLessThanOrEqual(4);
    // Muster question arrives inside the warning window.
    for (let d = 0; d < 6 && s.pendingChoice?.id !== "aegisMuster" && s.aegis?.forecast; d++)
      advance(s, 60 * 24);
    if (s.pendingChoice?.id === "aegisMuster") {
      const r = resolveChoice(s, "aegisMuster", "evacuate");
      expect(r.ok).toBe(true);
    }
    for (let d = 0; d < 8 && s.aegis?.forecast; d++) advance(s, 60 * 24);
    expect(s.aegis?.history?.length).toBeGreaterThanOrEqual(1);
    const rec = s.aegis!.history![0];
    expect(["repelled", "breach", "evacuated"]).toContain(rec.outcome);
    // Evacuation: nobody dies, ever.
    if (rec.outcome === "evacuated") expect(rec.deaths).toEqual([]);
  });

  it("deaths are possible in a breach — never the player, never the four principals", () => {
    let sawDeath = false;
    for (let seed = 1; seed <= 40 && !sawDeath; seed++) {
      const s = crewUp(eligible(seed), 6);
      // A worker who happens to share a principal's name.
      s.workers.push(makeWorker(200, "Bev", "journeyperson", "bullHeaded"));
      turn(s);
      // Force a hopeless breach, held online.
      s.aegis!.forecast = {
        town: "halston", tier: 3, strength: 400,
        breachDay: dayOf(s.time) + 1, muster: "hold", musterAsked: true,
      };
      const before = s.workers.length;
      advance(s, 60 * 24 * 3);
      const rec = s.aegis?.history?.at(-1);
      if (rec?.deaths.length) {
        sawDeath = true;
        expect(rec.deaths).not.toContain("Bev");
        expect(s.workers.some((w) => w.isPlayer)).toBe(true);
        expect(s.workers.length).toBe(before - rec.deaths.length);
        expect(s.aegis?.memorial?.length).toBe(rec.deaths.length);
        const record = renderGame(s, "record", null);
        expect(record).toContain("The memorial");
        expect(record).toContain(rec.deaths[0]);
      }
    }
    expect(sawDeath).toBe(true);
  });

  it("offline fairness: nobody dies or is hurt while the player is away", () => {
    const s = crewUp(eligible(3), 6);
    turn(s);
    s.aegis!.forecast = {
      town: "halston", tier: 4, strength: 500,
      breachDay: dayOf(s.time) + 1, muster: "hold", musterAsked: true,
    };
    const before = s.workers.length;
    advance(s, 60 * 24 * 3, { offline: true });
    const rec = s.aegis?.history?.at(-1);
    expect(rec).toBeTruthy();
    expect(rec!.deaths).toEqual([]);
    expect(rec!.injured).toEqual([]);
    expect(s.workers.length).toBe(before);
  });

  it("Act II renders: palette, bastion panel, key art, Resonant crew, French whole", () => {
    const s = crewUp(eligible(5));
    const act1 = renderGame(s, "city", null);
    expect(act1).not.toContain("act2");
    expect(act1).not.toContain("The bastion");
    turn(s);
    const city = renderGame(s, "city", null);
    expect(city).toContain("act2");
    expect(city).toContain("The bastion");
    expect(city).toContain("Defense Rating");
    expect(city).toContain(esc(t("en", "aegis.keyart.alt")));
    const crewHtml = renderGame(s, "crew", null);
    expect(crewHtml).toContain("Warden");
    s.prefs = { language: "fr" };
    const fr = renderGame(s, "city", null);
    expect(fr).toContain("Le bastion");
    expect(fr).toContain("Cote de défense");
    expect(missingFrKeys()).toEqual([]);
    expect(Object.keys(CARDS_FR)).toHaveLength(CARDS.length);
    // Act II cards collect from career facts.
    expect(cardCollected(s, "damagedStructure")).toBe(true);
  });

  it("save backfill: absent is Act I, malformed drops safely, memorial survives", () => {
    const s = crewUp(eligible(9));
    turn(s);
    s.aegis!.memorial = [{ name: "Hand0", day: 50, town: "New Halston", note: "Stood the wall." }];
    const round = deserialize(serialize(s));
    expect(round?.aegis?.fracturedDay).toBe(s.aegis?.fracturedDay);
    expect(round?.aegis?.memorial?.length).toBe(1);
    expect(round?.workers[0].resonant).toBe("warden");
    const bad = JSON.parse(serialize(s));
    bad.aegis.fracturedDay = "soon";
    bad.workers[0].resonant = "sparkles";
    const healed = deserialize(JSON.stringify(bad));
    expect(healed?.aegis?.fracturedDay).toBeUndefined();
    expect(healed?.aegis?.memorial?.length).toBe(1);
    expect(healed?.workers[0].resonant).toBeUndefined();
    const plain = deserialize(serialize(fresh(2)));
    expect(plain?.aegis).toBeUndefined();
  });

  it("pre-trigger play is untouched: no offer, no state, no drift", () => {
    const run = () => {
      const s = fresh(17);
      s.reputation = 8;
      s.cash = 40000;
      for (let d = 0; d < 60; d++) advance(s, 60 * 24);
      return s;
    };
    const a = run();
    expect(a.aegis).toBeUndefined();
    expect(a.pendingChoice?.id).not.toBe("aegisTurn");
    expect(serialize({ ...a, lastSavedReal: 0 })).toBe(serialize({ ...run(), lastSavedReal: 0 }));
  });
});

describe("the wound (v1.41): Aegis Phase B", () => {
  const eligible = (seed = 7) => {
    const s = fresh(seed);
    s.reputation = 20;
    s.legacyScore = 60;
    s.cash = 200000;
    s.developments = [{
      id: 1, name: "First Flip", town: "halston", landCost: 20000,
      buildSqFt: 4000, kind: "residential", stage: "sold", progress: 4000,
      daysElapsed: 60, salePrice: 90000, profit: 20000,
    }];
    return s;
  };
  const crewUp = (s: ReturnType<typeof fresh>, n = 6) => {
    const traits = ["safetyMinded", "bullHeaded", "detailOriented", "oldSchool", "passionate", "networker"] as const;
    for (let i = 0; i < n; i++)
      s.workers.push(makeWorker(100 + i, `Hand${i}`, "journeyperson", traits[i % traits.length]));
    return s;
  };
  const turn = (s: ReturnType<typeof fresh>) => {
    advance(s, 60 * 24 * 2);
    expect(s.pendingChoice?.id).toBe("aegisTurn");
    expect(resolveChoice(s, "aegisTurn", "face").ok).toBe(true);
    expect(isFractured(s)).toBe(true);
    return s;
  };
  const stockUp = (s: ReturnType<typeof fresh>) => {
    if (s.aegis) s.aegis.salvage = 5000;
    s.boardsYard = 20000;
    return s;
  };

  it("creep seeds at the Fracturing, spreads adjacent, and degrades the town", () => {
    const s = stockUp(crewUp(eligible(21)));
    turn(s);
    stockUp(s);
    expect(creepOf(s, "halston").length).toBe(3);
    const housingBefore = s.city!.housing;
    const defenseBefore = defenseRating(s, "halston");
    // A hard sky: pressure and saturation drive the seep.
    s.aegis!.pressure = 100;
    s.aegis!.saturation = 100;
    expect(creepSpreadPerDay(s, "halston")).toBeGreaterThan(0.1);
    for (let d = 0; d < 60; d++) {
      if (s.pendingChoice) s.pendingChoice = null;
      advance(s, 60 * 24);
    }
    const tiles = creepOf(s, "halston");
    expect(tiles.length).toBeGreaterThan(3);
    expect(tiles.length).toBeLessThanOrEqual(CREEP_CAP);
    expect(new Set(tiles).size).toBe(tiles.length);
    // Every tile after the seeds touches ground already taken.
    for (let i = 3; i < tiles.length; i++) {
      const t = tiles[i];
      const col = t % 8;
      const row = Math.floor(t / 8);
      const neighbours = [
        col > 0 ? t - 1 : -1, col < 7 ? t + 1 : -1,
        row > 0 ? t - 8 : -1, row < 5 ? t + 8 : -1,
      ];
      expect(neighbours.some((n) => tiles.slice(0, i).includes(n))).toBe(true);
    }
    expect(s.city!.housing).toBeLessThan(housingBefore);
    expect(defenseRating(s, "halston")).toBeLessThanOrEqual(defenseBefore + 12);
    // The map shows the wound, labelled, in both languages.
    const scene = deriveTownScene(s);
    expect(scene.tiles.some((t) => t.creep)).toBe(true);
    const city = renderGame(s, "city", null);
    expect(city).toContain("Rift creep");
    expect(city).toContain("Sovereign sealing");
    s.prefs = { language: "fr" };
    expect(renderGame(s, "city", null)).toContain("Corruption de la Faille");
    expect(missingFrKeys()).toEqual([]);
  });

  it("fortifications build by crew-days, raise defense, slow creep, and take upkeep", () => {
    const s = stockUp(crewUp(eligible(22)));
    turn(s);
    stockUp(s);
    const defenseBefore = defenseRating(s, "halston");
    const spreadBefore = creepSpreadPerDay(s, "halston");
    // One work per town.
    expect(startFortification(s, "halston", "wall").ok).toBe(true);
    expect(startFortification(s, "halston", "pylon").ok).toBe(false);
    expect(startSealing(s, "halston").ok).toBe(false);
    for (let d = 0; d < 20 && fortTier(s, "halston", "wall") < 1; d++) {
      if (s.pendingChoice) s.pendingChoice = null;
      advance(s, 60 * 24);
    }
    expect(fortTier(s, "halston", "wall")).toBe(1);
    expect(fortDefense(s, "halston")).toBe(6);
    expect(defenseRating(s, "halston")).toBeGreaterThan(defenseBefore);
    // Pylons slow the seep.
    expect(startFortification(s, "halston", "pylon").ok).toBe(true);
    for (let d = 0; d < 20 && fortTier(s, "halston", "pylon") < 1; d++) {
      if (s.pendingChoice) s.pendingChoice = null;
      advance(s, 60 * 24);
    }
    expect(fortTier(s, "halston", "pylon")).toBe(1);
    expect(creepSpreadPerDay(s, "halston")).toBeLessThan(spreadBefore);
    // Upkeep is a payroll: cash falls on a quiet day with works standing.
    const cashBefore = s.cash;
    advance(s, 60 * 24);
    expect(s.cash).toBeLessThan(cashBefore + 5000);
    // Repair restores chewed condition for cash and salvage.
    s.aegis!.fortifications!.halston!.condition = 40;
    const chewed = fortDefense(s, "halston");
    expect(repairBastion(s, "halston").ok).toBe(true);
    expect(fortDefense(s, "halston")).toBeGreaterThan(chewed);
    expect(repairBastion(s, "halston").ok).toBe(false);
    // Act I answers plainly.
    const calm = fresh(1);
    expect(startFortification(calm, "halston", "wall").ok).toBe(false);
    expect(startSealing(calm, "halston").ok).toBe(false);
  });

  it("sealing pushes creep back, banks the Sovereign ledger, and never kills", () => {
    const s = stockUp(crewUp(eligible(23), 8));
    s.workers.push(makeWorker(300, "Dana", "journeyperson", "bullHeaded"));
    turn(s);
    stockUp(s);
    s.aegis!.creep!.halston = [0, 1, 2, 3, 4, 5, 6, 7, 15, 23];
    const crewBefore = s.workers.length;
    expect(startSealing(s, "halston").ok).toBe(true);
    for (let d = 0; d < 20 && (s.aegis!.sealedTiles ?? 0) < 1; d++) {
      if (s.pendingChoice) s.pendingChoice = null;
      advance(s, 60 * 24);
    }
    expect(s.aegis!.sealedTiles).toBe(3);
    expect(s.aegis!.sealWorks).toBe(1);
    expect(creepOf(s, "halston").length).toBeLessThanOrEqual(10);
    expect(s.workers.length).toBe(crewBefore); // injuries possible, deaths never
    expect(s.workers.some((w) => w.name === "Dana")).toBe(true);
    expect(SOVEREIGN_SEAL_TARGET).toBe(60);
    expect(cardCollected(s, "woundCard")).toBe(true);
    // Clean ground refuses a sealing work.
    s.aegis!.creep!.halston = [];
    expect(startSealing(s, "halston").ok).toBe(false);
  });

  it("offline sealing never injures; breaches feed creep and chew the works", () => {
    const s = stockUp(crewUp(eligible(24), 8));
    turn(s);
    stockUp(s);
    s.aegis!.creep!.halston = [0, 1, 2, 3, 4, 5];
    s.aegis!.fortifications = { halston: { wall: 2, condition: 100 } };
    expect(startSealing(s, "halston").ok).toBe(true);
    advance(s, 60 * 24 * 6, { offline: true });
    expect(s.aegis!.sealedTiles).toBeGreaterThanOrEqual(3);
    expect(s.log.some((e) => e.title.startsWith("Hurt at the creep edge"))).toBe(false);
    // A hopeless breach, held online: creep grows, condition falls.
    const creepBefore = creepOf(s, "halston").length;
    s.aegis!.forecast = {
      town: "halston", tier: 3, strength: 500,
      breachDay: dayOf(s.time) + 1, muster: "hold", musterAsked: true,
    };
    advance(s, 60 * 24 * 3);
    const rec = s.aegis?.history?.at(-1);
    expect(rec?.outcome).toBe("breach");
    expect(creepOf(s, "halston").length).toBeGreaterThanOrEqual(creepBefore + 1);
    expect(s.aegis!.fortifications!.halston!.condition!).toBeLessThan(100);
    for (const name of rec!.deaths)
      expect(["Bev", "Brent", "Dana", "Gord"]).not.toContain(name);
  });

  it("a Phase A save grows its wound on the first day roll, stated once", () => {
    const s = stockUp(crewUp(eligible(25)));
    turn(s);
    stockUp(s);
    // Strip Phase B fields, as a v1.40 save would read.
    delete s.aegis!.creep;
    delete s.aegis!.fortifications;
    delete s.aegis!.works;
    s.aegis!.breaches = 4;
    advance(s, 60 * 24 * 2);
    expect(creepOf(s, "halston").length).toBeGreaterThanOrEqual(7);
    expect(s.log.some((e) => e.title === "The wound shows itself")).toBe(true);
    const round = deserialize(serialize(s));
    expect(creepOf(round!, "halston").length).toBe(creepOf(s, "halston").length);
    // Malformed Phase B fields drop safely, tile by tile.
    const bad = JSON.parse(serialize(s));
    bad.aegis.creep = { halston: [0, 1, 999, -3, "x", 1], nowhere: [2] };
    bad.aegis.fortifications = { halston: { wall: 9, pylon: "tall", condition: 400 } };
    bad.aegis.works = [
      { town: "halston", kind: "seal", progress: 1, required: 18, startedDay: 5 },
      { town: "halston", kind: "wall", progress: 1, required: 24, startedDay: 5 },
      { town: "moon", kind: "seal", progress: 1, required: 18, startedDay: 5 },
    ];
    bad.aegis.sealedTiles = -4;
    const healed = deserialize(JSON.stringify(bad));
    expect(healed?.aegis?.creep?.halston).toEqual([0, 1]);
    expect(healed?.aegis?.fortifications?.halston?.wall).toBe(4);
    expect(healed?.aegis?.fortifications?.halston?.pylon).toBeUndefined();
    expect(healed?.aegis?.fortifications?.halston?.condition).toBe(100);
    expect(healed?.aegis?.works).toHaveLength(1);
    expect(healed?.aegis?.sealedTiles).toBeUndefined();
  });

  it("Act II scenes: Brent survives worse, and the principals answer", () => {
    const s = stockUp(crewUp(eligible(26)));
    s.story = { seen: {}, queue: [], answered: {} };
    turn(s);
    stockUp(s);
    // A week on, Brent's scene queues first among the Act II four.
    for (let d = 0; d < 12 && !s.story?.queue?.includes("brentWorse"); d++)
      advance(s, 60 * 24);
    expect(s.story?.queue).toContain("brentWorse");
    const def = storyBeatById("brentWorse")!;
    expect(def.person).toBe("brent");
    expect(def.bodyFr.length).toBeGreaterThan(50);
    for (const id of ["bevShelter", "danaWall", "gordSalvage"] as const) {
      const beat = storyBeatById(id)!;
      expect(beat.titleFr.length).toBeGreaterThan(3);
      expect(beat.options.every((o) => o.labelFr && o.outcomeFr)).toBe(true);
      // None of them can trigger in the calm.
      expect(beat.triggered(fresh(3))).toBe(false);
    }
    expect(def.triggered(fresh(3))).toBe(false);
  });

  it("pre-trigger play is untouched: no creep, no works, no drift", () => {
    const run = () => {
      const s = fresh(17);
      s.reputation = 8;
      s.cash = 40000;
      for (let d = 0; d < 60; d++) advance(s, 60 * 24);
      return s;
    };
    const a = run();
    expect(a.aegis).toBeUndefined();
    expect(deriveTownScene(a).tiles.every((t) => !t.creep)).toBe(true);
    expect(serialize({ ...a, lastSavedReal: 0 })).toBe(serialize({ ...run(), lastSavedReal: 0 }));
  });
});

describe("the deep (v1.42): Aegis Phase C", () => {
  const eligible = (seed = 7) => {
    const s = fresh(seed);
    s.reputation = 20;
    s.legacyScore = 60;
    s.cash = 200000;
    s.developments = [{
      id: 1, name: "First Flip", town: "halston", landCost: 20000,
      buildSqFt: 4000, kind: "residential", stage: "sold", progress: 4000,
      daysElapsed: 60, salePrice: 90000, profit: 20000,
    }];
    return s;
  };
  const crewUp = (s: ReturnType<typeof fresh>, n = 6) => {
    const traits = ["safetyMinded", "bullHeaded", "detailOriented", "oldSchool", "passionate", "networker"] as const;
    for (let i = 0; i < n; i++)
      s.workers.push(makeWorker(100 + i, `Hand${i}`, "journeyperson", traits[i % traits.length]));
    return s;
  };
  const turn = (s: ReturnType<typeof fresh>) => {
    advance(s, 60 * 24 * 2);
    expect(s.pendingChoice?.id).toBe("aegisTurn");
    expect(resolveChoice(s, "aegisTurn", "face").ok).toBe(true);
    expect(isFractured(s)).toBe(true);
    if (s.aegis) s.aegis.salvage = 5000;
    s.boardsYard = 20000;
    return s;
  };

  it("expeditions dispatch stated-risk crew, come home with exotics, and grow Resonance", () => {
    const s = turn(crewUp(eligible(31), 6));
    const r = startExpedition(s, "halston", 1);
    expect(r.ok).toBe(true);
    expect(r.ok && r.message).toContain("nobody dies in the Shallows");
    expect(expeditionsOf(s)).toHaveLength(1);
    const away = expeditionsOf(s)[0].workerIds;
    expect(away.length).toBeGreaterThanOrEqual(2);
    for (const id of away) {
      const w = s.workers.find((x) => x.id === id)!;
      expect(isAvailable(w, s.time)).toBe(false);
    }
    for (let d = 0; d < 6 && expeditionsOf(s).length; d++) {
      if (s.pendingChoice) s.pendingChoice = null;
      advance(s, 60 * 24);
    }
    expect(expeditionsOf(s)).toHaveLength(0);
    expect(s.aegis!.expeditionsDone).toBe(1);
    const totalExotics = (["voidChitin", "aetherQuartz", "riftglass", "bloomsteel"] as const)
      .reduce((n, id) => n + exoticOf(s, id), 0);
    expect(totalExotics).toBeGreaterThanOrEqual(1);
    expect(cardCollected(s, "deepCard")).toBe(true);
    // Resonance grew through the work; nobody died in the Shallows.
    expect(s.workers.some((w) => (w.resonantXp ?? 0) > 0)).toBe(true);
    expect(s.aegis!.memorial ?? []).toHaveLength(0);
    // Act I has no Gate.
    expect(startExpedition(fresh(1), "halston", 1).ok).toBe(false);
  });

  it("offline returns never kill; online Abyss risk is real but principals and player are immune", () => {
    const s = turn(crewUp(eligible(32), 8));
    s.workers.push(makeWorker(300, "Bev", "journeyperson", "bullHeaded"));
    s.workers.push(makeWorker(301, "Gord", "journeyperson", "bullHeaded"));
    const ids = s.workers.filter((w) => !w.isPlayer).slice(0, 4).map((w) => w.id);
    expect(startExpedition(s, "halston", 3, ids).ok).toBe(true);
    advance(s, 60 * 24 * 10, { offline: true });
    expect(s.aegis!.expeditionsDone).toBe(1);
    expect(s.aegis!.memorial ?? []).toHaveLength(0);
    // Many online Abyss returns: deaths only ever named crew.
    for (let run = 0; run < 12; run++) {
      if (s.workers.filter((w) => !w.isPlayer).length < 4) break;
      if (s.aegis) s.aegis.salvage = 5000;
      s.cash = 200000;
      const go = s.workers.filter((w) => !w.isPlayer && isAvailable(w, s.time)).slice(0, 4).map((w) => w.id);
      if (go.length < 2) break;
      expect(startExpedition(s, "halston", 3, go).ok).toBe(true);
      for (let d = 0; d < 10 && expeditionsOf(s).length; d++) {
        if (s.pendingChoice) s.pendingChoice = null;
        advance(s, 60 * 24);
      }
    }
    for (const m of s.aegis!.memorial ?? [])
      expect(["Bev", "Brent", "Dana", "Gord"]).not.toContain(m.name);
    expect(s.workers.some((w) => w.isPlayer)).toBe(true);
  });

  it("exotics raise a fourth fortification tier, deepen sealing, and work Resonant tools", () => {
    const s = turn(crewUp(eligible(33), 6));
    s.aegis!.fortifications = { halston: { wall: 3, condition: 100 } };
    // No Void-Chitin, no fourth tier — exotics are never for sale.
    expect(startFortification(s, "halston", "wall").ok).toBe(false);
    s.aegis!.exotics = { voidChitin: 6, bloomsteel: 2, riftglass: 3 };
    expect(startFortification(s, "halston", "wall").ok).toBe(true);
    expect(exoticOf(s, "voidChitin")).toBe(0);
    for (let d = 0; d < 30 && fortTier(s, "halston", "wall") < 4; d++) {
      if (s.pendingChoice) s.pendingChoice = null;
      advance(s, 60 * 24);
    }
    expect(fortTier(s, "halston", "wall")).toBe(4);
    expect(fortDefense(s, "halston")).toBe(24);
    expect(startFortification(s, "halston", "wall").ok).toBe(false);
    // Bloomsteel sealing takes five tiles.
    s.aegis!.creep!.halston = [0, 1, 2, 3, 4, 5, 6, 7, 15, 23];
    if (s.aegis) s.aegis.salvage = 5000;
    expect(startBloomSealing(s, "halston").ok).toBe(true);
    expect(exoticOf(s, "bloomsteel")).toBe(0);
    for (let d = 0; d < 20 && (s.aegis!.sealedTiles ?? 0) < 5; d++) {
      if (s.pendingChoice) s.pendingChoice = null;
      advance(s, 60 * 24);
    }
    expect(s.aegis!.sealedTiles).toBe(5);
    // Resonant tool: the Tactician's kit takes Riftglass.
    const tactician = s.workers.find((w) => w.resonant === "tactician")!;
    const glassBefore = exoticOf(s, "riftglass");
    expect(upgradeTool(s, tactician.id).ok).toBe(true);
    expect(toolLevelOf(s, tactician)).toBe(1);
    expect(exoticOf(s, "riftglass")).toBe(glassBefore - 1);
  });

  it("specializations have bounded mechanics that grow without a cap", () => {
    const s = turn(crewUp(eligible(34), 8));
    const defenseBefore = defenseRating(s, "halston");
    const spreadBefore = creepSpreadPerDay(s, "halston");
    for (const w of s.workers) w.resonantXp = 400;
    expect(resonanceStrength(s.workers[1])).toBeGreaterThan(0.9);
    expect(specPower(s, "warden")).toBeGreaterThan(0);
    expect(defenseRating(s, "halston")).toBeGreaterThan(defenseBefore);
    expect(creepSpreadPerDay(s, "halston")).toBeLessThan(spreadBefore);
    // Diminishing, never capped: more XP always helps a little.
    const w = s.workers[1];
    const at400 = resonanceStrength(w);
    w.resonantXp = 4000;
    expect(resonanceStrength(w)).toBeGreaterThan(at400);
    expect(resonanceStrength(w)).toBeLessThan(1);
  });

  it("the Sovereign ledger arms the Binding; deferring returns, accepting demotes the Rift", () => {
    const s = turn(crewUp(eligible(35), 6));
    s.aegis!.sealedTiles = SOVEREIGN_SEAL_TARGET;
    advance(s, 60 * 24);
    expect(s.pendingChoice?.id).toBe("aegisBinding");
    expect(resolveChoice(s, "aegisBinding", "defer").ok).toBe(true);
    expect(isBound(s)).toBe(false);
    for (let d = 0; d < 40 && s.pendingChoice?.id !== "aegisBinding"; d++) {
      if (s.pendingChoice && s.pendingChoice.id !== "aegisBinding") s.pendingChoice = null;
      advance(s, 60 * 24);
    }
    expect(s.pendingChoice?.id).toBe("aegisBinding");
    const spreadBefore = creepSpreadPerDay(s, "halston");
    expect(resolveChoice(s, "aegisBinding", "bind").ok).toBe(true);
    expect(isBound(s)).toBe(true);
    expect(creepSpreadPerDay(s, "halston")).toBeLessThanOrEqual(spreadBefore);
    const city = renderGame(s, "city", null);
    expect(city).toContain("act3");
    expect(city).toContain("Gate Expeditions");
    s.prefs = { language: "fr" };
    expect(renderGame(s, "city", null)).toContain("Expéditions de la Porte");
    expect(missingFrKeys()).toEqual([]);
    expect(CARDS_FR.deepCard.title.length).toBeGreaterThan(3);
  });

  it("Phase C save fields round-trip; malformed exotics and expeditions drop safely", () => {
    const s = turn(crewUp(eligible(36), 6));
    s.aegis!.exotics = { voidChitin: 3, bloomsteel: 1 };
    expect(startExpedition(s, "halston", 2).ok).toBe(true);
    const round = deserialize(serialize(s));
    expect(round?.aegis?.exotics?.voidChitin).toBe(3);
    expect(round?.aegis?.expeditions).toHaveLength(1);
    const bad = JSON.parse(serialize(s));
    bad.aegis.exotics = { voidChitin: -2, unobtanium: 9, riftglass: "shiny" };
    bad.aegis.expeditions = [
      { id: 1, town: "halston", depth: 9, workerIds: [1], startedDay: 1, returnDay: 2 },
      { id: 2, town: "moon", depth: 1, workerIds: [1, 2], startedDay: 1, returnDay: 2 },
    ];
    bad.aegis.resonantTools = { "100": 9, "101": "lots" };
    bad.aegis.bindingDay = "someday";
    bad.workers[1].resonantXp = -5;
    bad.workers[1].expeditionUntil = "later";
    const healed = deserialize(JSON.stringify(bad));
    expect(healed?.aegis?.exotics?.voidChitin).toBe(0);
    expect((healed?.aegis?.exotics as Record<string, unknown>)?.unobtanium).toBeUndefined();
    expect(healed?.aegis?.expeditions).toHaveLength(0);
    expect(healed?.aegis?.resonantTools?.["100"]).toBe(3);
    expect(healed?.aegis?.resonantTools?.["101"]).toBeUndefined();
    expect(healed?.aegis?.bindingDay).toBeUndefined();
    expect(healed?.workers[1].resonantXp).toBeUndefined();
    expect(healed?.workers[1].expeditionUntil).toBeUndefined();
  });

  it("pre-trigger play is untouched: no Gate, no exotics, no drift", () => {
    const run = () => {
      const s = fresh(17);
      s.reputation = 8;
      s.cash = 40000;
      for (let d = 0; d < 60; d++) advance(s, 60 * 24);
      return s;
    };
    const a = run();
    expect(a.aegis).toBeUndefined();
    expect(serialize({ ...a, lastSavedReal: 0 })).toBe(serialize({ ...run(), lastSavedReal: 0 }));
  });
});

describe("the binding (v1.43): Act III — magnate transformed, Anchor Station, storms", () => {
  const eligible = (seed = 7) => {
    const s = fresh(seed);
    s.reputation = 20;
    s.legacyScore = 60;
    s.cash = 900000;
    s.developments = [{
      id: 1, name: "First Flip", town: "halston", landCost: 20000,
      buildSqFt: 4000, kind: "residential", stage: "sold", progress: 4000,
      daysElapsed: 60, salePrice: 90000, profit: 20000,
    }];
    return s;
  };
  const crewUp = (s: ReturnType<typeof fresh>, n = 6) => {
    const traits = ["safetyMinded", "bullHeaded", "detailOriented", "oldSchool", "passionate", "networker"] as const;
    for (let i = 0; i < n; i++)
      s.workers.push(makeWorker(100 + i, `Hand${i}`, "journeyperson", traits[i % traits.length]));
    return s;
  };
  const day = (s: ReturnType<typeof fresh>, offline = false) => {
    if (s.pendingChoice && s.pendingChoice.id !== "aegisBinding") s.pendingChoice = null;
    advance(s, 60 * 24, offline ? { offline: true } : {});
  };
  const bound = (seed = 41) => {
    const s = crewUp(eligible(seed), 6);
    for (let d = 0; d < 10 && s.pendingChoice?.id !== "aegisTurn"; d++) {
      if (s.pendingChoice) s.pendingChoice = null;
      advance(s, 60 * 24);
    }
    expect(s.pendingChoice?.id).toBe("aegisTurn");
    expect(resolveChoice(s, "aegisTurn", "face").ok).toBe(true);
    s.aegis!.sealedTiles = SOVEREIGN_SEAL_TARGET;
    s.aegis!.salvage = 20000;
    s.boardsYard = 60000;
    s.magnate = { sinceDay: 1 };
    for (let d = 0; d < 10 && s.pendingChoice?.id !== "aegisBinding"; d++) day(s);
    expect(s.pendingChoice?.id).toBe("aegisBinding");
    expect(resolveChoice(s, "aegisBinding", "bind").ok).toBe(true);
    expect(isBound(s)).toBe(true);
    return s;
  };

  it("Act III research is Binding-gated and exotic-fed; the tree hides it before", () => {
    const s = crewUp(eligible(42), 6);
    s.magnate = { sinceDay: 1 };
    // Unbound magnate: the method does not exist yet.
    expect(researchBlocker(s, "anchorRigging")).toContain("bound world");
    expect(startResearch(s, "anchorRigging").ok).toBe(false);
    const record = renderGame(s, "record", null);
    expect(record).not.toContain("Anchor rigging");
    expect(record).not.toContain("The weather keeper");
    const b = bound(43);
    expect(renderGame(b, "record", null)).toContain("Anchor rigging");
    expect(renderGame(b, "record", null)).toContain("The weather keeper");
    // No exotics, no research — never for sale.
    expect(startResearch(b, "anchorRigging").ok).toBe(false);
    b.aegis!.exotics = { voidChitin: 8, riftglass: 8, aetherQuartz: 12 };
    expect(startResearch(b, "anchorRigging").ok).toBe(true);
    expect(exoticOf(b, "voidChitin")).toBe(0);
    for (let d = 0; d < 40 && !hasTech(b, "anchorRigging"); d++) day(b);
    expect(hasTech(b, "anchorRigging")).toBe(true);
    // Aether grid eases scarcity once online.
    expect(startResearch(b, "riftglassOptics").ok).toBe(true);
    for (let d = 0; d < 40 && !hasTech(b, "riftglassOptics"); d++) day(b);
    const priceBefore = salvagePriceMult(b);
    expect(startResearch(b, "aetherGrid").ok).toBe(true);
    for (let d = 0; d < 60 && !hasTech(b, "aetherGrid"); d++) day(b);
    expect(hasTech(b, "aetherGrid")).toBe(true);
    expect(salvagePriceMult(b)).toBeLessThan(priceBefore);
  });

  it("the Anchor Station rises zone by zone, offline-capable, paying demand back", () => {
    const s = bound(44);
    day(s); // first bound day raises the ledger
    expect(s.aegis!.anchor).toBeDefined();
    // Order enforced: nothing hangs from air.
    expect(startAnchorZone(s, "ring").ok).toBe(false);
    expect(startAnchorZone(s, "keel").ok).toBe(false); // no exotics yet
    s.aegis!.exotics = { voidChitin: 20, aetherQuartz: 20, riftglass: 12, bloomsteel: 20 };
    const cashBefore = s.cash;
    expect(startAnchorZone(s, "keel").ok).toBe(true);
    expect(s.cash).toBe(cashBefore - ANCHOR_ZONES.keel.cost[0]);
    expect(exoticOf(s, "voidChitin")).toBe(12);
    expect(startAnchorZone(s, "ring").ok).toBe(false); // one at a time
    // The large process advances while the player is away.
    for (let d = 0; d < 60 && anchorZonesOnline(s) < 1; d++) day(s, true);
    expect(anchorZonesOnline(s)).toBe(1);
    // Keel yields salvage daily (net of decay and upkeep).
    s.aegis!.salvage = 1000;
    const salvageBefore = s.aegis!.salvage;
    day(s);
    expect(s.aegis!.salvage).toBeGreaterThan(salvageBefore - 10);
    // Habitat demand loop: people and housing grow below it.
    s.aegis!.anchor!.zones = { keel: 1, ring: 2, habitat: 3 };
    const popBefore = s.city!.population;
    const housingBefore = s.city!.housing;
    for (let d = 0; d < 10; d++) day(s);
    expect(s.city!.population).toBeGreaterThan(popBefore);
    expect(s.city!.housing).toBeGreaterThan(housingBefore);
    // Pre-Binding, there is no station to raise.
    expect(startAnchorZone(fresh(1), "keel").ok).toBe(false);
  });

  it("resonance storms are forecast, bounded, and never hurt anyone", () => {
    const s = bound(45);
    day(s);
    const workersBefore = s.workers.length;
    s.aegis!.anchor!.drift = 90;
    s.aegis!.anchor!.nextStormDay = Math.floor(s.time / 1440) + 1;
    s.aegis!.anchor!.stormForecast = null;
    day(s);
    expect(s.aegis!.anchor!.stormForecast).not.toBeNull();
    const integrityBefore = s.aegis!.integrity!.halston ?? 80;
    for (let d = 0; d < 12 && (s.aegis!.anchor!.stormsWeathered ?? 0) < 1; d++) day(s);
    expect(s.aegis!.anchor!.stormsWeathered).toBe(1);
    expect(s.aegis!.anchor!.drift!).toBeLessThan(90);
    expect((s.aegis!.integrity!.halston ?? 80)).toBeGreaterThanOrEqual(integrityBefore - 6);
    expect(s.workers).toHaveLength(workersBefore);
    expect(s.aegis!.memorial ?? []).toHaveLength(0);
    // Offline storms land at half stakes.
    s.aegis!.anchor!.stormForecast = { day: Math.floor(s.time / 1440) + 1, strength: 90 };
    s.aegis!.fortifications = {};
    const before2 = s.aegis!.integrity!.halston ?? 80;
    day(s, true);
    day(s, true);
    expect(s.aegis!.anchor!.stormsWeathered).toBe(2);
    expect((s.aegis!.integrity!.halston ?? 80)).toBeGreaterThanOrEqual(before2 - 3);
    expect(s.aegis!.memorial ?? []).toHaveLength(0);
  });

  it("Binding-era challenges bank only in the bound world", () => {
    const s = crewUp(eligible(46), 6);
    s.magnate = { sinceDay: 1 };
    s.aegis = { fracturedDay: 1, sealedTiles: 95 };
    const events = dailyMagnate(s, 100);
    expect(events.some((e) => e.title.includes("weather keeper"))).toBe(false);
    expect(s.magnate!.challenges?.weatherKeeper).toBeUndefined();
    s.aegis.bindingDay = 90;
    const boundEvents = dailyMagnate(s, 101);
    expect(boundEvents.some((e) => e.title.includes("weather keeper"))).toBe(true);
    expect(s.magnate!.challenges?.weatherKeeper).toBe(101);
  });

  it("Binding aftermath beats queue for the four principals; Brent's arc lands", () => {
    const s = bound(47);
    s.story = { seen: {}, queue: [], answered: {} };
    // Nothing queues before its morning.
    dailyStory(s, Math.floor(s.time / 1440) + 1);
    const bindingDay = s.aegis!.bindingDay!;
    for (let d = 0; d < 30; d++) {
      day(s);
      dailyStory(s, Math.floor(s.time / 1440) + 1);
    }
    expect(Math.floor(s.time / 1440) + 1).toBeGreaterThanOrEqual(bindingDay + 24);
    expect(s.story!.queue).toEqual(
      expect.arrayContaining(["bevCalm", "gordBound", "brentLands", "danaAnchor"]),
    );
    const brent = STORY_BEATS.find((b) => b.id === "brentLands")!;
    expect(brent.person).toBe("brent");
    expect(brent.bodyFr.length).toBeGreaterThan(50);
    // Unbound careers never meet these scenes.
    const u = fresh(3);
    u.story = { seen: {}, queue: [], answered: {} };
    dailyStory(u, 500);
    expect(u.story!.queue).not.toContain("brentLands");
  });

  it("Act III save fields round-trip; malformed anchor drops field by field", () => {
    const s = bound(48);
    day(s);
    s.aegis!.exotics = { voidChitin: 20, aetherQuartz: 20 };
    expect(startAnchorZone(s, "keel").ok).toBe(true);
    s.magnate = { sinceDay: 1, tech: { anchorRigging: 50 } };
    const round = deserialize(serialize(s));
    expect(round?.aegis?.anchor?.work?.zone).toBe("keel");
    expect(round?.magnate?.tech?.anchorRigging).toBe(50);
    const bad = JSON.parse(serialize(s));
    bad.aegis.anchor = {
      zones: { keel: 10, moon: 3, ring: "soon" },
      work: { zone: "moon", progress: 1, required: 10, startedDay: 1 },
      drift: 900,
      stormsWeathered: -2,
      stormForecast: { day: "tomorrow", strength: 40 },
    };
    const healed = deserialize(JSON.stringify(bad));
    expect(healed?.aegis?.anchor?.zones?.keel).toBe(10);
    expect((healed?.aegis?.anchor?.zones as Record<string, unknown>)?.moon).toBeUndefined();
    expect(healed?.aegis?.anchor?.zones?.ring).toBeUndefined();
    expect(healed?.aegis?.anchor?.work).toBeNull();
    expect(healed?.aegis?.anchor?.drift).toBe(100);
    expect(healed?.aegis?.anchor?.stormsWeathered).toBeUndefined();
    expect(healed?.aegis?.anchor?.stormForecast).toBeNull();
  });

  it("bound render is bilingual whole; pre-Binding play carries no anchor", () => {
    const s = bound(49);
    day(s);
    const city = renderGame(s, "city", null);
    expect(city).toContain("act3");
    expect(city).toContain("The Anchor Station");
    expect(city).toContain(KEYART_ACT3.slice(0, 60));
    expect(cardCollected(s, "bindingCard")).toBe(true);
    s.prefs = { language: "fr" };
    expect(renderGame(s, "city", null)).toContain("La station d'ancrage");
    expect(missingFrKeys()).toEqual([]);
    expect(CARDS_FR.bindingCard.title.length).toBeGreaterThan(3);
    // Act II, unbound: no anchor ledger is ever written.
    const u = crewUp(eligible(50), 6);
    for (let d = 0; d < 10 && u.pendingChoice?.id !== "aegisTurn"; d++) {
      if (u.pendingChoice) u.pendingChoice = null;
      advance(u, 60 * 24);
    }
    expect(resolveChoice(u, "aegisTurn", "face").ok).toBe(true);
    for (let d = 0; d < 30; d++) day(u);
    expect(u.aegis!.anchor).toBeUndefined();
    expect(renderGame(u, "city", null)).not.toContain("The Anchor Station");
  });
});

/* ---------- v1.44 UX De-clutter (Blueprint §2) ---------- */
describe("v1.44 UX De-clutter — ticker, sub-views, drawers, prose notes", () => {
  it("ticker names the player's task, site and progress under the HUD", () => {
    const s = fresh();
    const p = projectsOf(s)[0];
    const html = renderGame(s, "city", null); // ticker rides every tab
    expect(html).toContain('class="ticker"');
    expect(html).toContain(p.name.split(",")[0]);
    expect(html).toContain('role="progressbar"');
    // One active job: no switcher. Two: 1-tap switch to the other.
    expect(html).not.toContain("ticker-switch");
    const second = { ...p, id: "p-second", name: "Second job, elsewhere" };
    s.projects = [...projectsOf(s), second];
    const two = renderGame(s, "site", null);
    expect(two).toContain("ticker-switch");
    expect(two).toContain('data-action="assign"');
    expect(two).toContain("Second job");
  });

  it("site sub-views group work, yard and books; choice persists in prefs", () => {
    const s = fresh();
    const work = renderGame(s, "site", null);
    expect(work).toContain("Active Work");
    expect(work).toContain('aria-pressed="true"');
    expect(work).not.toContain("<h2>Materials</h2>");
    expect(setSiteView(s, "yard").ok).toBe(true);
    const yard = renderGame(s, "site", null);
    expect(yard).toContain("<h2>Materials</h2>");
    expect(yard).toContain("Iron — equipment fleet"); // fleet with the yard
    setSiteView(s, "books");
    const books = renderGame(s, "site", null);
    expect(books).toContain("<h2>Finances</h2>");
    expect(books).not.toContain("<h2>Materials</h2>");
    expect(setSiteView(s, "moon" as never).ok).toBe(false);
    const round = deserialize(serialize(s))!;
    expect(round.prefs?.siteView).toBe("books");
    // Malformed pref drops to the default face, never the career.
    const raw = JSON.parse(serialize(s));
    raw.prefs.siteView = "attic";
    raw.prefs.crewView = 7;
    const healed = deserialize(JSON.stringify(raw))!;
    expect(healed.prefs?.siteView).toBeUndefined();
    expect(healed.prefs?.crewView).toBeUndefined();
    expect(renderGame(healed, "site", null)).toContain("Active Work");
  });

  it("crew sub-views group roster, policies and away plan; drawers collapse the sheet", () => {
    const s = fresh();
    const roster = renderGame(s, "crew", null);
    expect(roster).toContain("Roster &amp; Tasks");
    expect(roster).toContain("Body &amp; cards");
    expect(roster).not.toContain("While you're away");
    const worker = s.workers[1];
    expect(roster).toContain(`<details data-drawer-worker="${worker.id}">`);
    const open = renderGame(s, "crew", null, { openDrawerWorkerIds: [worker.id] });
    expect(open).toContain(`<details data-drawer-worker="${worker.id}" open>`);
    setCrewView(s, "policies");
    const policies = renderGame(s, "crew", null);
    expect(policies).toContain("Breaks");
    expect(policies).toContain("Labour model");
    expect(policies).toContain("<h2>Hire</h2>");
    setCrewView(s, "away");
    expect(renderGame(s, "crew", null)).toContain("While you're away");
    expect(setCrewView(s, "moon" as never).ok).toBe(false);
    expect(deserialize(serialize(s))!.prefs?.crewView).toBe("away");
  });

  it("completed lots collapse to summary rows; bastion sits under the map", () => {
    const s = fresh();
    s.reputation = 5;
    s.cash = 40000;
    expect(buySubdivision(s).ok).toBe(true);
    const lot = s.subdivision!.lots[0];
    lot.sale = { listedDay: 5, askingPrice: 100000, salePrice: 99000, occupiedDay: 10, family: "Test", familySize: 3 };
    const city = renderGame(s, "city", null);
    expect(city).toContain("lot-summary");
    expect(city).toContain("Lived in — the Test family");
    // The summary row carries no assign buttons for that lot.
    expect(city).not.toContain(`data-lot="${lot.id}"`);
    // Act I: no bastion panel anywhere; map still renders.
    expect(city).not.toContain("Defense Rating");
  });

  it("prose notes dismiss for good and French chrome is complete", () => {
    const s = fresh();
    const life = renderGame(s, "life", null);
    expect(life).toContain("The owner&#39;s draw");
    expect(life).toContain("$3,200 draw / 30 days");
    expect(dismissExplainer(s, "lifeDraw").ok).toBe(true);
    expect(renderGame(s, "life", null)).not.toContain("The owner&#39;s draw");
    expect(helpSeen(deserialize(serialize(s))!, "lifeDraw")).toBe(true);
    s.prefs = { language: "fr" };
    const frSite = renderGame(s, "site", null);
    expect(frSite).toContain("Travail actif");
    expect(frSite).toContain("Cour et commandes");
    expect(frSite).toContain("Livres"); // v1.53 adaptation: Books, no Schedule
    expect(renderGame(s, "crew", null)).toContain("Corps et cartes");
    expect(missingFrKeys()).toEqual([]);
    expect(Object.keys(EXPLAINERS_FR)).toHaveLength(EXPLAINERS.length);
  });
});

/* ---------- v1.45 Drop-Downs & Task Organization ---------- */
describe("v1.45 drop-downs & task organization — folded rows, native pickers", () => {
  const withGig = () => {
    const s = fresh();
    const p = projectsOf(s)[0];
    const gig = {
      ...p,
      id: "p-gig",
      name: "Porch repair, Elm Street",
      town: "halston",
      gig: {
        archetype: "repair" as const,
        scope: ["tape" as const],
        client: "Mrs. Abernathy",
        clientKind: "homeowner" as const,
        urgency: "standard" as const,
        materials: "client" as const,
        x: 2,
        y: 1,
        pay: 900,
        promiseDays: 3,
        promiseDay: dayOf(s.time) + 3,
      },
    };
    s.projects = [p, gig];
    return { s, p, gig };
  };

  it("active jobs fold to compact rows grouped contracts/service; current job opens by default", () => {
    const { s, p, gig } = withGig();
    const html = renderGame(s, "site", null);
    expect(html).toContain("Contracts");
    expect(html).toContain("Service gigs");
    expect(html).toContain(`data-job-row="p:${gig.id}"`);
    expect(html).toContain("Porch repair");
    expect(html).toContain("promise in 3d");
    // Default: the player's current job stands open, the gig folds.
    expect(html).toMatch(new RegExp(`<details class="card job-row phase-[^"]*" data-job-row="p:${p.id}" open>`));
    expect(html).toMatch(new RegExp(`<details class="card job-row phase-[^"]*" data-job-row="p:${gig.id}">`));
    // Explicit view state is honoured verbatim — including empty,
    // which is what survives the 1s redraw once a row is tapped.
    const explicit = renderGame(s, "site", null, { openJobIds: [`p:${gig.id}`] });
    expect(explicit).toContain(`data-job-row="p:${gig.id}" open>`);
    expect(explicit).toContain(`data-job-row="p:${p.id}">`);
    const none = renderGame(s, "site", null, { openJobIds: [] });
    expect(none).not.toContain('data-job-row="p:' + p.id + '" open>');
    expect(none).not.toContain('data-job-row="p:' + gig.id + '" open>');
  });

  it("work spanning both towns groups by town instead", () => {
    const { s, gig } = withGig();
    gig.town = "portsable";
    const html = renderGame(s, "site", null);
    expect(html).toContain("New Halston");
    expect(html).toContain("Port Sable");
    expect(html).not.toContain(">Service gigs<");
  });

  it("subdivision lots fold to rows with grade and crew pickers inside", () => {
    const s = fresh();
    s.reputation = 5;
    s.cash = 40000;
    expect(buySubdivision(s).ok).toBe(true);
    const lot = s.subdivision!.lots[0];
    const city = renderGame(s, "city", null);
    expect(city).toContain(`data-job-row="lot:${lot.id}"`);
    expect(city).toContain("Lot 1");
    expect(city).toContain('data-action="lot-grade"');
    expect(city).toContain('data-action="ground-assign"');
    expect(city).toContain("Add crew…");
    const open = renderGame(s, "city", null, { openJobIds: [`lot:${lot.id}`] });
    expect(open).toContain(`data-job-row="lot:${lot.id}" open>`);
  });

  it("one-of-many button rows stand as native pickers carrying the old actions", () => {
    const { s } = withGig();
    const crewHtml = renderGame(s, "crew", null);
    expect(crewHtml).toContain('<select data-action="task" data-value-field="t"');
    expect(crewHtml).toContain('<select data-action="assign" data-value-field="p"');
    expect(crewHtml).not.toContain('data-action="task" data-w=');
    setSiteView(s, "yard");
    expect(renderGame(s, "site", null)).toContain(
      '<select data-action="order-grade" data-value-field="grade"',
    );
    setSiteView(s, "books");
    const books = renderGame(s, "site", null);
    // v1.53 adaptation: calendar off the page — no pin picker in Books.
    expect(books).not.toContain('data-action="plan-pin"');
    expect(books).not.toContain("Pin to day");
    setCrewView(s, "policies");
    expect(renderGame(s, "crew", null)).toContain(
      '<select data-action="break-policy" data-value-field="id"',
    );
    s.reputation = 2;
    advance(s, 15);
    setPolicyEnabled(s, "standingOrders", true);
    const delegation = renderGame(s, "crew", null);
    expect(delegation).toContain('<select data-action="policy-rule" data-value-field="value"');
    expect(delegation).toContain("Board floor");
    setCrewView(s, "away");
    const away = renderGame(s, "crew", null);
    expect(away).toContain('<select data-action="side-focus" data-value-field="id"');
    expect(away).toContain('<select data-action="offline-assign" data-value-field="id"');
    const record = renderGame(s, "record", null);
    expect(record).toContain('<select data-action="ledger-metric" data-value-field="id"');
    expect(record).toContain('<select data-action="ledger-range" data-value-field="days"');
    expect(record).toContain('<select data-action="pref-text" data-value-field="scale"');
    expect(record).toContain('<select data-action="pref-volume" data-value-field="volume"');
    // Binary choices keep their buttons.
    expect(record).toContain('data-action="pref-contrast"');
    s.heirlooms = { bevTrowel: { earnedDay: 40, workerId: null, condition: 100 } };
    expect(renderGame(s, "record", null)).toContain(
      '<select data-action="heirloom-equip" data-value-field="w"',
    );
  });

  it("picker values render selected and French chrome is complete", () => {
    const s = fresh();
    const worker = s.workers[1];
    worker.task = "tape";
    const html = renderGame(s, "crew", null);
    expect(html).toContain('<option value="tape" selected');
    s.prefs = { language: "fr" };
    const fr = renderGame(s, "crew", null);
    expect(fr).toContain("Tâche —");
    expect(renderGame(s, "site", null)).toContain("Contrats");
    expect(missingFrKeys()).toEqual([]);
  });
});

describe("v1.47 Start Where (melded creation)", () => {
  it("who is names only; where is one place choice, defaults pre-selected", () => {
    const html = renderCreation();
    expect(html).toContain('data-wizard-step="1"');
    expect(html).toContain('data-wizard-step="2" hidden');
    expect(html).toContain('data-wizard-step="3" hidden');
    expect(html).toContain('aria-current="step"');
    expect(html).toContain("Step 1 of 3 — Who");
    // Step 1 carries names only — every other old pick is gone.
    expect(html).toContain('name="playerName"');
    expect(html).toContain('name="companyName"');
    for (const gone of ["background", "founding", "scenario", "difficulty"])
      expect(html).not.toContain(`name="${gone}"`);
    // One radio group decides the play mode: the place.
    expect(html).toContain('name="place" value="halston" checked');
    expect(html.match(/name="place"/g)).toHaveLength(START_PLACES.length);
    expect(html.match(/<form id="create">/g)).toHaveLength(1);
    // Earned, not picked: still no trait/cert menus.
    expect(html).not.toContain('name="trait"');
    expect(html).not.toContain(">Red Seal<");
    expect(html).toContain('class="art-hero"');
    expect(html).toContain('data-action="creation-import"');
    expect(html).toContain('data-action="creation-lang"');
  });

  it("three places stand up front; scenario places fold under More places", () => {
    const where = renderCreation("en", 2);
    expect(where).toContain('data-wizard-step="2" aria-labelledby');
    expect(where).toContain("Start where?");
    for (const name of ["New Halston", "The Field", "The Shop"])
      expect(where).toContain(name);
    // Main places precede the fold; scenario places live inside it.
    const foldAt = where.indexOf("More places — scenario starts");
    expect(foldAt).toBeGreaterThan(where.indexOf("The Shop"));
    expect(where.indexOf("Deep Winter — Career")).toBeGreaterThan(foldAt);
    expect(where).toContain('<details class="more-places">');
    // Terms printed on the card: mode, cash, market, background.
    expect(where).toContain("Labourer start");
    expect(where).toContain("Founding start");
    expect(where).toContain("Owner start");
    expect(where).toContain("36 souls");
    expect(where).toContain("−$8,500");
    expect(where).toContain('data-action="creation-step" data-step="1"');
    expect(where).toContain('data-action="creation-step" data-step="3"');
    // A chosen scenario place keeps the fold open on return.
    const back = renderCreation("en", 2, { ...DEFAULT_CREATION_CHOICES, place: "inTheHole" });
    expect(back).toContain('<details class="more-places" open>');
    expect(back).toContain('name="place" value="inTheHole" checked');
  });

  it("confirm summarizes the place before Start; Back never loses the pick", () => {
    const choices = { playerName: "Jo <b>", companyName: "Jo & Co", place: "field" };
    for (const step of [1, 2, 3]) {
      const html = renderCreation("en", step, choices);
      expect(html).toContain('value="Jo &lt;b&gt;"');
      expect(html).toContain('value="Jo &amp; Co"');
      expect(html).toContain('name="place" value="field" checked');
    }
    const confirm = renderCreation("en", 3, choices);
    expect(confirm).toContain("Step 3 of 3 — Confirm");
    expect(confirm).toContain("Starting place");
    expect(confirm).toContain("The Field");
    expect(confirm).toContain("Founding start");
    expect(confirm).toContain("Fair market");
    expect(confirm).toContain("$400");
    expect(confirm).toContain('type="submit"');
    expect(confirm).toContain("Start work");
    // Scenario terms ride onto the Confirm step.
    expect(
      renderCreation("en", 3, { ...DEFAULT_CREATION_CHOICES, place: "inTheHole" }),
    ).toContain("−$8,500");
  });

  it("every place maps to existing newGame inputs; summary mirrors the start", () => {
    for (const place of START_PLACES) {
      const choices = { playerName: "Jay", companyName: "Northline", place: place.id };
      const opts = creationNewGameOptions(choices);
      const s = newGame({ ...opts, seed: 7 });
      const summary = creationStartSummary(choices);
      expect(summary.cash).toBe(s.cash);
      expect(summary.reputation).toBe(s.reputation);
      expect(summary.difficulty).toBe(s.difficulty);
      expect(s.background).toBe(place.background);
      expect(s.founding).toBe(place.founding);
      if (place.scenario === "career") expect(s.careerStage).toBe("labourer");
      if (place.scenario === "quick") expect(s.careerStage).toBe("owner");
    }
    // The default place is exactly the old tap-through start.
    expect(creationNewGameOptions(DEFAULT_CREATION_CHOICES)).toEqual({
      playerName: "",
      companyName: "",
      background: "family",
      founding: "basement",
      scenarioId: undefined,
      careerStart: true,
      foundingStart: false,
      difficulty: "journeyperson",
    });
    // Unknown places fall back to New Halston, never crash.
    expect(startPlaceById("castle").id).toBe("halston");
  });

  it("French Start Where is complete and the language toggle stays reachable", () => {
    for (const step of [1, 2, 3]) {
      const fr = renderCreation("fr", step);
      expect(fr).toContain('data-action="creation-lang"');
      expect(fr).toContain(`Étape ${step} sur 3`);
    }
    const where = renderCreation("fr", 2);
    expect(where).toContain("Commencer où?");
    expect(where).toContain("Le Champ");
    expect(where).toContain("L'Atelier");
    expect(where).toContain("Plus d'endroits");
    expect(renderCreation("fr", 3)).toContain("Au travail");
    expect(missingFrKeys()).toEqual([]);
  });
});

describe("consult findings (v1.48): cash-in pill, upkeep floor, return report", () => {
  it("offline bastion charges suspend at the credit floor; online land in full", () => {
    const s = fresh(3);
    s.reputation = 0; // credit limit $4,000
    s.aegis = { fracturedDay: 1 };
    s.cash = -3900;
    const suspended = chargeBastion(s, 500, true);
    expect(s.cash).toBe(-4000);
    expect(suspended).toBe(400);
    expect(s.aegis.deferredUpkeep).toBe(400);
    // Online behaviour unchanged: full charge, no suspension.
    chargeBastion(s, 500, false);
    expect(s.cash).toBe(-4500);
    expect(s.aegis.deferredUpkeep).toBe(400);
    // Repayment only online, from positive cash, half at most.
    s.cash = 1000;
    expect(repayDeferredUpkeep(s, true)).toBe(0);
    expect(repayDeferredUpkeep(s, false)).toBe(400);
    expect(s.cash).toBe(600);
    expect(s.aegis.deferredUpkeep).toBe(0);
  });

  it("cash-in pill names next receivable, holdback release and payroll; French complete", () => {
    const s = fresh(5);
    const proj = s.projects![0];
    s.receivables = [
      { label: `${proj.name} progress invoice 2`, amount: 4200, dueAt: s.time + 9 * 1440 },
      { label: `${proj.name} holdback release`, amount: 1100, dueAt: s.time + 50 * 1440 },
    ];
    const html = renderGame(s, "site", null);
    expect(html).toContain("cashin-pill");
    expect(html).toContain("Next cash in");
    expect(html).toContain("Holdback release");
    s.prefs = { ...(s.prefs ?? {}), language: "fr" } as never;
    const fr = renderGame(s, "site", null);
    expect(fr).toContain("Prochain encaissement");
    expect(fr).toContain("Libération de la retenue");
    expect(missingFrKeys()).toEqual([]);
  });

  it("return report itemizes offline intrusions, creep and suspended charges", () => {
    const s = fresh(7);
    s.reputation = 20;
    s.legacyScore = 60;
    s.cash = -39800; // just above the rep-20 credit floor (-$40,000): charges must suspend
    s.workers = s.workers.filter((w) => w.isPlayer);
    s.projects = [];
    s.aegis = {
      fracturedDay: 1,
      integrity: { halston: 80 },
      creep: { halston: [0, 1, 2] },
      fortifications: { halston: { wall: 3, pylon: 3, watch: 3, condition: 90 } },
      forecast: { town: "halston", tier: 2, strength: 999, breachDay: dayOf(s.time) + 1 },
      history: [],
    } as never;
    s.lastSavedReal = 0;
    const summary = catchUpOffline(s, 14 * 1440 * 1000)!;
    expect(summary.report?.aegis).toBeTruthy();
    expect(summary.report!.aegis!.intrusions).toBeGreaterThanOrEqual(1);
    expect(summary.report!.aegis!.lines.join(" ")).toContain("nobody hurt");
    expect(summary.report!.aegis!.deferred).toBeGreaterThan(0);
    const html = renderGame(s, "site", null, { returnReport: summary.report } as never);
    expect(html).toContain("The bastion, while you were away");
  });
});

describe("v1.49 French polish (consult Slice 4)", () => {
  it("FR strings carry no obvious English sentence fragments", () => {
    const englishFragment =
      /\b(the|and|while|you|your|with|that|this|from|will|when|earned|before|after|about|their|then|than|only|also|still|just|like|make|take|keep|good|hard way|on the tools|find your feet)\b/i;
    const offenders = Object.entries(PHRASES)
      .filter(([, fr]) => englishFragment.test(fr))
      .map(([en, fr]) => `${en} -> ${fr}`);
    expect(offenders).toEqual([]);
    for (const key of ["creation.softSub", "creation.hardSub", "creation.weather"] as const) {
      expect(englishFragment.test(t("fr", key))).toBe(false);
    }
    expect(missingFrKeys()).toEqual([]);
  });

  it("terminology is consistent and chips are short", () => {
    expect(PHRASES["Shop class stuck"]).toBe("L'atelier m'est resté");
    expect(PHRASES["Own fault"]).toBe("Votre faute");
    expect(PHRASES["Lean"]).toBe("Frugal");
    expect(PHRASES["Rough-in plumbing"]).toBe("Plomberie brute");
    expect(PHRASES["Working at Heights"]).toBe("Travail en hauteur");
    expect(t("fr", "tab.skills")).toBe("Métiers");
    expect(t("fr", "tab.bids")).toBe("Offres");
    expect(t("fr", "tab.events")).toBe("Journal");
  });
});

describe("v1.50 visual pass (glance-first)", () => {
  it("stat tiles, big actions, status pill glyph+word, glance bar", () => {
    const s = fresh();
    s.receivables = [{ amount: 2100, dueAt: s.time + 3 * 1440, label: "x" }] as never;
    const html = renderGame(s, "site", null);
    expect(html).toContain("stat-tiles");
    expect(html).toContain("Jobs live");
    expect(html).toContain("Crew on");
    expect(html).toContain("+$2.1K");
    expect(html).toContain("big-action");
    expect(html).toContain("status-pill");
    expect(html).toMatch(/[●▲■]/);
    expect(html).toContain("job-glance");
    expect(html).toContain("rep-chip");
  });

  it("FR compact money and tiles wrap-safe labels", () => {
    expect(formatCompactMoneyLang("en", 2100, true)).toBe("+$2.1K");
    expect(formatCompactMoneyLang("fr", 2100, true)).toBe("+2,1 k$");
    expect(formatCompactMoneyLang("fr", 1500000, true)).toBe("+1,5 M$");
    const s = fresh();
    s.receivables = [{ amount: 2100, dueAt: s.time + 1440, label: "x" }] as never;
    s.prefs = { ...(s.prefs ?? {}), language: "fr", siteView: "yard" } as never;
    const fr = renderGame(s, "site", null);
    expect(fr).toContain("+2,1 k$");
    expect(fr).toContain("Chantiers actifs");
    expect(missingFrKeys()).toEqual([]);
  });

  it("gauges, medallion fill, reduced-motion CSS present", async () => {
    const s = fresh();
    expect(renderGame(s, "city", null)).toContain("gauge");
    expect(renderGame(s, "skills", null)).toContain("conic-gradient");
    expect(renderGame(s, "skills", null)).toContain("medallion-fill");
    // @ts-expect-error node types are not a project dependency
    const fs = await import("node:fs");
    const css = fs.readFileSync(new URL("../src/ui/styles.css", import.meta.url), "utf8");
    expect(css).toContain("prefers-reduced-motion");
    expect(css).toContain(".stat-tile");
    expect(css).toContain(".status-pill.ok");
  });
});

describe("v1.51 Material Gains — piece rates & the aggregate pile", () => {
  it("gig cards name the piece rate; haul posting is deterministic", () => {
    const s = fresh();
    const html = renderGame(s, "bids", null);
    expect(html).toContain("Piece rate:");
    expect(html).toContain("/sq ft");
    expect(html).toContain("paid by the piece, client supplies material");
    expect(html).toContain("Town haul contract");
    const a = haulOfferOf(s);
    expect(haulOfferOf(s)).toEqual(a);
    expect(a.loads).toBeGreaterThanOrEqual(4);
    expect(a.payPerLoad).toBeGreaterThanOrEqual(52);
  });

  it("haul contract pays per load, gas per load, one a day", () => {
    const s = fresh();
    s.time = 7 * 60; // shift start
    const offer = haulOfferOf(s);
    expect(acceptHaul(s).ok).toBe(true);
    expect(acceptHaul(s).ok).toBe(false); // already running
    const twin = fresh();
    twin.time = 7 * 60;
    advance(s, 90); // one load lands
    advance(twin, 90); // same wages, no haul
    expect(s.haulJob?.loadsDone).toBe(1);
    expect(s.cash - twin.cash).toBeCloseTo(offer.payPerLoad - 8, 6);
    advance(s, daysToMinutes(2));
    expect(s.haulJob).toBeUndefined(); // finished inside the promise
  });

  it("aggregate orders deliver to the pile and cap at 30 loads", () => {
    const s = fresh();
    s.cash = 20000;
    expect(orderAggregate(s, 10).ok).toBe(true);
    expect(s.cash).toBe(20000 - 420);
    advance(s, daysToMinutes(1));
    expect(aggregatePileOf(s)).toBe(10);
    expect(orderAggregate(s, 25).ok).toBe(true); // clamped to room
    advance(s, daysToMinutes(1));
    expect(aggregatePileOf(s)).toBe(AGGREGATE_PILE_CAP);
    expect(orderAggregate(s, 1).ok).toBe(false); // full
    s.prefs = { ...(s.prefs ?? {}), siteView: "yard" } as never;
    const html = renderGame(s, "site", null);
    expect(html).toContain("Aggregate pile");
  });

  it("pile draw: backfill full value, pour aggregate share only, empty = old bill", () => {
    const s = fresh();
    expect(drawAggregate(s, "backfill", 100)).toBe(0);
    expect(s.aggregateStats).toBeUndefined(); // untouched career, untouched state
    s.aggregateLoads = 10;
    expect(drawAggregate(s, "backfill", 100)).toBe(100); // 2 loads
    expect(aggregatePileOf(s)).toBe(8);
    expect(drawAggregate(s, "pouring", 1000)).toBe(400); // 40% share, 8 loads
    expect(aggregatePileOf(s)).toBe(0);
    expect(s.aggregateStats?.saved).toBe(500);
  });

  it("standing orders count pile + on-order — no double-buying", () => {
    const s = fresh();
    s.reputation = 5;
    s.cash = 40000;
    s.time = 7 * 60;
    expect(buySubdivision(s).ok).toBe(true);
    advance(s, 15); // earn standing orders
    expect(setPolicyEnabled(s, "standingOrders", true).ok).toBe(true);
    expect(setPolicyRule(s, "standingOrders", "aggregateFloor", "8").ok).toBe(true);
    s.aggregateLoads = 8; // pile already at the floor (kept fill, say)
    advance(s, 60);
    expect(s.orders.some((o) => o.kind === "aggregate")).toBe(false);
    s.aggregateLoads = 0;
    advance(s, 15);
    expect(s.orders.some((o) => o.kind === "aggregate")).toBe(true);
  });

  it("keep-fill toggle defaults to selling; FR phrases cover the pile", () => {
    const s = fresh();
    expect(s.keepExcessFill).toBeUndefined();
    expect(setKeepExcessFill(s, true).ok).toBe(true);
    expect(s.keepExcessFill).toBe(true);
    expect(setKeepExcessFill(s, false).ok).toBe(true);
    expect(s.keepExcessFill).toBeUndefined();
    s.aggregateLoads = 5;
    s.prefs = { ...(s.prefs ?? {}), language: "fr", siteView: "yard" } as never;
    const fr = renderGame(s, "site", null);
    expect(fr).toContain("Tas de granulats");
    expect(missingFrKeys()).toEqual([]);
  });
});

describe("v1.52 auto-scheduling — appetite dial, auto-plan, paused decisions", () => {
  const career = (seed = 42) =>
    newGame({ playerName: "Jay", companyName: "Test Co", trait: "safetyMinded", seed, careerStart: true });

  it("the foreman auto-plans held gigs around inspection waits; no work, no calendar", () => {
    const idle = career(3);
    autoPlan(idle);
    expect(idle.calendar).toBeUndefined(); // isolation: nothing held, untouched
    const s = career(9);
    acceptGig(s, s.tenders[0].id);
    autoPlan(s);
    const auto = s.calendar!.pins.filter((pin) => pin.auto);
    expect(auto.length).toBeGreaterThan(0);
    expect(auto.every((pin) => pin.day >= dayOf(s.time))).toBe(true);
    // Cover work never plans before its inspection resolves.
    const p = activeProjects(s)[0];
    p.inspectionDueAt = s.time + daysToMinutes(3);
    p.inspectionKind = "framing";
    autoPlan(s);
    const cover = s.calendar!.pins.filter(
      (pin) => pin.auto && ["insulate", "hangWalls", "hangCeilings", "tape"].includes(pin.task!),
    );
    expect(cover.every((pin) => pin.day >= dayOf(s.time) + 3)).toBe(true);
    const html = renderGame(s, "site", null);
    // v1.53 adaptation: planner card gone, compact dial in Dispatch.
    expect(html).not.toContain("The Calendar");
    expect(html).toContain('data-action="appetite"');
    expect(html).toContain("Steady");
  });

  it("appetite dial: Light holds one site, Loaded stacks and strain collects", () => {
    const s = career(9);
    acceptGig(s, s.tenders[0].id);
    acceptGig(s, s.tenders[0].id);
    const today = dayOf(s.time);
    expect(appetiteOf(s)).toBe("steady"); // absent reads Steady on old saves
    const light = setAppetite(s, "light");
    expect(light.ok).toBe(true);
    const lightSites = new Set(
      s.calendar!.pins.filter((pin) => pin.auto && pin.day === today).map((pin) => pin.projectId),
    );
    expect(lightSites.size).toBeLessThanOrEqual(1);
    const loaded = setAppetite(s, "loaded");
    expect(loaded.ok ? loaded.message : "").toContain("dock");
    const loadedSites = new Set(
      s.calendar!.pins.filter((pin) => pin.auto && pin.day === today).map((pin) => pin.projectId),
    );
    expect(loadedSites.size).toBe(2); // both gigs stacked on one body
    expect(juggleStrain(s).level).toBeGreaterThanOrEqual(1);
    expect(juggleStrain(s).reason).toContain("Loaded appetite");
    // Dial survives a save round-trip; garbage appetite drops.
    const back = deserialize(serialize(s))!;
    expect(appetiteOf(back)).toBe("loaded");
    const raw = JSON.parse(serialize(s));
    raw.calendar.appetite = "ravenous";
    expect(appetiteOf(deserialize(JSON.stringify(raw))!)).toBe("steady");
  });

  it("manual pins override the auto-plan until cleared; auto pins can't be unpinned", () => {
    const s = career(9);
    acceptGig(s, s.tenders[0].id);
    acceptGig(s, s.tenders[0].id);
    autoPlan(s);
    const p = activeProjects(s)[0];
    const task = gigNextTask(p)!;
    const today = dayOf(s.time);
    expect(pinPlan(s, "project", p.id, task, today + 5).ok).toBe(true);
    autoPlan(s);
    const pins = s.calendar!.pins.filter((pin) => pin.projectId === p.id && pin.task === task);
    expect(pins).toHaveLength(1);
    expect(pins[0].auto).toBeUndefined();
    expect(pins[0].day).toBe(today + 5);
    const autoPin = s.calendar!.pins.find((pin) => pin.auto)!;
    expect(unpinPlan(s, autoPin.id).ok).toBe(false);
    expect(unpinPlan(s, pins[0].id).ok).toBe(true);
    autoPlan(s); // override cleared: the foreman plans it again
    expect(s.calendar!.pins.some((pin) => pin.auto && pin.task === task)).toBe(true);
  });

  it("decisions queue behind the open card, promote in order, overflow lapses oldest-first", () => {
    const s = career(9);
    const mk = (id: string) => ({
      id,
      title: `Decision ${id}`,
      body: "Choose.",
      options: [
        { id: "refuse", label: "Refuse" },
        { id: "pay", label: "Pay" },
      ],
    });
    offerChoice(s, mk("bribe"));
    offerChoice(s, mk("dumping"));
    offerChoice(s, mk("shortcut"));
    expect(s.pendingChoice!.id).toBe("bribe");
    expect(s.choiceQueue!.map((c) => c.id)).toEqual(["dumping", "shortcut"]);
    expect(decisionWaiting(s)).toBe(true);
    const html = renderGame(s, "site", null);
    expect(html).toContain("⏸ Clock paused");
    expect(html).toContain("2 more waiting");
    expect(resolveChoice(s, "bribe", "refuse").ok).toBe(true);
    expect(s.pendingChoice!.id).toBe("dumping"); // promoted, clock stays paused
    // Overflow: queue caps at 4, oldest lapses with a log note.
    for (const id of ["a", "b", "c", "d", "e"]) offerChoice(s, mk(id));
    expect(s.choiceQueue).toHaveLength(4);
    expect(s.log.some((l) => l.title === "Decision lapsed")).toBe(true);
    // FR dial labels are concise and complete.
    s.prefs = { ...(s.prefs ?? {}), language: "fr" } as never;
    const fr = renderGame(s, "site", null);
    expect(fr).toContain("Régulier");
    expect(fr).toContain("Horloge en pause");
    expect(missingFrKeys()).toEqual([]);
  });
});

describe("v1.52.1 playtest fixes — live shift payout, insulation scope", () => {
  it("clicking start/end within seconds pays nothing and farms no XP", () => {
    const s = fresh();
    const cash = s.cash;
    const xp = Object.values(s.workers[0].xp).reduce((a, b) => a + b, 0);
    for (let i = 0; i < 5; i++) {
      expect(startLiveShift(s).ok).toBe(true);
      expect(endLiveShift(s).ok).toBe(true);
    }
    expect(s.cash).toBe(cash);
    expect(Object.values(s.workers[0].xp).reduce((a, b) => a + b, 0)).toBe(xp);
  });

  it("a real shift pays the safety objective once; no second paid shift that day", () => {
    const s = fresh();
    expect(startLiveShift(s).ok).toBe(true);
    s.liveShift!.startedAt = s.time - 61; // an hour on site, zero incidents
    const cash = s.cash;
    expect(endLiveShift(s).ok).toBe(true);
    expect(s.cash).toBe(cash + 150);
    expect(endLiveShift(s).ok).toBe(false); // settlement is idempotent
    expect(s.cash).toBe(cash + 150);
    const again = startLiveShift(s);
    expect(again.ok).toBe(false);
    if (!again.ok) expect(!again.ok && again.reason).toMatch(/already.*today|tomorrow/i);
    // The latch survives a save round-trip; tomorrow a new shift opens.
    const back = deserialize(serialize(s))!;
    expect(startLiveShift(back).ok).toBe(false);
    back.time += daysToMinutes(1);
    expect(startLiveShift(back).ok).toBe(true);
  });

  it("objective progress display caps at the target", () => {
    const s = fresh();
    startLiveShift(s);
    const p = projectsOf(s)[0];
    p.framed = p.totalSqFt; // far past the 800 sq ft frame objective
    const html = renderGame(s, "site", null);
    expect(html).toContain("800/800 sq ft");
    expect(html).not.toContain("2,400/800");
  });

  it("insulate is refused with a reason when insulation is not in the gig scope", () => {
    const s = newGame({ playerName: "Jay", companyName: "Test Co", trait: "safetyMinded", seed: 42, careerStart: true });
    // A repair gig: framing/hang/tape — insulation preset complete.
    const tender = s.tenders.find((t) => t.gig && !t.gig.scope.includes("insulation") && t.gig.scope.includes("framing"));
    expect(tender).toBeDefined();
    expect(acceptGig(s, tender!.id).ok).toBe(true);
    const p = activeProjects(s).find((x) => x.gig)!;
    p.framed = p.totalSqFt;
    const player = s.workers[0];
    player.projectId = p.id;
    player.siteId = p.id;
    const blocker = taskBlocker(s, player.id, "insulate");
    expect(blocker).toMatch(/not in this job's scope/i);
    expect(assignTask(s, player.id, "insulate").ok).toBe(false);
    // The picker says why in the label, not just a hover title.
    const html = renderGame(s, "crew", null);
    expect(html).toContain("not in this job");
    // And the project card names the next step instead of silence.
    const site = renderGame(s, "site", null);
    expect(site).toMatch(/No insulation in this scope/);
    expect(missingFrKeys()).toEqual([]);
  });

  it("insulate stays assignable when insulation is in scope, with inspection guidance", () => {
    const s = fresh();
    const p = projectsOf(s)[0];
    p.framed = p.totalSqFt;
    p.insulated = 0;
    p.inspectedFramed = 0;
    p.inspectionDueAt = s.time + 180;
    p.inspectionKind = "framing";
    expect(taskBlocker(s, s.workers[0].id, "insulate")).toBeNull();
    const html = renderGame(s, "site", null);
    expect(html).toMatch(/Insulation waits on the framing inspection/);
  });
});

describe("v1.52.2 QA sweep — smoothness & precision", () => {
  it("a pending decision is answerable from every tab (the clock pauses everywhere)", () => {
    const s = fresh();
    s.pendingChoice = {
      id: "qa", title: "QA DECISION TITLE", body: "Pick.",
      options: [{ id: "a", label: "A" }, { id: "b", label: "B" }],
    };
    for (const tab of ["site", "city", "crew", "skills", "bids", "events", "cards", "record", "life"] as const) {
      expect(renderGame(s, tab, null), tab).toContain("QA DECISION TITLE");
    }
  });

  it("material lead time shown is the lead time applied", () => {
    const s = fresh();
    s.cash = 100000;
    const before = s.time;
    expect(orderMaterials(s, "boards", 10).ok).toBe(true);
    const order = s.orders[s.orders.length - 1];
    expect(order.arrivesAt - before).toBe(Math.round(materialLeadHours(s, "boards") * 60));
    expect(orderMaterials(s, "lumber", 5, { rush: true }).ok).toBe(true);
    const rush = s.orders[s.orders.length - 1];
    expect(rush.arrivesAt - before).toBe(Math.round(materialLeadHours(s, "lumber", true) * 60));
  });

  it("garbage-but-parseable saves are rejected or healed, never accepted broken", () => {
    const s = fresh();
    const raw = JSON.parse(serialize(s)) as Record<string, unknown>;
    expect(deserialize(JSON.stringify({ ...raw, cash: "lots" }))).toBeNull();
    expect(deserialize(JSON.stringify({ ...raw, time: "soon" }))).toBeNull();
    // A choice with no options would pause the clock forever: dropped,
    // and the queue head promoted so a waiting decision always shows.
    const healed = deserialize(JSON.stringify({
      ...raw,
      pendingChoice: { id: "x", title: "Broken", body: "", options: [] },
      choiceQueue: [{ id: "y", title: "Real one", body: "Pick.", options: [{ id: "a", label: "A" }] }],
      aggregateLoads: "many",
    }))!;
    expect(healed.pendingChoice?.id).toBe("y");
    expect(healed.aggregateLoads).toBeUndefined();
  });

  it("queue overflow log says nothing was decided (because nothing was)", () => {
    const s = fresh();
    const mk = (id: string) => ({
      id, title: `Decision ${id}`, body: "Pick.",
      options: [{ id: "pay", label: "Pay $450" }, { id: "no", label: "Refuse" }],
    });
    for (const id of ["a", "b", "c", "d", "e", "f"]) offerChoice(s, mk(id));
    const lapsed = s.log.find((l) => l.title === "Decision lapsed");
    expect(lapsed?.body).toMatch(/nothing was decided/);
    expect(lapsed?.body).not.toMatch(/settled itself/);
  });

  it("return report payments parse the amount, not the label's digits", () => {
    const s = fresh();
    s.receivables.push({ label: "Lot 2 progress invoice (30%)", amount: 5000, dueAt: s.time + 60 });
    s.lastSavedReal = Date.now() - 24 * 3600 * 1000;
    const summary = catchUpOffline(s)!;
    expect(summary.report!.home.payments).toBe(5000);
  });

  it("retirement keeps language and accessibility prefs", () => {
    const s = fresh();
    s.prefs = { language: "fr", textScale: 130, highContrast: true };
    retireCompany(s);
    expect(s.prefs?.language).toBe("fr");
    expect(s.prefs?.textScale).toBe(130);
    expect(s.prefs?.highContrast).toBe(true);
  });


  it("Bev's float: a labourer stranded at home with no gas money still gets to the gig", () => {
    const s = newGame({ playerName: "Jay", companyName: "Test Co", trait: "safetyMinded", seed: 7, careerStart: true });
    s.cash = 0;
    const board = gigBoardOf(s);
    expect(board.length).toBeGreaterThan(0);
    const r = acceptGig(s, board[0].id);
    expect(r.ok).toBe(true);
    expect(r.ok && r.message).toMatch(/Bev covered the \$\d+ of gas/);
    expect(s.cash).toBe(0);
    const player = s.workers.find((w) => w.isPlayer)!;
    expect(player.travel ?? s.travel).toBeTruthy();
  });

  it("training grants the card on completion, and valid cards can't be re-bought early", () => {
    const s = fresh();
    s.cash = 100000;
    const w = s.workers[1] ?? s.workers[0];
    delete w.certs.whmis;
    w.travel = undefined;
    expect(train(s, w.id, "whmis").ok).toBe(true);
    expect(certValid(w, "whmis", s.time)).toBe(false);
    advance(s, 24 * 60);
    expect(certValid(w, "whmis", s.time)).toBe(true);
    const again = train(s, w.id, "whmis");
    expect(again.ok).toBe(false);
    expect(!again.ok && again.reason).toMatch(/renewals open/);
  });

  it("Act III story beats survive export/import (no replay, no re-pay)", () => {
    const s = fresh();
    s.story = { seen: { bevCalm: 10, gordBound: 11 }, answered: { bevCalm: "quiet", brentLands: "shake", danaAnchor: "terms" }, queue: [] };
    const back = deserialize(serialize(s))!;
    expect(back.story?.seen?.bevCalm).toBe(10);
    expect(back.story?.answered?.brentLands).toBe("shake");
    expect(back.story?.answered?.danaAnchor).toBe("terms");
  });

  it("codex cards latch: derived collections never re-lock", () => {
    const s = fresh();
    s.breakPolicy = "strict";
    expect(collectedCardIds(s).has("breakCard")).toBe(true);
    s.breakPolicy = "flexible";
    expect(collectedCardIds(s).has("breakCard")).toBe(true);
  });

  it("auto-plan never plans a gig phase past its promise on Light/Steady", () => {
    const s = newGame({ playerName: "Jay", companyName: "Test Co", trait: "safetyMinded", seed: 11, careerStart: true });
    s.cash = 100000;
    const board = gigBoardOf(s);
    for (const t of board.slice(0, 2)) acceptGig(s, t.id);
    setAppetite(s, "light");
    autoPlan(s);
    for (const pin of s.calendar?.pins ?? []) {
      if (!pin.auto || pin.kind !== "project") continue;
      const proj = projectsOf(s).find((x) => x.id === pin.projectId);
      if (proj?.gig?.promiseDay !== undefined)
        expect(pin.day).toBeLessThanOrEqual(Math.max(dayOf(s.time), proj.gig.promiseDay));
    }
  });

  it("Act II phrases localize inside sentences, not just as whole segments", () => {
    const out = localizeText("Defense Rating stands at 80. Hold the wall — everyone stands.");
    expect(out).not.toContain("Hold the wall");
    expect(missingFrKeys()).toEqual([]);
  });
});

describe("v1.53 calendar off the page — dial stays, plan runs behind the scenes", () => {
  const career = (seed = 42) =>
    newGame({ playerName: "Jay", companyName: "Test Co", trait: "safetyMinded", seed, careerStart: true });

  it("no calendar, week strip, or pin UI on any Site face; appetite dial in Dispatch", () => {
    const s = career(9);
    acceptGig(s, s.tenders[0].id);
    autoPlan(s);
    for (const view of ["work", "yard", "books"] as const) {
      setSiteView(s, view);
      const html = renderGame(s, "site", null);
      expect(html).not.toContain("The Calendar");
      expect(html).not.toContain("week-strip");
      expect(html).not.toContain('data-action="plan-pin"');
      expect(html).not.toContain('data-action="plan-unpin"');
      expect(html).not.toContain("Pin to day");
    }
    setSiteView(s, "work");
    const work = renderGame(s, "site", null);
    expect(work).toContain('data-action="appetite"');
    expect(work).toContain("Light");
    expect(work).toContain("Steady");
    expect(work).toContain("Loaded");
    expect(work).toContain("Buffer is not laziness");
    // Books face is just books now (owner sub-nav label).
    const owner = fresh(9);
    setSiteView(owner, "books");
    const books = renderGame(owner, "site", null);
    expect(books).toContain("Books");
    expect(books).not.toContain("Schedule &amp; Books");
    expect(books).not.toContain("The Calendar");
  });

  it("legacy manual pins in a save are honoured silently; auto-plan still runs", () => {
    const s = career(9);
    acceptGig(s, s.tenders[0].id);
    acceptGig(s, s.tenders[0].id);
    const p = activeProjects(s)[0];
    const task = gigNextTask(p)!;
    const today = dayOf(s.time);
    expect(pinPlan(s, "project", p.id, task, today + 4).ok).toBe(true);
    const back = deserialize(serialize(s))!;
    autoPlan(back);
    const manual = back.calendar!.pins.filter((pin) => !pin.auto);
    expect(manual).toHaveLength(1);
    expect(manual[0].day).toBe(today + 4);
    // No dead UI for the legacy pin, and the dial still turns.
    const html = renderGame(back, "site", null);
    expect(html).not.toContain('data-action="plan-unpin"');
    expect(setAppetite(back, "loaded").ok).toBe(true);
    expect(appetiteOf(back)).toBe("loaded");
    expect(back.calendar!.pins.some((pin) => pin.auto)).toBe(true);
  });

  it("FR dial renders and no French keys are missing", () => {
    const s = career(9);
    acceptGig(s, s.tenders[0].id);
    s.prefs = { ...(s.prefs ?? {}), language: "fr" } as never;
    const fr = renderGame(s, "site", null);
    expect(fr).toContain("Léger");
    expect(fr).toContain("Régulier");
    expect(fr).toContain("Chargé");
    expect(fr).not.toContain("Le calendrier");
    expect(missingFrKeys()).toEqual([]);
  });
});
