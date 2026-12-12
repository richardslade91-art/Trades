import {
  BACKGROUNDS,
  BEV_LINES,
  CARDS,
  CERTS,
  COMMERCIAL_PAYMENT_DAYS,
  COURSES,
  GCS,
  INTERVIEW_QUESTIONS,
  LEGACY_PROJECTS,
  LIVE_TALKS,
  PERSON_INFO,
  RESIDENTIAL_PAYMENT_DAYS,
  ROLE_INFO,
  SCENARIOS,
  SKILLS,
  SPONSORS,
  TASKS,
  TOOL_TIERS,
  TRUCK_TIERS,
  certById,
  gcById,
  sponsorById,
  taskById,
  toolUpgradeCost,
  traitById,
  truckTierDef,
} from "../game/content";
import { HEADERS, KEYART_ACT1, KEYART_ACT2, KEYART_ACT3, PORTRAITS, TOWN_PLATES } from "./art";
import {
  ANCHOR_ZONES,
  ANCHOR_ZONE_ORDER,
  CREEP_CAP,
  EXOTICS,
  EXPEDITIONS,
  FORT_DEFS,
  FORT_UPKEEP_PER_TIER,
  SEAL_COST,
  SOVEREIGN_SEAL_TARGET,
  anchorZoneOnline,
  creepOf,
  creepSpreadPerDay,
  expeditionCrew,
  defenseRating,
  exoticOf,
  expeditionsOf,
  fortCondition,
  fortOf,
  integrityOf,
  isBound,
  isFractured,
  resonantOf,
  resonanceStrength,
  sealRequired,
  toolLevelOf,
  workIn,
} from "../game/aegis";
import type { ExoticId } from "../game/types";
import type { FortKind } from "../game/types";
import { dayOf } from "../game/clock";
import {
  AGGREGATE_LOAD_VALUE,
  AGGREGATE_PILE_CAP,
  AGGREGATE_PIT_PRICE,
  HAUL_GAS_PER_LOAD,
  aggregateOnOrder,
  aggregatePileOf,
  haulOfferOf,
} from "../game/materials";
import { bidWinChance, COR_FEE, courseTuition, expiresInDays, hireCost, materialLeadHours, MG_MAX_ROUNDS, MG_MIN_GAP, redSealBlocker, subBlocker, taskBlocker } from "../game/actions";
import {
  INTERVIEW_GIGS,
  MARGINS,
  OFFICE_OVERHEAD_PER_DAY,
  REGISTER_CASH,
  REGISTER_HOURS,
  UNION_DUES_PER_WORKER_DAY,
  UNION_WAGE_MULT,
  activeCity,
  activeProjects,
  canPayGas,
  contractProjects,
  bodyOf,
  careerStageOf,
  cityOf,
  portCityOf,
  certValid,
  certificationRank,
  creditAvailable,
  creditLimitFor,
  creditUsed,
  economyOf,
  gcRepOf,
  homeOf,
  GIG_ARCHETYPES,
  GIG_ARCHETYPE_LABELS,
  GIG_PHASE_LABELS,
  gigBoardOf,
  gigScopeOf,
  gigSlotCap,
  heldGigs,
  isGigProject,
  juggleStrain,
  labourModelOf,
  ledgerOf,
  legacyOf,
  leaningTrait,
  maxProjects,
  peopleOf,
  personalOf,
  playerLocationOf,
  projectLocation,
  projectsOf,
  riskOf,
  seasonOf,
  servicePostingCap,
  tierOf,
  townOf,
  traitStageOf,
  travelQuoteFor,
  truckOf,
  wordOfMouthLabel,
  wordOfMouthOf,
  workerLocationOf,
  workerProject,
  type NewGameOptions,
} from "../game/state";
import { boardPrice, dugOf, framedOf, gigNextTask, inspectedFramedOf, inspectedHungOf, insulatedOf, lumberPrice, projectCompletion, subBlocksTask } from "../game/sim";
import { roundGrade } from "../game/minigame";
import { levelFromXp, levelProgress, skillLevel, totalLevel } from "../game/skills";
import { isAvailable, isLead, leadCapacity, supervisionReport } from "../game/supervision";
import {
  SIDE_FOCI,
  assignmentOf,
  ensureMegaProjectsAnnounced,
  focusOf,
} from "../game/offline";
import {
  PROJECT_DEFS,
  activeMegaProject,
  allMegaProjects,
  buildableComponent,
  componentLocal,
  componentPct,
  projectTotalPct,
  relevantComponents,
  selfSufficiency,
  tradeActive,
  tradeFigures,
} from "../game/industry";
import {
  ACHIEVEMENTS,
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
  attrOf,
  breakPolicyOf,
  sheetReading,
} from "../game/attributes";
import { difficultyOf, isBiddableTender, playerTraitMods, tenderBlocker } from "../game/state";
import { POLICY_DEFS, delegationOf, policyUnlocked } from "../game/policies";
import {
  CHALLENGES,
  TECH_TREE,
  challengeDone,
  energyScoreOf,
  hasTech,
  isMagnate,
  magnateTerms,
  researchBlocker,
  techDef,
} from "../game/magnate";
import {
  APPETITES,
  APPETITE_INFO,
  PLAN_HORIZON_DAYS,
  appetiteForecast,
  appetiteOf,
  bindingEarned,
  choiceQueueOf,
  pinBufferDays,
  pinLabel,
  pinsOf,
  planBinding,
  planWarnings,
  plannablePhases,
} from "../game/calendar";
import {
  BUILD_ORDER,
  GROUND_ORDER,
  GROUND_TASK_INFO,
  LOT_CARRY_PER_DAY,
  SUBDIVISION_LAND_COST,
  SUBDIVISION_LOTS,
  SUBDIVISION_MIN_REP,
  groundBlocker,
  lotCrew,
  lotCuring,
  lotHasLead,
  lotStageLabel,
  lotTaskDone,
  lotWipValue,
  nextGroundTask,
  taskNeedsLead,
  tradeStageLabel,
  nextSubdivisionLandCost,
} from "../game/groundwork";
import { COMPLETE_CARRY_PER_DAY, askingPriceFor, buildNeeds, logQuality, lotCarryPerDay } from "../game/sales";
import {
  FOUNDERS,
  activeDailyProject,
  currentStreak,
  dailyOf,
  ensureDaily,
  founderById,
  founderShareFor,
} from "../game/founders";
import {
  HOME_VALUE_BY_STAGE,
  PORCH_LINES,
  TOWN_STAGES,
  isFoundingStart,
  nextStageTerms,
  stageDef,
  stageGateOpen,
  stageIndex,
  townStageOf,
} from "../game/founding";
import { GLOSSARY, LEDGER_METRICS, compactOn, explainerById, helpSeen, metricSeries, type LedgerMetric } from "../game/ledger";
import { HEIRLOOMS, HEIRLOOM_MAINTAIN_COST, equippedHeirloom, heirloomRecord, heirloomsEarned } from "../game/heirlooms";
import { scenarioProgress } from "../game/scenarios";
import { codexShelves, collectedCardIds } from "../game/codex";
import { presentedBeat, storyQueueLength } from "../game/story";
import {
  EQUIPMENT,
  EQUIPMENT_FOR_TASK,
  EQUIPMENT_KINDS,
  GRADE_IDS,
  GRADES,
  SPEC_BONUS_RATE,
  breakevenDays,
  conditionLabel,
  gradeAvgLabel,
  gradeAvgOf,
  gradePriceMult,
  pileMixLabel,
  sellValue,
  serviceCost,
  unitsOf,
} from "../game/iron";
import {
  PACKAGE_DEFS,
  PACKAGE_KINDS,
  SUPPLY_DEFS,
  SUPPLY_LEVEL_COSTS,
  SUPPLY_LINES,
  SUPPLY_UPKEEP_PER_LEVEL,
  TOWN_IDS,
  lotPackageBlocker,
  packageQuote,
  projectPackageBlocker,
  supplyFlow,
  supplyLevel,
  townName,
  townSpec,
  townSpecReasons,
} from "../game/supply";
import type { CertId, GameState, HelpId, Language, Lot, LiveObjective, Margin, MaterialGrade, Project, ReturnReport, Role, SkillGroup, SkillId, SubPhase, TaskId, Tender, ToolTier, Worker } from "../game/types";
import { CARDS_FR, EXPLAINERS_FR, GLOSSARY_FR, economyLabel, formatClockLang, formatCompactMoneyLang, formatMoneyLang, formatNumber, langOf, localizeHtml, seasonLabel, t } from "./i18n";
import { notifyPermission } from "./feedback";
import { deriveTownScene, renderTownFlat, renderTownSvg } from "./townView";
import { APP_VERSION, type InstallState } from "./pwa";

export type Tab = "site" | "city" | "crew" | "skills" | "bids" | "events" | "cards" | "record" | "life";

/** View-only state that must survive the full-DOM redraw (v1.12).
 * It deliberately lives outside GameState: none of this is saved,
 * simulated, or allowed to affect balance. */
export interface RenderUiState {
  /** Text currently held in the Record tab's save-code box. */
  saveCode?: string;
  /** Worker ids whose Training disclosure is open on the Crew tab. */
  openTrainingWorkerIds?: Iterable<number>;
  /** Worker ids whose Body & cards drawer is open (v1.44). */
  openDrawerWorkerIds?: Iterable<number>;
  /** Job/lot row keys ("p:<id>" / "lot:<id>") expanded on Site
   * and City (v1.45). Undefined = untouched: the player's
   * current job (and lot) stands open, the rest fold to one
   * compact row each. Once the player taps a row, main.ts holds
   * the explicit set — including empty — so the 1s redraw never
   * reopens or refolds a row under their thumb. */
  openJobIds?: Iterable<string>;
  /** The return report card (v1.15), until dismissed. */
  returnReport?: ReturnReport | null;
  /** Ledger graph view (v1.28): range in days (0 = all) + metric. */
  ledgerRange?: number;
  ledgerMetric?: LedgerMetric;
  /** Material grade selected on the Site tab (v1.29). */
  orderGrade?: MaterialGrade;
  /** In the Pocket (v1.33): install offer state, platform route
   * for manual instructions, and offline-cache readiness. */
  install?: InstallState;
  installIos?: boolean;
  offlineReady?: boolean;
  /** Town map (v1.37): the tile last tapped, named in the caption. */
  townTileId?: string;
}

export const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/* Number compacting (v1.28): one render-scoped flag, set from the
 * save at the top of renderGame. Off = the exact old rendering. */
let compact = false;
/* Open Doors (v1.31): render-scoped language, set from prefs at
 * the top of renderGame/renderCreation. English is the exact old
 * rendering; French formats money/numbers/clock per fr-CA and
 * runs the composed HTML through the phrase table. */
let lang: Language = "en";
const money = (n: number): string => formatMoneyLang(lang, n, compact);
const num = (n: number): string => formatNumber(lang, n, compact);
/** Full figure for tooltips when compacting hides it. */
const fullMoney = (n: number): string => formatMoneyLang(lang, n, false);
/** Localize composed HTML, preserving blocks already rendered in
 * French (settings, explainers, glossary, cards) between markers
 * so terms of art inside them are never re-translated. */
const localize = (html: string): string =>
  lang !== "fr"
    ? html
    : html
        .split(/(<!--keep-->[\s\S]*?<!--\/keep-->)/g)
        .map((part) =>
          part.startsWith("<!--keep-->")
            ? part.replace(/<!--\/?keep-->/g, "")
            : localizeHtml(part),
        )
        .join("");
const keep = (html: string): string => (lang === "fr" ? `<!--keep-->${html}<!--/keep-->` : html);
/** Game clock in the UI language (fr: "Jour 12 · 7 h 30"). */
const clock = (time: number): string => formatClockLang(lang, time, dayOf(time));
const pct = (n: number): string =>
  `${Math.round(Math.min(1, Math.max(0, Number.isFinite(n) ? n : 0)) * 100)}%`;
const bar = (fraction: number, colour = "var(--accent)", height = 6): string =>
  `<div class="bar" aria-hidden="true" style="height:${height}px"><div style="width:${pct(fraction)};background:${colour}"></div></div>`;

/** Glance layer (v1.50, consult-favourable mockup): status is
 * glyph + word + colour, never colour alone; icons always ride
 * with their labels so first-time learners read both. */
const PHASE_ICONS: [RegExp, string][] = [
  [/excavat|dig/i, "⛏️"], [/fram/i, "🔨"], [/insulat/i, "🧣"],
  [/hang|board/i, "🧱"], [/tap/i, "🎨"], [/hvac/i, "🌡️"],
  [/inspect/i, "🔍"], [/fault|fix/i, "🛠️"], [/complete|finish/i, "✓"],
  [/stop/i, "⛔"],
];
const phaseIcon = (label: string): string =>
  PHASE_ICONS.find(([re]) => re.test(label))?.[1] ?? "🏗️";
const phaseSlug = (label: string): string =>
  label.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "") || "work";

function statusPill(state: GameState, p: Project): string {
  let glyph = "●", key = "status.working", cls = "ok";
  if (p.completed) { glyph = "■"; key = "status.complete"; cls = "done"; }
  else if (p.stopWorkUntil > state.time) { glyph = "■"; key = "status.stopped"; cls = "bad"; }
  else if (p.inspectionFaults?.length) { glyph = "▲"; key = "status.faults"; cls = "warn"; }
  else if (p.gig?.promiseDay) {
    const days = p.gig.promiseDay - dayOf(state.time);
    if ((p.gig.penaltyStage ?? 0) > 0 || days < 0) { glyph = "▲"; key = "status.overdue"; cls = "bad"; }
    else if (days === 0) { glyph = "▲"; key = "status.dueToday"; cls = "warn"; }
    else { glyph = "●"; key = "status.onPromise"; cls = "ok"; }
  } else if (p.inspectionDueAt !== undefined) { glyph = "▲"; key = "status.inspection"; cls = "warn"; }
  return `<span class="status-pill ${cls}"><span aria-hidden="true">${glyph}</span> ${t(lang, key as Parameters<typeof t>[1])}</span>`;
}

/** Stat tiles (v1.50): jobs live / crew on / next cash-in —
 * icon + label + big number, FR-compact money, wrapping-safe. */
function statTiles(state: GameState): string {
  const jobs = activeProjects(state).length;
  const crewOn = state.workers.filter((w) => w.task !== "idle" || w.travel || workerProject(state, w)).length;
  const next = [...state.receivables].sort((a, b) => a.dueAt - b.dueAt)[0];
  const cash = next
    ? `${formatCompactMoneyLang(lang, next.amount, true)}<small>${t(lang, "cashin.day")} ${Math.floor(next.dueAt / 1440) + 1}</small>`
    : t(lang, "tiles.none");
  const tile = (icon: string, value: string, label: string): string =>
    `<div class="stat-tile"><span class="tile-icon" aria-hidden="true">${icon}</span><span class="tile-value pixel">${value}</span><span class="tile-label">${label}</span></div>`;
  return `<section class="stat-tiles" aria-label="${t(lang, "glance.label")}">
    ${tile("🏠", String(jobs), t(lang, "tiles.jobs"))}
    ${tile("👷", `${crewOn}/${state.workers.length}`, t(lang, "tiles.crew"))}
    ${tile("💵", cash, t(lang, "tiles.cashIn"))}
  </section>
  <div class="big-actions">
    <button class="primary big-action" data-action="live-start" ${jobs ? "" : "disabled"}>▶ ${t(lang, "action.liveShift")}</button>
    <button class="big-action outline" data-action="tab" data-tab="bids">＋ ${t(lang, "action.newGig")}</button>
  </div>`;
}

/** Town meter as a gauge (v1.50): icon + label, thick bar, %. */
function gauge(icon: string, label: string, frac: number, colour: string): string {
  return `<div class="progress gauge"><span><span aria-hidden="true">${icon}</span> ${label}</span>${bar(frac, colour, 12)}<span>${Math.round(Math.min(1, Math.max(0, frac)) * 100)}%</span></div>`;
}

/** First-encounter explainer (v1.28): an inline note where a later
 * system first appears, dismissed for good, never modal. */
function helpNote(state: GameState, id: HelpId): string {
  if (helpSeen(state, id)) return "";
  const e = lang === "fr" ? EXPLAINERS_FR[id] : explainerById(id);
  return keep(`<aside class="help-note" aria-label="${t(lang, "help.note")}: ${esc(e.title)}">
      <div class="line"><strong>${esc(e.title)}</strong><button class="small" data-action="help-dismiss" data-id="${id}" aria-label="${t(lang, "help.dismiss")} ${esc(e.title)}">${t(lang, "help.gotIt")}</button></div>
      <p class="small">${esc(e.body)}</p>
    </aside>`);
}

/** Sub-view switcher (v1.44): one row of ≥44px buttons, the
 * chosen face persisted in prefs. aria-pressed carries the state
 * in words, never colour alone. */
function subNav(
  action: string,
  label: string,
  options: [string, string][],
  current: string,
): string {
  return `<nav class="subnav" aria-label="${esc(label)}">${options
    .map(
      ([id, text]) =>
        `<button class="task${id === current ? " on" : ""}" data-action="${action}" data-id="${id}" aria-pressed="${id === current}">${id === current ? "✓ " : ""}${esc(text)}</button>`,
    )
    .join("")}</nav>`;
}

/** Drop-down picker (v1.45): a native <select> — the phone's own
 * picker wheel — for one-of-many choices that used to stand as
 * button rows. The chosen value rides back through main.ts's
 * change listener into the same action the buttons fired:
 * `valueField` names the dataset field the value fills (the
 * button's old data-t / data-grade / data-id …), and `data`
 * carries the rest of the button's dataset verbatim. An empty
 * value is a placeholder prompt, never an action. Presentation
 * only: no sim value reads a picker. */
export interface PickerOption {
  value: string;
  label: string;
  disabled?: boolean;
  /** Why this option is closed, named in words (title + suffix
   * is the caller's job; this rides as the tooltip). */
  title?: string;
  className?: string;
}

function dropDown(opts: {
  action: string;
  valueField: string;
  label: string;
  /** Visible label beside the picker; omit when the card already
   * names the choice (the aria-label still carries it). */
  showLabel?: boolean;
  value: string;
  options: PickerOption[];
  data?: Record<string, string>;
  disabled?: boolean;
}): string {
  const data = Object.entries(opts.data ?? {})
    .map(([k, v]) => ` data-${k}="${esc(v)}"`)
    .join("");
  const options = opts.options
    .map(
      (o) =>
        `<option value="${esc(o.value)}"${o.value === opts.value ? " selected" : ""}${o.disabled ? " disabled" : ""}${o.className ? ` class="${esc(o.className)}"` : ""}${o.title ? ` title="${esc(o.title)}"` : ""}>${esc(o.label)}</option>`,
    )
    .join("");
  return `<label class="picker">${opts.showLabel ? `<span class="picker-label">${esc(opts.label)}</span>` : ""}<select data-action="${opts.action}" data-value-field="${opts.valueField}"${data} aria-label="${esc(opts.label)}"${opts.disabled ? " disabled" : ""}>${options}</select></label>`;
}

/** Which job/lot rows stand open (v1.45): the explicit set once
 * the player has tapped a row, else the sensible default — the
 * job the player is standing on, and their lot. */
function openJobs(state: GameState, ui: RenderUiState): Set<string> {
  if (ui.openJobIds !== undefined) return new Set(ui.openJobIds);
  const player = state.workers.find((w) => w.isPlayer);
  const open = new Set<string>();
  const current = player ? workerProject(state, player) : null;
  if (current) open.add(`p:${current.id}`);
  if (player?.lotId) open.add(`lot:${player.lotId}`);
  return open;
}

/** Active Task Ticker (v1.44): one line under the HUD — the
 * player's current task, where, and how far along — with a
 * 1-tap switcher to the other active jobs (owner stage; a
 * labourer still switches gigs by driving, per dispatch).
 * Presentation only: reads state, writes nothing. */
function taskTicker(state: GameState): string {
  const player = state.workers.find((w) => w.isPlayer);
  if (!player) return "";
  const travel = player.travel ?? state.travel;
  let main: string;
  let frac: number | null = null;
  if (travel) {
    main = `${t(lang, "ticker.driving")} ${esc(travel.toLabel)}`;
  } else if (player.lotId && state.subdivision) {
    const lot = state.subdivision.lots.find((l) => l.id === player.lotId);
    const next = lot ? nextGroundTask(lot) : null;
    main = `${esc(taskById(player.task).label)} · Lot ${lot?.number ?? "?"}`;
    if (lot && next) frac = Math.min(1, lot.done[next] / Math.max(1, lot.required[next]));
  } else {
    const project = workerProject(state, player);
    if (project) {
      main = `${esc(taskById(player.task).label)} · ${esc(project.name.split(",")[0])}`;
      frac = projectCompletion(project);
    } else {
      main = player.task === "idle" ? t(lang, "ticker.offTools") : esc(taskById(player.task).label);
    }
  }
  const act = activeProjects(state);
  const current = workerProject(state, player);
  const switcher =
    careerStageOf(state) === "owner" && act.length > 1
      ? `<span class="ticker-switch">${act
          .filter((p) => p !== current)
          .map(
            (p) =>
              `<button class="small" data-action="assign" data-w="${player.id}" data-p="${p.id}" aria-label="${t(lang, "ticker.switch")} ${esc(p.name.split(",")[0])}">⇄ ${esc(p.name.split(",")[0])}</button>`,
          )
          .join("")}</span>`
      : "";
  return `<div class="ticker" aria-label="${t(lang, "ticker.label")}">
      <span class="ticker-main"><span aria-hidden="true">🔨</span> ${main}${frac !== null ? ` · <span class="pixel">${pct(frac)}</span>` : ""}</span>
      ${frac !== null ? `<span class="ticker-bar" role="progressbar" aria-valuenow="${Math.round(frac * 100)}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(main)}">${bar(frac, "var(--accent)", 10)}</span>` : ""}
      ${switcher}
    </div>`;
}

/** Scope at a glance (v1.12): only phases the engine actually runs.
 * Excavation follows the same rule projectFromTender applies —
 * mid/big commercial work digs; residential work and gigs do not.
 * Unbuilt pipeline phases are intentionally not advertised yet. */
function scopeChips(t: Pick<Tender, "kind" | "totalSqFt" | "gig">): string {
  // A gig card shows the scope actually sold (v1.13) — a service
  // call is tape, not a build in miniature.
  const phases = t.gig
    ? t.gig.scope.map((ph) => GIG_PHASE_LABELS[ph])
    : [
        ...(t.kind === "commercial" && t.totalSqFt >= 4500 ? ["Excavation"] : []),
        "Framing",
        "Insulation",
        "Drywall hang",
        "Drywall tape",
      ];
  return `<div class="chips scope-chips" aria-label="Scope: ${phases.join(", ")}"><span class="scope-label">Scope</span>${phases
    .map((phase) => `<span class="chip scope-chip">${phase}</span>`)
    .join("")}</div>`;
}

/** Why a subcontractor stands this task down, if one does (v1.12).
 * subBlocksTask remains the authority; this only names the firm. */
function subTaskBlocker(p: Project | null, task: TaskId): string | null {
  if (!p || !subBlocksTask(p, task)) return null;
  const sub = (p.subs ?? []).find(
    (s) =>
      s.state === "active" &&
      (s.phase === "whole" ||
        (s.phase === "framing" && task === "frameWalls") ||
        (s.phase === "hang" && (task === "hangWalls" || task === "hangCeilings")) ||
        (s.phase === "taping" && task === "tape")),
  );
  return sub
    ? `Subbed out — ${sub.firm} holds this phase`
    : "Subbed out — a subcontractor holds this phase";
}

const TRADE_IDENTITIES: { skill: SkillId; identity: string; tasks: TaskId[] }[] = [
  { skill: "framing", identity: "Framer", tasks: ["frameWalls", "fixFaults"] },
  { skill: "layout", identity: "Layout hand", tasks: ["frameWalls"] },
  { skill: "boardHanging", identity: "Board hanger", tasks: ["hangWalls", "hangCeilings", "fixFaults"] },
  { skill: "taping", identity: "Taper", tasks: ["tape"] },
  { skill: "insulation", identity: "Insulator", tasks: ["insulate"] },
  { skill: "logistics", identity: "Material handler", tasks: ["stockFloors", "excavate"] },
  { skill: "roofing", identity: "Roofer", tasks: ["roofLot"] },
  { skill: "hvac", identity: "HVAC hand", tasks: ["hvacCall", "roughHvacLot", "hvacSetLot"] },
];

/** Specialist identity (v1.12): a clear strongest trade leads the
 * card; a near-tie reads honestly as a general hand. This is
 * legibility only — it never restricts task assignment. */
function specialistOf(w: Worker): { label: string; tasks: TaskId[] } {
  if (w.role === "pm") return { label: "Project manager · coordination specialist", tasks: [] };
  const ranked = TRADE_IDENTITIES.map((trade) => ({ ...trade, level: skillLevel(w, trade.skill) })).sort(
    (a, b) => b.level - a.level,
  );
  const best = ranked[0];
  const second = ranked[1];
  const skillLabel = SKILLS.find((s) => s.id === best.skill)?.label ?? best.skill;
  if (best.level >= 3 && best.level - second.level >= 2) {
    return { label: `${best.identity} · ${skillLabel} Lv ${best.level}`, tasks: best.tasks };
  }
  return {
    label: `General hand · strongest: ${skillLabel} Lv ${best.level}`,
    tasks: [],
  };
}

/** Worker task picker (v1.45): the task button row, folded into
 * one native drop-down. Same options the buttons offered, same
 * closures: a task the worker can't do at all stays off the
 * list, a locked or subbed task stands disabled with its reason
 * in words, specialty is named (never colour alone). The
 * worker's current task always appears, even if it has since
 * closed — the picker must never silently reassign anyone. */
function taskPicker(state: GameState, w: Worker, project: Project | null): string {
  const available = isAvailable(w, state.time);
  const specialist = specialistOf(w);
  const options: PickerOption[] = [];
  for (const task of TASKS) {
    if (["surveyLot", "clearLot", "digLot"].includes(task.id)) continue;
    const blocked = taskBlocker(state, w.id, task.id);
    if (blocked && blocked.includes("can't") && w.task !== task.id) continue;
    const subBlocked = subTaskBlocker(project, task.id);
    const reason = subBlocked ?? blocked;
    const specialty = specialist.tasks.includes(task.id);
    const offTrade =
      !specialty &&
      specialist.tasks.length > 0 &&
      task.id !== "idle" &&
      task.id !== "practice" &&
      task.id !== "stockFloors";
    options.push({
      value: task.id,
      label: `${task.label}${specialty ? ` · ${t(lang, "picker.specialty")}` : ""}${reason ? ` — ${reason}` : ""}`,
      disabled: !!reason,
      title: reason ?? undefined,
      className: specialty ? "specialty" : offTrade ? "off-trade" : undefined,
    });
  }
  if (!options.some((o) => o.value === w.task))
    options.unshift({ value: w.task, label: taskById(w.task).label });
  return dropDown({
    action: "task",
    valueField: "t",
    label: `${t(lang, "picker.task")} — ${w.name}`,
    showLabel: true,
    value: w.task,
    options,
    data: { w: String(w.id) },
    disabled: !available,
  });
}

/* ---------- Original construction-themed SVG artwork ---------- */

const LOGO = `
<svg class="logo-mark" viewBox="0 0 24 24" aria-hidden="true">
  <rect x="1" y="1" width="22" height="22" rx="6" fill="#ff8a1f"/>
  <path d="M6.2 15.2a5.8 5.8 0 0 1 4.3-5.6V8.2a1.5 1.5 0 0 1 3 0v1.4a5.8 5.8 0 0 1 4.3 5.6Z" fill="#14181d"/>
  <rect x="4.4" y="15.2" width="15.2" height="2.4" rx="1.2" fill="#14181d"/>
</svg>`;

const TAB_ICONS: Record<Tab, string> = {
  site: `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
    <path d="M7 21V5"/><path d="M3 5h18"/><path d="M7 5 3 2.8M7 5l4-2.2"/>
    <path d="M18 5v5"/><rect x="15.6" y="10" width="4.8" height="4" fill="currentColor" stroke="none"/>
    <path d="M3 21h18"/>
  </svg>`,
  city: `
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M4 21V8.5L9 5v16Z"/><path d="M11 21V3.8L17 6.5V21Z"/><path d="M17 21v-8.5l3 1.8V21Z"/>
    <g fill="#14181d">
      <rect x="13" y="7" width="2" height="2"/><rect x="13" y="11" width="2" height="2"/><rect x="13" y="15" width="2" height="2"/>
      <rect x="6" y="10" width="1.6" height="1.6"/><rect x="6" y="14" width="1.6" height="1.6"/>
    </g>
  </svg>`,
  crew: `
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M5.2 14.6a6.8 6.8 0 0 1 5-6.5V6.6a1.8 1.8 0 0 1 3.6 0v1.5a6.8 6.8 0 0 1 5 6.5Z"/>
    <rect x="3" y="14.6" width="18" height="2.6" rx="1.3"/>
    <path d="M5 21.5c.6-2.3 3.4-3.6 7-3.6s6.4 1.3 7 3.6Z"/>
  </svg>`,
  skills: `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
    <circle cx="12" cy="9.5" r="5.5"/>
    <path d="m9.3 13.8-1.6 6 4.3-2.4 4.3 2.4-1.6-6" fill="currentColor" stroke="none"/>
  </svg>`,
  bids: `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
    <rect x="4.5" y="3.5" width="15" height="17" rx="1.5"/>
    <path d="M4.5 9h15M4.5 14.5h15M9.5 3.5v17M14.5 3.5v17" stroke-width="0.9" opacity="0.65"/>
    <circle cx="12" cy="11.8" r="2.1" fill="currentColor" stroke="none"/>
  </svg>`,
  events: `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
    <rect x="5.5" y="4" width="13" height="17" rx="2"/>
    <rect x="9" y="2.2" width="6" height="3.4" rx="1.2" fill="currentColor" stroke="none"/>
    <path d="M9 11h6M9 14.5h6M9 18h4" stroke-linecap="round"/>
  </svg>`,
  cards: `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
    <path d="M12 6.2C10 4.4 6.9 3.9 3.8 4.4v13.2c3.1-.5 6.2 0 8.2 1.8 2-1.8 5.1-2.3 8.2-1.8V4.4c-3.1-.5-6.2 0-8.2 1.8Z"/>
    <path d="M12 6.2v13.2" stroke-linecap="round"/>
  </svg>`,
  record: `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
    <rect x="5" y="3.5" width="14" height="17" rx="1.5"/>
    <path d="M8.5 8h7M8.5 11.5h7M8.5 15h4.5" stroke-linecap="round"/>
    <path d="m15.6 17.6 1.4 1.4 2.6-2.8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  life: `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M3.5 11 12 3.8 20.5 11"/><path d="M5.8 9.4V20h12.4V9.4"/>
    <path d="M9.8 20v-5.2h4.4V20"/>
    <rect x="15.6" y="12.2" width="2.4" height="2.4" fill="currentColor" stroke="none"/>
  </svg>`,
};

// Tab banners (v1.11 The Painted Town): the nine watercolour header
// plates from src/ui/art.ts replaced the v0.4 SVG banner scenes here.


// Creation hero (v1.10): the watercolour key art replaced the
// v0.4 SVG banner in this slot — see src/ui/art.ts (Art Bible key art)
// and the Art Bible. The .hero frame styling is unchanged.

/** Start Where (v1.47): creation melded into places. Richard,
 * 2026-12-11: "Too many options... The play mode is now
 * determined by where you choose to start." The wizard's old
 * separate picks — path, background, first dibs, market,
 * scenario — collapse into WHERE cards: each start place
 * bundles its play mode, background lean, first-dibs lean and
 * market character, printed plainly on the card. Three places
 * stand up front; the eight scenario starts fold under "More
 * places" as places/seasons with their terms. No new sim
 * choices: every place maps to existing newGame inputs, and
 * identical inputs produce identical state. Traits and
 * certifications stay earned in play. */
export interface CreationChoices {
  playerName: string;
  companyName: string;
  /** Start place id (see START_PLACES). */
  place: string;
}

export interface StartPlace {
  id: string;
  /** Mode underneath: "career" | "founding" | "quick" | scenario id. */
  scenario: string;
  background: string;
  founding: string;
  difficulty: string;
  /** The three places shown without unfolding. */
  main?: boolean;
}

export const START_PLACES: StartPlace[] = [
  // The default: exactly the old tap-through start (career,
  // family background, basement lean, fair market).
  { id: "halston", scenario: "career", background: "family", founding: "basement", difficulty: "journeyperson", main: true },
  { id: "field", scenario: "founding", background: "shop", founding: "frame", difficulty: "journeyperson", main: true },
  { id: "shop", scenario: "quick", background: "second", founding: "frame", difficulty: "journeyperson", main: true },
  // Scenario places: background melded to each scenario's own
  // default (SCENARIO_BACKGROUNDS), market character part of
  // the place — soft for the slow-season grind, hard where
  // the terms already say so.
  { id: "winterGrind", scenario: "winterGrind", background: "money", founding: "basement", difficulty: "apprentice" },
  { id: "comeback", scenario: "comeback", background: "second", founding: "basement", difficulty: "redseal" },
  { id: "unionShop", scenario: "unionShop", background: "family", founding: "frame", difficulty: "journeyperson" },
  { id: "deepWinterCareer", scenario: "deepWinterCareer", background: "money", founding: "basement", difficulty: "redseal" },
  { id: "deepWinterFounding", scenario: "deepWinterFounding", background: "shop", founding: "frame", difficulty: "redseal" },
  { id: "inTheHole", scenario: "inTheHole", background: "second", founding: "frame", difficulty: "journeyperson" },
  { id: "oneTruckTown", scenario: "oneTruckTown", background: "shop", founding: "basement", difficulty: "journeyperson" },
  { id: "secondGeneration", scenario: "secondGeneration", background: "family", founding: "basement", difficulty: "journeyperson" },
];

export const startPlaceById = (id: string): StartPlace =>
  START_PLACES.find((p) => p.id === id) ?? START_PLACES[0];

export const DEFAULT_CREATION_CHOICES: CreationChoices = {
  playerName: "",
  companyName: "",
  place: "halston",
};

/** The newGame inputs a place melds to — the whole mapping,
 * in one place, so identical places start identical careers. */
export function creationNewGameOptions(choices: CreationChoices): NewGameOptions {
  const place = startPlaceById(choices.place);
  return {
    playerName: choices.playerName.trim(),
    companyName: choices.companyName.trim(),
    background: place.background as NewGameOptions["background"],
    founding: place.founding as NewGameOptions["founding"],
    scenarioId:
      place.scenario === "career" || place.scenario === "quick" || place.scenario === "founding"
        ? undefined
        : place.scenario,
    careerStart: place.scenario === "career" || place.scenario === "founding",
    foundingStart: place.scenario === "founding",
    difficulty: place.difficulty as NewGameOptions["difficulty"],
  };
}

/** The opening position the Confirm step prints. Mirrors
 * newGame's arithmetic for the chosen place: career/founding
 * $400, owner $6,000, scenarios their printed startCash/
 * startRep, the money background's +$300 on top, and a
 * scenario-forced market. */
export function creationStartSummary(choices: CreationChoices): {
  cash: number;
  reputation: number;
  difficulty: string;
} {
  const place = startPlaceById(choices.place);
  const scenario = SCENARIOS.find((s) => s.id === place.scenario);
  const career =
    place.scenario === "career" ||
    place.scenario === "founding" ||
    scenario?.base === "career" ||
    scenario?.base === "founding";
  const cash =
    (scenario ? scenario.startCash : career ? 400 : 6000) +
    (place.background === "money" ? 300 : 0);
  return {
    cash,
    reputation: scenario ? scenario.startRep : 0,
    difficulty: scenario?.difficulty ?? place.difficulty,
  };
}

export function renderCreation(
  language: Language = "en",
  step = 1,
  choices: CreationChoices = DEFAULT_CREATION_CHOICES,
  notice = "",
): string {
  lang = language;
  const current = Math.min(3, Math.max(1, Math.round(step) || 1));
  const chosen = startPlaceById(choices.place);
  const marketLabel = (difficulty: string): string =>
    difficulty === "apprentice"
      ? t(lang, "creation.soft")
      : difficulty === "redseal"
        ? t(lang, "creation.hard")
        : t(lang, "creation.fair");
  const modeLabel = (place: StartPlace): string => {
    const def = SCENARIOS.find((s) => s.id === place.scenario);
    if (def?.base === "founding" || place.scenario === "founding")
      return t(lang, "creation.modeFounding");
    if (def?.base === "career" || place.scenario === "career")
      return t(lang, "creation.modeCareer");
    return t(lang, "creation.modeOwner");
  };
  // One card per place: name, what life there is, and the
  // melded terms in plain words — mode, starting cash, market,
  // and the background lean the place carries.
  // Scenario terms predate Start Where and mention a market
  // selector; the place carries the market now. Reword at
  // display only — the logged terms in state stay untouched,
  // so identical inputs still produce identical careers.
  const displayTerms = (text: string): string =>
    text
      .replace("whatever the selector below says", "that is part of the place")
      .replace("peu importe le sélecteur ci-dessous", "c'est une partie de l'endroit");
  const placeCard = (place: StartPlace): string => {
    const def = SCENARIOS.find((s) => s.id === place.scenario);
    const summary = creationStartSummary({ ...choices, place: place.id });
    const backgroundDef =
      BACKGROUNDS.find((b) => b.id === place.background) ?? BACKGROUNDS[0];
    const name = def
      ? keep(esc(lang === "fr" ? (def.nameFr ?? def.name) : def.name))
      : t(lang, `creation.place.${place.id}` as Parameters<typeof t>[1]);
    const sub = def
      ? keep(esc(lang === "fr" ? (def.descFr ?? def.desc) : def.desc))
      : t(lang, `creation.place.${place.id}Sub` as Parameters<typeof t>[1]);
    const terms = def?.terms
      ? `<small>${keep(esc(displayTerms(lang === "fr" ? (def.termsFr ?? def.terms) : def.terms)))}</small>`
      : "";
    const goal =
      def?.hard
        ? `<small>${t(lang, "creation.hardWintersGoal")}: ${keep(esc(lang === "fr" ? (def.goalLabelFr ?? def.goalLabel) : def.goalLabel))} · +${def.legacyReward ?? 0} ${t(lang, "creation.hardWintersLegacy")}</small>`
        : def
          ? `<small>${t(lang, "creation.hardWintersGoal")}: ${keep(esc(def.goalLabel))}</small>`
          : "";
    return `
    <label class="trait">
      <input type="radio" name="place" value="${place.id}"${chosen.id === place.id ? " checked" : ""} />
      <span><strong>${name}</strong><small>${sub}</small>${terms}${goal}<small>${modeLabel(place)} · ${money(summary.cash)} · ${marketLabel(summary.difficulty)} · ${backgroundDef.label} — ${backgroundDef.bonusLabel}</small></span>
    </label>`;
  };
  const mainPlaces = START_PLACES.filter((p) => p.main).map(placeCard).join("");
  const morePlaces = START_PLACES.filter((p) => !p.main).map(placeCard).join("");
  // Fold stays open when the chosen place lives inside it, so
  // Back never hides the pick.
  const moreOpen = chosen.main ? "" : " open";

  const summary = creationStartSummary(choices);
  const chosenDef = SCENARIOS.find((s) => s.id === chosen.scenario);
  const chosenName = chosenDef
    ? keep(esc(lang === "fr" ? (chosenDef.nameFr ?? chosenDef.name) : chosenDef.name))
    : t(lang, `creation.place.${chosen.id}` as Parameters<typeof t>[1]);
  const summaryRows: [string, string][] = [
    [t(lang, "creation.summaryName"), keep(esc(choices.playerName.trim() || "You"))],
    [
      t(lang, "creation.summaryCompany"),
      keep(esc(choices.companyName.trim() || "Your Drywall Co.")),
    ],
    [t(lang, "creation.summaryPlace"), chosenName],
    [t(lang, "creation.summaryPath"), modeLabel(chosen)],
    [t(lang, "creation.summaryMarket"), marketLabel(summary.difficulty)],
    [t(lang, "creation.summaryCash"), money(summary.cash)],
    [t(lang, "creation.summaryRep"), String(summary.reputation)],
  ];
  const stepNames = [
    t(lang, "creation.stepWho"),
    t(lang, "creation.stepWhere"),
    t(lang, "creation.stepConfirm"),
  ];
  const indicator = `<ol class="wizard-steps" aria-label="${t(lang, "creation.stepWord")} ${current} ${t(lang, "creation.stepOf")} 3">${stepNames
    .map(
      (name, i) =>
        `<li${i + 1 === current ? ' aria-current="step" class="on"' : ""}>${i + 1}. ${name}</li>`,
    )
    .join("")}</ol>`;
  const nav = (back: number | null, next: number | null): string => `
      <div class="row wizard-nav">
        ${back ? `<button type="button" data-action="creation-step" data-step="${back}">← ${t(lang, "creation.back")}</button>` : ""}
        ${next ? `<button type="button" class="primary" data-action="creation-step" data-step="${next}">${t(lang, "creation.next")} →</button>` : ""}
      </div>`;
  const section = (n: number, body: string): string => `
    <section class="wizard-step" data-wizard-step="${n}"${n === current ? "" : " hidden"} aria-labelledby="wizard-heading-${n}">
      <h2 id="wizard-heading-${n}" tabindex="-1">${t(lang, "creation.stepWord")} ${n} ${t(lang, "creation.stepOf")} 3 — ${stepNames[n - 1]}</h2>
      ${body}
    </section>`;

  return localize(`
  <main class="screen creation" lang="${lang === "fr" ? "fr-CA" : "en-CA"}">
    <div class="row" role="group" aria-label="${t(lang, "settings.language")}">
      <button type="button" data-action="creation-lang" data-lang="en" aria-pressed="${lang === "en"}">${t(lang, "settings.english")}</button>
      <button type="button" data-action="creation-lang" data-lang="fr" aria-pressed="${lang === "fr"}">${t(lang, "settings.french")}</button>
    </div>
    <div class="hero"><img class="art-hero" src="${KEYART_ACT1}" alt="${t(lang, "creation.heroAlt")}" /></div>
    <h1 class="pixel">${keep("Trades Idle")}</h1>
    <p class="muted">${t(lang, "creation.tagline")}</p>
    ${indicator}
    <form id="create">
      ${section(
        1,
        `
      <label class="field"><span>${t(lang, "creation.yourName")}</span><input name="playerName" maxlength="24" value="${keep(esc(choices.playerName))}" placeholder="${t(lang, "creation.yourName")}" autocomplete="name" /></label>
      <label class="field"><span>${t(lang, "creation.companyName")}</span><input name="companyName" maxlength="32" value="${keep(esc(choices.companyName))}" placeholder="Northline Drywall" autocomplete="organization" /></label>
      <p class="muted small">${t(lang, "creation.whoSub")}</p>
      ${nav(null, 2)}`,
      )}
      ${section(
        2,
        `
      <p class="muted small">${t(lang, "creation.whereSub")}</p>
      <fieldset><legend>${t(lang, "creation.whereLegend")}</legend>${mainPlaces}</fieldset>
      <details class="more-places"${moreOpen}>
        <summary>${t(lang, "creation.morePlaces")}</summary>
        <p class="muted small">${t(lang, "creation.morePlacesSub")}</p>
        ${morePlaces}
      </details>
      <p class="muted small">${t(lang, "creation.weather")}</p>
      ${nav(1, 3)}`,
      )}
      ${section(
        3,
        `
      <p class="muted small">${t(lang, "creation.confirmSub")}</p>
      <dl class="card wizard-summary">
        ${summaryRows.map(([k, v]) => `<div class="line"><dt>${k}</dt><dd>${v}</dd></div>`).join("")}
      </dl>
      ${chosenDef?.terms ? `<p class="muted small">${keep(esc(displayTerms(lang === "fr" ? (chosenDef.termsFr ?? chosenDef.terms) : chosenDef.terms)))}</p>` : ""}
      <div class="row wizard-nav">
        <button type="button" data-action="creation-step" data-step="2">← ${t(lang, "creation.back")}</button>
        <button class="primary" type="submit">${t(lang, "creation.start")}</button>
      </div>`,
      )}
    </form>
    <section class="card creation-import" data-wizard-step="1"${current === 1 ? "" : " hidden"}>
      <h2>${t(lang, "creation.importTitle")}</h2>
      <p class="muted small">${t(lang, "creation.importSub")}</p>
      ${notice ? `<p class="small" role="alert">${keep(esc(notice))}</p>` : ""}
      <label class="field"><span class="sr-only">${t(lang, "creation.importButton")}</span><textarea id="saveCode" rows="3" placeholder="Save code"></textarea></label>
      <div class="row"><button type="button" data-action="creation-import">${t(lang, "creation.importButton")}</button></div>
    </section>
  </main>`);
}

export function renderGame(state: GameState, tab: Tab, toast: string | null, ui: RenderUiState = {}): string {
  compact = compactOn(state);
  lang = langOf(state.prefs);
  const screenClass = `screen${state.prefs?.highContrast ? " hc" : ""}${state.prefs?.textScale === 115 ? " ts115" : state.prefs?.textScale === 130 ? " ts130" : ""}${isBound(state) ? " act3" : isFractured(state) ? " act2" : ""}`;
  const tabs: [Tab, string][] = [
    ["site", t(lang, "tab.site")],
    ["city", t(lang, "tab.city")],
    ["crew", t(lang, "tab.crew")],
    ["skills", t(lang, "tab.skills")],
    ["bids", t(lang, "tab.bids")],
    ["events", `${t(lang, "tab.events")}${state.log.some((l) => l.kind === "incident" && state.time - l.time < 1440) ? " (!)" : ""}`],
    ["cards", t(lang, "tab.cards")],
    ["record", t(lang, "tab.record")],
    ["life", t(lang, "tab.life")],
  ];
  const header = `
    <header class="top">
      <div class="brand">
        ${LOGO}
        <div class="brand-text">
          <span class="eyebrow">${keep(esc(state.companyName))}</span>
          <h1 class="pixel cash${state.cash < 0 ? " danger" : ""}" title="${fullMoney(state.cash)}">${money(state.cash)}</h1>
        </div>
      </div>
      <div class="chips-row">
        <span class="hchip rep-chip"><span class="muted small">${t(lang, "header.reputation")}</span> <span class="pixel accent">${t(lang, "header.level")} ${state.reputation}</span></span>
        <span class="hchip meta-chip">🔔 ${clock(state.time)}</span>
        <span class="hchip meta-chip">${seasonLabel(lang, seasonOf(state))}</span>
        <span class="hchip"><span class="muted small">${t(lang, "header.economy")}</span> <span class="pixel">${economyLabel(lang, economyOf(state).phase)}</span></span>
        <span class="hchip"><span class="muted small">${t(lang, "header.credit")}</span> <span class="pixel">${money(creditAvailable(state))}</span></span>
        <span class="hchip"><span class="muted small">${t(lang, "header.wordOfMouth")}</span> <span class="pixel">${wordOfMouthOf(state)}</span></span>
      </div>
    </header>
    ${state.liveShift ? "" : taskTicker(state)}
    ${toast ? `<div class="toast" role="status" aria-live="polite">${esc(toast)}</div>` : ""}`;
  // Live Shift (v1.2): the focused view replaces the tab body and
  // nav entirely — top bar stays, everything else is the shift.
  if (state.liveShift) {
    return localize(`
  <div class="${screenClass}" lang="${lang === "fr" ? "fr-CA" : "en-CA"}">
    ${header}
    <main class="content">${ui.returnReport ? returnReportCard(ui.returnReport) : ""}${choiceCard(state)}${storyCard(state)}${liveView(state)}</main>
  </div>`);
  }
  const banner =
    tab === "city"
      ? { title: esc(activeCity(state).name), sub: t(lang, "banner.city.sub") }
      : { title: t(lang, `banner.${tab}.title` as Parameters<typeof t>[1]), sub: t(lang, `banner.${tab}.sub` as Parameters<typeof t>[1]) };
  const body = `
    <section class="banner">
      <img class="tab-header" src="${HEADERS[tab]}" alt="" />
      <div class="banner-text">
        <h2 class="pixel">${banner.title}</h2>
        <p>${banner.sub}</p>
      </div>
    </section>
    ${ui.returnReport ? returnReportCard(ui.returnReport) : ""}
    ${/* v1.52.2 QA: decision/story cards pause the clock on every
         tab, so they must be answerable on every tab — Site already
         carries them in its faces. */ tab === "site" ? "" : choiceCard(state) + storyCard(state)}
    ${tab === "site" ? statTiles(state) + site(state, ui) : tab === "city" ? cityPage(state, ui) : tab === "crew" ? crew(state, ui.openTrainingWorkerIds, ui.openDrawerWorkerIds) : tab === "skills" ? skills(state) : tab === "bids" ? bids(state) : tab === "cards" ? cardsPage(state) : tab === "record" ? recordPage(state, ui.saveCode, ui) : tab === "life" ? lifePage(state) : events(state)}`;
  return localize(`
  <div class="${screenClass}" lang="${lang === "fr" ? "fr-CA" : "en-CA"}">
    ${header}
    <main class="content">${body}</main>
    <nav class="tabs" aria-label="${t(lang, "nav.main")}">
      ${tabs
        .map(
          ([id, label]) => `<button data-action="tab" data-tab="${id}" class="${id === tab ? "active" : ""}"${id === tab ? ' aria-current="page"' : ""}><span class="tab-icon">${TAB_ICONS[id]}</span><span class="tab-label">${label}</span></button>`,
        )
        .join("")}
    </nav>
  </div>`);
}

function site(state: GameState, ui: RenderUiState = {}): string {
  if (careerStageOf(state) === "labourer") return prologueSite(state, ui);
  const act = activeProjects(state);
  const onOrderBoards = state.orders.filter((o) => (o.kind ?? "boards") === "boards").reduce((s, o) => s + o.boards, 0);
  const onOrderLumber = state.orders.filter((o) => o.kind === "lumber").reduce((s, o) => s + o.boards, 0);
  // Material grades (v1.29): the selector prices every order
  // button below; standard is the historical default.
  const grade = ui.orderGrade ?? "standard";
  const price = boardPrice(state) * gradePriceMult(grade, "boards");
  const rushPrice = price * 1.25;
  const lPrice = lumberPrice(state) * gradePriceMult(grade, "lumber");
  const lRushPrice = lPrice * 1.25;
  const premium = state.supplier.premiumStock;
  const gradePicker = dropDown({
    action: "order-grade",
    valueField: "grade",
    label: t(lang, "picker.grade"),
    showLabel: true,
    value: grade,
    options: GRADE_IDS.map((g) => ({
      value: g,
      label: `${GRADES[g].label} · board $${(boardPrice(state) * gradePriceMult(g, "boards")).toFixed(2)} · lumber $${(lumberPrice(state) * gradePriceMult(g, "lumber")).toFixed(2)}`,
    })),
  });
  const mixLine = state.gradePiles
    ? `<p class="muted small">Yard mix — board: ${pileMixLabel(state.gradePiles.boards.yard)} · lumber: ${pileMixLabel(state.gradePiles.lumber.yard)}. Floor mix — board: ${pileMixLabel(state.gradePiles.boards.floor)} · lumber: ${pileMixLabel(state.gradePiles.lumber.floor)}.</p>`
    : "";
  const boardLead = materialLeadHours(state, "boards");
  const lumberLead = materialLeadHours(state, "lumber");
  const leadLine = `<p class="muted small">Standard delivery ≈ ${Math.round(boardLead)}h${lumberLead !== boardLead ? ` · lumber ≈ ${Math.round(lumberLead)}h` : ""} · Rush ≈ ${Math.round(materialLeadHours(state, "boards", true))}h (+25%)</p>`;
  const materials = `
    <section class="card">
      <h2>Materials</h2>
      ${gradePicker}
      <p class="muted small">${esc(GRADES[grade].blurb)}${grade === "premium" ? ` Premium shelf at the yard: ${premium ? `${Math.floor(premium.boards)} boards · ${Math.floor(premium.lumber)} bundles` : "full"} — restocks slowly.` : ""}</p>
      ${mixLine}
      <div class="stats">
        <div><span class="pixel">${Math.floor(state.boardsYard)}</span><small>in the yard</small></div>
        <div><span class="pixel">${Math.floor(state.boardsFloor)}</span><small>on the floor</small></div>
        <div><span class="pixel">${onOrderBoards}</span><small>on order</small></div>
      </div>
      <p class="muted small">5/8" ${grade} board at $${price.toFixed(2)} each · supplier has ${Math.floor(state.supplier.stock)}</p>
      ${leadLine}
      <p class="muted small"><strong>Stock floors</strong> is the yard-to-floor step: deliveries land in the yard first, then a worker assigned to Stock floors in the Crew tab moves board and lumber onto the floor, where framing and hanging can use them.</p>
      <div class="row">
        ${[25, 50, 100].map((n) => `<button data-action="order" data-kind="boards" data-grade="${grade}" data-n="${n}">+${n} (${money(n * price)})</button>`).join("")}
      </div>
      <div class="row">
        ${[25, 50, 100].map((n) => `<button data-action="order" data-kind="boards" data-grade="${grade}" data-rush="1" data-n="${n}">Rush +${n} (${money(n * rushPrice)})</button>`).join("")}
      </div>
      <div class="stats">
        <div><span class="pixel">${Math.floor(state.lumberYard ?? 0)}</span><small>bundles in the yard</small></div>
        <div><span class="pixel">${Math.floor(state.lumberFloor ?? 0)}</span><small>bundles on the floor</small></div>
        <div><span class="pixel">${onOrderLumber}</span><small>bundles on order</small></div>
      </div>
      <p class="muted small">${GRADES[grade].label} lumber bundle (frames 100 sq ft) at $${lPrice.toFixed(2)} each · supplier has ${Math.floor(state.supplier.lumberStock ?? 300)}</p>
      <div class="row">
        ${[5, 10, 20].map((n) => `<button data-action="order" data-kind="lumber" data-grade="${grade}" data-n="${n}">+${n} (${money(n * lPrice)})</button>`).join("")}
      </div>
      <div class="row">
        ${[5, 10, 20].map((n) => `<button data-action="order" data-kind="lumber" data-grade="${grade}" data-rush="1" data-n="${n}">Rush +${n} (${money(n * lRushPrice)})</button>`).join("")}
      </div>
      <h3>Aggregate pile</h3>
      <div class="stats">
        <div><span class="pixel">${aggregatePileOf(state).toFixed(1)}</span><small>loads on the pile</small></div>
        <div><span class="pixel">${aggregateOnOrder(state)}</span><small>loads on order</small></div>
        <div><span class="pixel">${AGGREGATE_PILE_CAP}</span><small>pile cap</small></div>
      </div>
      <p class="muted small">Granular A and washed stone from the pit at $${AGGREGATE_PIT_PRICE}/load. Backfill and pouring draw the pile before they bill — each load replaces $${AGGREGATE_LOAD_VALUE} of fill/concrete billing (the pour's aggregate share only; concrete itself still comes by the truck). An empty pile bills exactly as before.</p>
      ${state.aggregateStats ? `<p class="muted small">Lifetime: ${state.aggregateStats.bought} loads bought · ${state.aggregateStats.kept.toFixed(1)} kept from excavation · ${state.aggregateStats.drawnLoads.toFixed(1)} drawn · ${money(state.aggregateStats.saved)} of billing replaced.</p>` : ""}
      <div class="row">
        ${[2, 5, 10].map((n) => `<button data-action="order-aggregate" data-n="${n}">+${n} loads (${money(n * AGGREGATE_PIT_PRICE)})</button>`).join("")}
      </div>
      <div class="row">
        ${[2, 5, 10].map((n) => `<button data-action="order-aggregate" data-rush="1" data-n="${n}">Rush +${n} (${money(n * AGGREGATE_PIT_PRICE * 1.25)})</button>`).join("")}
      </div>
      <div class="row">
        <button class="task${state.keepExcessFill ? " on" : ""}" data-action="keep-fill" data-value="${state.keepExcessFill ? "0" : "1"}" aria-pressed="${state.keepExcessFill === true}">${state.keepExcessFill ? "✓ " : ""}Keep clean excavation fill as aggregate (instead of selling it)</button>
      </div>
    </section>`;
  const tier = tierOf(state);
  const limit = creditLimitFor(state.reputation);
  const finances = `
    <section class="card">
      <h2>Finances</h2>
      <div class="line"><span>Line of credit limit</span><span>${money(limit)}</span></div>
      <div class="line"><span>Used</span><span>${money(creditUsed(state))}</span></div>
      <div class="line"><span>Available</span><span>${money(creditAvailable(state))}</span></div>
      ${
        labourModelOf(state) === "union"
          ? `<div class="line"><span>Union dues</span><span>$${state.workers.length * UNION_DUES_PER_WORKER_DAY}/day</span></div>`
          : ""
      }
      ${
        tier.minRep >= 5
          ? `<div class="line"><span>Office overhead</span><span>$${OFFICE_OVERHEAD_PER_DAY}/day</span></div>`
          : ""
      }
      ${
        state.cash < 0 && creditAvailable(state) < limit * 0.1
          ? `<p class="danger">✕ Credit nearly exhausted — bankruptcy hits if the line is overrun at day's end.</p>`
          : ""
      }
      <p class="muted small">Interest 0.15%/day on what you use. Your limit grows with reputation.</p>
      ${helpNote(state, "credit")}
    </section>`;
  const receivables = state.receivables.length
    ? `<section class="card"><h2>Money owed to you</h2>${state.receivables
        .map((r) => `<div class="line"><span>${esc(r.label)}</span><span>${money(r.amount)} · day ${Math.floor(r.dueAt / 1440) + 1}</span></div>`)
        .join("")}</section>`
    : "";
  const capacity = `
    <section class="card">
      <p class="muted small">${esc(tier.name)} · Contracts ${contractProjects(state).length}/${maxProjects(state)} · Service gigs ${heldGigs(state).length}/${gigSlotCap(state)} (own lane)${state.bankruptcies ? ` · Bankruptcies: ${state.bankruptcies}` : ""}</p>
    </section>`;
  const scenario = scenarioCard(state);
  const choice = choiceCard(state);
  const story = storyCard(state);
  const live = liveShiftCard(state);
  const cards = jobRows(state, act, ui);
  // UX De-clutter (v1.44): three faces instead of one long stack.
  // Choices and story beats ride every face — a pending decision
  // must never hide behind a sub-view. Fleet also stands on City;
  // here it sits with the yard it serves.
  const view = state.prefs?.siteView ?? "work";
  const nav = subNav(
    "site-view",
    t(lang, "view.site.label"),
    [
      ["work", t(lang, "view.site.work")],
      ["yard", t(lang, "view.site.yard")],
      ["books", t(lang, "view.site.books")],
    ],
    view,
  );
  const urgent = choice + story;
  if (view === "yard") return nav + urgent + materials + fleetPanel(state);
  if (view === "books") return nav + urgent + plannerCard(state) + finances + receivables;
  return nav + live + urgent + scenario + capacity + dispatchCard(state) + cards;
}

/** The Live Shift entry card (v1.2): what it is, what it costs
 * (nothing), and the button. Shown on the Site tab whenever no
 * shift is running. */
function liveShiftCard(state: GameState): string {
  const hasJob = activeProjects(state).length > 0;
  return `
    <section class="card">
      <h2>The Live Shift</h2>
      <p class="muted small">Work one shift in real time — about 32 minutes at 15× clock. A toolbox talk, three objectives, a live event stream, and the taping box: hands-on work is the only way a finish reaches Level 5. Bonuses only — leave any time, lose nothing.</p>
      ${
        hasJob
          ? `<button class="primary" data-action="live-start">Start Live Shift</button>`
          : `<p class="muted small">Win a contract first — a live shift needs a job to stand on.</p>`
      }
    </section>`;
}

/**
 * The Live Shift view (v1.2): replaces the whole tab body while a
 * shift runs. Header with flow, the toolbox talk, the waiting
 * prompt, objectives, the mini-game, compact crew task controls,
 * the project card, and the settle button.
 */
function liveView(state: GameState): string {
  const live = state.liveShift!;
  const p = projectsOf(state).find((x) => x.id === live.projectId) ?? null;
  const head = `
    <section class="card">
      <div class="line"><h2>Live Shift</h2><span class="pixel accent">${clock(state.time)}</span></div>
      <p class="muted small">${p ? esc(p.name) : "Project wrapped up"} · clock ×15 · ends at 15:00, or whenever you say so</p>
      <div class="progress"><span>Flow</span>${bar(live.flow / 100, live.flow >= 50 ? "var(--green)" : "var(--yellow)")}<span>${Math.round(live.flow)}</span></div>
      <p class="muted small">Peak flow ${Math.round(live.flowPeak)}${live.flow >= 50 ? " · crew in flow: field rates ×1.25" : " · flow 50+ lifts field rates ×1.25"}</p>
    </section>`;
  if (!p) {
    return (
      head +
      `
    <section class="card">
      <p>The job's done. Settle the shift and collect what's earned.</p>
      <button class="primary" data-action="live-end">End shift &amp; settle</button>
    </section>`
    );
  }
  const talk = live.talkId
    ? ""
    : `
    <section class="card">
      <h2>Toolbox talk</h2>
      <p class="muted small">Three minutes at the trailer door sets the day's terms. The event stream starts once the talk is given.</p>
      ${LIVE_TALKS.map(
        (t) => `
      <div class="line"><span><strong>${esc(t.label)}</strong><br/><span class="muted small">${esc(t.desc)}</span></span><button data-action="talk" data-id="${t.id}">Give it</button></div>`,
      ).join("")}
    </section>`;
  const prompt = live.prompt
    ? `
    <section class="card choice">
      <h2>${esc(live.prompt.title)}</h2>
      <p>${esc(live.prompt.body)}</p>
      <p class="warn small"><span class="chip">⏸ Clock paused</span> Take your time — no timer while you read.</p>
      <div class="row wrap">
        ${live.prompt.options.map((o) => `<button data-action="live-prompt" data-id="${esc(o.id)}">${esc(o.label)}</button>`).join("")}
      </div>
    </section>`
    : "";
  const objProgress = (o: LiveObjective): string => {
    switch (o.kind) {
      case "frame":
        return `${Math.min(o.target, Math.max(0, Math.round(framedOf(p) - live.snapshot.framed)))}/${o.target} sq ft`;
      case "tape":
        return `${Math.min(o.target, Math.max(0, Math.round(p.taped - live.snapshot.taped)))}/${o.target} sq ft`;
      case "flow":
        return `peak ${Math.min(o.target, Math.round(live.flowPeak))}/${o.target}`;
      case "progress":
        return `${Math.min(15, Math.max(0, Math.round((projectCompletion(p) - live.snapshot.completion) * 100)))}%/15%`;
      case "safe":
        return p.incidents === live.snapshot.incidents ? "holding" : "broken";
      case "inspect":
        return o.done ? "passed" : "waiting";
    }
  };
  const objectives = `
    <section class="card">
      <h2>Shift objectives</h2>
      ${live.objectives.map((o) => `<div class="line"><span>${o.done ? "✓ " : ""}${esc(o.label)}</span><span class="muted small">${objProgress(o)}</span></div>`).join("")}
      <p class="muted small">$150 per objective. All three: +1 reputation with ${esc(p.gcName ?? "the GC")}.</p>
    </section>`;
  const crewRows = state.workers
    .filter((w) => workerProject(state, w) === p)
    .map((w) => {
      if (w.role === "pm")
        return `
      <div class="line"><span><strong>${esc(w.name)}</strong> <span class="muted small">Project manager</span></span><span class="muted small">coordinating (+5%)</span></div>`;
      const available = isAvailable(w, state.time);
      return `
      <div>
        <div class="line"><strong>${esc(w.name)}</strong><span class="muted small">${ROLE_INFO[w.role].label} · fatigue ${Math.round(w.fatigue)}${available ? "" : " · away"}</span></div>
        ${taskPicker(state, w, p)}
      </div>`;
    })
    .join("");
  const crewCard = `
    <section class="card">
      <h2>Crew on this job</h2>
      ${crewRows || `<p class="muted">Nobody assigned to this job.</p>`}
    </section>`;
  return (
    head +
    talk +
    prompt +
    objectives +
    mgPanel(state, p) +
    crewCard +
    projectCard(state, p) +
    `
    <section class="card">
      <button class="primary" data-action="live-end">End shift &amp; settle</button>
      <p class="muted small">Ending early pays the same per objective earned. No streaks, no decay, no penalties — quitting time is quitting time.</p>
    </section>`
  );
}

/** "Run the box": the hands-on taping mini-game panel (v1.2). The
 * marker's sweep is animated by main.ts (rAF, style only); strikes
 * are collected there and scored by playMiniGameRound. */
function mgPanel(state: GameState, p: Project): string {
  const live = state.liveShift!;
  const gap = inspectedHungOf(p) - p.taped;
  if (live.mgRounds >= MG_MAX_ROUNDS) {
    return `
    <section class="card">
      <h2>Run the box</h2>
      <p class="muted small">Box work's done for this shift — three rounds is a day's worth of mud. Best round: ${roundGrade(live.mgBest)}.</p>
    </section>`;
  }
  if (gap < MG_MIN_GAP) {
    return `
    <section class="card">
      <h2>Run the box</h2>
      <p class="muted small">The box comes out when at least ${MG_MIN_GAP} sq ft of inspected board is waiting on tape. Ready now: ${Math.max(0, Math.floor(gap))} sq ft.</p>
    </section>`;
  }
  const left = MG_MAX_ROUNDS - live.mgRounds;
  return `
    <section class="card">
      <h2>Run the box</h2>
      <p class="muted small">Strike as the marker crosses the green — dead centre lays it glass-smooth. Five strikes a round, ${left} round${left === 1 ? "" : "s"} left.${live.mgRounds ? ` Best so far: ${roundGrade(live.mgBest)}.` : ""} A Clean round or better makes this job hands-on — the only route to Finish Level 5.</p>
      <div class="mg-track"><div class="mg-zone"></div><div class="mg-marker" id="mg-marker"></div></div>
      <button class="primary" data-action="mg-strike">Strike</button>
    </section>`;
}

/** A pending integrity choice renders at the top of the Site tab:
 * the situation, and one button per option. Answering is optional —
 * the sim never waits on it. */
function choiceCard(state: GameState): string {
  const c = state.pendingChoice;
  if (!c) return "";
  const waiting = choiceQueueOf(state).length;
  return `
    <section class="card choice">
      <div class="line"><h2>${esc(c.title)}</h2><span class="chip">${t(lang, "choice.paused")}</span></div>
      <p>${esc(c.body)}</p>
      <div class="row wrap">
        ${c.options.map((o) => `<button data-action="choice" data-id="${esc(o.id)}">${esc(o.label)}</button>`).join("")}
      </div>
      ${waiting > 0 ? `<p class="muted small">${waiting} ${t(lang, "choice.waiting")}</p>` : `<p class="muted small">${t(lang, "choice.waiting").split("·")[1]?.trim() ?? ""}</p>`}
    </section>`;
}

/** A story beat (v1.35) renders at the top of the Site tab in
 * the pendingChoice pattern — the scene, the person, one button
 * per answer, and a dismissal whose default outcome is stated.
 * Only the queue's head shows; the rest wait their turn. The
 * scene text is bilingual in story.ts and renders through
 * keep(), like heirlooms. */
function storyCard(state: GameState): string {
  const def = presentedBeat(state);
  if (!def) return "";
  const fr = lang === "fr";
  const person = PERSON_INFO.find((p) => p.id === def.person);
  const waiting = storyQueueLength(state) - 1;
  const defaultLabel = def.options.find((o) => o.id === def.defaultOption);
  return keep(`
    <section class="card choice">
      <div class="line"><h2>${esc(fr ? def.titleFr : def.title)}</h2><span class="muted small">${fr ? "Un moment" : "A moment"}${waiting > 0 ? ` · ${waiting} ${fr ? "en attente" : "more waiting"}` : ""}</span></div>
      ${person ? `<div class="line"><span class="person-id">${PORTRAITS[person.id] ? `<img class="portrait" src="${PORTRAITS[person.id]}" alt="Portrait of ${esc(person.name)}" />` : ""}${esc(person.name)} — ${esc(person.role)}</span></div>` : ""}
      <p>${esc(fr ? def.bodyFr : def.body)}</p>
      <div class="row wrap">
        ${def.options.map((o) => `<button data-action="story-answer" data-id="${def.id}" data-a="${esc(o.id)}">${esc(fr ? o.labelFr : o.label)}</button>`).join("")}
        <button class="small" data-action="story-dismiss" data-id="${def.id}">${fr ? "Plus tard" : "Not now"} — ${esc(fr ? (defaultLabel?.labelFr ?? "") : (defaultLabel?.label ?? ""))}</button>
      </div>
      <p class="muted small"><span class="chip">${fr ? "⏸ Horloge en pause" : "⏸ Clock paused"}</span> ${fr ? "Prenez votre temps. Laisser passer, c'est choisir la réponse par défaut, ci-dessus." : "Take your time. Letting it pass chooses the default answer, shown above."}</p>
    </section>`);
}

/** The labourer prologue's home page: progress toward registration,
 * then whichever door is next — interview, sponsors, or the registry. */
function prologueSite(state: GameState, ui: RenderUiState = {}): string {
  const rec = state.gigRecord ?? { gigs: 0, quality: 0, speed: 0, safety: 0, waste: 0 };
  const hours = state.apprenticeHours ?? 0;
  const avg = (sum: number): number => (rec.gigs ? Math.round(sum / rec.gigs) : 0);
  const day = dayOf(state.time);
  const bev =
    day <= 7
      ? `
    <section class="card">
      <p class="muted small">Bev — taper, 30 years in</p>
      <p>“${esc(BEV_LINES[day - 1])}”</p>
    </section>`
      : "";
  const status = `
    <section class="card">
      <h2>Getting started</h2>
      <div class="line"><span>Gigs completed</span><span class="pixel">${rec.gigs}</span></div>
      ${
        rec.gigs
          ? `<p class="muted small">Your record — quality ${avg(rec.quality)} · speed ${avg(rec.speed)} · safety ${avg(rec.safety)} · waste ${avg(rec.waste)}. This is what the scouts see.</p>`
          : `<p class="muted small">Pick a gig from the Bids tab. Every job is graded on quality, speed, safety and waste.</p>`
      }
      <div class="progress"><span>Hours</span>${bar(hours / REGISTER_HOURS, "var(--yellow)")}<span>${Math.floor(hours)}/${REGISTER_HOURS}</span></div>
      <div class="progress"><span>Savings</span>${bar(state.cash / REGISTER_CASH, "var(--green)")}<span>${money(state.cash)}/${money(REGISTER_CASH)}</span></div>
    </section>`;
  let next = "";
  const iv = state.interview;
  if (!state.sponsorId) {
    if (iv && iv.step >= 0 && iv.step < 3 && iv.qlist) {
      const q = INTERVIEW_QUESTIONS[iv.qlist[iv.step]];
      next = `
    <section class="card">
      <h2>Interview — question ${iv.step + 1} of 3</h2>
      <p>${esc(q.q)}</p>
      <div class="tasks">${q.options.map((o, i) => `<button data-action="interview-answer" data-a="${i}">${esc(o)}</button>`).join("")}</div>
    </section>`;
    } else if (iv && iv.step >= 3 && iv.correct >= 2) {
      next = `
    <section class="card">
      <h2>The sponsors are calling</h2>
      <p class="muted small">You graded ${iv.correct}/3. Each offer bends the career — choose with your eyes open.</p>
      ${SPONSORS.map(
        (s) => `
      <article class="card">
        <div class="line"><strong>${esc(s.name)}</strong><span class="pixel accent">+${money(s.bonus)}</span></div>
        <p class="muted small">${esc(s.desc)}</p>
        <button data-action="sponsor" data-id="${s.id}">Sign with ${esc(s.name)}</button>
      </article>`,
      ).join("")}
    </section>`;
    } else {
      const needed = iv?.retryAt ?? INTERVIEW_GIGS;
      const ready = rec.gigs >= needed;
      next = `
    <section class="card">
      <h2>${iv && iv.step >= 3 ? "The panel wasn't convinced" : "Getting scouted"}</h2>
      <p class="muted small">${iv && iv.step >= 3 ? `You graded ${iv.correct}/3 last time. ` : ""}Sponsors interview workers with ${needed} completed gigs on record${ready ? "." : ` — you have ${rec.gigs}.`}</p>
      <button data-action="interview-start" ${ready ? "" : "disabled"}>Book an interview</button>
    </section>`;
    }
  } else {
    const sp = sponsorById(state.sponsorId);
    const canRegister = hours >= REGISTER_HOURS && state.cash >= REGISTER_CASH;
    next = `
    <section class="card">
      <h2>Register the business</h2>
      <p class="muted small">Backed by ${esc(sp?.name ?? "your sponsor")}. Registration turns gigs into a company: crews, tenders, supplier accounts.</p>
      <p class="muted small">${hours >= REGISTER_HOURS ? "✓" : "✗"} ${REGISTER_HOURS} logged hours (you have ${Math.floor(hours)})<br/>${state.cash >= REGISTER_CASH ? "✓" : "✗"} ${money(REGISTER_CASH)} in the bank (you have ${money(state.cash)})</p>
      <button class="primary" data-action="register" ${canRegister ? "" : "disabled"}>Register the business</button>
    </section>`;
  }
  const act = activeProjects(state);
  const gigCards = jobRows(state, act, ui);
  const noGig = act.length ? "" : `<p class="muted">No gig on the go. The Bids tab is your gig board.</p>`;
  // v1.52: decision cards ride the prologue face too — the
  // clock pauses on them, so they must never hide.
  return bev + choiceCard(state) + storyCard(state) + status + dispatchCard(state) + plannerCard(state) + next + gigCards + noGig;
}

/** The permanent work record: lifetime counters, rival tallies, GC
 * standings, and the history ledger with its three fault stories. */
/**
 * The Life tab (v1.3): the person inside the career — paycheque,
 * truck, body, home. In the prologue the paycheque card collapses to
 * the single-wallet note; the rest of the person already exists.
 */
function lifePage(state: GameState): string {
  const stage = careerStageOf(state);
  const truck = truckOf(state);
  const truckDef = truckTierDef(truck.tier);
  const wear = bodyOf(state);
  const home = homeOf(state);
  const funds = stage === "owner" ? personalOf(state).cash : state.cash;
  const down = state.truckDownUntil !== undefined && state.truckDownUntil > state.time;
  const wearLabel = wear < 25 ? "Fresh" : wear < 50 ? "Worn" : wear < 75 ? "Aching" : "Wrecked";
  const homeLabel = home >= 65 ? "Supported" : home >= 45 ? "Holding up" : home > 30 ? "Thin" : "Strained";
  const today = dayOf(state.time);
  const physioReady = state.lastPhysioDay === undefined || today - state.lastPhysioDay >= 7;

  const paycheque =
    stage === "owner"
      ? (() => {
          const personal = personalOf(state);
          const lifestyleBtn = (tier: string, label: string, note: string): string =>
            `<button class="task ${personal.lifestyle === tier ? "on" : ""}" data-action="lifestyle" data-id="${tier}"><span>${label}</span><small>${note}</small></button>`;
          return `
    <section class="card">
      <h2>Your paycheque</h2>
      <div class="line"><span>Personal cash</span><span class="pixel ${personal.cash < 0 ? "danger" : ""}">${money(personal.cash)}</span></div>
      <p class="muted small">$3,200 draw / 30 days · rent $1,100 · food $550${truck.tier > 0 ? " · truck upkeep $60" : ""}</p>
      ${helpNote(state, "lifeDraw")}
      <div class="tasks">
        ${lifestyleBtn("lean", "Lean", "$0/mo · locks against creep")}
        ${lifestyleBtn("standard", "Standard", "$350/mo")}
        ${lifestyleBtn("creep", "Living large", "$1,100/mo")}
      </div>
      ${personal.leanLock ? `<p class="muted small">Lean is locked in — success can't creep what you've bolted down.</p>` : ""}
      ${state.lastBudgetNote ? `<p class="muted small">Last budget — ${esc(state.lastBudgetNote)}</p>` : ""}
    </section>`;
        })()
      : `
    <section class="card">
      <h2>Your money</h2>
      <p class="muted small">One wallet for now: gig money is your money (${money(state.cash)} in hand). Once the business is registered, the company starts paying you a monthly draw and the bills split out — that's when this page gets interesting.</p>
    </section>`;

  const buyButtons = TRUCK_TIERS.filter((t) => t.tier > truck.tier)
    .map(
      (t) =>
        `<button data-action="truck" data-id="${t.tier}" ${funds < t.price ? "disabled" : ""}>${t.name} — ${money(t.price)}</button>`,
    )
    .join("");
  const truckCard = `
    <section class="card">
      <h2>Truck</h2>
      <div class="line"><span>${truckDef.name}</span><span class="muted small">${truck.tier === 0 ? "Borrowing rides; the commute grinds" : `condition ${Math.round(truck.condition)}%`}</span></div>
      ${truck.tier > 0 ? `<div class="progress"><span>Condition</span>${bar(truck.condition / 100, truck.condition < 35 ? "#e0483e" : "#3e7cb1")}<span>${Math.round(truck.condition)}%</span></div>` : ""}
      ${down ? `<p class="small" style="color:#e0483e">In the shop until ${clock(state.truckDownUntil!)} — you're at ×0.8 until it's back.</p>` : ""}
      ${helpNote(state, "lifeTruck")}
      ${buyButtons ? `<div class="row wrap">${buyButtons}</div>` : ""}
      ${truck.tier > 0 && (truck.condition < 90 || down) ? `<div class="row"><button data-action="maintain" ${funds < 180 ? "disabled" : ""}>Maintenance — $180 (condition to 100%)</button></div>` : ""}
    </section>`;

  const bodyCard = `
    <section class="card">
      <h2>Your body</h2>
      <div class="progress"><span>Wear</span>${bar(wear / 100, wear >= 80 ? "#e0483e" : wear >= 60 ? "#e8a33d" : "#58b368")}<span>${Math.round(wear)}% · ${wearLabel}</span></div>
      <p class="muted small">+0.55/day on the tools · −2/day off · ×0.9 at 60 · ×0.8 at 80</p>
      ${helpNote(state, "lifeBody")}
      <div class="row"><button data-action="physio" ${!physioReady || funds < 90 || wear <= 0 ? "disabled" : ""}>Physio — $90 (wear −16)${physioReady ? "" : ` · from day ${state.lastPhysioDay! + 7}`}</button></div>
    </section>`;

  const homeCard = `
    <section class="card">
      <h2>Home front</h2>
      <div class="progress"><span>Balance</span>${bar(home / 100, home <= 30 ? "#e0483e" : home >= 65 ? "#58b368" : "#e8a33d")}<span>${Math.round(home)}% · ${homeLabel}</span></div>
      <p class="muted small">−1.6/worked day · +5/day off · XP ×1.05 at 65+ · ×0.92 at 30 or under</p>
      ${helpNote(state, "lifeHome")}
    </section>`;

  // Night school (v1.4): the active course's progress, or the
  // catalogue. Tuition is a company expense in the owner stage
  // (credit counts); in the prologue it's the single wallet.
  const courseFunds = stage === "owner" ? state.cash + creditAvailable(state) : state.cash;
  const schoolCard = state.course
    ? (() => {
        const course = COURSES.find((c) => c.id === state.course!.id);
        const total = course?.days ?? state.course.daysLeft;
        const done = Math.max(0, total - state.course.daysLeft);
        return `
    <section class="card">
      <h2>Night school</h2>
      <div class="line"><span>${esc(course?.name ?? "Course in progress")}</span><span class="muted small">${done} of ${total} evenings</span></div>
      <div class="progress"><span>Progress</span>${bar(total > 0 ? done / total : 0, "var(--blue)")}<span>${total > 0 ? Math.round((done / total) * 100) : 0}%</span></div>
      <p class="muted small">Evenings in a classroom while the body keeps the day's wear a little longer (+0.2 a day). The skills land when the course completes.</p>
    </section>`;
      })()
    : `
    <section class="card">
      <h2>Night school</h2>
      <p class="muted small">Evening courses for the person holding the tools — the skills the tools alone don't teach. One at a time; tuition rises 25% with each repeat.</p>
      ${COURSES.map((c) => {
        const tuition = courseTuition(state, c);
        const repeats = state.courseRepeats?.[c.id] ?? 0;
        return `<div class="line"><span>${esc(c.name)}${c.note ? ` <span class="chip warn">⚠ ${esc(c.note)}</span>` : ""}<br><small class="muted">${c.days} evenings${repeats ? ` · taken ${repeats}×` : ""}</small></span><button data-action="course" data-id="${c.id}" ${courseFunds < tuition ? "disabled" : ""}>Enrol — ${money(tuition)}</button></div>`;
      }).join("")}
    </section>`;

  // COR (v1.4): only a company can hold it, so the card only
  // exists in the owner stage.
  const corCard =
    stage === "owner"
      ? `
    <section class="card">
      <h2>COR certification</h2>
      ${
        state.corCertified
          ? `<p>COR certified — the big GCs take your calls now. True North and Harbourline's largest tenders (15,000+ sq ft) are open to your bids, and the shortlist there is short: your win chance on gated work runs +4%.</p>`
          : state.corAudit
            ? `<p class="muted small">Application under audit — ${state.corAudit.daysLeft} day${state.corAudit.daysLeft === 1 ? "" : "s"} to go. The auditors are in the paperwork and on the sites.</p>`
            : `<p class="muted small">An audit-based safety certification. True North and Harbourline only open their biggest tenders (15,000+ sq ft commercial) to COR firms. Applying needs player Safety level 8 — or the Safety Leadership course — and a safety record that can survive scrutiny.</p>
      <div class="row"><button data-action="cor">Apply for COR — ${money(COR_FEE)}</button></div>`
      }
    </section>`
      : "";

  // Live within it (v1.24): home sits in the town, and the porch
  // reads its stage. The house appreciates because the town did.
  const townStage = townStageOf(state);
  const porchCard = `
    <section class="card">
      <h2>Home in ${esc(activeCity(state).name)}</h2>
      <div class="line"><span>${esc(stageDef(townStage).name)} stage</span><span class="muted small">home worth about ${money(HOME_VALUE_BY_STAGE[townStage])}</span></div>
      <p class="muted small">${esc(PORCH_LINES[townStage])}</p>
    </section>`;

  return porchCard + paycheque + truckCard + bodyCard + homeCard + schoolCard + corCard;
}

/** Trajectory (v1.28): the career as a line, not a count. Inline
 * SVG area chart over the day-end snapshot ring; metric and range
 * are view state, current vs peak annotated, phone-legible. */
function trajectoryCard(state: GameState, ui: RenderUiState): string {
  const books = state.books;
  const snaps = books?.snapshots ?? [];
  const range = ui.ledgerRange ?? 90;
  const metric = ui.ledgerMetric ?? "cash";
  const def = LEDGER_METRICS.find((m) => m.id === metric) ?? LEDGER_METRICS[0];
  const fmtVal = (v: number): string => (def.money ? money(v) : num(v));
  const windowed = range > 0 ? snaps.slice(-range) : snaps;
  const series = metricSeries(windowed, metric);
  const metricPicker = dropDown({
    action: "ledger-metric",
    valueField: "id",
    label: t(lang, "picker.metric"),
    showLabel: true,
    value: metric,
    options: LEDGER_METRICS.map((m) => ({ value: m.id, label: m.label })),
  });
  const rangePicker = dropDown({
    action: "ledger-range",
    valueField: "days",
    label: t(lang, "picker.range"),
    showLabel: true,
    value: String(range),
    options: [
      { value: "30", label: "30 days" },
      { value: "90", label: "90 days" },
      { value: "0", label: "All" },
    ],
  });
  let chart: string;
  if (series.length < 2) {
    chart = `<p class="muted small">${snaps.length
      ? `One day-end reading so far (day ${snaps[0].day}). The line draws itself from tomorrow's rollover.`
      : `No readings yet — recording begins at tonight's day rollover${books ? ` (since day ${books.sinceDay})` : ""}. Old careers start honestly from here; nothing is back-invented.`}</p>`;
  } else {
    const W = 320, H = 96, PAD = 6;
    const values = series.map((pt) => pt.value);
    const peak = Math.max(...values);
    const trough = Math.min(...values);
    const span = peak - trough || 1;
    const x = (i: number): number => PAD + (i / (series.length - 1)) * (W - PAD * 2);
    const y = (v: number): number => H - PAD - ((v - trough) / span) * (H - PAD * 2);
    const line = series.map((pt, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(pt.value).toFixed(1)}`).join(" ");
    const area = `${line} L${x(series.length - 1).toFixed(1)},${H - PAD} L${x(0).toFixed(1)},${H - PAD} Z`;
    const current = values[values.length - 1];
    const peakDay = series[values.indexOf(peak)].day;
    chart = `
      <svg class="ledger-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(def.label)} from day ${series[0].day} to day ${series[series.length - 1].day}: now ${esc(fmtVal(current))}, peak ${esc(fmtVal(peak))} on day ${peakDay}">
        <path d="${area}" class="ledger-area"></path>
        <path d="${line}" class="ledger-line" fill="none"></path>
        <circle cx="${x(series.length - 1).toFixed(1)}" cy="${y(current).toFixed(1)}" r="3" class="ledger-dot"></circle>
      </svg>
      <div class="line"><span>Now · day ${series[series.length - 1].day}</span><span class="pixel" title="${def.money ? fullMoney(current) : Math.round(current).toLocaleString()}">${fmtVal(current)}</span></div>
      <div class="line"><span>Peak · day ${peakDay}</span><span class="pixel" title="${def.money ? fullMoney(peak) : Math.round(peak).toLocaleString()}">${fmtVal(peak)}</span></div>
      <p class="muted small">Day-end readings${books ? `, recording since day ${books.sinceDay}` : ""} · ${snaps.length} day${snaps.length === 1 ? "" : "s"} in the ring${range > 0 && snaps.length > range ? `, showing the last ${range}` : ""}.</p>`;
  }
  return `
    <section class="card">
      <h2>Trajectory</h2>
      <div class="picker-row">${metricPicker}${rangePicker}</div>
      ${chart}
      <div class="line"><span>Compact numbers (K/M/B)</span><button class="small" data-action="compact-toggle" data-value="${compact ? "0" : "1"}" aria-pressed="${compact}">${compact ? "On — full numbers" : "Off — compact them"}</button></div>
      <p class="muted small">Compacting only changes how big numbers read — $12.4K instead of $12,400 — never what they are. Full figures stay in tooltips.</p>
    </section>`;
}

/** Open Doors (v1.31): language + accessibility settings, on the
 * Record tab beside the other presentation toggles. Every control
 * is a real button with aria-pressed; status never rides on
 * colour alone anywhere these settings apply. */
function settingsCard(state: GameState, ui: RenderUiState = {}): string {
  const scale = state.prefs?.textScale ?? 100;
  const hc = state.prefs?.highContrast === true;
  // Site Sounds (v1.32): all off by default. Permission is read,
  // never requested, here — asking happens only in the toggle's
  // click handler in main.ts.
  const sound = state.prefs?.sound === true;
  const volume = state.prefs?.soundVolume ?? 50;
  const haptics = state.prefs?.haptics === true;
  const notifications = state.prefs?.notifications === true;
  const permission = notifyPermission();
  const permissionNote =
    permission === "granted"
      ? t(lang, "settings.notifyGranted")
      : permission === "denied"
        ? t(lang, "settings.notifyDenied")
        : permission === "unsupported"
          ? t(lang, "settings.notifyUnsupported")
          : t(lang, "settings.notifyDefault");
  const btn = (action: string, data: string, pressed: boolean, label: string): string =>
    `<button class="task${pressed ? " on" : ""}" data-action="${action}" ${data} aria-pressed="${pressed}">${pressed ? "✓ " : ""}${label}</button>`;
  return keep(`
    <section class="card">
      <h2>${t(lang, "settings.title")}</h2>
      <div class="line"><span>${t(lang, "settings.language")}</span><span class="tasks" role="group" aria-label="${t(lang, "settings.language")}">
        ${btn("pref-lang", 'data-lang="en"', lang === "en", t(lang, "settings.english"))}
        ${btn("pref-lang", 'data-lang="fr"', lang === "fr", t(lang, "settings.french"))}
      </span></div>
      <div class="line"><span>${t(lang, "settings.textSize")}</span>${dropDown({
        action: "pref-text",
        valueField: "scale",
        label: t(lang, "settings.textSize"),
        value: String(scale),
        options: ([100, 115, 130] as const).map((n) => ({
          value: String(n),
          label: `${n}${lang === "fr" ? " %" : "%"}`,
        })),
      })}</div>
      <div class="line"><span>${t(lang, "settings.contrast")}</span><span class="tasks" role="group" aria-label="${t(lang, "settings.contrast")}">
        ${btn("pref-contrast", 'data-value="1"', hc, t(lang, "settings.on"))}
        ${btn("pref-contrast", 'data-value="0"', !hc, t(lang, "settings.off"))}
      </span></div>
      <p class="muted small">${t(lang, "settings.note")}</p>
      <div class="line"><span>${t(lang, "settings.sound")}</span><span class="tasks" role="group" aria-label="${t(lang, "settings.sound")}">
        ${btn("pref-sound", 'data-value="1"', sound, t(lang, "settings.on"))}
        ${btn("pref-sound", 'data-value="0"', !sound, t(lang, "settings.off"))}
      </span></div>
      <div class="line"><span>${t(lang, "settings.volume")}</span>${dropDown({
        action: "pref-volume",
        valueField: "volume",
        label: t(lang, "settings.volume"),
        value: String(volume),
        options: ([25, 50, 75, 100] as const).map((n) => ({
          value: String(n),
          label: `${n}${lang === "fr" ? " %" : "%"}`,
        })),
      })}</div>
      <div class="line"><span>${t(lang, "settings.haptics")}</span><span class="tasks" role="group" aria-label="${t(lang, "settings.haptics")}">
        ${btn("pref-haptics", 'data-value="1"', haptics, t(lang, "settings.on"))}
        ${btn("pref-haptics", 'data-value="0"', !haptics, t(lang, "settings.off"))}
      </span></div>
      <p class="muted small">${t(lang, "settings.soundNote")}</p>
      <div class="line"><span>${t(lang, "settings.notifications")}</span><span class="tasks" role="group" aria-label="${t(lang, "settings.notifications")}">
        ${btn("pref-notify", 'data-value="1"', notifications, t(lang, "settings.on"))}
        ${btn("pref-notify", 'data-value="0"', !notifications, t(lang, "settings.off"))}
      </span></div>
      <p class="muted small">${t(lang, "settings.notifyNote")} ${permissionNote}</p>
      <div class="line"><span>${t(lang, "settings.install")}</span><span class="tasks">${
        (ui.install ?? "manual") === "installed"
          ? `<span>${t(lang, "settings.installInstalled")}</span>`
          : ui.install === "button"
            ? `<button class="task" data-action="pwa-install">${t(lang, "settings.installButton")}</button>`
            : ""
      }</span></div>
      <p class="muted small">${t(lang, "settings.installNote")}${
        (ui.install ?? "manual") === "manual"
          ? ` ${t(lang, ui.installIos ? "settings.installManualIos" : "settings.installManualAndroid")}`
          : ""
      }</p>
      <p class="muted small">Trades Idle v${APP_VERSION} · ${t(lang, ui.offlineReady ? "settings.offlineReady" : "settings.offlinePending")}</p>
    </section>`);
}

function recordPage(state: GameState, saveCode = "", ui: RenderUiState = {}): string {
  const t = state.totals ?? { framed: 0, hung: 0, taped: 0, billed: 0, incidents: 0 };
  const fmt = (n: number): string => num(n);
  const incidentFree =
    state.lastIncidentTime > 0 ? dayOf(state.time) - dayOf(state.lastIncidentTime) : dayOf(state.time) - 1;
  const counters = `
    <section class="card">
      <h2>Lifetime counters</h2>
      <div class="stats">
        <div><span class="pixel">${fmt(t.framed)}</span><small>sq ft framed</small></div>
        <div><span class="pixel">${fmt(t.hung)}</span><small>sq ft hung</small></div>
        <div><span class="pixel">${fmt(t.taped)}</span><small>sq ft taped</small></div>
      </div>
      <div class="stats">
        <div><span class="pixel">${money(t.billed)}</span><small>billed</small></div>
        <div><span class="pixel">${state.projectsCompletedTotal ?? 0}</span><small>projects done</small></div>
        <div><span class="pixel">${incidentFree}</span><small>incident-free days</small></div>
      </div>
      <div class="line"><span>Level 5 finishes</span><span>${t.level5 ?? 0}</span></div>
      <div class="line"><span>Incidents</span><span>${t.incidents}</span></div>
      ${
        riskOf(state) >= 25
          ? `<div class="line"><span>Scrutiny</span><span>${riskOf(state) >= 75 ? "Severe" : riskOf(state) >= 50 ? "High" : "Elevated"}</span></div>`
          : ""
      }
      <div class="line"><span>Bankruptcies</span><span>${state.bankruptcies ?? 0}</span></div>
    </section>`;
  // People (v1.4, deepened v1.35): the relationship ledgers —
  // where each named person works now, what they think of you,
  // the standing that opinion buys in the systems that read it
  // (GC rep, Gord's yard discount, the founders' funding share),
  // and the last interaction that decided it.
  const opinionWord = (op: number): string =>
    op < -40 ? "Hostile" : op < -10 ? "Cold" : op < 15 ? "Neutral" : op < 45 ? "Warm" : "Loyal";
  const relationshipLine = (id: string, opinion: number, company: string): string => {
    switch (id) {
      case "bev":
        return opinion >= 50
          ? "Mentor, and she sends work your way — her name opens doors yours hasn't reached yet."
          : opinion >= 15
            ? "Mentor. She still checks your corners, and still answers the phone."
            : opinion < -10
              ? "The mentor's gone quiet. That silence costs more than it sounds like."
              : "Mentor — thirty years of taper, watching what you become.";
      case "brent":
        return opinion >= 15
          ? "Rival, friendly. He'll undercut you in March and buy the coffee after."
          : opinion < -10
            ? "Rival, and it's personal. QuickHang prices your jobs like a grudge."
            : "Rival. QuickHang Bros sets the price you have to beat honestly.";
      case "dana": {
        const gc = GCS.find((g) => company.startsWith(g.name.split(" ")[0]));
        return gc
          ? `Superintendent at ${gc.name} — your standing there reads Lv ${gcRepOf(state, gc.id)}, and she spends her credibility on it.`
          : `Superintendent, currently at ${company}. Her word travels between GCs faster than yours does.`;
      }
      case "gord":
        return company === "Retired"
          ? "Retired from the yard. The favour retired with him; the friendship didn't."
          : opinion >= 30
            ? "Yard rep, and his ledger shaves 3% off every price you pay."
            : "Yard rep. A warmer ledger (opinion 30+) would shave 3% off every price.";
      default: {
        // The founding fathers: regard read against the funding.
        const torchDay = state.daily?.torchPassedDay;
        return torchDay !== undefined
          ? `Founding father — the torch passed on day ${torchDay}; the town's funding is yours, their names stay in the ledger.`
          : `Founding father — the founders still fund ${Math.round(founderShareFor(state) * 100)}% of the daily town work.`;
      }
    }
  };
  const peopleSection = `
    <section class="card">
      <h2>People</h2>
      <p class="muted small">The named few whose opinion of you is a business asset — or a liability. They move between companies over a career and take what they think of you with them: favours follow the person, not the logo.</p>
      ${PERSON_INFO.map((info) => {
        const person = peopleOf(state)[info.id];
        if (!person) return "";
        const all = ledgerOf(state)[info.id] ?? [];
        const entries = [...all].slice(-3).reverse();
        const last = all[all.length - 1];
        return `
      <div class="line"><span class="person-id">${PORTRAITS[info.id] ? `<img class="portrait" src="${PORTRAITS[info.id]}" alt="Portrait of ${esc(info.name)}" />` : ""}${esc(info.name)} — ${esc(info.role)}</span><span class="muted small">${esc(person.company)}</span></div>
      <div class="progress"><span>${opinionWord(person.opinion)}</span>${bar((person.opinion + 100) / 200, person.opinion < -10 ? "#e0483e" : person.opinion >= 45 ? "#58b368" : "#e8a33d")}<span>${person.opinion > 0 ? "+" : ""}${person.opinion}</span></div>
      <p class="small muted">${esc(relationshipLine(info.id, person.opinion, person.company))}</p>
      ${last ? `<div class="line"><span class="small">Last interaction — day ${last.day}: ${esc(last.reason)}</span><span class="small">${last.delta > 0 ? `+${last.delta}` : last.delta}</span></div>` : `<p class="small muted">No moments in the ledger yet.</p>`}
      ${entries.slice(1).map((e) => `<div class="line"><span class="small muted">Day ${e.day} · ${esc(e.reason)}</span><span class="small">${e.delta > 0 ? `+${e.delta}` : e.delta}</span></div>`).join("")}`;
      }).join("")}
    </section>`;
  // What you've learned (v1.4): the collection so far, in the
  // player's own record — every unlocked card with its opening
  // line, and the career's honest counters beside it.
  const collectedIds = collectedCardIds(state);
  const unlockedCards = CARDS.filter((c) => collectedIds.has(c.id));
  const firstSentence = (body: string): string => {
    const end = body.indexOf(". ");
    return end === -1 ? body : body.slice(0, end + 1);
  };
  const learnedSection = `
    <section class="card">
      <h2>What you've learned</h2>
      <div class="line"><span>Cards</span><span class="pixel">${unlockedCards.length} of ${CARDS.length}</span></div>
      ${
        unlockedCards.length
          ? unlockedCards.map((c) => `<p class="small"><strong>${esc(c.title)}</strong> — ${esc(firstSentence(c.body))}</p>`).join("")
          : `<p class="muted small">No cards yet. They unlock the moment the lesson happens on your sites.</p>`
      }
      <div class="stats">
        <div><span class="pixel">${state.projectsCompletedTotal ?? 0}</span><small>projects completed</small></div>
        <div><span class="pixel">${fmt(t.framed + t.hung + t.taped)}</span><small>sq ft worked</small></div>
        <div><span class="pixel">${t.incidents}</span><small>incidents survived</small></div>
      </div>
      <div class="stats">
        <div><span class="pixel">${state.callbacksHonoured ?? 0}</span><small>callbacks honoured</small></div>
        <div><span class="pixel">${state.orderCount ?? 0}</span><small>orders placed</small></div>
        <div><span class="pixel">${Object.values(state.courseRepeats ?? {}).reduce((a, b) => a + b, 0)}</span><small>courses completed</small></div>
      </div>
    </section>`;
  // Legacy (v1.5): the career's lasting mark on the towns, the
  // title it earns, and — once the mark is deep enough — the
  // option to bank it and start again.
  const legacyScore = legacyOf(state);
  const legacyTitle = isMagnate(state)
    ? "Magnate"
    : legacyScore < 10
      ? "Working contractor"
      : legacyScore < 30
        ? "Known name"
        : legacyScore < 60
          ? "Town builder"
          : legacyScore < 100
            ? "Community pillar"
            : "Legend of the trades";
  const retirements = state.prestige?.retirements ?? 0;
  const legacySection = `
    <section class="card">
      <h2>Legacy</h2>
      <div class="line"><span>Legacy score</span><span class="pixel">${legacyScore}</span></div>
      <div class="line"><span>Known as</span><span>${legacyTitle}</span></div>
      <div class="line"><span>Community projects funded</span><span>${(state.legacyProjects ?? []).length}</span></div>
      ${retirements ? `<div class="line"><span>Retirements</span><span>${retirements}</span></div>` : ""}
      <p class="muted small">Legacy accrues from finished buildings, honoured callbacks, profitable developments and funded community projects. It never washes off.</p>
    </section>`;
  const retireCard =
    legacyScore >= 40
      ? `
    <section class="card">
      <h2>Retire the company</h2>
      <p class="muted small">Bank this career's legacy (${state.prestige?.bankedLegacy ? `${state.prestige.bankedLegacy} already banked; ` : ""}${legacyScore} banked on retiring) and start a new company under the same name. Each retirement grants +2% crew output forever (cap +10%) and +$1,500 starting cash per retirement. Heirlooms carry over whole — the tool box handed down.</p>
      <div class="row"><button data-action="retire-ask">Retire and start fresh</button></div>
    </section>`
      : "";
  const saveCard = `
    <section class="card">
      <h2>Move your save</h2>
      <p class="muted small">Export a code and paste it on another device to carry this career over. Importing replaces the career on this device.</p>
      <textarea id="saveCode" rows="4" placeholder="Save code">${esc(saveCode)}</textarea>
      <div class="row">
        <button data-action="export">Export save code</button>
        <button data-action="import">Import from code</button>
      </div>
    </section>`;
  const rivals = Object.entries(state.rivalWins ?? {});
  const rivalBlock = rivals.length
    ? `
    <section class="card">
      <h2>Bids lost to rivals</h2>
      ${rivals.map(([name, n]) => `<div class="line"><span>${esc(name)}</span><span>${n}</span></div>`).join("")}
    </section>`
    : "";
  const standing = `
    <section class="card">
      <h2>Standing with the GCs</h2>
      ${GCS.map((g) => `<div class="line"><span>${esc(g.name)}</span><span class="pixel">Lv ${gcRepOf(state, g.id)}</span></div>`).join("")}
    </section>`;
  const faultChip = (f?: "self" | "employer" | "company"): string =>
    f === "self"
      ? `<span class="chip warn">⚠ Own fault</span>`
      : f === "employer"
        ? `<span class="chip bad">✕ Employer's mistake</span>`
        : f === "company"
          ? `<span class="chip">Company call</span>`
          : "";
  const entries = [...(state.history ?? [])].reverse();
  // The memorial (v1.40): names the town does not forget. Shows
  // whenever names exist — including a fresh Act I career that
  // inherited them across retirement.
  const memorial = state.aegis?.memorial?.length
    ? keep(`
    <section class="card memorial">
      <h2>${lang === "fr" ? "Le mémorial" : "The memorial"}</h2>
      ${state.aegis.memorial.map((m) => `<div class="line"><span><strong>${esc(m.name)}</strong><br/><span class="muted small">${esc(m.note)}</span></span><span class="muted small">${lang === "fr" ? "Jour" : "Day"} ${m.day}</span></div>`).join("")}
    </section>`)
    : "";
  const ledger = memorial + `
    <section class="card">
      <h2>The ledger</h2>
      ${
        entries.length
          ? entries.map((e) => `<div class="line"><span class="small">Day ${e.day} · ${esc(e.text)}</span>${faultChip(e.fault)}</div>`).join("")
          : `<p class="muted small">Nothing on file yet. History is written by working.</p>`
      }
    </section>`;
  // Achievements (v1.16 rider): earned marks, day-stamped. Locked
  // ones show their terms — goals you can read are goals you chase.
  const owned = state.achievements ?? {};
  const achievementsSection = `
    <section class="card">
      <h2>Achievements</h2>
      <div class="line"><span>Earned</span><span class="pixel">${Object.keys(owned).length} of ${ACHIEVEMENTS.length}</span></div>
      ${ACHIEVEMENTS.map((a) =>
        owned[a.id] !== undefined
          ? `<div class="line"><span><strong>${esc(a.name)}</strong> <span class="muted small">${esc(a.blurb)}</span></span><span class="chip">Day ${owned[a.id]}</span></div>`
          : `<div class="line"><span class="muted">${esc(a.name)} <span class="small">${esc(a.blurb)}</span></span><span class="muted small">not yet</span></div>`,
      ).join("")}
    </section>`;
  // Codex (v1.16 rider): the collection in one place — cards,
  // heirlooms, finish bests, towns, people.
  const player = state.workers.find((w) => w.isPlayer);
  const finishCounts = [0, 1, 2, 3, 4, 5].map(
    (lvl) => projectsOf(state).filter((p) => p.completed && p.finishLevel === lvl).length,
  );
  const bestFinish = Math.max(0, ...projectsOf(state).filter((p) => p.completed).map((p) => p.finishLevel ?? 0));
  const towns = [cityOf(state), ...(state.portCity ? [portCityOf(state)] : [])];
  const codexSection = `
    <section class="card">
      <h2>Codex</h2>
      <div class="line"><span>Learning cards</span><span>${unlockedCards.length} of ${CARDS.length}</span></div>
      <div class="line"><span>Heirlooms</span><span>${heirloomsEarned(state)} of ${HEIRLOOMS.length} in the display case</span></div>
      <div class="line"><span>Heirloom kit</span><span>${(player?.toolTier ?? 0) >= 2 ? "Premium kit in hand" : "Not yet earned"}</span></div>
      <div class="line"><span>Best finish</span><span>Level ${bestFinish}${(t.level5 ?? 0) ? ` · ${t.level5} glass-smooth` : ""}</span></div>
      <div class="line"><span>Finishes by level</span><span class="muted small">${finishCounts.map((n, lvl) => `L${lvl} ×${n}`).join(" · ")}</span></div>
      ${towns
        .map(
          (c) =>
            `<div class="line"><span>${esc(c.name)}</span><span class="muted small">pop. ${num(c.population)} · ${c.buildings.length} buildings${(c.amenities ?? []).length ? ` · ${(c.amenities ?? []).length} community projects` : ""}</span></div>`,
        )
        .join("")}
      ${allMegaProjects(state).map((proj) => `<div class="line"><span>${esc(proj.name)}</span><span class="muted small">${proj.completedDay !== undefined ? `opened day ${proj.completedDay}` : `rising in absence · ${projectTotalPct(proj)}%`}</span></div>`).join("")}
      <div class="line"><span>People in the ledger</span><span>${PERSON_INFO.length}</span></div>
      <div class="line"><span>Founding fathers</span><span class="muted small">${FOUNDERS.map((f) => esc(f.name)).join(" · ")}${dailyOf(state).torchPassedDay !== undefined ? ` · torch passed day ${dailyOf(state).torchPassedDay}` : ""} · ${dailyOf(state).completed} daily contracts done</span></div>
      <div class="line"><span>Community projects funded</span><span>${(state.legacyProjects ?? []).length}</span></div>
      <h3>Glossary — the trade's own words</h3>
      ${keep(
        GLOSSARY.map((g) => {
          const fr = lang === "fr" ? GLOSSARY_FR[g.term] : undefined;
          const anchor = `glossary-${g.term.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
          return fr
            ? `<p class="small" id="${anchor}"><strong>${esc(g.term)}</strong> <span class="muted">(${esc(fr.gloss)})</span> — ${esc(fr.def)}</p>`
            : `<p class="small" id="${anchor}"><strong>${esc(g.term)}</strong> — ${esc(g.def)}</p>`;
        }).join(""),
      )}
    </section>`;
  // Save card near the top (v1.12): switching devices should not
  // require scrolling past the whole career ledger.
  // The Magnate (v1.27): tech tree + challenges on the Record tab,
  // beside legacy — the long horizon lives where the career is
  // read. Locked nodes show their terms; research is cash and
  // office days, one project at a time.
  const mag = isMagnate(state);
  const activeResearch = state.magnate?.research;
  const magnateSection = `
    <section class="card">
      <h2>The Magnate</h2>
      ${mag
        ? `<p class="muted small">Magnate${state.magnate?.sinceDay !== undefined ? ` since day ${state.magnate.sinceDay}` : ""}. Past bidding for a place — deciding how building itself is done.${isBound(state) ? " The Binding reopened the path transformed: exotic-fed research and Binding-era challenges below." : ""} House energy score ${energyScoreOf(state)}/100.</p>`
        : `<p class="muted small">Beyond GC and developer sits the magnate stage: research into how building itself is done, and challenges measured in streets and families. Earned, never picked:</p>
           ${magnateTerms(state).map((t) => `<div class="line"><span>${esc(t.label)}</span><span class="${t.met ? "chip" : "muted small"}">${Math.min(t.current, t.target)} / ${t.target}${t.met ? " ✓" : ""}</span></div>`).join("")}`}
      <h3>Tech tree</h3>
      ${TECH_TREE.filter((def) => !def.bindingEra || isBound(state)).map((def) => {
        if (hasTech(state, def.id))
          return `<div class="line"><span><strong>${esc(def.name)}</strong> <span class="muted small">${esc(def.branch)} · ${esc(def.effect)}</span></span><span class="chip">Day ${state.magnate?.tech?.[def.id]}</span></div>`;
        if (activeResearch?.id === def.id)
          return `<div class="line"><span><strong>${esc(def.name)}</strong> <span class="muted small">${esc(def.effect)}</span></span><span class="chip warn">⚠ Researching · online day ${activeResearch.doneDay}</span></div>`;
        const blocker = researchBlocker(state, def.id);
        const exoticNote = def.exotic ? ` · ${def.exotic[1]} ${esc(EXOTICS[def.exotic[0]].label)}` : "";
        return `<div class="line"><span class="${blocker ? "muted" : ""}"><strong>${esc(def.name)}</strong> <span class="small">${esc(def.branch)}${def.prereq ? ` · after ${esc(techDef(def.prereq).name)}` : ""} · ${esc(def.effect)}</span><br><span class="muted small">${esc(def.lesson)}</span>${blocker ? `<br><span class="muted small">${esc(blocker)}</span>` : ""}</span><span>${blocker ? `<span class="muted small">${money(def.cost)} · ${def.days}d${exoticNote}</span>` : `<button data-action="research" data-id="${def.id}">Research · ${money(def.cost)} · ${def.days}d${exoticNote}</button>`}</span></div>`;
      }).join("")}
      <h3>Magnate challenges</h3>
      ${CHALLENGES.filter((def) => !def.bindingEra || isBound(state)).map((def) => {
        const done = challengeDone(state, def.id);
        const cur = Math.min(def.progress(state), def.target);
        return `<div class="line"><span class="${done ? "" : "muted"}"><strong>${esc(def.name)}</strong> <span class="small">${esc(def.blurb)}</span></span><span class="${done ? "chip" : "muted small"}">${done ? `Day ${state.magnate?.challenges?.[def.id]} · legacy +${def.legacy}` : `${cur} / ${def.target} ${esc(def.unit)} · legacy +${def.legacy}`}</span></div>`;
      }).join("")}
    </section>`;
  // Heirlooms (v1.34): the display case. Named tools earned at
  // milestones, never bought and never rolled for; one per
  // worker, equipped here, maintained for the price of the
  // stone and oil. Locked ones show their terms, like
  // achievements — goals you can read are goals you chase.
  const heirloomSection = `
    <section class="card">
      <h2>Heirlooms — the display case</h2>
      <div class="line"><span>Earned</span><span class="pixel">${heirloomsEarned(state)} of ${HEIRLOOMS.length}</span></div>
      <p class="muted small">Named tools with provenance, earned at career milestones — never bought, never gambled for. One per pair of hands; field work dulls the edge slowly, and they carry across retirement whole.</p>
      ${HEIRLOOMS.map((def) => {
        const record = heirloomRecord(state, def.id);
        const name = lang === "fr" ? def.nameFr : def.name;
        if (!record)
          return `<div class="line"><span class="muted">${keep(esc(name))} <span class="small">${keep(esc(lang === "fr" ? def.termsFr : def.terms))}</span></span><span class="muted small">not yet</span></div>`;
        const carrier = state.workers.find((w) => w.id === record.workerId);
        const condition = Math.round(record.condition ?? 100);
        const givePicker = dropDown({
          action: "heirloom-equip",
          valueField: "w",
          label: `${lang === "fr" ? "Donner à…" : "Give to…"} ${name}`,
          value: "",
          data: { id: def.id },
          options: [
            { value: "", label: lang === "fr" ? "Donner à…" : "Give to…" },
            ...state.workers
              .filter((w) => w.role !== "pm" && w.id !== record.workerId)
              .map((w) => ({ value: String(w.id), label: w.name })),
          ],
        });
        return `<div class="line"><span><strong>${keep(esc(name))}</strong> <span class="muted small">${keep(esc(lang === "fr" ? def.provenanceFr : def.provenance))}</span><br><span class="small">${keep(esc(lang === "fr" ? def.effectFr : def.effect))}</span><br><span class="muted small">Earned day ${record.earnedDay} · condition ${condition}% · ${carrier ? `carried by ${esc(carrier.name)}` : "in the display case"}</span></span><span class="chip">Day ${record.earnedDay}</span></div>
        <div class="row wrap">${givePicker}${carrier ? `<button class="small" data-action="heirloom-equip" data-id="${def.id}" data-w="">Return to case</button>` : ""}${condition < 100 ? `<button class="small" data-action="heirloom-maintain" data-id="${def.id}">Sharpen &amp; oil · ${money(HEIRLOOM_MAINTAIN_COST)}</button>` : ""}</div>`;
      }).join("")}
    </section>`;
  return settingsCard(state, ui) + scenarioCard(state, true) + counters + trajectoryCard(state, ui) + saveCard + magnateSection + heirloomSection + achievementsSection + codexSection + peopleSection + learnedSection + legacySection + retireCard + rivalBlock + standing + ledger;
}

/**
 * The City tab: the town's needs as meters, and an isometric map where
 * every finished job stands as a building and every active job shows
 * its state — a pit while it digs, a crane and half-walls after.
 * Original SVG, drawn on a 2:1 isometric grid (6 x 5 plots).
 */
/** Town trade ledger (v1.22): imports, exports, self-sufficiency.
 * Starting from scratch means the early ledger runs red, honestly. */
function tradeCard(state: GameState): string {
  ensureMegaProjectsAnnounced(state);
  if (!relevantComponents(state).length) return "";
  const figures = tradeFigures(state);
  const ledger = state.industry?.ledger;
  const sufficiency = selfSufficiency(state);
  const relevant = relevantComponents(state);
  return `
    <section class="card">
      <h2>Town trade</h2>
      <p class="muted small">The factory and farm import what the town can't make yet and export what they produce. Your firm holds the distribution contract — 40% of the net, good or bad. Build components local (Crew tab) and the import lines close one by one.${tradeActive(state) ? "" : " Trade settles once construction starts — assign crew on the Crew tab."}</p>
      <div class="line"><span>Today's pace</span><span class="muted small">imports ${money(figures.imports)}/day · exports ${money(figures.exports)}/day · net ${figures.net >= 0 ? "+" : "−"}${money(Math.abs(figures.net))}/day</span></div>
      ${
        ledger?.lastDay !== undefined
          ? `<div class="line"><span>Last settled day</span><span class="muted small">imports ${money(ledger.lastImports ?? 0)} · exports ${money(ledger.lastExports ?? 0)} · net ${(ledger.lastNet ?? 0) >= 0 ? "+" : "−"}${money(Math.abs(ledger.lastNet ?? 0))}</span></div>`
          : ""
      }
      <div class="line"><span>All time</span><span class="muted small">imports ${money(ledger?.imports ?? 0)} · exports ${money(ledger?.exports ?? 0)} · your share ${(ledger?.firmShare ?? 0) >= 0 ? "+" : "−"}${money(Math.abs(ledger?.firmShare ?? 0))}</span></div>
      <div class="progress"><span>Self-sufficiency</span>${bar(sufficiency.pct / 100, "#8e6cc8")}<span>${sufficiency.local}/${sufficiency.total} components local</span></div>
      ${relevant
        .map((c) => {
          const local = componentLocal(state, c.id);
          const pct = componentPct(state, c.id);
          return `<div class="line"><span>${c.name}</span><span class="muted small">${local ? "local ✓ — no imports" : pct > 0 ? `building · ${Math.round(pct)}% · still importing ${money(c.importPerDay)}/day` : `imported · ${money(c.importPerDay)}/day`}</span></div>`;
        })
        .join("")}
    </section>`;
}

/** Town stage (v1.24): where the settlement stands on the road
 * from surveyed field to metropolis, and what the next stage asks.
 * Display for every career; gates bind Founding starts only. */
function stageCard(state: GameState): string {
  const city = activeCity(state);
  const stage = townStageOf(state);
  const def = stageDef(stage);
  const next = nextStageTerms(state);
  const founding = isFoundingStart(state);
  const ladder = TOWN_STAGES.map(
    (s) =>
      `<span class="chip${s.id === stage ? " on" : ""}"${stageIndex(s.id) < stageIndex(stage) ? ' style="opacity:.55"' : ""}>${esc(s.name)}</span>`,
  ).join("");
  return `
    <section class="card">
      <div class="line"><h2>${esc(city.name)} — ${esc(def.name)}</h2><span class="chip">pop. ${num(city.population)}</span></div>
      <div class="chips">${ladder}</div>
      <p class="muted small">${esc(def.blurb)}</p>
      ${
        next
          ? `<p class="small">Next: <strong>${esc(next.next.name)}</strong> — ${next.terms
              .map((t) => `${esc(t.label)} ${t.current.toLocaleString()} / ${t.target.toLocaleString()}${t.met ? " ✓" : ""}`)
              .join(" · ")}</p>`
          : `<p class="small">The skyline your build logs wrote. There is no next stage — only keeping it standing.</p>`
      }
      ${
        founding
          ? `<p class="muted small">Settlers follow the work: ${(state.foundingTown?.settlersArrived ?? 0).toLocaleString()} have arrived since you took first dibs${state.foundingTown?.firstStructureDay ? `, and the first structure has stood since day ${state.foundingTown.firstStructureDay}` : ""}. ${!stageGateOpen(state, "village") ? "The service board opens at Village; the GC plan room at Town. Founder dailies and the gig board carry you meanwhile." : !stageGateOpen(state, "town") ? "The GC plan room opens when the settlement is a Town." : "Every system the town can support is open — what it becomes next is your build log."}</p>`
          : ""
      }
    </section>`;
}


/** The Anchor Station ledger (v1.43, Act III): zones in order,
 * drift, and the gathering storm. Bound world only — the
 * bastion panel calls this only after the Binding. */
function anchorSection(
  state: GameState,
  lang: Language,
  fr: boolean,
  today: number,
  costLine: (cost: [number, number, number, number]) => string,
): string {
  const anchor = state.aegis?.anchor;
  const work = anchor?.work ?? null;
  const storm = anchor?.stormForecast ?? null;
  const rows = ANCHOR_ZONE_ORDER.map((zone, idx) => {
    const def = ANCHOR_ZONES[zone];
    const onlineDay = anchor?.zones?.[zone];
    const prereq = idx > 0 ? ANCHOR_ZONE_ORDER[idx - 1] : null;
    const locked = prereq !== null && !anchorZoneOnline(state, prereq);
    const exoticLine = Object.entries(def.exotics)
      .map(([kind, n]) => `${n} ${esc(fr ? EXOTICS[kind as ExoticId].labelFr : EXOTICS[kind as ExoticId].label)}`)
      .join(" · ");
    const right = onlineDay !== undefined
      ? `<span class="chip">◆ ${t(lang, "aegis.anchorOnline")} ${onlineDay}</span>`
      : work?.zone === zone
        ? `<span class="chip warn">⚠ ${Math.floor(work.progress)}/${work.required} ${t(lang, "aegis.crewDays")}</span>`
        : locked
          ? `<span class="muted small">${esc(fr ? ANCHOR_ZONES[prereq!].labelFr : ANCHOR_ZONES[prereq!].label)} ${t(lang, "aegis.anchorLocked")}</span>`
          : `<button data-action="anchor-build" data-zone="${zone}" ${work ? "disabled" : ""}>${t(lang, "aegis.anchorBuild")}<br/><small>${costLine(def.cost)} · ${exoticLine}</small></button>`;
    return `<div class="line"><span><strong>${esc(fr ? def.labelFr : def.label)}</strong><br/><span class="muted small">${esc(fr ? def.blurbFr : def.blurb)}</span></span>${right}</div>`;
  }).join("");
  return `
      <h3>${t(lang, "aegis.anchor")}</h3>
      <p class="muted small">${t(lang, "aegis.anchorNote")}</p>
      ${rows}
      <div class="progress"><span>${t(lang, "aegis.drift")}</span>${bar(Math.min(1, (anchor?.drift ?? 0) / 100), "var(--blue)")}<span>${Math.round(anchor?.drift ?? 0)}%</span></div>
      ${storm ? `<p class="warn">⚠ ${t(lang, "aegis.stormForecast")} — ${t(lang, "aegis.strength")} ${storm.strength}, ${t(lang, "aegis.stormIn")} ${Math.max(0, storm.day - today)} ${t(lang, "aegis.days")}.</p>` : ""}
      <p class="muted small">${t(lang, "aegis.stormNote")} ${anchor?.stormsWeathered ?? 0} ${t(lang, "aegis.stormsWeathered")}.</p>`;
}

/** The bastion panel (v1.40, Act II; Phase B v1.41 adds creep,
 * fortifications, sealing and the Sovereign ledger): defense,
 * integrity, the gathering Rift, the wound, and the works that
 * answer it. Renders nothing in Act I — a save that never turns
 * sees none of it. */
function bastionPanel(state: GameState): string {
  if (!isFractured(state)) return "";
  const town = townOf(state);
  const aegis = state.aegis!;
  const f = aegis.forecast;
  const today = dayOf(state.time);
  const history = (aegis.history ?? []).slice(-5).reverse();
  const fr = lang === "fr";
  const creep = creepOf(state, town).length;
  const spread = creepSpreadPerDay(state, town);
  const fort = fortOf(state, town);
  const condition = Math.round(fortCondition(state, town));
  const work = workIn(state, town);
  const salvage = aegis.salvage ?? 0;
  const costLine = (cost: [number, number, number, number]): string =>
    `${money(cost[0])} · ${num(cost[1])} ${fr ? "récupération" : "salvage"} · ${num(cost[2])} ${fr ? "panneaux" : "boards"} · ${cost[3]} ${t(lang, "aegis.crewDays")}`;
  const afford = (cost: [number, number, number, number]): boolean =>
    salvage >= cost[1] && state.boardsYard >= cost[2];
  const fortRows = (Object.keys(FORT_DEFS) as FortKind[])
    .map((kind) => {
      const def = FORT_DEFS[kind];
      const tier = fort[kind] ?? 0;
      const pips = "●".repeat(tier) + "○".repeat(4 - tier);
      const next = tier < 4 ? def.costs[tier] : null;
      return `<div class="line"><span><strong>${esc(fr ? def.labelFr : def.label)}</strong> <span aria-label="${t(lang, "aegis.tier")} ${tier}/4">${pips}</span><br/><span class="muted small">${esc(fr ? def.blurbFr : def.blurb)}${tier ? ` ${t(lang, "aegis.upkeep")} ${money(FORT_UPKEEP_PER_TIER * tier)}/${fr ? "jour" : "day"}.` : ""}</span></span>${
        next
          ? `<button data-action="fort-build" data-town="${town}" data-kind="${kind}" ${work || !afford(next) ? "disabled" : ""}>${t(lang, "aegis.build")} ${t(lang, "aegis.tier")} ${tier + 1}<br/><small>${costLine(next)}${tier === 3 ? ` · ${def.tier4Exotic[1]} ${esc(fr ? EXOTICS[def.tier4Exotic[0]].labelFr : EXOTICS[def.tier4Exotic[0]].label)}` : ""}</small></button>`
          : `<span class="chip">${t(lang, "aegis.maxTier")}</span>`
      }</div>`;
    })
    .join("");
  const anyFort = (fort.wall ?? 0) + (fort.pylon ?? 0) + (fort.watch ?? 0) > 0;
  const sealed = aegis.sealedTiles ?? 0;
  return keep(`
    <section class="card bastion">
      <div class="line"><h2>${t(lang, "aegis.bastion")} — ${esc(activeCity(state).name)}</h2><span class="chip">${t(lang, "aegis.defense")} <span class="pixel">${defenseRating(state, town)}</span></span></div>
      <div class="progress"><span>${t(lang, "aegis.integrity")}</span>${bar(integrityOf(state, town) / 100, "var(--accent)")}<span>${Math.round(integrityOf(state, town))}%</span></div>
      <div class="progress"><span>${t(lang, "aegis.saturation")}</span>${bar((aegis.saturation ?? 0) / 100, "var(--blue)")}<span>${Math.round(aegis.saturation ?? 0)}%</span></div>
      <div class="progress"><span>${t(lang, "aegis.pressure")}</span>${bar((aegis.pressure ?? 0) / 100, "var(--red)")}<span>${Math.round(aegis.pressure ?? 0)}%</span></div>
      <div class="line"><span>${t(lang, "aegis.salvage")}</span><span class="pixel">${num(salvage)}</span></div>
      ${f ? `<p class="warn">⚠ ${t(lang, "aegis.forecast")} — ${fr ? "palier" : "tier"} ${f.tier}, ${t(lang, "aegis.strength")} ${f.strength}, ${t(lang, "aegis.breachIn")} ${Math.max(0, f.breachDay - today)} ${t(lang, "aegis.days")} (${esc(f.town === "portsable" ? "Port Sable" : "New Halston")}).</p>` : `<p class="muted small">${t(lang, "aegis.quiet")}</p>`}
      <h3>${t(lang, "aegis.creep")}</h3>
      <div class="progress"><span>✕ ${creep} ${t(lang, "aegis.creepTiles")}</span>${bar(creep / CREEP_CAP, "#7c3aed")}<span>${creep}/${CREEP_CAP}</span></div>
      ${creep ? `<p class="muted small">${t(lang, "aegis.creepForecast")} ${spread.toFixed(2)} ${t(lang, "aegis.creepPerDay")}.</p>` : `<p class="muted small">${t(lang, "aegis.creepClean")}</p>`}
      <h3>${t(lang, "aegis.fortifications")}${anyFort ? ` — ${t(lang, "aegis.condition")} ${condition}%` : ""}</h3>
      ${fortRows}
      ${anyFort && condition < 100 ? `<div class="line"><span class="muted small">${fr ? "Les brèches mâchent les ouvrages; l'état porte la défense." : "Breaches chew the works; condition carries the defense."}</span><button data-action="fort-repair" data-town="${town}">${t(lang, "aegis.repair")}</button></div>` : ""}
      <div class="line"><span><strong>${t(lang, "aegis.seal")}</strong><br/><span class="muted small">${t(lang, "aegis.sealNote")}</span></span><button data-action="seal-creep" data-town="${town}" ${work || creep === 0 || !afford(SEAL_COST) ? "disabled" : ""}>${t(lang, "aegis.seal")}<br/><small>${costLine([SEAL_COST[0], SEAL_COST[1], SEAL_COST[2], sealRequired(state, false)])}</small></button></div>
      ${work ? `<div class="progress"><span>${t(lang, "aegis.workUnderWay")}: ${work.kind === "seal" ? t(lang, "aegis.seal") : `${esc(fr ? FORT_DEFS[work.kind].labelFr : FORT_DEFS[work.kind].label)} ${t(lang, "aegis.tier")} ${work.tier}`}</span>${bar(Math.min(1, work.progress / work.required), "var(--accent)")}<span>${Math.floor(work.progress)}/${work.required}</span></div>` : ""}
      <div class="progress"><span>${t(lang, "aegis.sovereign")}</span>${bar(Math.min(1, sealed / SOVEREIGN_SEAL_TARGET), "#7c3aed")}<span>${sealed}/${SOVEREIGN_SEAL_TARGET}</span></div>
      <p class="muted small">${isBound(state) ? t(lang, "aegis.bound") : sealed >= SOVEREIGN_SEAL_TARGET ? t(lang, "aegis.sovereignArmed") : t(lang, "aegis.sovereignNote")}</p>
      <h3>${t(lang, "aegis.exotics")}</h3>
      ${(Object.keys(EXOTICS) as ExoticId[]).map((id) => `<div class="line"><span><strong>${esc(fr ? EXOTICS[id].labelFr : EXOTICS[id].label)}</strong><br/><span class="muted small">${esc(fr ? EXOTICS[id].blurbFr : EXOTICS[id].blurb)}</span></span><span class="pixel">${num(exoticOf(state, id))}</span></div>`).join("")}
      <div class="line"><span><strong>${t(lang, "aegis.bloomSeal")}</strong><br/><span class="muted small">2 ${esc(fr ? EXOTICS.bloomsteel.labelFr : EXOTICS.bloomsteel.label)} · ${costLine([SEAL_COST[0], SEAL_COST[1], SEAL_COST[2], sealRequired(state, true)])}</span></span><button data-action="seal-bloom" data-town="${town}" ${work || creep === 0 || exoticOf(state, "bloomsteel") < 2 || !afford(SEAL_COST) ? "disabled" : ""}>${t(lang, "aegis.seal")}</button></div>
      <h3>${t(lang, "aegis.expeditions")}</h3>
      <p class="muted small">${t(lang, "aegis.expeditionNote")}</p>
      ${expeditionsOf(state).map((e) => `<div class="line"><span>◆ ${esc(fr ? EXPEDITIONS[e.depth].labelFr : EXPEDITIONS[e.depth].label)} — ${e.workerIds.map((id) => esc(state.workers.find((w) => w.id === id)?.name ?? "?")).join(", ")}</span><span class="muted small">${t(lang, "aegis.beyondGate")} · ${t(lang, "aegis.backDay")} ${e.returnDay}</span></div>`).join("")}
      ${([1, 2, 3] as const).map((depth) => { const def = EXPEDITIONS[depth]; const risk = def.deathP > 0 ? `⚠ ${Math.round(def.injuryP * 100)}% ${fr ? "blessé" : "hurt"} · ${Math.round(def.deathP * 100)}% ${fr ? "mort" : "dead"}` : `${Math.round(def.injuryP * 100)}% ${fr ? "blessé" : "hurt"} · ${fr ? "aucune mort" : "no deaths"}`; return `<div class="line"><span><strong>${esc(fr ? def.labelFr : def.label)}</strong> · ${def.days} ${t(lang, "aegis.days")}<br/><span class="muted small">${esc(fr ? def.blurbFr : def.blurb)} ${risk} ${fr ? "par main" : "per hand"}. ${fr ? "Partiraient" : "Would go"}: ${expeditionCrew(state).map((w) => esc(w.name)).join(", ") || (fr ? "personne d'apte" : "nobody able")}.</span></span><button data-action="expedition" data-town="${town}" data-depth="${depth}" ${salvage < def.cost[1] ? "disabled" : ""}>${t(lang, "aegis.dispatch")}<br/><small>${money(def.cost[0])} · ${num(def.cost[1])} ${fr ? "récupération" : "salvage"}</small></button></div>`; }).join("")}
      <h3>${t(lang, "aegis.resonance")}</h3>
      ${state.workers.filter((w) => w.resonant).map((w) => `<div class="line"><span><strong>${esc(w.name)}</strong> ◆ ${keep(esc(fr ? resonantOf(w)!.labelFr : resonantOf(w)!.label))}<br/><span class="muted small">${t(lang, "aegis.resonance")} ${Math.round(resonanceStrength(w) * 100)}% · ${fr ? "kit" : "tool"} ${toolLevelOf(state, w)}/3</span></span>${toolLevelOf(state, w) < 3 ? `<button data-action="tool-upgrade" data-id="${w.id}">${t(lang, "aegis.toolUpgrade")}</button>` : ""}</div>`).join("")}
      ${isBound(state) ? anchorSection(state, lang, fr, today, costLine) : ""}
      ${history.length ? `<h3>${t(lang, "aegis.history")}</h3>${history.map((r) => `<div class="line"><span>${fr ? "Jour" : "Day"} ${r.day} · ${fr ? "palier" : "tier"} ${r.tier} · ${esc(fr ? ({ repelled: "repoussé", breach: "brèche", evacuated: "évacué" } as Record<string, string>)[r.outcome] ?? r.outcome : r.outcome)}</span><span class="muted small">${r.defense} / ${r.strength}${r.deaths.length ? ` · ✕ ${r.deaths.map(esc).join(", ")}` : ""}</span></div>`).join("")}` : ""}
    </section>`);
}

function cityPage(state: GameState, ui: RenderUiState = {}): string {
  const city = activeCity(state);
  const town = townOf(state);
  // Town Plates (v1.39): the active town's watercolour plate,
  // framed above the isometric town and switching with the base
  // town. Presentation only — alt and caption ride the string
  // table, and keep() shields the data URI from the phrase table.
  // Act II (v1.40): the plate gives way to the key art — the
  // same town under a broken sky. Act I never sees it.
  const plate = isBound(state)
    ? keep(`
    <figure class="town-plate act3-plate">
      <img src="${KEYART_ACT3}" alt="${esc(t(lang, "aegis.keyart3.alt"))}" width="1152" height="384" loading="lazy" decoding="async" />
      <figcaption>${esc(t(lang, "aegis.keyart3.caption"))}</figcaption>
    </figure>`)
    : isFractured(state)
    ? keep(`
    <figure class="town-plate act2-plate">
      <img src="${KEYART_ACT2}" alt="${esc(t(lang, "aegis.keyart.alt"))}" width="1152" height="384" loading="lazy" decoding="async" />
      <figcaption>${esc(t(lang, "aegis.keyart.caption"))}</figcaption>
    </figure>`)
    : keep(`
    <figure class="town-plate">
      <img src="${TOWN_PLATES[town]}" alt="${esc(t(lang, `town.plate.${town}.alt` as Parameters<typeof t>[1]))}" width="1152" height="384" loading="lazy" decoding="async" />
      <figcaption>${esc(t(lang, `town.plate.${town}.caption` as Parameters<typeof t>[1]))}</figcaption>
    </figure>`);
  const townButtons = `
    <section class="card">
      <h2>Where you're based</h2>
      <div class="row wrap">
        <button class="${town === "halston" ? "on" : ""}" data-action="town" data-id="halston" ${town === "halston" ? "disabled" : ""}>New Halston${town === "halston" ? " — based here" : ""}</button>
        <button class="${town === "portsable" ? "on" : ""}" data-action="town" data-id="portsable" ${town === "portsable" ? "disabled" : ""}>Port Sable${town === "portsable" ? " — based here" : ""}</button>
      </div>
      <p class="muted small">Switching towns refreshes the plan room with local work. Jobs already running are unaffected — each one belongs to the town it was won in.</p>
    </section>`;
  const needs = `
    <section class="card">
      <h2>${lang === "fr" ? `Ce dont ${esc(city.name)} a besoin` : `What ${esc(city.name)} needs`}</h2>
      <div class="line"><span>Population</span><span class="pixel" title="${Math.round(city.population).toLocaleString()}">${num(city.population)}</span></div>
      ${gauge("🏠", "Housing", city.housing / 100, "var(--green)")}
      ${gauge("💼", "Jobs", city.jobs / 100, "var(--blue)")}
      ${gauge("⚡", "Power", city.power / 100, "var(--yellow)")}
      ${gauge("💧", "Water", city.water / 100, "var(--steel)")}
      ${
        (city.amenities ?? []).length
          ? `<div class="chips">${(city.amenities ?? []).map((a) => `<span class="chip">${esc(a)}</span>`).join("")}</div>`
          : ""
      }
      <p class="muted small">Needs steer the plan room: a town short on housing tenders houses; short on jobs, it tenders workplaces. Power and water wear down a little daily, and dip when a big building opens.</p>
      ${helpNote(state, "townStage")}
    </section>`;

  // The Town in Three Dimensions (v1.37): the isometric town
  // derived from live state (src/ui/townView.ts) — subdivision
  // lots climbing their street, mega-projects in their colours,
  // founders' hall, water tower, maples, the white truck at home,
  // season tint and lit windows after dark. Pure SVG, capped at
  // 48 tiles; the flat grid is the same tiles as plain buttons.
  // ensureMegaProjectsAnnounced stays: it is the existing
  // unlock-announcement behaviour of this tab, unchanged.
  ensureMegaProjectsAnnounced(state);
  const scene = deriveTownScene(state);
  const townView = state.prefs?.townView ?? "iso";
  const selectedTile =
    scene.tiles.find((tile) => tile.id === ui.townTileId) ??
    scene.tiles.find((tile) => tile.id === "home");
  const recent = city.buildings.slice(-5).reverse();
  const overflowLine = scene.overflow
    ? lang === "fr"
      ? ` ${scene.overflow} bâtiment${scene.overflow > 1 ? "s" : ""} de plus au-delà du cadre — la ville a dépassé la carte.`
      : ` ${scene.overflow} more building${scene.overflow > 1 ? "s" : ""} beyond the frame — the town outgrew the map.`
    : "";
  const map = keep(`
    <section class="card">
      <div class="line"><h2>${t(lang, "town.title")}</h2><span class="tasks" role="group" aria-label="${t(lang, "town.viewLabel")}">
        <button class="task${townView === "iso" ? " on" : ""}" data-action="town-view" data-id="iso" aria-pressed="${townView === "iso"}">${townView === "iso" ? "✓ " : ""}${t(lang, "town.iso")}</button>
        <button class="task${townView === "flat" ? " on" : ""}" data-action="town-view" data-id="flat" aria-pressed="${townView === "flat"}">${townView === "flat" ? "✓ " : ""}${t(lang, "town.flat")}</button>
      </span></div>
      ${townView === "flat" ? renderTownFlat(scene, lang, selectedTile?.id) : renderTownSvg(scene, lang, selectedTile?.id)}
      <p class="town-caption" aria-live="polite">${selectedTile ? `<strong>${esc(lang === "fr" ? selectedTile.labelFr : selectedTile.label)}</strong> — ${esc(lang === "fr" ? selectedTile.detailFr : selectedTile.detail)}` : ""}</p>
      <p class="muted small">${t(lang, "town.hint")}${overflowLine}</p>
      ${
        recent.length
          ? recent
              .map(
                (b) =>
                  `<div class="line"><span>${esc(b.name)}</span><span class="muted small">${esc(b.kind)} · ${num(b.sqFt)} sq ft · day ${b.day}</span></div>`,
              )
              .join("")
          : `<p class="muted small">${lang === "fr" ? "Rien de construit encore. Le premier bâtiment terminé se tiendra ici." : "Nothing built yet. The first building you finish will stand here."}</p>`
      }
    </section>`);
  const fundedHere = state.legacyProjects ?? [];
  const giveBack = `
    <section class="card">
      <h2>Give back</h2>
      <p class="muted small">Community projects in ${esc(city.name)}, paid in company cash — no tender, no holdback. Each can be funded once per town, and the town remembers.</p>
      ${LEGACY_PROJECTS.map((p) => {
        const funded = fundedHere.some((e) => e.id === p.id && e.town === town);
        return `
      <div class="line"><span>${esc(p.name)}<br><small class="muted">Legacy +${p.legacy}</small></span>${
        funded
          ? `<span class="chip">Funded ✓</span>`
          : `<button data-action="legacy" data-id="${p.id}" ${state.cash < p.cost ? "disabled" : ""}>Fund — ${money(p.cost)}</button>`
      }</div>`;
      }).join("")}
    </section>`;
  // v1.44: in Act II+ the bastion/anchor panel sits directly
  // under the isometric map it defends (bastionPanel renders
  // empty in Act I, so the order is free there).
  return townButtons + stageCard(state) + needs + plate + map + bastionPanel(state) + tradeCard(state) + supplyPanel(state) + subdivisionPanel(state, ui) + fleetPanel(state) + giveBack;
}


/**
 * The subdivision (v1.18–v1.20): eight lots advancing through the
 * order of operations, each house carrying its build log from
 * survey pin to final inspection. Slice 3 climbs the house to
 * Complete — awaiting sale; selling is Slice 4, and the panel
 * says so plainly.
 */
/** The sale block on a Complete lot (v1.21): list, offer, closing,
 * move-in — the gate at the end of the order of operations. */
function saleBlock(state: GameState, lot: Lot): string {
  const q = logQuality(lot);
  const head = `<p class="muted small">Complete${lot.completeDay ? ` since day ${lot.completeDay}` : ""} — every task in order, final inspection walked, deficiencies closed, Finish Level ${lot.finishLevel ?? 2}, build-log quality ${q.score}/100${q.clean ? " (clean log)" : ""}.</p>`;
  const sale = lot.sale;
  if (!sale) {
    return `${head}<p class="small">Sellable at last. Asking reads finish, log quality, housing demand, economy and season — about ${money(askingPriceFor(state, lot))} today. Until it sells it carries ${money(COMPLETE_CARRY_PER_DAY)}/day.</p><div class="row"><button data-action="house-list" data-lot="${lot.id}">List Lot ${lot.number} for sale</button></div>`;
  }
  if (sale.occupiedDay !== undefined)
    return `${head}<p class="small">Sold for ${money(sale.salePrice ?? sale.askingPrice)} and lived in — the ${esc(sale.family ?? "new")} family (${sale.familySize ?? "?"} people) moved in day ${sale.occupiedDay}. A house built in order, now a home.</p>`;
  if (sale.closedDay !== undefined)
    return `${head}<p class="small">Closed at ${money(sale.salePrice ?? sale.askingPrice)}. The ${esc(sale.family ?? "buyer")} family moves in within days — sold becomes livable.</p>`;
  if (sale.soldDay !== undefined)
    return `${head}<p class="small">Firm sale to the ${esc(sale.family ?? "buyer")} family at ${money(sale.salePrice ?? sale.askingPrice)} — deposit in hand, closing day ${sale.closingDay}. Carrying halves until title changes hands.</p>`;
  if (sale.offer)
    return `${head}<p class="small">Listed day ${sale.listedDay} at ${money(sale.askingPrice)}. <strong>The ${esc(sale.offer.family)} family offers ${money(sale.offer.amount)}</strong> — stands until day ${sale.offer.expiresDay}. Carrying ${money(COMPLETE_CARRY_PER_DAY)}/day while you decide.</p><div class="row wrap"><button data-action="house-accept" data-lot="${lot.id}">Accept ${money(sale.offer.amount)}</button><button data-action="house-decline" data-lot="${lot.id}">Decline</button></div>`;
  return `${head}<p class="small">Listed day ${sale.listedDay} at ${money(sale.askingPrice)}. Buyer traffic reads housing demand, your name and the economy. Carrying ${money(COMPLETE_CARRY_PER_DAY)}/day.</p>`;
}

/** Build-needs lane (v1.21) on the Bids tab: the subdivision's
 * next tasks as postings — gig ordering by demand, bounded to
 * three lots so the boards stay healthy. Crew or sub, your call. */
function buildNeedsLane(state: GameState): string {
  if (careerStageOf(state) !== "owner" || !state.subdivision) return "";
  const needs = buildNeeds(state);
  if (!needs.length) return "";
  return `
    <section class="card">
      <h2>Build needs — ${esc(state.subdivision.name)}</h2>
      <p class="muted small">Your own subdivision posts its next tasks here, in order — gig ordering by demand. Put idle crew on a need, or sub it at a fixed price (draws daily, rework theirs, materials still bill the lot).</p>
      ${needs
        .map(
          (n) => `
      <article class="card">
        <div class="line"><h3>Lot ${n.lotNumber} — ${esc(n.label)}</h3><span class="chip">${n.subbed ? "subbed" : n.crewHere ? `${n.crewHere} crew on it` : "needs hands"}</span></div>
        <p class="muted small">${n.remaining.toLocaleString()} units left in order. Sub quote ${money(n.subPrice)} fixed, ~${n.subDays} days.</p>
        <div class="row wrap">
          <button data-action="need-crew" data-lot="${n.lotId}" ${n.subbed ? "disabled" : ""}>Put idle crew on it</button>
          <button data-action="need-sub" data-lot="${n.lotId}" ${n.subbed ? "disabled" : ""}>Sub it out — ${money(n.subPrice)}</button>
        </div>
      </article>`,
        )
        .join("")}
    </section>`;
}

function subdivisionPanel(state: GameState, ui: RenderUiState = {}): string {
  const sub = state.subdivision;
  if (!sub) {
    const owner = careerStageOf(state) === "owner";
    const ready = owner && state.reputation >= SUBDIVISION_MIN_REP;
    return `
    <section class="card">
      <h2>Build from the ground up</h2>
      <p class="muted small">A small subdivision — ${SUBDIVISION_LOTS} raw lots built from the ground up: surveyed, cleared, dug, serviced, poured, framed, roofed, roughed in (plumbing, duct, wire), insulated, boarded, painted and finished, in that order, every task logged on the house. A house is not sellable and not livable until every task is complete and in order; this is where that road starts.</p>
      <p class="muted small">Unlocks at Small contractor (reputation ${SUBDIVISION_MIN_REP}) · land ${money(SUBDIVISION_LAND_COST)} cash · carrying ${money(LOT_CARRY_PER_DAY)}/lot/day once owned.</p>
      <div class="row"><button data-action="sub-buy" ${ready && state.cash >= SUBDIVISION_LAND_COST ? "" : "disabled"}>Buy the subdivision — ${money(SUBDIVISION_LAND_COST)}</button></div>
      ${!owner ? `<p class="warn small">Register the business first — land is an owner's decision.</p>` : !ready ? `<p class="warn small">Reputation ${state.reputation} of ${SUBDIVISION_MIN_REP} — keep finishing work.</p>` : state.cash < SUBDIVISION_LAND_COST ? `<p class="warn small">Land is cash only — you have ${money(state.cash)} in the bank.</p>` : ""}
    </section>`;
  }
  const soldThrough = sub.lots.every((l) => l.sale?.occupiedDay !== undefined);
  const open = openJobs(state, ui);
  const nextLandCost = nextSubdivisionLandCost(state, SUBDIVISION_LAND_COST);
  const lots = sub.lots
    .map((lot) => {
      // v1.44: a lot with nothing left to decide — closed or
      // lived in — collapses to one summary row. Listed/offer
      // lots keep the full card: their buttons still matter.
      if (lot.sale?.occupiedDay !== undefined || lot.sale?.closedDay !== undefined) {
        const lived = lot.sale.occupiedDay !== undefined;
        return `<article class="card lot-summary"><div class="line"><h3>Lot ${lot.number}</h3><span class="chip">${lived ? `Lived in — the ${esc(lot.sale.family ?? "new")} family` : "Closed — moving in"}</span></div><p class="muted small">${num(lot.footprintSqFt)} sq ft · Finish Level ${lot.finishLevel ?? 2} · sold ${money(lot.sale.salePrice ?? lot.sale.askingPrice)}${lived ? ` · moved in day ${lot.sale.occupiedDay}` : ""}</p></article>`;
      }
      const next = nextGroundTask(lot);
      const crew = lotCrew(state, lot.id);
      const checklist = BUILD_ORDER.map((row) => {
        if (row.slice > 3)
          return `<div class="line"><span class="muted small">🔒 ${esc(row.label)}</span><span class="muted small">later slice</span></div>`;
        const task = row.id as (typeof GROUND_ORDER)[number];
        const doneTask = lotTaskDone(lot, task);
        const frac = Math.min(1, lot.done[task] / lot.required[task]);
        const stateLabel = doneTask
          ? "✓ verified"
          : lot.check?.[task] === "fault"
            ? "fault — rework"
            : next === task
              ? lot.done[task] > 0 ? `${pct(frac)}` : "next"
              : "waiting its turn";
        return `<div class="line"><span class="small">${doneTask ? "✓" : next === task ? "▸" : "·"} ${esc(row.label)}</span><span class="muted small">${stateLabel}</span></div>${next === task && lot.done[task] > 0 && !doneTask ? bar(frac, "var(--accent)", 4) : ""}`;
      }).join("");
      const logLines = lot.log.length
        ? lot.log.slice(-6).map((e) => `<p class="muted small">Day ${e.day} · ${esc(GROUND_TASK_INFO[e.task].label)} — ${esc(e.result)} <span class="muted">(${esc(e.workers.join(", "))})</span></p>`).join("")
        : `<p class="muted small">Build log is blank. The first entry is the survey.</p>`;
      const assignButtons = next
        ? state.workers
            .filter((w) => w.role !== "pm" && w.lotId === lot.id)
            .map(
              (w) =>
                `<button class="task on" data-action="ground-unassign" data-w="${w.id}">${esc(w.name)} · on lot ✕</button>`,
            )
            .join("") +
          dropDown({
            action: "ground-assign",
            valueField: "w",
            label: `${t(lang, "picker.addCrew")} Lot ${lot.number}`,
            value: "",
            data: { lot: lot.id },
            options: [
              { value: "", label: t(lang, "picker.addCrew") },
              ...state.workers
                .filter((w) => w.role !== "pm" && w.lotId !== lot.id)
                .map((w) => {
                  const blocker = groundBlocker(w, next);
                  return {
                    value: String(w.id),
                    label: `${w.name} · ${tradeStageLabel(w)}${blocker ? " (locked)" : ""}`,
                    disabled: !!blocker,
                    title: blocker ?? undefined,
                  };
                }),
            ],
          })
        : "";
      const leadTrade: Partial<Record<string, string>> = {
        survey: "surveyor", excavate: "operator", plumbing: "plumber",
        electrical: "electrician", forming: "concrete hand or framer", pouring: "concrete hand",
        framing: "framer", roofing: "roofer", roughPlumbing: "plumber", roughHvac: "HVAC hand", roughElectrical: "electrician",
        cabinetry: "cabinetmaker or framer", appliances: "plumber or electrician", hvacSet: "HVAC hand",
        finalInspection: "foreman",
      };
      const leadNote =
        next && taskNeedsLead(next) && crew.length > 0 && !lotHasLead(state, lot)
          ? `<p class="warn small">No lead on this lot — ${esc(GROUND_TASK_INFO[next].label.toLowerCase())} needs you, or a journeyperson ${leadTrade[next] ?? "of the trade"}, before progress accrues. Apprentices assist a lead; they don't sign off the work.</p>`
          : next === "backfill" && lotCuring(lot, state.time)
            ? `<p class="warn small">Foundation curing — backfill waits until the concrete can take the load. The crew is free; the lot is not.</p>`
            : next === "framing" && (state.lumberYard ?? 0) + (state.lumberFloor ?? 0) < 5
              ? `<p class="warn small">Framing draws lumber bundles from the yard — only ${Math.floor((state.lumberYard ?? 0) + (state.lumberFloor ?? 0))} on hand. Order ahead or the frame stalls.</p>`
              : next === "drywall" && state.boardsYard + state.boardsFloor < 20
                ? `<p class="warn small">Drywall draws boards from the yard — only ${Math.floor(state.boardsYard + state.boardsFloor)} on hand. Order ahead or the boarding stalls.</p>`
                : next === "roofing" && state.weatherUntil !== undefined && state.time < state.weatherUntil
                  ? `<p class="warn small">Precipitation on site — nobody shingles in the rain. The roof crew tarps and waits; wages run, the weather decides.</p>`
                  : next === "roofing" && crew.some((w) => !certValid(w, "workingAtHeights", state.time))
                    ? `<p class="warn small">Someone on this roof has no current Working at Heights card — incident risk more than doubles until it's renewed.</p>`
                    : next === "deficiencies" && lot.deficiencies?.length
                  ? `<p class="warn small">Open deficiencies: ${esc(lot.deficiencies.join("; "))}.</p>`
                  : "";
      const stageLabel = lot.sale?.soldDay !== undefined ? "Sold — awaiting closing" : lot.sale?.offer ? "Offer on the table" : lot.sale ? "Listed" : lotStageLabel(lot, state.time);
      return `
      <details class="card job-row" data-job-row="lot:${esc(lot.id)}"${open.has(`lot:${lot.id}`) ? " open" : ""}>
        <summary><span class="job-row-main"><strong>Lot ${lot.number}</strong><span class="muted small">${esc(stageLabel)}${next ? ` · next: ${esc(GROUND_TASK_INFO[next].label)}` : ""}${crew.length ? ` · crew: ${crew.map((w) => esc(w.name)).join(", ")}` : ""}</span></span><span class="chip">${esc(stageLabel)}</span></summary>
        <p class="muted small">${num(lot.footprintSqFt)} sq ft footprint · ${lot.plot.investigated ? `${lot.plot.soil} soil · bedrock ${lot.plot.bedrock} · water ${lot.plot.water} · ${lot.plot.trees} trees` : "ground unknown until surveyed"} · work in progress ${money(lotWipValue(state, lot))}${lot.gradeUse ? ` · material grade so far: ${gradeAvgLabel(gradeAvgOf(lot.gradeUse))}` : ""}</p>
        ${next ? `${dropDown({
          action: "lot-grade",
          valueField: "grade",
          label: `${t(lang, "picker.lotGrade")} — Lot ${lot.number}`,
          showLabel: true,
          value: lot.materialGrade ?? "standard",
          data: { lot: lot.id },
          options: GRADE_IDS.map((g) => ({ value: g, label: `${GRADES[g].label} consumables` })),
        })}
        ${(() => {
          const kind = EQUIPMENT_FOR_TASK[next];
          if (!kind) return "";
          const owned = unitsOf(state, kind);
          if (!owned.length)
            return `<p class="muted small">Equipment for ${esc(GROUND_TASK_INFO[next].label.toLowerCase())}: renting the ${EQUIPMENT[kind].label.toLowerCase()} by the shift-day. Owning one is on the fleet panel below.</p>`;
          const here = owned.find((u) => u.site === lot.id);
          return `<p class="muted small">Equipment: your ${EQUIPMENT[kind].label.toLowerCase()} ${here ? `stands on this lot (condition ${Math.round(here.condition)}%)` : "will float over when the crew works — rental covers until it lands"}; needs ${esc(EQUIPMENT[kind].operatorLabel)}.</p>`;
        })()}` : ""}
        ${checklist}
        ${leadNote}
        ${packageBlock(state, lot, lot.footprintSqFt, lot, null)}
        ${next ? `<p class="muted small">Assign crew to ${esc(GROUND_TASK_INFO[next].label.toLowerCase())}:</p><div class="tasks">${assignButtons}</div>${lot.sub ? `<p class="muted small">Subbed: ${esc(lot.sub.firm)} on ${esc(GROUND_TASK_INFO[lot.sub.task].label.toLowerCase())} — ${money(lot.sub.price)} fixed, ${money(lot.sub.paid)} drawn.</p>` : ""}` : saleBlock(state, lot)}
        <details><summary>Build log</summary>${logLines}</details>
      </details>`;
    })
    .join("");
  return `
    <section class="card">
      <h2>${esc(sub.name)}</h2>
      <p class="muted small">Your subdivision in ${sub.town === "portsable" ? "Port Sable" : "New Halston"} — bought day ${sub.boughtDay} for ${money(sub.landCost)}. Carrying ${money(sub.lots.reduce((sum, l) => sum + lotCarryPerDay(l), 0))}/day (complete-but-unsold houses bill ${money(COMPLETE_CARRY_PER_DAY)}/day — taxes, insurance, utilities). Survey to final inspection — in order, logged, inspected before anything is covered. A house is not sellable and not livable until every task in its log is complete and in order; then the log prices the sale, closing pays the balance, and a family moving in makes it a home.${state.subdivisionRecord?.housesSold ? ` Track record: ${state.subdivisionRecord.housesSold} sold, ${state.subdivisionRecord.housesOccupied} occupied — developer land terms read it.` : ""}</p>
      ${soldThrough ? `<div class="row"><button data-action="sub-buy" ${state.cash >= nextLandCost ? "" : "disabled"}>Buy the next subdivision — ${money(nextLandCost)} cash</button></div><p class="muted small">This street sold through and families live here. The next field is dearer ground; your track record talks it down.</p>` : ""}
    </section>
    ${lots}`;
}

/**
 * The Supply Web (v1.30): each town's specialization, derived from
 * what stands there, and the links the player can build into it.
 * Specialization is shown always; it prices nothing until a link
 * (yard → depot → siding) exists. Flows read into the town you're
 * based in; cross-town flow loses 35% to the road.
 */
function supplyPanel(state: GameState): string {
  const owner = careerStageOf(state) === "owner";
  const based = townOf(state);
  const townBlocks = TOWN_IDS.map((town) => {
    const spec = townSpec(state, town);
    const reasons = townSpecReasons(state, town);
    const rows = SUPPLY_LINES.map((line) => {
      const def = SUPPLY_DEFS[line];
      const level = supplyLevel(state, town, line);
      const flow = supplyFlow(state, line, based);
      const isSource = flow.flow > 0 && flow.source === town;
      const nextCost = level < 3 ? SUPPLY_LEVEL_COSTS[level] : null;
      return `
      <div class="line"><span><strong>${esc(def.label)}</strong> <span class="muted small">specialization ${spec[line]}/100${level ? ` · ${esc(def.linkNames[level - 1])} (level ${level}) · upkeep ${money(level * SUPPLY_UPKEEP_PER_LEVEL)}/day` : " · no link built"}</span><br><span class="muted small">${esc(def.blurb)}</span>${isSource ? `<br><span class="small">Flowing into ${esc(townName(based))} at ${Math.round(flow.flow * 100)}%${flow.remote ? " across the road (transport eats 35%; orders +4 h until level 3)" : " locally"}.</span>` : ""}</span><span>${nextCost === null ? `<span class="chip">Siding built ✓</span>` : owner ? `<button data-action="supply-invest" data-town="${town}" data-line="${line}">Build ${esc(def.linkNames[level].toLowerCase())} — ${money(nextCost)}</button>` : `<span class="muted small">${money(nextCost)}</span>`}</span></div>
      ${bar(spec[line] / 100, "var(--accent)", 4)}`;
    }).join("");
    return `
      <h3>${esc(townName(town))}${town === based ? " — you're based here" : ""}</h3>
      <p class="muted small">${reasons.length ? `Why: ${esc(reasons.join(" · "))}.` : "Nothing built here yet that a supply line can read — specialization grows from what stands."}</p>
      ${rows}`;
  }).join("");
  const upkeep = state.supply?.upkeepPaid ?? 0;
  const pkgSpend = state.supply?.packageSpend ?? 0;
  return `
    <section class="card">
      <h2>The supply web — towns feeding towns</h2>
      <p class="muted small">Each town specializes in what was built there: the mill town saws lumber, the farm town feeds people, Port Sable's harbour imports cheap. A specialization prices nothing until you build a link into it — yard, then depot, then siding. Local flow arrives whole; cross-town flow loses 35% to the road. Board and lumber ease up to 9%, shortage spikes mute, component imports ease up to 12%, food supports population where housing can take it.${owner ? "" : " Register the business to build links."}</p>
      ${townBlocks}
      ${upkeep || pkgSpend ? `<p class="muted small">Web so far: ${money(upkeep)} of link upkeep · ${money(pkgSpend)} spent on masonry/glazing packages.</p>` : ""}
    </section>`;
}

/** Masonry/glazing package rows for a lot or project card (v1.30):
 * ordered packages with state, and firm quotes where orderable. */
function packageBlock(
  state: GameState,
  holder: { packages?: import("../game/types").PackageOrder[] },
  areaSqFt: number,
  lot: Lot | null,
  project: Project | null,
): string {
  const rows: string[] = [];
  for (const pkg of holder.packages ?? []) {
    const def = PACKAGE_DEFS[pkg.kind];
    const status =
      pkg.state === "ordered"
        ? `crew lands day ${pkg.arriveDay}`
        : pkg.state === "installing"
          ? `installing · ${pkg.installDaysLeft} day${pkg.installDaysLeft === 1 ? "" : "s"} left${pkg.kind === "masonry" ? " (weather holds mortar)" : ""}`
          : pkg.state === "installed"
            ? `installed clean day ${pkg.doneDay}`
            : `installed day ${pkg.doneDay} — fault: ${def.faultLabel}`;
    rows.push(
      `<div class="line"><span>${esc(def.label)} — ${esc(pkg.firm)}</span><span class="muted small">${status} · ${money(pkg.price)}${pkg.state === "ordered" || pkg.state === "installing" ? ` · balance ${money(pkg.price - pkg.depositPaid)} on completion` : ""}</span></div>`,
    );
  }
  for (const kind of PACKAGE_KINDS) {
    const blocker = lot ? lotPackageBlocker(state, lot, kind) : projectPackageBlocker(state, project!, kind);
    if (blocker) continue;
    const def = PACKAGE_DEFS[kind];
    for (const firm of def.firms) {
      const q = packageQuote(kind, firm, areaSqFt, lot !== null);
      const action = lot
        ? `data-action="lot-package" data-lot="${lot.id}" data-kind="${kind}" data-firm="${firm.id}"`
        : `data-action="project-package" data-p="${project!.id}" data-kind="${kind}" data-firm="${firm.id}"`;
      rows.push(
        `<div class="line"><span>${esc(def.label)} — ${esc(firm.name)}<br><small class="muted">${esc(firm.blurb)} ${reliabilityWord(firm.reliability)} · lands in ${firm.leadDays}d · installs ${firm.installDays}d${kind === "masonry" ? " · mortar waits on rain and deep cold" : ""} · ${lot ? `+${Math.round((def.saleMult - 1) * 1000) / 10}% sale if clean` : `${Math.round(def.contractBonus * 1000) / 10}% contract bonus if in before completion`}</small></span><button ${action}>Order — ${money(q.price)} (${money(q.deposit)} deposit)</button></div>`,
      );
    }
  }
  if (!rows.length) return "";
  return `<div class="sub-box"><p class="small"><strong>Specialist packages — masonry & glazing</strong> <span class="muted small">(subcontractor firms; specialists stay specialists)</span></p>${rows.join("")}</div>`;
}

/**
 * Iron & Grades (v1.29): the equipment fleet panel. Buy vs rent
 * with the breakeven stated before committing; owned units show
 * condition, where they stand, and service/sell. Rental fallback
 * is the default everywhere — owning is the opt-in.
 */
function fleetPanel(state: GameState): string {
  if (careerStageOf(state) !== "owner") return "";
  const siteLabel = (site: string): string => {
    if (site === "yard") return "in the yard";
    const lot = state.subdivision?.lots.find((l) => l.id === site);
    if (lot) return `on Lot ${lot.number}`;
    const p = (state.projects ?? []).find((x) => x.id === site);
    return p ? `at ${p.name}` : "on site";
  };
  const rows = EQUIPMENT_KINDS.map((kind) => {
    const def = EQUIPMENT[kind];
    const owned = unitsOf(state, kind);
    const unitRows = owned
      .map((u) => {
        const down = u.downUntil !== undefined && state.time < u.downUntil;
        const transit = !down && u.transitUntil !== undefined && state.time < u.transitUntil;
        const status = down
          ? `down until day ${dayOf(u.downUntil!)}`
          : transit
            ? "on the float"
            : siteLabel(u.site);
        return `
      <div class="line"><span>Your ${def.label.toLowerCase()} · ${status} · ${Math.round(u.hoursWorked)} worked h</span><span class="chip${u.condition < 40 ? " warn" : ""}">condition ${Math.round(u.condition)}% · ${conditionLabel(u.condition)}</span></div>
      ${bar(u.condition / 100, u.condition < 40 ? "var(--red, #b33)" : "var(--green)", 4)}
      <div class="row">
        <button data-action="fleet-service" data-id="${u.id}" ${u.condition >= 99 ? "disabled" : ""}>Service — ${money(serviceCost(u))} (condition to 100%, back tomorrow)</button>
        <button data-action="fleet-sell" data-id="${u.id}">Sell — ${money(sellValue(u))}</button>
      </div>`;
      })
      .join("");
    return `
      <div class="line"><h3>${def.label}</h3><span class="chip">${owned.length ? `${owned.length} owned` : `renting · ${money(def.headlineRentPerDay)}/day`}</span></div>
      <p class="muted small">${esc(def.blurb)} Buy ${money(def.buyPrice)} · maintenance ${money(def.maintPerDay)}/worked day · upkeep ${money(def.upkeepPerDay)}/day · float ${money(def.transportFee)} between sites · needs ${esc(def.operatorLabel)}. <strong>Breakeven ≈ ${breakevenDays(kind)} worked days</strong> against the ${money(def.headlineRentPerDay)}/day rental.</p>
      ${unitRows}
      <div class="row"><button data-action="fleet-buy" data-kind="${kind}">Buy ${owned.length ? "another" : "the"} ${def.label.toLowerCase()} — ${money(def.buyPrice)}</button></div>`;
  }).join("");
  const stats = state.fleet?.stats;
  const statsLine =
    stats && stats.workedDays > 0
      ? `<p class="muted small">Fleet so far: ${stats.workedDays.toFixed(0)} worked days · ${money(stats.rentSaved)} of rent not paid · ${money(stats.maintenancePaid)} maintenance · ${money(stats.transportPaid)} floats · ${stats.breakdowns} breakdown${stats.breakdowns === 1 ? "" : "s"}.</p>`
      : "";
  return `
    <section class="card">
      <h2>Iron — equipment fleet</h2>
      <p class="muted small">Renting is the default and always available (operated rental, billed per shift-day worked). Owned iron dispatches itself to the lot or site that needs it, works a little faster, and bills maintenance instead of rent — but it wears, breaks when neglected, rides a float between sites, and needs your own operator. Busy, broken or operator-less, the rental covers.</p>
      ${rows}
      ${statsLine}
    </section>`;
}

function scenarioCard(state: GameState, detailed = false): string {
  const progress = scenarioProgress(state);
  if (!progress) return "";
  const { def } = progress;
  const name = lang === "fr" ? (def.nameFr ?? def.name) : def.name;
  const goalLabel = lang === "fr" ? (def.goalLabelFr ?? def.goalLabel) : def.goalLabel;
  const statusChip =
    progress.status === "active"
      ? "Scenario"
      : progress.status === "won"
        ? "Complete"
        : def.hard
          ? "Lapsed"
          : "Failed";
  const conditionValue = (c: (typeof progress.conditions)[number]): string =>
    c.kind === "cash" || c.kind === "debtFree"
      ? `${money(c.current)} / ${money(c.target)}`
      : c.kind === "registered" || c.kind === "inheritedProject"
        ? c.met
          ? "done"
          : "not yet"
        : `${c.current.toLocaleString()} / ${c.target.toLocaleString()}`;
  const rows = progress.conditions
    .map(
      (c) => `
      <div class="line"><span>${keep(esc(lang === "fr" ? c.labelFr : c.label))}</span><span>${c.met ? "✓ " : ""}${conditionValue(c)}</span></div>
      ${bar(c.fraction, "var(--yellow)")}`,
    )
    .join("");
  const terms =
    detailed && def.terms
      ? `<p class="muted small">${keep(esc(lang === "fr" ? (def.termsFr ?? def.terms) : def.terms))}</p>`
      : "";
  const footer =
    progress.status === "active"
      ? `Day ${progress.day} of ${progress.days} · ${progress.daysLeft} day${progress.daysLeft === 1 ? "" : "s"} left in the window${def.hard ? ` · +${def.legacyReward ?? 0} legacy on completion; if the window closes first, the goal lapses and the career continues` : ""}`
      : progress.status === "won"
        ? `Done${state.scenario?.resolvedDay ? ` on day ${state.scenario.resolvedDay}` : ""}. The career continues underneath, open-ended now.`
        : def.hard
          ? "The window closed — the goal lapsed with no penalty, and the career continues underneath."
          : "The deadline passed. The sandbox continues.";
  return `
    <section class="card">
      <div class="line"><h2>${keep(esc(name))}</h2><span class="chip">${statusChip}</span></div>
      <p class="muted small">${keep(esc(goalLabel))}</p>
      ${terms}
      ${rows}
      <p class="muted small">${footer}</p>
    </section>`;
}

function cardsPage(state: GameState): string {
  // The Codex Complete (v1.38): thirty cards on four shelves —
  // Site craft / Business / Town / People — each with its own
  // completion count. Collection is derived from career facts
  // (codex.ts), so veterans collect retroactively; glossary
  // terms a card teaches cross-link to the Record codex.
  const collected = collectedCardIds(state);
  const termChips = (terms?: string[]): string =>
    terms?.length
      ? `<p class="small muted">${lang === "fr" ? "Termes du glossaire" : "Glossary terms"}: ${terms
          .map((term) => `<a href="#glossary-${term.toLowerCase().replace(/[^a-z0-9]+/g, "-")}">${esc(term)}</a>`)
          .join(" · ")}</p>`
      : "";
  const cardHtml = (c: (typeof CARDS)[number]): string => {
    if (collected.has(c.id)) {
      const fr = lang === "fr" ? CARDS_FR[c.id] : undefined;
      return keep(`
      <article class="card">
        <h2>${esc(fr?.title ?? c.title)}</h2>
        <p>${esc(fr?.body ?? c.body)}</p>
        <div class="realworld"><span class="pixel small">${lang === "fr" ? "Sur un vrai chantier" : "On a real site"}</span><p>${esc(fr?.realWorld ?? c.realWorld)}</p></div>
        ${termChips(c.terms)}
      </article>`);
    }
    return `
      <article class="card">
        <h2 class="muted">🔒 Locked</h2>
        <p class="muted small">${lang === "fr" ? "Déblocage" : "Unlock"}: ${esc((lang === "fr" ? CARDS_FR[c.id]?.hint : undefined) ?? c.hint)}</p>
      </article>`;
  };
  const shelves = codexShelves(state)
    .map(
      (shelf) => `
    <section class="card">
      <div class="line"><h2>${keep(esc(lang === "fr" ? shelf.labelFr : shelf.label))}</h2><span class="pixel accent">${shelf.collected}/${shelf.total}</span></div>
    </section>
    ${shelf.cards.map(cardHtml).join("")}`,
    )
    .join("");
  return `
    <section class="card">
      <div class="line"><h2>Collection</h2><span class="pixel accent">${collected.size}/${CARDS.length}</span></div>
      <p class="muted small">Collected ${collected.size}/${CARDS.length}. Cards unlock the moment the lesson happens on your sites.</p>
    </section>
    ${shelves}`;
}

const promiseText = (state: GameState, p: Project): string => {
  if (!p.gig?.promiseDay) return "";
  const days = p.gig.promiseDay - dayOf(state.time);
  const stage = p.gig.penaltyStage ?? 0;
  if (stage === 2) return `Promise missed by 3+ days — 25% docked, client walks day ${p.gig.promiseDay + 6}`;
  if (stage === 1) return `Promise slipped — 10% docked; 25% at day ${p.gig.promiseDay + 3}`;
  if (days < 0) return `Promise overdue — dock starts tomorrow`;
  if (days === 0) return `Promise due today (day ${p.gig.promiseDay})`;
  return `Promise due in ${days} day${days === 1 ? "" : "s"} (day ${p.gig.promiseDay})`;
};

const gigPhaseState = (_state: GameState, p: Project): string => {
  if (p.inspectionFaults?.length)
    return `Fixing inspection faults — ${p.inspectionFaults.length} named, sign-off window to day ${p.faultFixBy ? clock(p.faultFixBy) : "?"}`;
  const next = gigNextTask(p);
  if (next) return `Ready: ${taskById(next).label}`;
  if (p.inspectionDueAt) return `Waiting on inspection ~${clock(p.inspectionDueAt)}`;
  return "Parked — nothing ready to work";
};

/**
 * Dispatch (v1.13 prologue; v1.14 owner crews): where everyone
 * stands, what each held gig needs, who is crewing it, what the hop
 * costs, and one suggested next move — always overridable, never a
 * lock. The week strip shows service promises against contract
 * inspections: double-booking across both boards, visible.
 */
function dispatchCard(state: GameState): string {
  const owner = careerStageOf(state) === "owner";
  const held = heldGigs(state);
  const loc = playerLocationOf(state);
  const strain = juggleStrain(state);
  const player = state.workers.find((w) => w.isPlayer);
  const playerTravel = player?.travel ?? state.travel;
  const current = held.find((p) => p.id === loc.projectId);
  const ready = held.filter((p) => gigNextTask(p));
  const crewOn = (p: Project): Worker[] =>
    state.workers.filter((w) => !w.travel && workerLocationOf(state, w).projectId === p.id && w.projectId === p.id);
  const crewEnRoute = (p: Project): Worker[] =>
    state.workers.filter((w) => (w.travel?.toProjectId ?? (w.isPlayer ? state.travel?.toProjectId : undefined)) === p.id);
  const uncrewedReady = [...ready]
    .filter((p) => crewOn(p).length === 0 && crewEnRoute(p).length === 0)
    .sort((a, b) => (a.gig?.promiseDay ?? 999) - (b.gig?.promiseDay ?? 999))[0];
  const earliestReady = [...ready].sort((a, b) => (a.gig?.promiseDay ?? 999) - (b.gig?.promiseDay ?? 999))[0];
  let suggestion: string;
  if (playerTravel)
    suggestion = `Driving to ${playerTravel.toLabel} — arriving ${clock(playerTravel.arrivesAt)}. Tools stay in the truck.`;
  else if (owner && uncrewedReady)
    suggestion = `${uncrewedReady.name} is ready with nobody on it — dispatch a crew from the Crew tab; the hop is quoted before anyone rolls. Earliest promise first.`;
  else if (current && gigNextTask(current))
    suggestion = `Stay at ${current.name} and ${taskById(gigNextTask(current)!).label.toLowerCase()} — you're already standing there.`;
  else if (earliestReady && !owner) {
    const q = travelQuoteFor(state, loc, projectLocation(earliestReady));
    suggestion =
      state.cash < q.gas
        ? `Not enough for gas — finish and get paid, or wait. ${earliestReady.name} is ready, but the hop is $${q.gas} and you have $${Math.max(0, Math.floor(state.cash))}.`
        : current
          ? `${current.name} is parked — drive to ${earliestReady.name} and ${taskById(gigNextTask(earliestReady)!).label.toLowerCase()} while it waits.`
          : `Drive to ${earliestReady.name} and ${taskById(gigNextTask(earliestReady)!).label.toLowerCase()} — earliest promise first.`;
  } else if (held.length)
    suggestion = owner
      ? "Held service work is crewed or parked on inspections — the contract board sets the pace until a promise presses."
      : "Every held gig is parked on an inspection — practise at the yard, or wait for the inspector. Buffer is not laziness.";
  else
    suggestion = owner
      ? `No service gigs held — the Service board on the Bids tab posts ${servicePostingCap(state)} at your name. Cash on completion smooths the GC payment lag.`
      : "No gigs held — the board on the Bids tab has three different days of work. You can hold two.";
  const rows = held
    .map((p) => {
      const here = loc.projectId === p.id && !playerTravel;
      const q = travelQuoteFor(state, loc, projectLocation(p));
      const afford = canPayGas(state, q.gas);
      const on = crewOn(p);
      const enRoute = crewEnRoute(p);
      const crewLine = owner
        ? `<span class="muted">Crew: ${on.length ? on.map((w) => esc(w.name)).join(", ") : "nobody on site"}${enRoute.length ? ` · en route: ${enRoute.map((w) => esc(w.name)).join(", ")}` : ""}</span>`
        : "";
      return `<div class="dispatch-row">
        <div class="dispatch-main">
          <strong>${esc(p.name)}</strong>
          <span class="muted">${p.gig ? `${GIG_ARCHETYPE_LABELS[p.gig.archetype]} · ${esc(p.gig.client)} · ${gigScopeOf(p).map((ph) => GIG_PHASE_LABELS[ph]).join(" → ")} · client supplies material` : "Gig"}</span>
          <span>${gigPhaseState(state, p)}</span>
          ${crewLine}
          <span class="${(p.gig?.penaltyStage ?? 0) > 0 ? "warn-text" : "muted"}">${promiseText(state, p)}</span>
        </div>
        <div class="dispatch-hop">
          ${
            here
              ? `<span class="chip">You're here</span>`
              : `<span class="muted">Your hop: ${q.distanceKm.toFixed(1)} km · ${q.minutes} min · $${q.gas} gas</span>
                 <button data-action="travel" data-id="${p.id}" ${playerTravel || !afford ? "disabled" : ""}>Drive there</button>
                 ${!afford ? `<span class="warn-text">Not enough for gas — finish and get paid, or wait.</span>` : ""}`
          }
          ${owner ? `<span class="muted small">Crew hops: Crew tab, quoted per worker.</span>` : ""}
        </div>
      </div>`;
    })
    .join("");
  // Two-week strip (v1.25): promises, inspections, fault windows
  // and planned phases together — double booking visible before
  // it bites. Two rows of seven; the horizon you can pin to.
  const today = dayOf(state.time);
  const promiseDays = held.map((p) => p.gig?.promiseDay).filter((d) => d !== undefined);
  const collision = promiseDays.some((d, i) => promiseDays.indexOf(d) !== i);
  const cells = Array.from({ length: PLAN_HORIZON_DAYS }, (_, i) => {
    const day = today + i;
    const marks: string[] = [];
    for (const p of held) {
      if (p.gig?.promiseDay === day) marks.push(`<span class="week-mark promise">Promise: ${esc(p.name.split(",")[0])}</span>`);
      if (p.inspectionDueAt && dayOf(p.inspectionDueAt) === day) marks.push(`<span class="week-mark">Inspection: ${esc(p.name.split(",")[0])}</span>`);
      if (p.faultFixBy && dayOf(p.faultFixBy) === day) marks.push(`<span class="week-mark promise">Faults due: ${esc(p.name.split(",")[0])}</span>`);
    }
    if (owner)
      for (const p of contractProjects(state)) {
        if (p.inspectionDueAt && dayOf(p.inspectionDueAt) === day)
          marks.push(`<span class="week-mark">Contract inspection: ${esc(p.name.split(",")[0])}</span>`);
      }
    for (const pin of pinsOf(state).filter((x) => x.day === day)) {
      const buffer = pinBufferDays(state, pin);
      marks.push(
        `<span class="week-mark plan${pin.honouredDay !== undefined ? " kept" : ""}">${pin.auto ? "⚙" : "📌"} ${esc(pinLabel(state, pin))}${buffer !== null && buffer > 0 ? ` · ${buffer}d buffer` : ""}${pin.slipped ? ` · slipped ×${pin.slipped}` : ""}</span>`,
      );
    }
    return `<div class="week-cell ${i === 0 ? "today" : ""}"><strong>Day ${day}</strong>${marks.join("") || `<span class="muted">—</span>`}</div>`;
  }).join("");
  return `<section class="card dispatch">
    <div class="card-head"><h3>Dispatch</h3><span class="chip">${held.length}/${gigSlotCap(state)} ${owner ? "service gigs" : "gigs"} held</span></div>
    <p class="muted">${playerTravel ? `On the road: ${esc(playerTravel.fromLabel)} → ${esc(playerTravel.toLabel)}, arriving ${clock(playerTravel.arrivesAt)}.` : `You are at: ${esc(loc.label)}.`}
    Word of mouth ${wordOfMouthOf(state)}/100 — ${wordOfMouthLabel(state).toLowerCase()}. Strain: <strong>${strain.level >= 2 ? "✕ " : strain.level === 1 ? "⚠ " : "✓ "}${strain.label}</strong> — ${esc(strain.reason)}</p>
    <p class="suggestion">Suggested next move: ${esc(suggestion)}</p>
    ${rows || `<p class="muted">Nothing held. ${gigSlotCap(state)} slots, one calendar — pick promises you can keep.</p>`}
    <div class="week-strip">${cells}</div>
    ${collision || strain.level > 0 ? `<p class="warn-text">⚠ Double-booked: promises collide this week. Strain dulls the eye — fatigue climbs faster, inspections and grades suffer. Buffer is not laziness.</p>` : ""}
    ${helpNote(state, "strain")}${helpNote(state, "wordOfMouth")}
  </section>`;
}

/**
 * The Calendar (v1.25): pin phases to days across a two-week
 * horizon — phase one Monday, phase two Thursday, because Tuesday
 * and Wednesday belong to other projects. Tap-to-plan (no drag
 * library; phone first). Double booking and short scheduling warn
 * visibly and never block. Advisory by default; binding is earned
 * with a foreman/PM and the plan becomes policy.
 */
function plannerCard(state: GameState): string {
  const pins = [...pinsOf(state)].sort((a, b) => a.day - b.day || a.id - b.id);
  const manual = pins.filter((pin) => !pin.auto);
  const auto = pins.filter((pin) => pin.auto);
  const stats = state.calendar?.stats;
  const binding = planBinding(state);
  const earned = bindingEarned(state);
  const appetite = appetiteOf(state);
  const dial = APPETITES.map(
    (a) =>
      `<button data-action="appetite" data-value="${a}" aria-pressed="${a === appetite}" class="${a === appetite ? "primary" : ""}">${APPETITE_INFO[a].glyph} ${t(lang, `appetite.${a}` as never)}</button>`,
  ).join("");
  const rows = plannablePhases(state)
    .map((r) => {
      const task = r.kind === "lot" ? r.groundTask! : r.task!;
      const today = dayOf(state.time);
      const picker = dropDown({
        action: "plan-pin",
        valueField: "offset",
        label: `${t(lang, "picker.pinDay")} ${r.label}`,
        value: "",
        data: { kind: r.kind, id: r.id, task },
        options: [
          { value: "", label: t(lang, "picker.pinDay") },
          ...[0, 1, 3, 7].map((offset) => ({
            value: String(offset),
            label: `${offset === 0 ? t(lang, "picker.today") : `+${offset}d`} · day ${today + offset}`,
          })),
        ],
      });
      return `<div class="dispatch-row">
        <div class="dispatch-main"><strong>${esc(r.label)}</strong><span class="muted">${esc(r.sub)}</span></div>
        <div class="dispatch-hop">${picker}</div>
      </div>`;
    })
    .join("");
  const pinRow = (pin: (typeof pins)[number]) => {
    const warnings = pin.auto ? [] : planWarnings(state, pin);
    const buffer = pinBufferDays(state, pin);
    return `<div class="dispatch-row">
        <div class="dispatch-main">
          <strong>Day ${pin.day} — ${pin.auto ? "⚙" : "📌"} ${esc(pinLabel(state, pin))}</strong>
          <span class="muted">${pin.auto ? "Foreman's plan — replans every morning around inspection waits." : pin.honouredDay !== undefined ? "Kept — crew took it up as planned." : binding ? "Binding — the foreman's board prefers this on its day." : "Your override — honoured until cleared or done."}${buffer !== null ? (buffer > 0 ? ` Buffer ${buffer} day${buffer === 1 ? "" : "s"} before the promise.` : buffer === 0 ? " No buffer — planned on the promise day itself." : ` Planned ${-buffer} day${buffer === -1 ? "" : "s"} past the promise.`) : ""}${pin.slipped ? ` Slipped ×${pin.slipped}.` : ""}</span>
          ${warnings.map((w) => `<span class="warn-text">⚠ ${esc(w)}</span>`).join("")}
        </div>
        ${pin.auto ? "" : `<div class="dispatch-hop"><button data-action="plan-unpin" data-id="${pin.id}">Unpin</button></div>`}
      </div>`;
  };
  return `<section class="card planner">
    <div class="card-head"><h3>The Calendar</h3><span class="chip">${APPETITE_INFO[appetite].glyph} ${t(lang, `appetite.${appetite}` as never)} · ${auto.length} planned${manual.length ? ` · ${manual.length} override${manual.length === 1 ? "" : "s"}` : ""}</span></div>
    <p class="muted">The foreman plans the week — phases flow around inspection waits, and the strip above is the readout. You set the appetite; pin a phase yourself only to override. Buffer is not laziness.</p>
    <div class="row wrap" role="group" aria-label="${t(lang, "appetite.title")}">${dial}</div>
    <p class="muted small">${esc(APPETITE_INFO[appetite].blurb)} ${esc(appetiteForecast(state, appetite))}</p>
    ${
      earned
        ? `<p><button data-action="plan-binding" data-value="${binding ? "0" : "1"}">${binding ? "Make the plan advisory" : "Make the plan binding"}</button>
           <span class="muted small">${binding ? "The foreman's board prefers pinned work on its day, here or while you're away. Your manual assignments still win." : "Binding: the plan becomes policy, executed by your foreman like every delegation rule."}</span></p>`
        : `<p class="muted small">Binding plans are earned by putting a foreman or project manager on staff — somebody has to run the board. Until then the calendar advises and you drive.</p>`
    }
    ${stats && stats.kept + stats.slipped + stats.buffered > 0 ? `<p class="muted small">Plan record: ${stats.kept} kept · ${stats.slipped} slipped · ${stats.buffered} buffered promise${stats.buffered === 1 ? "" : "s"} kept.</p>` : ""}
    ${manual.map(pinRow).join("")}
    ${auto.map(pinRow).join("")}
    ${rows ? `<p class="muted small">Override the foreman: pin a phase to a day and the plan honours it until cleared or done.</p>${rows}` : `<p class="muted">Nothing to plan — hold a gig, win a contract, or buy the subdivision and the foreman's plan appears here.</p>`}
  </section>`;
}

/** The phase a job stands in, in one short phrase for its
 * folded row (v1.45). Gigs already speak this language
 * (gigPhaseState); contracts read it off the same progress the
 * card bars show. */
function projectPhaseLabel(state: GameState, p: Project): string {
  if (p.completed) return "Complete";
  if (p.stopWorkUntil > state.time) return "Stop-work order";
  if (p.inspectionFaults?.length) return "Fixing inspection faults";
  if (p.gig) return gigPhaseState(state, p);
  if (p.inspectionDueAt !== undefined)
    return `${p.inspectionKind === "framing" ? "Framing" : "Close-in"} inspection booked`;
  if (p.requiresDig && dugOf(p) < p.totalSqFt) return "Excavating";
  if (framedOf(p) < p.totalSqFt) return "Framing";
  if (insulatedOf(p) < p.totalSqFt) return "Insulating";
  if (p.hungWalls + p.hungCeilings < p.totalSqFt) return "Hanging board";
  if (p.taped < p.totalSqFt) return "Taping";
  return "Finishing";
}

/** Promise state, short enough for a folded row (v1.45). The
 * full sentence (promiseText) waits inside the expanded card. */
function promiseShort(state: GameState, p: Project): string {
  if (!p.gig?.promiseDay) return "";
  const stage = p.gig.penaltyStage ?? 0;
  if (stage === 2) return "⚠ promise missed — 25% docked";
  if (stage === 1) return "⚠ promise slipped — 10% docked";
  const days = p.gig.promiseDay - dayOf(state.time);
  if (days < 0) return "⚠ promise overdue";
  if (days === 0) return "promise due today";
  return `promise in ${days}d`;
}

/** Collapsible job rows (v1.45): every active job/gig stands as
 * one compact row — name · phase · % · promise — expanding to
 * the full card on tap. Grouped by town when work spans both,
 * contracts before service gigs within a town; a single town
 * needs no heading. Expansion state is view state (openJobs):
 * the player's current job opens by default, and once tapped,
 * rows stay as the player left them across the 1s redraw. */
function jobRows(state: GameState, act: Project[], ui: RenderUiState): string {
  if (!act.length) return "";
  const open = openJobs(state, ui);
  const row = (p: Project): string => {
    const promise = promiseShort(state, p);
    const phase = projectPhaseLabel(state, p);
    const frac = projectCompletion(p);
    return `<details class="card job-row phase-${phaseSlug(phase)}" data-job-row="p:${esc(p.id)}"${open.has(`p:${p.id}`) ? " open" : ""}>
      <summary><span class="job-row-main"><strong>${esc(p.name.split(",")[0])}</strong><span class="muted small"><span aria-hidden="true">${phaseIcon(phase)}</span> ${esc(phase)}${promise ? ` · ${esc(promise)}` : ""}</span></span>${statusPill(state, p)}<span class="pixel accent">${pct(frac)}</span><span class="job-glance">${bar(frac, "var(--accent)", 12)}<span class="job-glance-foot"><span>${pct(frac)}</span><span>${esc(phase)}</span></span></span></summary>
      ${projectCard(state, p, true)}
    </details>`;
  };
  const towns = [...new Set(act.map((p) => p.town ?? "halston"))];
  const group = (list: Project[]): string =>
    [...list.filter((p) => !p.gig), ...list.filter((p) => p.gig)].map(row).join("");
  if (towns.length < 2) {
    const contracts = act.filter((p) => !p.gig);
    const gigs = act.filter((p) => p.gig);
    if (!contracts.length || !gigs.length) return group(act);
    return `<h3 class="eyebrow">${t(lang, "jobs.contracts")}</h3>${contracts.map(row).join("")}<h3 class="eyebrow">${t(lang, "jobs.service")}</h3>${gigs.map(row).join("")}`;
  }
  return towns
    .map(
      (town) =>
        `<h3 class="eyebrow">${esc(townName(town as "halston" | "portsable"))}</h3>${group(act.filter((p) => (p.town ?? "halston") === town))}`,
    )
    .join("");
}


/** Expected cash-in timeline pill (v1.48, external consult
 * finding): a busy firm can starve on receivables it cannot
 * see. Each active job names its next receivable and its
 * holdback release — amount and day — beside the daily
 * payroll standing on it, so the trough is visible before
 * it is felt. Presentation only; reads receivables as billed. */
function cashInPill(state: GameState, p: Project): string {
  if (p.completed) return "";
  const mine = state.receivables
    .filter((r) => r.label.startsWith(p.name))
    .sort((a, b) => a.dueAt - b.dueAt);
  const next = mine.find((r) => !r.label.includes("holdback release"));
  const hold = mine.find((r) => r.label.includes("holdback release"));
  const crew = state.workers.filter((w) => workerProject(state, w) === p && !w.isPlayer);
  const payroll = crew.reduce((sum, w) => sum + w.wagePerHour * 8, 0);
  if (!next && !hold && payroll <= 0) return "";
  const day = (dueAt: number): number => Math.floor(dueAt / 1440) + 1;
  const parts: string[] = [];
  if (next) parts.push(`💵 ${t(lang, "cashin.next")}: ${money(next.amount)} · ${t(lang, "cashin.day")} ${day(next.dueAt)}`);
  if (hold) parts.push(`🔒 ${t(lang, "cashin.holdback")}: ${money(hold.amount)} · ${t(lang, "cashin.day")} ${day(hold.dueAt)}`);
  if (payroll > 0) parts.push(`${t(lang, "cashin.payroll")}: ${money(Math.round(payroll))}${t(lang, "cashin.perDay")}`);
  return `<p class="small"><span class="chip cashin-pill">${parts.join(" · ")}</span></p>`;
}

function projectCard(state: GameState, p: Project, bare = false): string {
  const wallsScope = p.totalSqFt * (1 - p.ceilingShare);
  const ceilScope = p.totalSqFt * p.ceilingShare;
  const stopped = p.stopWorkUntil > state.time;
  const assigned = state.workers.filter((w) => workerProject(state, w) === p);
  const body = `
      ${bare ? "" : `<div class="line"><h2>${esc(p.name)}</h2><span class="pixel accent">${pct(projectCompletion(p))}</span></div>`}
      <p class="muted small">${num(p.totalSqFt)} sq ft · ${money(p.contractValue)} · ${p.gig ? `${GIG_ARCHETYPE_LABELS[p.gig.archetype]} for the ${esc(p.gig.client.toLowerCase())}` : p.kind} · ${esc(p.quirk.label)}</p>
      ${p.specGrade === "premium" ? `<p class="small"><span class="chip">Premium spec</span> <span class="muted">Board averaging premium pays a ${Math.round(SPEC_BONUS_RATE * 100)}% bonus at completion${p.gradeUse?.board ? ` — board so far averages ${gradeAvgLabel(gradeAvgOf(p.gradeUse.board))}` : ""}.</span></p>` : p.gradeUse?.board || p.gradeUse?.lumber ? `<p class="muted small">Material grade so far — board: ${gradeAvgLabel(gradeAvgOf(p.gradeUse.board))} · lumber: ${gradeAvgLabel(gradeAvgOf(p.gradeUse.lumber))}.</p>` : ""}
      ${p.gig ? `<p class="${(p.gig.penaltyStage ?? 0) > 0 ? "warn-text" : "muted"} small">${promiseText(state, p)} · ${gigPhaseState(state, p)}</p>` : ""}
      ${assigned.length ? `<div class="chips">${assigned.map((w) => `<span class="chip">${esc(w.name)}</span>`).join("")}</div>` : ""}
      ${cashInPill(state, p)}
      ${
        p.inspectionDueAt !== undefined
          ? `<p class="warn small">${p.inspectionKind === "framing" ? "Framing" : "Close-in"} inspection booked for ${clock(p.inspectionDueAt)}</p>`
          : ""
      }
      ${
        framedOf(p) > 0
          ? `<p class="muted small">Inspections passed: framing ${pct(inspectedFramedOf(p) / p.totalSqFt)} · close-in ${pct(inspectedHungOf(p) / p.totalSqFt)} · failed ${p.inspectionsFailed ?? 0}</p>`
          : ""
      }
      ${faultCard(state, p)}
      ${stopped ? `<p class="danger">✕ Stop-work order until ${clock(p.stopWorkUntil)}</p>` : ""}
      ${p.completed ? `<p class="good">✓ Complete. Pick your next job in Bids.</p>` : ""}
      ${p.requiresDig ? `<div class="progress"><span>Excavated</span>${bar(dugOf(p) / p.totalSqFt, "#9a7b4f")}<span>${pct(dugOf(p) / p.totalSqFt)}</span></div>` : ""}
      ${!p.gig || gigScopeOf(p).includes("framing") ? `<div class="progress"><span>Framed</span>${bar(framedOf(p) / p.totalSqFt, "var(--yellow)")}<span>${pct(framedOf(p) / p.totalSqFt)}</span></div>` : ""}
      ${!p.gig || gigScopeOf(p).includes("insulation") ? `<div class="progress"><span>Insulated</span>${bar(insulatedOf(p) / p.totalSqFt, "var(--green)")}<span>${pct(insulatedOf(p) / p.totalSqFt)}</span></div>` : ""}
      ${!p.gig || gigScopeOf(p).includes("hang") ? `<div class="progress"><span>Walls hung</span>${bar(p.hungWalls / wallsScope)}<span>${pct(p.hungWalls / wallsScope)}</span></div>
      <div class="progress"><span>Ceilings hung</span>${bar(p.hungCeilings / ceilScope)}<span>${pct(p.hungCeilings / ceilScope)}</span></div>` : ""}
      ${!p.gig || gigScopeOf(p).includes("tape") ? `<div class="progress"><span>Taped</span>${bar(p.taped / p.totalSqFt, "var(--blue)")}<span>${pct(p.taped / p.totalSqFt)}</span></div>` : ""}
      ${p.gig && gigScopeOf(p).includes("hvac") ? `<div class="progress"><span>HVAC repair</span>${bar((p.hvacDone ?? 0) / p.totalSqFt, "var(--accent)")}<span>${pct((p.hvacDone ?? 0) / p.totalSqFt)}</span></div>` : ""}
      ${subSection(state, p)}
      ${hints(state, p)}`;
  // Bare: inside a folded job row (v1.45), whose summary already
  // carries the name and % — the card body stands without its
  // own section shell or heading.
  return bare ? body : `<section class="card site">${body}\n    </section>`;
}

/** The correction sheet (v1.7): while faults are outstanding, the
 * card names them, their severity and size, and how long is left in
 * the window before the corrections are void. */
function faultCard(state: GameState, p: Project): string {
  const faults = p.inspectionFaults;
  if (!faults?.length || p.completed) return "";
  const label = p.faultKind === "closein" ? "Close-in" : "Framing";
  const minsLeft = Math.max(0, (p.faultFixBy ?? state.time) - state.time);
  const hoursLeft = Math.floor(minsLeft / 60);
  const daysLeft = Math.floor(hoursLeft / 24);
  const leftText =
    hoursLeft < 24
      ? `${hoursLeft} h left`
      : hoursLeft % 24 === 0
        ? `${daysLeft} day${daysLeft === 1 ? "" : "s"} left`
        : `${daysLeft} day${daysLeft === 1 ? "" : "s"} ${hoursLeft % 24} h left`;
  return `
      <div class="fault-list">
        <p class="warn small"><strong>${label} inspection — corrections noted.</strong> Fix them inside the window and the inspector signs off without a return visit (${leftText}).</p>
        ${faults
          .map(
            (f) =>
              `<p class="small">${esc(f.label)} — ${f.severity} · ${Math.round(f.sqFt).toLocaleString()} sq ft${
                (f.done ?? 0) > 0
                  ? ` · ${Math.round(Math.min(f.done ?? 0, f.sqFt)).toLocaleString()} sq ft fixed`
                  : ""
              }</p>`,
          )
          .join("")}
        <p class="muted small">Assign crew to Fix inspection faults in the Crew tab.</p>
      </div>`;
}

function hints(state: GameState, p: Project): string {
  if (p.completed) return "";
  const crewW = state.workers.filter((w) => workerProject(state, w) === p);
  const out: string[] = [];
  const wholeSubRunning = (p.subs ?? []).some((s) => s.state === "active" && s.phase === "whole");
  if (p.solo && careerStageOf(state) === "labourer") {
    if (state.travel?.toProjectId === p.id)
      out.push(`You're driving here — arriving ${clock(state.travel.arrivesAt)}. No tools until the truck stops.`);
    else if (playerLocationOf(state).projectId !== p.id) {
      const q = travelQuoteFor(state, playerLocationOf(state), p.gig ?? { x: 0, y: 0 });
      out.push(
        state.cash < q.gas
          ? `You're not on this site, and the hop is $${q.gas} of gas you don't have — finish and get paid, or wait.`
          : `You're not on this site. Drive here from Dispatch: ${q.distanceKm.toFixed(1)} km, ${q.minutes} min, $${q.gas} gas.`,
      );
    }
  }
  if (!crewW.length && !wholeSubRunning && !(p.solo && careerStageOf(state) === "labourer"))
    out.push(
      isGigProject(p)
        ? "Nobody is dispatched to this service job. Assign crew in the Crew tab — the hop is quoted before anyone rolls."
        : "Nobody is assigned to this job. Assign crew in the Crew tab.",
    );
  if (isGigProject(p) && careerStageOf(state) === "owner") {
    const enRoute = crewW.filter((w) => w.travel?.toProjectId === p.id || (w.isPlayer && state.travel?.toProjectId === p.id));
    const onSite = crewW.filter((w) => !w.travel && workerLocationOf(state, w).projectId === p.id);
    const elsewhere = crewW.filter((w) => !enRoute.includes(w) && !onSite.includes(w));
    for (const w of enRoute) out.push(`${w.name} is driving here — no tools until the truck stops.`);
    for (const w of elsewhere) {
      const q = travelQuoteFor(state, workerLocationOf(state, w), projectLocation(p));
      out.push(
        canPayGas(state, q.gas)
          ? `${w.name} is assigned but standing at ${workerLocationOf(state, w).label} — dispatch the hop (${q.minutes} min, $${q.gas} gas) from the Crew tab.`
          : `${w.name} is stranded at ${workerLocationOf(state, w).label}: the hop is $${q.gas} of gas the firm can't cover — finish work and get paid, or wait for a receivable. Crew on a completable gig can always finish it.`,
      );
    }
  }
  for (const sub of p.subs ?? []) {
    if (sub.state !== "active") continue;
    if (crewW.some((w) => subBlocksTask(p, w.task)))
      out.push(
        `The ${sub.phase === "whole" ? "whole contract" : sub.phase} here is subbed to ${sub.firm} — your crew is stood down on it.`,
      );
  }
  const hanging = crewW.some((w) => w.task === "hangWalls" || w.task === "hangCeilings");
  const hung = p.hungWalls + p.hungCeilings;
  if (p.requiresDig && dugOf(p) < p.totalSqFt && framedOf(p) >= dugOf(p) - 1e-9 && crewW.some((w) => w.task === "frameWalls"))
    out.push("Framing waits on excavation.");
  if (crewW.length && p.requiresDig && dugOf(p) < p.totalSqFt && !crewW.some((w) => w.task === "excavate"))
    out.push("This site needs excavating first: Crew tab → Excavate.");
  if (crewW.length && gigScopeOf(p).includes("framing") && framedOf(p) === 0 && !crewW.some((w) => w.task === "frameWalls"))
    out.push(
      p.solo
        ? "Frame the walls first: Crew tab → Frame walls. The homeowner supplies the material."
        : "Frame the walls first: Crew tab → Frame walls. You will need lumber on the floor.",
    );
  if (
    !p.solo &&
    crewW.some((w) => w.task === "frameWalls") &&
    !subBlocksTask(p, "frameWalls") &&
    framedOf(p) < p.totalSqFt &&
    framedOf(p) < dugOf(p) - 1e-9 &&
    (state.lumberFloor ?? 0) <= 0.01
  )
    out.push(
      (state.lumberYard ?? 0) > 0
        ? "Framing is out of lumber on the floor. Stock floors to move bundles from the yard."
        : "Framing is out of lumber on the floor. Order more bundles, then stock the floors when they land.",
    );
  if (crewW.length && !(p.solo && careerStageOf(state) === "labourer")) {
    const report = supervisionReport(state, p);
    if (report.supervised > report.capacity)
      out.push(
        `Supervision is over capacity (${report.supervised}/${report.capacity}) — non-lead output is down to ${pct(report.efficiency)} and incident risk is up. Add or train a lead in the Crew tab.`,
      );
  }
  const away = crewW.filter(
    (w) =>
      w.task !== "idle" &&
      ((w.trainingUntil !== undefined && w.trainingUntil > state.time) ||
        (w.injuredUntil !== undefined && w.injuredUntil > state.time) ||
        (w.chargedUntil !== undefined && w.chargedUntil > state.time)),
  );
  for (const w of away)
    out.push(
      w.trainingUntil !== undefined && w.trainingUntil > state.time
        ? `${w.name} is away at training — their task waits until they're back.`
        : w.chargedUntil !== undefined && w.chargedUntil > state.time
          ? `${w.name} is away facing charges — their task waits until they're back.`
          : `${w.name} is off injured — their task waits until they're back.`,
    );
  if (crewW.some((w) => w.task === "insulate") && insulatedOf(p) >= framedOf(p) - 1e-9 && framedOf(p) < p.totalSqFt)
    out.push("Insulation waits on framing — it can only cover walls that exist.");
  // Partial scope, said plainly (v1.52.1): no insulation was sold
  // on this job, so there is nothing to insulate — hang is next.
  if (
    p.gig &&
    !gigScopeOf(p).includes("insulation") &&
    gigScopeOf(p).includes("framing") &&
    framedOf(p) >= p.totalSqFt - 1e-9 &&
    gigScopeOf(p).includes("hang") &&
    p.hungWalls + p.hungCeilings < p.totalSqFt - 1e-9
  )
    out.push(
      inspectedFramedOf(p) >= framedOf(p) - 1e-9
        ? "No insulation in this scope — the cavities came done. Next step: hang board."
        : "No insulation in this scope — the cavities came done. Board waits on the framing inspection.",
    );
  // In scope but un-inspected (v1.52.1): name the gate before the
  // player goes looking for an Insulate button that "doesn't work".
  if (
    gigScopeOf(p).includes("insulation") &&
    insulatedOf(p) < Math.min(p.totalSqFt, framedOf(p)) - 1e-9 &&
    inspectedFramedOf(p) < framedOf(p) - 1e-9 &&
    !crewW.some((w) => w.task === "insulate")
  )
    out.push(
      p.inspectionDueAt !== undefined
        ? `Insulation waits on the framing inspection (booked for ${clock(p.inspectionDueAt)}). Insulating before sign-off risks tear-out.`
        : "Insulation waits on the framing inspection. Insulating before sign-off risks tear-out.",
    );
  const coverer = crewW.find((w) => w.task === "insulate");
  if (coverer && gigScopeOf(p).includes("insulation") && insulatedOf(p) >= inspectedFramedOf(p) && framedOf(p) > inspectedFramedOf(p))
    out.push(
      `${coverer.name} is insulating over un-inspected framing — the inspector can't sign off what he can't see.`,
    );
  if (hanging && !p.solo && state.boardsFloor < 1) out.push("Hangers are waiting on board. Stock the floors or order more.");
  if (hanging && hung >= insulatedOf(p) - 1e-9 && insulatedOf(p) < framedOf(p))
    out.push("Board waits on insulation.");
  if (hanging && hung >= inspectedFramedOf(p) - 1e-9 && inspectedFramedOf(p) < framedOf(p))
    out.push("Hangers are waiting on the framing inspection.");
  if (crewW.some((w) => w.task === "tape") && p.taped >= inspectedHungOf(p) - 1e-9 && inspectedHungOf(p) < hung)
    out.push("Taping waits on the close-in inspection.");
  if (crewW.length && p.hungWalls >= p.totalSqFt * (1 - p.ceilingShare) * 0.999 && p.hungCeilings < p.totalSqFt * p.ceilingShare && !crewW.some((w) => w.task === "hangCeilings"))
    out.push("Walls are done. Put someone with Working at Heights on ceilings.");
  if (crewW.length > 0 && crewW.every((w) => w.task === "idle")) out.push("This crew is idle. Assign tasks in the Crew tab.");
  return out.map((h) => `<p class="warn small">${h}</p>`).join("");
}

function certChip(state: GameState, w: Worker, id: CertId): string {
  const exp = w.certs[id];
  if (exp === undefined) return "";
  const days = expiresInDays(state, exp);
  const valid = certValid(w, id, state.time);
  const cls = !valid ? "chip bad" : days !== null && days <= 14 ? "chip warn" : "chip";
    const clsMark = !valid ? "✕ " : days !== null && days <= 14 ? "⚠ " : "";
  const label = !valid ? "expired" : days === null ? "" : `${days}d`;
  return `<span class="${cls}">${clsMark}${certById(id).name}${label ? ` · ${label}` : ""}</span>`;
}

/** A firm's reliability, shown only as a word — never the number. */
const reliabilityWord = (r: number): string => (r >= 0.85 ? "Proven" : r >= 0.7 ? "Steady" : "Risky");

/** Subcontracting (v1.9): signed subs with progress and draws, the
 * offers currently on the table, and a button per phase that can
 * still be priced out. The whole-contract option appears at
 * headline reputation 20 on an untouched job — the GC path. */
function subSection(state: GameState, p: Project): string {
  const phaseLabel = (ph: SubPhase): string =>
    ph === "whole" ? "Whole contract" : ph === "hang" ? "Board hanging" : ph === "framing" ? "Framing" : "Taping";
  const rows: string[] = [];
  for (const s of p.subs ?? []) {
    if (s.state === "active")
      rows.push(`
      <div class="progress"><span>${esc(s.firm)}</span>${bar(s.doneSqFt / s.areaSqFt, "var(--blue)")}<span>${pct(s.doneSqFt / s.areaSqFt)}</span></div>
      <p class="muted small">${phaseLabel(s.phase)} · ${reliabilityWord(s.reliability)} crew · draws ${money(s.paidSoFar)} of ${money(s.priceTotal)}</p>`);
    else
      rows.push(
        `<p class="muted small">${esc(s.firm)} — ${phaseLabel(s.phase).toLowerCase()}: ${
          s.state === "done"
            ? "finished clean"
            : s.state === "walked"
              ? "walked off the job"
              : "finished — sloppy, rework opened"
        } · paid ${money(s.paidSoFar)} of ${money(s.priceTotal)}</p>`,
      );
  }
  const offers = p.subOffers;
  if (offers) {
    rows.push(`<p class="small"><strong>${phaseLabel(offers.phase)} — three offers:</strong></p>`);
    offers.list.forEach((o, i) => {
      rows.push(
        `<div class="line"><span>${esc(o.firm)}<br><small class="muted">${money(o.price)} · ~${o.days} days · ${reliabilityWord(o.reliability)}</small></span><button data-action="sub-accept" data-p="${p.id}" data-b="${i}">Accept</button></div>`,
      );
    });
  }
  if (!p.completed) {
    for (const ph of ["framing", "hang", "taping", "whole"] as SubPhase[]) {
      if (subBlocker(state, p, ph) === null && offers?.phase !== ph)
        rows.push(
          `<div class="line"><span>${ph === "whole" ? "Sub the whole contract" : `Sub the ${phaseLabel(ph).toLowerCase()}`}<br><small class="muted">${
            ph === "whole"
              ? "Keep a 12% GC margin off the contract value; the firm runs every phase."
              : "Price the remaining area to three firms."
          }</small></span><button data-action="sub-offers" data-p="${p.id}" data-phase="${ph}">Get offers</button></div>`,
        );
    }
  }
  const packages = packageBlock(state, p, p.totalSqFt, null, p);
  if (!rows.length && !packages) return "";
  return `${rows.length ? `<div class="sub-box"><p class="small"><strong>Subcontracting</strong></p>${rows.join("")}</div>` : ""}${packages}`;
}

const loyaltyLabel = (w: Worker): string => {
  const l = w.loyalty ?? 70;
  return l < 25 ? "Unhappy" : l < 50 ? "Cool" : l < 75 ? "Steady" : "Loyal";
};

/** Trait chips for a worker card. Hired hands show their one trait.
 * The player's card tells the build's story (v1.6): while a trait is
 * developing it shows the lean (never the signal numbers); once set
 * it shows the trait itself, primary first, minor alongside. */
function traitChips(state: GameState, w: Worker): string {
  if (!w.isPlayer) return `<span class="chip trait-badge">${esc(traitById(w.trait).label)}</span>`;
  const stage = traitStageOf(state);
  const leaning = leaningTrait(state);
  const leanChip = (what: string): string =>
    leaning ? `<span class="chip">${what} — leaning ${esc(traitById(leaning).label)}</span>` : `<span class="chip">${what}</span>`;
  if (stage === "developing") return leanChip("Developing");
  const primary = `<span class="chip trait-badge">${esc(traitById(state.playerTrait ?? w.trait).label)}</span>`;
  if (stage === "primary") return `${primary}${leanChip("Secondary developing")}`;
  const minor = state.playerTraitMinor
    ? `<span class="chip">${esc(traitById(state.playerTraitMinor).label)} · minor</span>`
    : "";
  return `${primary}${minor}`;
}


/**
 * Side work & the mall (v1.15) — Crew tab home. The focus trade you
 * moonlight in, and where each hand spends an absence. Defaults are
 * the safety rule: you hire out, the crew stays home.
 */
/** The attribute sheet (v1.16): bands first, numbers as supervision
 * earns them; your own body always exact. Bars scale to 20 — there
 * is no cap, the bar just stops pretending past the top band. */
function attributeSheet(state: GameState, w: Worker): string {
  const rows = ATTRIBUTE_IDS.map((attr) => {
    const reading = sheetReading(state, w, attr);
    const value = attrOf(w, attr);
    return `<div class="progress"><span>${ATTRIBUTE_LABELS[attr]}</span>${bar(Math.min(1, value / 20), "var(--blue)")}<span class="small">${esc(reading.label)}</span></div>`;
  }).join("");
  const player = state.workers.find((x) => x.isPlayer);
  const sup = player ? skillLevel(player, "supervision") : 1;
  const note = w.isPlayer
    ? `<p class="muted small">Your body, exactly as it stands. Work builds it; disuse ebbs it toward your baseline — never in absence.</p>`
    : sup >= 10
      ? `<p class="muted small">Supervision ${sup}: you read this sheet exactly.</p>`
      : sup >= 5
        ? `<p class="muted small">Supervision ${sup}: bands with a rough range. Exact numbers at Supervision 10.</p>`
        : `<p class="muted small">You learn a hand by watching them: bands only until Supervision 5.</p>`;
  return `<h3 class="eyebrow">The body</h3>${rows}${note}`;
}

/** Break policy lever (v1.16): strict / flexible / push, with the
 * bill stated before it is chosen. */
function breakPolicyCard(state: GameState): string {
  const policy = breakPolicyOf(state);
  const union = labourModelOf(state) === "union";

  return `
    <section class="card">
      <div class="line"><h2>Breaks</h2><span class="chip">${policy === "strict" ? "Strict" : policy === "push" ? "Push" : "Flexible"}</span></div>
      <p class="muted small">07:00–15:00 · beats 09:30 / noon / 14:00 · breaks paid${union ? " · push is a grievance under this agreement" : ""}</p>
      ${dropDown({
        action: "break-policy",
        valueField: "id",
        label: t(lang, "picker.breaks"),
        showLabel: true,
        value: policy,
        options: [
          { value: "strict", label: "Strict — every break kept" },
          { value: "flexible", label: "Flexible — rhythm, character shows" },
          { value: "push", label: "Push — short lunch, no coffee" },
        ],
      })}
      ${helpNote(state, "breakPolicy")}
    </section>`;
}

function sideWorkCard(state: GameState): string {
  const focus = focusOf(state);
  ensureMegaProjectsAnnounced(state);
  const projects = allMegaProjects(state);
  const active = activeMegaProject(state);
  const component = buildableComponent(state);
  const projectOpen = active !== undefined || component !== undefined;
  const activeKind = state.industry?.active;
  const player = state.workers.find((w) => w.isPlayer);
  const focusPicker = dropDown({
    action: "side-focus",
    valueField: "id",
    label: t(lang, "picker.focus"),
    value: focus,
    options: SIDE_FOCI.map((f) => ({
      value: f.id,
      label: `${f.label}${player ? ` · Lv ${skillLevel(player, f.id)}` : ""}`,
    })),
  });
  const rows = state.workers
    .map((w) => {
      const where = assignmentOf(state, w);

      const projectLabel = active
        ? active.name
        : component
          ? `the ${component.name.toLowerCase()}`
          : "the mega-project";
      return `
      <div class="line"><span>${esc(w.name)}${w.isPlayer ? " (you)" : ""}</span><span class="muted small">${where === "home" ? "stays home" : where === "side" ? "hires out" : `on ${esc(projectLabel)}`}</span></div>
      ${dropDown({
        action: "offline-assign",
        valueField: "id",
        label: `${t(lang, "picker.away")} — ${w.name}`,
        value: where,
        data: { w: String(w.id) },
        options: [
          { value: "home", label: "Home" },
          { value: "side", label: "Side work", disabled: w.role === "pm" },
          ...(projectOpen
            ? [{ value: "project", label: active ? PROJECT_DEFS[active.kind].label : component!.name }]
            : []),
        ],
      })}`;
    })
    .join("");
  const choiceButtons =
    projects.length > 1
      ? `<h3 class="eyebrow">Offline project — one at a time</h3>
      ${dropDown({
        action: "mega-active",
        valueField: "id",
        label: t(lang, "picker.project"),
        value: activeKind ?? "",
        options: projects.map((proj) => ({
          value: proj.kind,
          label: `${proj.name}${proj.completedDay !== undefined ? " · open" : ` · ${projectTotalPct(proj)}%`}`,
        })),
      })}`
      : "";
  const projectBlocks = projects.length
    ? projects
        .map(
          (proj) => `
      <div class="line"><h3>${esc(proj.name)}</h3><span class="pixel">${projectTotalPct(proj)}%</span></div>
      ${proj.zones
        .map(
          (z) => `<div class="progress"><span>${esc(z.name)}</span>${bar(z.pct / 100, "#8e6cc8")}<span>${Math.round(z.pct)}%</span></div>`,
        )
        .join("")}
      <p class="muted small">${proj.completedDay !== undefined ? `Open since day ${proj.completedDay}. It stands on the City tab in the normal palette now.` : "It only moves while you're away, a few percent at a time — an era of absences, not a weekend. Wages come from the project; when it opens, jobs jump and housing demand follows."}</p>`,
        )
        .join("")
    : `<p class="muted small">No mega-project is hiring yet. When the town demands one — a factory or farm early, a shopping mall as rooftops grow — it will appear here and on the City tab, in dusk colours.</p>`;
  const relevant = relevantComponents(state);
  const componentBlock = relevant.length
    ? `<h3 class="eyebrow">Components — stop importing, start producing</h3>
      <p class="muted small">Pick the next component to localize; once its parent stands, crew assigned to the mega-project build it while you're away. Each one finished closes an import line for good.</p>
      ${dropDown({
        action: "trade-target",
        valueField: "id",
        label: t(lang, "picker.component"),
        value: state.industry?.target ?? "",
        options: [
          ...(state.industry?.target ? [] : [{ value: "", label: t(lang, "picker.component") }]),
          ...relevant.map((c) => {
            const local = componentLocal(state, c.id);
            const pct = componentPct(state, c.id);
            return {
              value: c.id,
              label: `${c.name}${local ? " · local ✓" : pct > 0 ? ` · ${Math.round(pct)}%` : ` · imports ${money(c.importPerDay)}/day`}`,
              disabled: local,
            };
          }),
        ],
      })}`
    : "";
  return `
    <section class="card">
      <h2>While you're away</h2>
      <p class="muted small">Shift hours only — nobody moonlights at 3 a.m. Whoever hires out isn't home.</p>
      <h3 class="eyebrow">Your focus trade</h3>
      ${focusPicker}
      <h3 class="eyebrow">Who goes where</h3>
      ${rows}
      ${choiceButtons}
      ${projectBlocks}
      ${componentBlock}
      ${helpNote(state, "offline")}
    </section>`;
}

/** The return report (v1.15): slipped promises headline, then the
 * absence's earnings. A dismissible card, not a toast. */
function returnReportCard(report: ReturnReport): string {
  const hours = Math.round((report.minutes / 60) * 10) / 10;
  const headlines = report.headlines.length
    ? `<div class="report-headlines">${report.headlines.map((h) => `<p class="warn">⚠ ${esc(h)}</p>`).join("")}</div>`
    : `<p class="muted small">Nothing slipped at home while you were away.</p>`;
  const side = report.side
    ? `
      <h3 class="eyebrow">Side work — ${esc(report.side.focusLabel)}</h3>
      <p>${esc(report.side.workers.join(", "))} hired out to ${esc(report.side.outfit)}: ${report.side.sqFt.toLocaleString()} sq ft, +${report.side.xp} XP, ${money(report.side.wages)} in wages.</p>
      <p class="muted small">Foreman's grade: <span class="pixel">${report.side.grade}</span> — ${esc(report.side.gradeLabel.toLowerCase())}.</p>`
    : "";
  const mall = report.mall
    ? `
      <h3 class="eyebrow">${esc(report.mall.name)}${report.mall.unlocked ? " — now hiring" : ""}</h3>
      ${
        report.mall.workers.length
          ? `<p>${esc(report.mall.workers.join(", "))} moved it ${report.mall.totalFrom}% → ${report.mall.totalTo}%${report.mall.wages ? `, ${money(report.mall.wages)} in project wages` : ""}.</p>
      ${report.mall.zoneDeltas.map((z) => `<div class="progress"><span>${esc(z.name)}</span>${bar(z.to / 100, "#8e6cc8")}<span>${z.from}% → ${z.to}%</span></div>`).join("")}`
          : `<p class="muted small">The town's growth demanded it. Assign crew on the Crew tab and they will work it while you're away.</p>`
      }
      ${report.mall.completed ? `<p><strong>It opened while you were away.</strong> Jobs up, people arriving, housing demand following — check the plan room.</p>` : ""}`
    : "";
  const trade = report.trade
    ? `
      <h3 class="eyebrow">Town trade</h3>
      <p>Imports ${money(report.trade.imports)} · exports ${money(report.trade.exports)} · net ${report.trade.net >= 0 ? "+" : "−"}${money(Math.abs(report.trade.net))} — your distribution share ${report.trade.firmShare >= 0 ? "+" : "−"}${money(Math.abs(report.trade.firmShare))}.</p>
      ${report.trade.localized.map((name) => `<p class="muted small">The ${esc(name.toLowerCase())} went local — one import line closed for good.</p>`).join("")}`
    : "";
  const bastion = report.aegis
    ? `
      <h3 class="eyebrow">${t(lang, "report.bastion")}</h3>
      ${report.aegis.lines.map((l) => `<p class="muted small">· ${esc(l)}</p>`).join("")}`
    : "";
  const levelUps = report.levelUps.length
    ? `<p class="muted small">Level-ups: ${esc(report.levelUps.join(" · "))}</p>`
    : "";
  const fatigue = report.fatigue.length
    ? `<p class="muted small">Back tired: ${report.fatigue.map((f) => `${esc(f.name)} at ${f.fatigue} fatigue`).join(", ")} — it burns off over the first shifts back.</p>`
    : "";
  const notes = report.notes.map((n) => `<p class="muted small">${esc(n)}</p>`).join("");
  const policies = report.policies
    ? `
      <h3 class="eyebrow">Your policies, while you were away</h3>
      <p class="muted small">${[
        report.policies.orders ? `${report.policies.orders} standing order${report.policies.orders === 1 ? "" : "s"} (${money(report.policies.orderSpend)})` : "",
        report.policies.assignments ? `${report.policies.assignments} crew assignment${report.policies.assignments === 1 ? "" : "s"}` : "",
        report.policies.gigsAccepted ? `${report.policies.gigsAccepted} service gig${report.policies.gigsAccepted === 1 ? "" : "s"} accepted` : "",
        report.policies.bidsSubmitted ? `${report.policies.bidsSubmitted} bid${report.policies.bidsSubmitted === 1 ? "" : "s"} submitted (${report.policies.bidsWon} won)` : "",
        report.policies.unlocks.length ? `delegation earned: ${report.policies.unlocks.join(", ")}` : "",
      ].filter(Boolean).join(" · ") || "Guards held; see below."}</p>
      ${report.policies.lines.map((l) => `<p class="muted small">· ${esc(l)}</p>`).join("")}`
    : "";
  const plan = report.plan
    ? `
      <h3 class="eyebrow">Your calendar, while you were away</h3>
      <p class="muted small">${[
        report.plan.kept ? `${report.plan.kept} pin${report.plan.kept === 1 ? "" : "s"} kept` : "",
        report.plan.slipped ? `${report.plan.slipped} slipped` : "",
        report.plan.buffered ? `${report.plan.buffered} buffered promise${report.plan.buffered === 1 ? "" : "s"} kept — buffer is not laziness` : "",
      ].filter(Boolean).join(" · ") || "The plan held its shape."}</p>
      ${report.plan.lines.map((l) => `<p class="muted small">· ${esc(l)}</p>`).join("")}`
    : "";
  return `
    <section class="card return-report">
      <div class="line"><h2>Welcome back</h2><span class="chip">${hours} game hours · ${report.shiftHours} shift hours</span></div>
      ${headlines}
      <p class="muted small">At home: cash ${report.home.cashDelta >= 0 ? "+" : "−"}${money(Math.abs(report.home.cashDelta))}${report.home.sqFt ? ` · ${report.home.sqFt.toLocaleString()} sq ft worked` : ""}${report.home.completions ? ` · ${report.home.completions} job${report.home.completions === 1 ? "" : "s"} finished` : ""}${report.home.payments ? ` · ${money(report.home.payments)} in payments landed` : ""}.</p>
      ${side}
      ${mall}
      ${trade}
      ${bastion}
      ${policies}
      ${plan}
      ${levelUps}
      ${fatigue}
      ${notes}
      <div class="row"><button data-action="dismiss-report">Back to work</button></div>
    </section>`;
}

/** Delegation (v1.17): earned automation, visible before it is
 * earned — progression you can see. Locked policies show their
 * terms; earned ones carry toggles and rule controls. */
function delegationCard(state: GameState): string {
  if (careerStageOf(state) !== "owner") return "";
  const d = delegationOf(state);
  const ruleBtn = (id: string, rule: string, value: string, label: string, on = false): string =>
    `<button class="task${on ? " on" : ""}" data-action="policy-rule" data-id="${id}" data-rule="${rule}" data-value="${value}">${label}</button>`;
  // One-of-many rules stand as drop-downs (v1.45); binary and
  // multi-select rules keep their toggle buttons below.
  const rulePicker = (
    id: string,
    rule: string,
    current: string,
    label: string,
    options: PickerOption[],
  ): string =>
    dropDown({
      action: "policy-rule",
      valueField: "value",
      label,
      showLabel: true,
      value: current,
      data: { id, rule },
      options,
    });
  const cycle = (id: string, rule: string, values: number[], current: number, label: string): string =>
    rulePicker(
      id,
      rule,
      String(current),
      label,
      values.map((v) => ({ value: String(v), label: v.toLocaleString() })),
    );
  const sections = POLICY_DEFS.map((def) => {
    const earned = policyUnlocked(state, def.id);
    const cfg = d[def.id];
    const paused = d.paused?.[def.id];
    let rules = "";
    if (earned && cfg.enabled) {
      if (def.id === "standingOrders") {
        const c = d.standingOrders;
        rules = `<div class="tasks">
          ${cycle(def.id, "boardFloor", [0, 20, 40, 80, 160], c.boardFloor, "Board floor")}
          ${cycle(def.id, "lumberFloor", [0, 3, 6, 12, 24], c.lumberFloor, "Lumber floor")}
          ${cycle(def.id, "aggregateFloor", [0, 4, 8, 14, 20], c.aggregateFloor ?? 0, "Aggregate floor (loads)")}
          ${ruleBtn(def.id, "rush", c.rush ? "0" : "1", c.rush ? "Rush delivery" : "Standard delivery", c.rush)}
          ${rulePicker(def.id, "grade", c.grade ?? "standard", t(lang, "picker.grade"), GRADE_IDS.map((g) => ({ value: g, label: `${GRADES[g].label} grade` })))}
          ${cycle(def.id, "cashReserve", [-10000, -5000, -2000, 0, 2000, 5000], c.cashReserve, "Cash guard $")}
        </div>`;
      } else if (def.id === "serviceDispatch") {
        const c = d.serviceDispatch;
        const arch = (["repair", "service", "board", "reno", "hvac"] as const)
          .map((a) =>
            ruleBtn(def.id, `archetype:${a}`, c.archetypes.includes(a) ? "0" : "1", a, c.archetypes.includes(a)),
          )
          .join("");
        rules = `<div class="tasks">${arch}
          ${cycle(def.id, "minPayPerHour", [0, 40, 60, 80, 100, 130], c.minPayPerHour, "Min $/h")}
          ${cycle(def.id, "minPromiseDays", [1, 2, 3, 4], c.minPromiseDays, "Promise at least (days)")}
          ${ruleBtn(def.id, "allowRush", c.allowRush ? "0" : "1", c.allowRush ? "Rush/emergency allowed" : "Standard only", c.allowRush)}
          ${ruleBtn(def.id, "strainCap", c.strainCap === 1 ? "0" : "1", c.strainCap === 1 ? "Strain ceiling: strained" : "Strain ceiling: steady only", true)}
        </div>`;
      } else if (def.id === "bidPolicy") {
        const c = d.bidPolicy;
        const marginOptions = (["tight", "fair", "rich"] as Margin[]).map((m) => ({
          value: m,
          label: m,
        }));
        const margins = rulePicker(def.id, "margin", c.margin, "Margin", marginOptions);
        const commercial = rulePicker(
          def.id,
          "commercialMargin",
          c.commercialMargin ?? "",
          "Commercial margin",
          c.commercialMargin
            ? marginOptions
            : [{ value: "", label: "Same as margin" }, ...marginOptions],
        );
        rules = `<div class="tasks">${margins}${commercial}
          ${cycle(def.id, "cashReserve", [-5000, 0, 2000, 5000, 10000], c.cashReserve, "Cash guard $")}
        </div>`;
      } else {
        rules = `<p class="muted small">Runs on the foreman's judgement: idle hands to their specialty, promises first, your manual assignments untouched.</p>`;
      }
    }
    return `
      <div class="line"><h3>${def.name}</h3><span class="chip">${earned ? (cfg.enabled ? "On" : "Earned · off") : "Locked"}</span></div>
      <p class="muted small">${def.blurb}</p>
      ${earned
        ? `<div class="tasks"><button class="task${cfg.enabled ? " on" : ""}" data-action="policy-toggle" data-id="${def.id}" data-value="${cfg.enabled ? "0" : "1"}">${cfg.enabled ? "On — tap to switch off" : "Off — tap to switch on"}</button></div>${rules}${paused && cfg.enabled ? `<p class="warn small">Paused: ${esc(paused)}</p>` : ""}`
        : `<p class="muted small">🔒 ${def.unlockTerms}</p>`}`;
  }).join("");
  const s = d.stats;
  const statsLine = s && (s.orders + s.assignments + s.gigsAccepted + s.bidsSubmitted > 0)
    ? `<p class="muted small">So far your policies have placed ${s.orders} standing order${s.orders === 1 ? "" : "s"} ($${s.orderSpend.toLocaleString()}), made ${s.assignments} assignment${s.assignments === 1 ? "" : "s"}, accepted ${s.gigsAccepted} service gig${s.gigsAccepted === 1 ? "" : "s"}, and submitted ${s.bidsSubmitted} bid${s.bidsSubmitted === 1 ? "" : "s"} (${s.bidsWon} won).</p>`
    : "";
  return `
    <section class="card">
      <h2>Delegation</h2>
      <p class="muted small">Automation here is earned, like everything else — and it only ever executes decisions you made in advance, online or while you're away moonlighting. Guards are absolute; a paused policy says why.</p>
      ${sections}
      ${statsLine}
    </section>`;
}

function crew(
  state: GameState,
  openTrainingWorkerIds: Iterable<number> = [],
  openDrawerWorkerIds: Iterable<number> = [],
): string {
  const openTraining = new Set(openTrainingWorkerIds);
  const openDrawers = new Set(openDrawerWorkerIds);
  const act = activeProjects(state);
  const labourer = careerStageOf(state) === "labourer";
  const roles: Role[] = ["labourer", "apprentice", "journeyperson", "foreman", "pm"];
  const labour = labourModelOf(state);
  const wageMult = labour === "union" ? UNION_WAGE_MULT : 1;
  const fmtWage = (w: number): string => (Number.isInteger(w) ? `${w}` : w.toFixed(2));
  const busyProject = act.length > 0;
  const supBlock = (title: string, r: ReturnType<typeof supervisionReport>): string => {
    const supFrac = r.capacity ? r.supervised / r.capacity : 1;
    const supColour = r.supervised > r.capacity ? "var(--red)" : supFrac > 0.85 ? "var(--yellow)" : "var(--green)";
    return `
    <section class="card">
      <div class="line"><h2>${esc(title)}</h2><span class="pixel">${r.supervised} / ${r.capacity}</span></div>
      ${bar(Math.min(1, supFrac), supColour, 8)}
      <p class="muted small">${r.leads} lead${r.leads === 1 ? "" : "s"} on site. ${
        r.supervised > r.capacity
          ? `Over capacity: crew output at ${pct(r.efficiency)} and incident risk up. Hire or train a lead.`
          : `${r.capacity - r.supervised} spot${r.capacity - r.supervised === 1 ? "" : "s"} left.`
      }</p>
      ${r.apprentices > r.apprenticeLimit ? `<p class="warn small">Too many apprentices for your journeypersons (${r.apprentices}/${r.apprenticeLimit}).</p>` : ""}
      ${helpNote(state, "supervision")}
    </section>`;
  };
  const supervision =
    act.length > 1
      ? act.map((p) => supBlock(`Supervision — ${p.name}`, supervisionReport(state, p))).join("")
      : supBlock("Supervision", supervisionReport(state));
  const labourCard = `
    <section class="card">
      <div class="line"><h2>Labour model</h2><span class="chip">${labour === "union" ? "Union" : "Open shop"}</span></div>
      <p class="muted small"><strong>Union:</strong> Wages +25% · dues $2/worker/day · incident risk −15% · XP +10% · apprentices 3 per mentor</p>
      <p class="muted small"><strong>Open shop:</strong> Standard wages · no dues · apprentices 2 per mentor · switch any time between jobs</p>
      ${helpNote(state, "crewLabour")}
      <div class="row">
        <button data-action="labour" data-m="open" ${labour === "open" || busyProject ? "disabled" : ""}>Open shop</button>
        <button data-action="labour" data-m="union" ${labour === "union" || busyProject ? "disabled" : ""}>Union</button>
      </div>
      ${busyProject ? `<p class="warn small">Finish the current project before changing your labour model.</p>` : ""}
    </section>`;
  const workers = state.workers
    .map((w) => {
      const status =
        w.injuredUntil && w.injuredUntil > state.time
          ? `<span class="chip bad">✕ Injured until ${clock(w.injuredUntil)}</span>`
          : w.chargedUntil && w.chargedUntil > state.time
            ? `<span class="chip bad">✕ Charged until ${clock(w.chargedUntil)}</span>`
            : w.trainingUntil && w.trainingUntil > state.time
              ? `<span class="chip">Training: ${certById(w.trainingCert!).name}</span>`
              : "";
      const specialist = specialistOf(w);
      const assignedProject = workerProject(state, w);
      const certs = CERTS.map((c) => certChip(state, w, c.id)).join("");
      const wLoc = workerLocationOf(state, w);
      const wTravel = w.travel ?? (w.isPlayer ? state.travel : null);
      const locationLine = `<p class="muted small">${wTravel ? `Driving to ${esc(wTravel.toLabel)} — arriving ${clock(wTravel.arrivesAt)}` : `At: ${esc(wLoc.label)}`}${assignedProject ? ` · assigned: ${esc(assignedProject.name.split(",")[0])}` : ""}</p>`;
      const assignRow =
        w.isPlayer && careerStageOf(state) === "labourer" && act.length > 1
          ? `<p class="muted small">One body, one site — switch gigs by driving from the Site tab dispatch, not from here.</p>`
          : act.length > 1
          ? dropDown({
              action: "assign",
              valueField: "p",
              label: `${t(lang, "picker.assignTo")} — ${w.name}`,
              showLabel: true,
              value: assignedProject?.id ?? "",
              data: { w: String(w.id) },
              disabled: !!wTravel,
              options: [
                ...(assignedProject ? [] : [{ value: "", label: `${t(lang, "picker.assignTo")}…` }]),
                ...act.map((p) => {
                  const here = wLoc.projectId === p.id && !wTravel;
                  const current = workerProject(state, w) === p && here;
                  const standing = wLoc.projectId ? projectsOf(state).find((x) => x.id === wLoc.projectId) : undefined;
                  const hop = (isGigProject(p) || (standing !== undefined && isGigProject(standing))) && !here;
                  const q = hop ? travelQuoteFor(state, wLoc, projectLocation(p)) : null;
                  const afford = q ? canPayGas(state, q.gas) : true;
                  return {
                    value: p.id,
                    label: `${p.name.split(",")[0]}${q ? ` · ${q.minutes} min · $${q.gas} gas` : ""}${current ? " · here" : ""}`,
                    disabled: current || !afford,
                    title: !afford ? "Not enough for gas — finish and get paid, or wait." : undefined,
                  };
                }),
              ],
            })
          : "";
      const taskRow =
        w.role === "pm"
          ? `<p class="muted small">Coordinates their project (+5% crew output, counts as a lead).</p>`
          : taskPicker(state, w, assignedProject);
      const trainable = CERTS.filter((c) => c.id !== "awareness" && !(c.id === "tradeCert" && w.role === "labourer"))
        .filter((c) => !certValid(w, c.id, state.time) || (expiresInDays(state, w.certs[c.id]) ?? 999) <= 30)
        .map((c) => {
          // The Red Seal (v1.8) shows its gates up front, COR-style:
          // requirements in plain text and the precise reason when
          // they're unmet, so the refusal never surprises anyone.
          if (c.id === "redSeal") {
            const blocker = redSealBlocker(state, w);
            return `<button class="small" data-action="train" data-w="${w.id}" data-c="redSeal" ${blocker ? `disabled title="${esc(blocker)}"` : ""}>${c.name} · ${money(c.cost)} · 5 days</button>
            <p class="muted small">Requires: Trade Certificate · field skills 24+ combined · $2,500 · 5 days${blocker ? ` — ${esc(blocker)}` : ""}</p>`;
          }
          return `<button class="small" data-action="train" data-w="${w.id}" data-c="${c.id}">${c.name} · ${money(c.cost)} · ${c.hours}h</button>`;
        })
        .join("");
      const lead = isLead(w, state.time);
      const toolTier: ToolTier = w.toolTier ?? 0;
      const carried = equippedHeirloom(state, w.id);
      const toolRow =
        w.role === "pm"
          ? ""
          : `
        <div class="line"><span class="muted small">${TOOL_TIERS[toolTier].name} · output ×${TOOL_TIERS[toolTier].mult.toFixed(1)}</span>${
            toolTier < 2
              ? `<button class="small" data-action="tools" data-w="${w.id}">Upgrade tools · ${money(toolUpgradeCost(toolTier))}</button>`
              : `<span class="muted small">Best there is</span>`
          }</div>${
            carried
              ? `<div class="line"><span class="small">⚒ ${keep(esc(lang === "fr" ? carried.def.nameFr : carried.def.name))} <span class="muted">${keep(esc(lang === "fr" ? carried.def.effectFr : carried.def.effect))} · condition ${Math.round(carried.record.condition ?? 100)}%</span></span></div>`
              : ""
          }`;
      return `
      <article class="card worker">
        <div class="line sheet-head">
          <div class="avatar ${w.isPlayer ? "you" : ""}">${w.isPlayer ? "YOU" : esc(w.name.slice(0, 2).toUpperCase())}</div>
          <div class="grow">
            <div class="line"><strong>${esc(w.name)}</strong><span class="muted small">${esc(tradeStageLabel(w))}${lead ? ` · leads ${leadCapacity(w)}` : ""}</span></div>
            <span class="specialist">${esc(specialist.label)}${w.lotId ? ` · on ${esc(w.lotId.replace("lot", "Lot "))} (${esc(taskById(w.task).label.toLowerCase())})` : ""}</span>
            <span class="muted small">${w.isPlayer ? "owner" : `$${w.wagePerHour}/h`} · fatigue ${Math.round(w.fatigue)}${w.isPlayer ? "" : ` · ${loyaltyLabel(w)}`}</span>
            ${bar(w.fatigue / 100, w.fatigue > 70 ? "var(--red)" : "var(--muted)", 4)}
          </div>
        </div>
        <div class="chips">${traitChips(state, w)}${resonantOf(w) ? `<span class="chip resonant">◆ ${keep(esc(lang === "fr" ? resonantOf(w)!.labelFr : resonantOf(w)!.label))}</span>` : ""}<span class="chip">${certificationRank(w, state.time)}</span>${status}</div>
        <details data-drawer-worker="${w.id}"${openDrawers.has(w.id) ? " open" : ""}><summary>${esc(t(lang, "drawer.bodyCerts"))}</summary>${attributeSheet(state, w)}<div class="chips">${certs}</div></details>
        ${toolRow}
        ${locationLine}
        ${taskRow}
        ${assignRow}
        ${trainable ? `<details data-training-worker="${w.id}"${openTraining.has(w.id) ? " open" : ""}><summary>Training</summary><div class="tasks">${trainable}</div></details>` : ""}
      </article>`;
    })
    .join("");
  const pmLocked = tierOf(state).minRep < 5;
  const hireCard = `
    <section class="card">
      <h2>Hire</h2>
      <div class="row wrap">
        ${roles.map((role) => `<button data-action="hire" data-role="${role}">${ROLE_INFO[role].label} · $${fmtWage(ROLE_INFO[role].wage * wageMult)}/h (${money(hireCost(role, state))} up front)</button>`).join("")}
      </div>
      ${pmLocked ? `<p class="muted small">Project managers unlock at Small contractor (reputation 5). Each one adds a project slot (max +2) and boosts their crew's output 5%.</p>` : ""}
    </section>`;
  // UX De-clutter (v1.44): Roster & Tasks / Policies & Hire /
  // Away Plan. The prologue has no company to hire into and no
  // labour model to switch, but the same three faces hold:
  // breaks under Policies, the away plan under Away.
  const view = state.prefs?.crewView ?? "roster";
  const nav = subNav(
    "crew-view",
    t(lang, "view.crew.label"),
    [
      ["roster", t(lang, "view.crew.roster")],
      ["policies", t(lang, "view.crew.policies")],
      ["away", t(lang, "view.crew.away")],
    ],
    view,
  );
  if (view === "away") return nav + sideWorkCard(state);
  if (view === "policies")
    return (
      nav +
      breakPolicyCard(state) +
      (labourer ? "" : delegationCard(state) + labourCard + hireCard)
    );
  return nav + (labourer ? "" : supervision) + workers;
}

const TILE_ICONS = {
  lead: `
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M5.2 14.6a6.8 6.8 0 0 1 5-6.5V6.6a1.8 1.8 0 0 1 3.6 0v1.5a6.8 6.8 0 0 1 5 6.5Z"/>
    <rect x="3" y="14.6" width="18" height="2.6" rx="1.3"/>
    <path d="M5 21.5c.6-2.3 3.4-3.6 7-3.6s6.4 1.3 7 3.6Z"/>
  </svg>`,
  truck: `
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M2.5 6.5h11V16h-11Z"/><path d="M13.5 10h4.6l3 3.2V16h-7.6Z"/>
    <circle cx="6.6" cy="18" r="1.9"/><circle cx="16.9" cy="18" r="1.9"/>
  </svg>`,
  shield: `
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2.8 19 5.4v5.4c0 4.9-2.9 8.1-7 10.4C7.9 18.9 5 15.7 5 10.8V5.4Z"/>
    <path d="m8.8 11.6 2.3 2.3 4.2-4.4" stroke="#14181d" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
};

function skills(state: GameState): string {
  const player = state.workers.find((w) => w.isPlayer)!;
  const groups: SkillGroup[] = ["Procurement", "Field", "Oversight", "Business"];
  const training = player.task !== "idle" ? TASKS.find((t) => t.id === player.task)?.skill : null;
  const total = totalLevel(player);

  const supLvl = skillLevel(player, "supervision");
  const nextSupStep = (Math.floor(supLvl / 5) + 1) * 5;
  const ordLvl = skillLevel(player, "ordering");
  const stdLead = Math.max(4, state.supplier.leadHours - ordLvl * 0.5);
  const safLvl = skillLevel(player, "safety");
  const unlockTiles = [
    { icon: TILE_ICONS.lead, text: `Supervision ${nextSupStep} → lead capacity +1` },
    {
      icon: TILE_ICONS.truck,
      text: stdLead <= 4 ? "Ordering maxed for this supplier → fastest standard lead" : `Ordering ${ordLvl + 1} → deliveries 0.5 h faster`,
    },
    {
      icon: TILE_ICONS.shield,
      text: safLvl >= 50 ? "Safety capped → incident risk halved" : `Safety ${safLvl + 1} → incident risk −1%`,
    },
  ];

  return `
    <section class="card hero-card">
      <div class="medallion">
        <svg viewBox="0 0 96 96" aria-hidden="true">
          <circle cx="48" cy="48" r="44" fill="#1b1f24" stroke="#ff8a1f" stroke-width="4"/>
          <circle cx="48" cy="48" r="36.5" fill="none" stroke="#8fa3b8" stroke-width="2" stroke-dasharray="3 5"/><circle class="medallion-fill" cx="48" cy="48" r="40.5" fill="none" stroke="#ff8a1f" stroke-width="3" stroke-linecap="round" stroke-dasharray="${Math.round(((total % 100) / 100) * 254)} 254" transform="rotate(-90 48 48)"/>
          <path d="m40 66-4.5 15L48 73.6 60.5 81 56 66Z" fill="#3e7cb1"/>
          <text x="48" y="57" text-anchor="middle" font-family="Silkscreen, monospace" font-weight="700" font-size="29" fill="#f2efe8">${total}</text>
          <text x="48" y="71" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="7.5" letter-spacing="1.6" fill="#a9b0ba">TOTAL</text>
        </svg>
      </div>
      <div class="grow">
        <div class="line"><h2>${esc(player.name)}</h2><span class="pixel accent">Total ${total}</span></div>
        <p class="muted small">Skills train while you work, and keep training while you're away.</p>
      </div>
    </section>
    <section class="card">
      <h3 class="eyebrow">Next unlocks</h3>
      <div class="unlocks">
        ${unlockTiles.map((t) => `<div class="unlock"><span class="unlock-icon">${t.icon}</span><span class="unlock-text">${esc(t.text)}</span></div>`).join("")}
      </div>
    </section>
    ${groups
      .map(
        (g) => `
      <section class="card">
        <h3 class="eyebrow">${g}</h3>
        ${SKILLS.filter((s) => s.group === g)
          .map(
            (s) => `
          <div class="skill ${training === s.id ? "on" : ""}">
            <span>${s.label}${training === s.id ? " · training" : ""}</span>
            <span class="lvl pixel" style="background:conic-gradient(var(--accent) ${Math.round(levelProgress(player.xp[s.id]) * 360)}deg, var(--ground) 0deg)" role="img" aria-label="${s.label} ${levelFromXp(player.xp[s.id])}">${levelFromXp(player.xp[s.id])}</span>
            ${bar(levelProgress(player.xp[s.id]), training === s.id ? "var(--accent)" : "var(--blue)")}
          </div>`,
          )
          .join("")}
      </section>`,
      )
      .join("")}
    <section class="card">
      <h3 class="eyebrow">Crew levels</h3>
      ${state.workers
        .filter((w) => !w.isPlayer)
        .map((w) => `<div class="line"><span>${esc(w.name)}</span><span class="muted small">Hanging ${skillLevel(w, "boardHanging")} · Taping ${skillLevel(w, "taping")} · Total ${totalLevel(w)}</span></div>`)
        .join("")}
    </section>`;
}

/**
 * The gig board (v1.13 prologue) and the Service board (v1.14
 * owner): partial scopes in their own lane beside the plan room.
 * Every card shows the promise, the rush premium, who supplies
 * material, and the price of breaking the promise before you
 * accept — docked pay, then word-of-mouth damage, then the client
 * walks. Word of mouth shapes what posts and what it pays.
 */
/**
 * The founding fathers' daily contract (v1.23): one piece of
 * town-building work drafted each morning, funded mostly by the
 * founders while the town is young and increasingly by you as it
 * matures — the split is printed on the card so the arc is legible.
 * Declining costs nothing; an unfinished day refunds your share.
 */
function dailyCard(state: GameState): string {
  const daily = dailyOf(state);
  const streak = currentStreak(state);
  const running = activeDailyProject(state);
  const contract = running ? undefined : ensureDaily(state);
  const foundersLine = FOUNDERS.map((f) => esc(f.name)).join(" · ");
  const head = `
    <section class="card">
      <h2>The founding fathers</h2>
      <p class="muted small">${foundersLine} — the town's first money. Starting a city is expensive, so they draft and mostly fund one piece of town work a day. As the town and your name grow, your share of the funding grows with it, until the place they made room for is yours.${daily.torchPassedDay !== undefined ? ` <strong>The torch passed on day ${daily.torchPassedDay}</strong> — the daily work is drafted in their names and funded by you.` : ""}</p>
      <div class="line"><span>Streak</span><span class="pixel">${streak} day${streak === 1 ? "" : "s"}${daily.bestStreak > streak ? ` · best ${daily.bestStreak}` : ""}</span></div>
      <div class="line"><span>Contracts completed</span><span class="pixel">${daily.completed}</span></div>
      <div class="line"><span>Funded so far</span><span class="muted small">founders ${money(daily.founderFunded)} · you ${money(daily.playerFunded)}</span></div>
      ${helpNote(state, "funding")}
    </section>`;
  if (running?.daily) {
    const founder = founderById(running.daily.founderId);
    return `${head}
    <article class="card">
      <div class="line"><h2>${esc(running.name)}</h2><span class="chip">founders' contract · running</span></div>
      ${scopeChips(running)}
      <p class="muted small">Drafted by ${esc(founder.name)} · ${num(running.totalSqFt)} sq ft · ${money(running.daily.value)} of town work, funded ${Math.round(running.daily.founderShare * 100)}% by the founders / ${Math.round((1 - running.daily.founderShare) * 100)}% by you. ${Math.round(projectCompletion(running) * 100)}% done — finish by tonight or it lapses and your ${money(running.daily.playerPaid)} share comes back in full.</p>
    </article>`;
  }
  if (!contract) {
    return `${head}
    <section class="card">
      <p class="muted small">${daily.lastCompletedDay === dayOf(state.time) ? "Today's contract is done and the town is better for it. Another will be drafted tomorrow." : "You passed on today's contract — no hard feelings. Another will be drafted tomorrow."}</p>
    </section>`;
  }
  const founder = founderById(contract.founderId);
  const playerPaid = Math.round(contract.value * (1 - contract.founderShare));
  const founderPays = contract.value - playerPaid;
  const loc = playerLocationOf(state);
  const q = travelQuoteFor(state, loc, contract);
  return `${head}
    <article class="card">
      <div class="line"><h2>${esc(contract.title)}</h2><span class="chip">founders' contract · today only</span></div>
      <div class="chips scope-chips" aria-label="Scope: ${contract.scope.map((ph) => GIG_PHASE_LABELS[ph]).join(", ")}"><span class="scope-label">Scope</span>${contract.scope.map((ph) => `<span class="chip scope-chip">${GIG_PHASE_LABELS[ph]}</span>`).join("")}</div>
      <p class="small">${esc(contract.blurb)}</p>
      <p class="muted small">Drafted by ${esc(founder.name)} — ${esc(founder.flavour)}</p>
      <p class="muted small">${num(contract.totalSqFt)} sq ft · ${money(contract.value)} of town work · material supplied by the town. Funded <strong>${Math.round(contract.founderShare * 100)}% by the founders (${money(founderPays)} on completion)</strong> / ${Math.round((1 - contract.founderShare) * 100)}% by you (${money(playerPaid)} escrowed now, refunded if the day lapses). Feeds the town's ${contract.meter}.</p>
      ${bar(contract.founderShare, "var(--green)")}
      <p class="muted small">From ${esc(loc.label)}: ${q.distanceKm.toFixed(1)} km · ${q.minutes} min drive · $${q.gas} gas. Done by tonight or it quietly expires — a daily invites, never punishes.</p>
      <div class="row wrap">
        <button data-action="daily-accept">Accept founders' contract</button>
        <button data-action="daily-decline">Pass — no hard feelings</button>
      </div>
    </article>`;
}

/** Town haul posting (v1.51, piece work): one a day, paid per load. */
function haulCard(state: GameState): string {
  const job = state.haulJob;
  if (job) {
    return `
    <article class="card">
      <div class="line"><h2>Town haul — running</h2><span class="chip">piece rate $${job.payPerLoad}/load</span></div>
      <p class="muted small">${esc(job.label)}: ${job.loadsDone} of ${job.loadsTotal} loads landed, paid per load as each lands (gas $${HAUL_GAS_PER_LOAD}/load). Promise: done by end of day ${job.deadlineDay}; slip past it and loads dock 10%. The truck runs it during shift hours.</p>
      ${bar(job.loadsTotal ? job.loadsDone / job.loadsTotal : 0, "var(--amber)", 8)}
    </article>`;
  }
  const offer = haulOfferOf(state);
  const taken = state.lastHaulDay === dayOf(state.time);
  return `
    <article class="card">
      <div class="line"><h2>Town haul contract</h2><span class="chip">piece rate $${offer.payPerLoad}/load</span></div>
      <p class="muted small">${esc(offer.label)} — ${offer.loads} loads at $${offer.payPerLoad}/load, paid per load as each lands, gas $${HAUL_GAS_PER_LOAD}/load. Your truck runs it during shift hours; done by end of day ${dayOf(state.time) + offer.promiseDays} if accepted today, loads dock 10% past the promise. One posting a day; it expires at midnight.</p>
      <button data-action="haul-accept" ${taken ? "disabled" : ""}>${taken ? "Today's posting taken — a new one posts tomorrow" : "Accept haul contract"}</button>
    </article>`;
}

function gigBoard(state: GameState): string {
  const owner = careerStageOf(state) === "owner";
  const held = heldGigs(state).length;
  const cap = gigSlotCap(state);
  const full = held >= cap;
  const loc = playerLocationOf(state);
  const board = gigBoardOf(state);
  const gigs = board.length
    ? board
        .map((t) => {
          const g = t.gig;
          const q = g ? travelQuoteFor(state, loc, g) : null;
          // Nearest crew hop, so dispatch cost is legible at accept time.
          const crewQuotes = owner && g
            ? state.workers
                .filter((w) => w.role !== "pm" && !w.travel)
                .map((w) => ({ w, q: travelQuoteFor(state, workerLocationOf(state, w), g) }))
                .sort((a, b) => a.q.gas - b.q.gas)
            : [];
          const nearest = crewQuotes[0];
          const dueDay = dayOf(state.time) + (g?.promiseDays ?? 4);
          const premium = g?.rushPremium ? ` · rush premium +${Math.round(g.rushPremium * 100)}% included` : "";
          return `
      <article class="card">
        <div class="line"><h2>${esc(t.name)}</h2><span class="chip">${g ? `${GIG_ARCHETYPE_LABELS[g.archetype]} · ${g.urgency}${premium}` : "gig"}</span></div>
        ${scopeChips(t)}
        <p class="muted small">${num(t.totalSqFt)} sq ft · ${money(g?.pay ?? t.estimatedCost * 1.15)} cash on completion · ${g ? `the ${esc(g.client.toLowerCase())}` : "homeowner"} supplies the material — no yard stock drawn</p>
        ${g ? `<p class="muted small">Piece rate: $${Math.round(GIG_ARCHETYPES[g.archetype].callout * (owner ? 0.7 : 1))} callout + $${(GIG_ARCHETYPES[g.archetype].perSqFt * (owner ? 0.7 : 1)).toFixed(2)}/sq ft ${g.scope.map((ph) => GIG_PHASE_LABELS[ph].toLowerCase()).join(" & ")} — paid by the piece, client supplies material. Word of mouth moves the quote around the rate.</p>` : ""}
        <p class="small">Promise: done by end of day ${dueDay} if accepted today (${g?.promiseDays ?? 4} day${(g?.promiseDays ?? 4) === 1 ? "" : "s"}). Slip a day and pay docks 10%; three days, 25% and word travels; six days, the client walks and pays nothing.</p>
        ${q ? `<p class="muted small">From ${esc(loc.label)}: ${q.distanceKm.toFixed(1)} km · ${q.minutes} min drive · $${q.gas} gas.${nearest ? ` Nearest crew hop: ${esc(nearest.w.name)}, ${nearest.q.minutes} min · $${nearest.q.gas} gas.` : ""}</p>` : ""}
        <button data-action="gig" data-id="${t.id}" ${full ? "disabled" : ""}>${full ? `Holding ${cap} gigs — finish a promise first` : owner ? "Accept service job" : "Accept gig"}</button>
      </article>`;
        })
        .join("")
    : `<p class="muted">No ${owner ? "service jobs" : "gigs"} posted. Check back after the current job.</p>`;
  const askedToday = owner && state.lastServiceRefreshDay === dayOf(state.time);
  return `
    <section class="card">
      <h2>${owner ? "Service board" : "Gig board"}</h2>
      <p class="muted small">${
        owner && !stageGateOpen(state, "village")
          ? `The street isn't posting service work yet — that comes when the settlement is a Village (population 140). Cards already posted stay acceptable; the founders' daily contracts carry the young town meanwhile.`
          : owner
            ? `Partial scopes in their own lane: they never eat a contract slot, they pay cash the day they're done — the smoothing money against the 35-day GC lag — and they share strain with contract work. Hold ${cap} at your name (${held} held; slots grow at rep 8/14/20), ${servicePostingCap(state)} postings on the board. Word of mouth ${wordOfMouthOf(state)}/100 — ${wordOfMouthLabel(state).toLowerCase()}: a good name draws richer scopes, rush premiums and steadier pay; a thin name gets lowball patch work. Client supplies material at every archetype.`
          : `Freelance work, paid in cash the day it's done, graded on quality, speed, safety and waste. You can hold ${cap} gigs at once (${held} held) — frame one, board the other while the inspector travels. Word of mouth ${wordOfMouthOf(state)}/100 — ${wordOfMouthLabel(state).toLowerCase()}. Pick promises you can keep: buffer is not laziness.`
      }</p>
      ${
        owner
          ? `<button data-action="refresh-service" ${askedToday ? "disabled" : ""}>${askedToday ? "Asked around today — new postings tomorrow" : "Ask around for new postings (free, once a day)"}</button>`
          : `<button data-action="refresh">Ask around for new gigs</button>`
      }
    </section>
    ${gigs}
    ${owner ? haulCard(state) : ""}
    ${owner ? buildNeedsLane(state) : ""}`;
}

/** The ground under a tender: a warning and a button before the
 * boreholes, the full survey after. */
function plotBlock(t: GameState["tenders"][number]): string {
  const plot = t.plot;
  if (!plot) return "";
  if (!plot.investigated) {
    return `
        <p class="muted small">Ground: uninvestigated — surprises possible.</p>
        <div class="row"><button data-action="investigate" data-id="${t.id}">Investigate the ground · $350</button></div>`;
  }
  const pastUseLabel =
    plot.pastUse === "greenfield"
      ? "greenfield"
      : plot.pastUse === "farmland"
        ? "former farmland"
        : plot.pastUse === "demolished"
          ? "demolished structure"
          : "former gas station";
  const trees = plot.trees
    ? `${plot.trees} trees${plot.protectedTrees ? ` (${plot.protectedTrees} protected)` : ""}`
    : "no trees";
  return `
        <p class="muted small">Ground: ${plot.soil} soil · bedrock ${plot.bedrock === "none" ? "none near surface" : plot.bedrock} · ${plot.water === "high" ? "high water table" : "low water table"} · ${trees} · ${pastUseLabel} · ${plot.slope} slope${plot.servicesRisk ? " · buried services possible" : ""}</p>`;
}

function bids(state: GameState): string {
  if (careerStageOf(state) === "labourer") return dailyCard(state) + gigBoard(state);
  const actCount = contractProjects(state).length;
  const cap = maxProjects(state);
  const atCapacity = actCount >= cap;
  const margins: Margin[] = ["tight", "fair", "rich"];
  const standing = `
    <section class="card">
      <h2>Standing with the GCs</h2>
      ${GCS.map((g) => {
        const rep = gcRepOf(state, g.id);
        return `
      <div class="line"><span>${esc(g.name)}</span><span class="pixel">Lv ${rep}</span></div>
      ${bar(Math.min(1, rep / 12), "var(--blue)", 6)}
      <p class="muted small">${esc(g.blurb)}</p>`;
      }).join("")}
    </section>`;
  const tenders = state.tenders.length
    ? state.tenders
        .map((t) => {
          const payDelta = t.gcId ? (gcById(t.gcId)?.payDelta ?? 0) : 0;
          const grace = difficultyOf(state).payGraceDays;
          const payText =
            t.kind === "commercial"
              ? `Pays in ~${Math.max(14, COMMERCIAL_PAYMENT_DAYS + payDelta + grace)} days · 10% holdback`
              : `Pays in ~${Math.max(1, RESIDENTIAL_PAYMENT_DAYS + payDelta + grace)} days`;
          const blocker = tenderBlocker(state, t);
          const marginBonus = playerTraitMods(state).marginBonus;
          return `
      <article class="card">
        <div class="line"><h2>${esc(t.name)}</h2><span class="chip">${t.kind}</span></div>
        <div class="chips"><span class="chip">${esc(t.gcName ?? "Independent GC")}${t.gcId ? ` · Lv ${gcRepOf(state, t.gcId)}` : ""}</span>${isBiddableTender(state, t) ? `<span class="chip">Within reach</span>` : `<span class="chip warn">⚠ Out of reach for now</span>`}${t.requiresCor ? (state.corCertified ? `<span class="chip">COR ✓</span>` : `<span class="chip warn">⚠ Requires COR</span>`) : ""}${t.specGrade === "premium" ? `<span class="chip">Premium spec · +${Math.round(SPEC_BONUS_RATE * 100)}% if board averages premium</span>` : ""}</div>
        ${scopeChips(t)}
        <p class="muted small">${num(t.totalSqFt)} sq ft · est. cost ${money(t.estimatedCost)} · ${esc(t.quirk.label)} · ${payText}</p>
        ${t.rivalPressure !== undefined ? `<p class="muted small">Competition: ${t.rivalPressure >= 0.1 ? "Fierce" : t.rivalPressure >= 0.05 ? "Busy" : "Light"}</p>` : ""}
        ${plotBlock(t)}
        ${blocker ? `<p class="warn small">${esc(blocker)}</p>` : ""}
        <div class="row wrap">
          ${margins
            .map(
              (m) => `<button data-action="bid" data-id="${t.id}" data-m="${m}" ${atCapacity || blocker ? "disabled" : ""}>${MARGINS[m].label}: ${money(
                t.estimatedCost * (1 + MARGINS[m].markup + marginBonus),
              )} · ${pct(bidWinChance(state, t, m))} win</button>`,
            )
            .join("")}
        </div>
      </article>`;
        })
        .join("")
    : `<p class="muted">No open tenders.</p>`;
  const developments =
    state.reputation < 20
      ? `
    <section class="card">
      <h2>Developments</h2>
      <p class="muted small">Reach General Contractor (rep 20) to develop your own projects.</p>
    </section>`
      : `
    <section class="card">
      <h2>Developments</h2>
      <p class="muted small">Your own projects, end to end: buy the land with cash, judge the builders' bids, pay the daily draws, sell the finished building. Parcels appear here as they come up.</p>
      ${(state.developments ?? [])
        .map((d) => {
          if (d.stage === "land")
            return `
      <article class="card">
        <div class="line"><h3>${esc(d.name)}</h3><span class="chip">${d.town === "portsable" ? "Port Sable" : "New Halston"}</span></div>
        <p class="muted small">${esc(d.kind)} · ${num(d.buildSqFt)} buildable sq ft · land ${money(d.landCost)} (cash only)</p>
        <div class="row"><button data-action="dev-buy" data-id="${d.id}" ${state.cash < d.landCost ? "disabled" : ""}>Buy the land — ${money(d.landCost)}</button></div>
      </article>`;
          if (d.stage === "bidding")
            return `
      <article class="card">
        <div class="line"><h3>${esc(d.name)}</h3><span class="chip">bids in</span></div>
        <p class="muted small">Three builders have priced the job. They bill daily draws either way — a cheap, flaky bid can cost more than a dear, proven one.</p>
        ${(d.bids ?? [])
          .map(
            (b, i) => `
        <div class="line"><span>${esc(b.firm)}<br><small class="muted">${money(b.price)} · ~${b.days} days · ${reliabilityWord(b.reliability)}</small></span><button data-action="dev-bid" data-id="${d.id}" data-b="${i}">Hire</button></div>`,
          )
          .join("")}
      </article>`;
          if (d.stage === "building") {
            const bid = d.chosenBid !== undefined ? d.bids?.[d.chosenBid] : undefined;
            return `
      <article class="card">
        <div class="line"><h3>${esc(d.name)}</h3><span class="chip">building</span></div>
        <p class="muted small">${bid ? `${esc(bid.firm)} · draws of ${money(bid.price / bid.days)} a day · ` : ""}day ${d.daysElapsed}</p>
        ${bar(d.progress / d.buildSqFt, "var(--green)")}
        <p class="muted small">${Math.round(d.progress).toLocaleString()} of ${d.buildSqFt.toLocaleString()} sq ft</p>
      </article>`;
          }
          return `
      <article class="card">
        <div class="line"><h3>${esc(d.name)}</h3><span class="chip">sold</span></div>
        <p class="muted small">Sold for ${money(d.salePrice ?? 0)} — profit ${(d.profit ?? 0) >= 0 ? "+" : "−"}${money(Math.abs(d.profit ?? 0))}</p>
      </article>`;
        })
        .join("")}
    </section>`;
  const planRoomOpen = stageGateOpen(state, "town");
  return `
    <section class="card">
      <h2>Tenders</h2>
      ${
        planRoomOpen
          ? `<p class="muted small">Contract capacity ${actCount}/${cap}${atCapacity ? " — full: finish a project, grow reputation, or hire a project manager" : ""} · service gigs are their own lane</p>
      ${helpNote(state, "bidsTenders")}
      ${helpNote(state, "holdback")}
      <button data-action="refresh">Check the plan room for new tenders ($150)</button>`
          : `<p class="muted small">No plan room yet — the GCs come when the settlement is a Town (population 420). Until then the founders' daily contracts and ${stageGateOpen(state, "village") ? "the service board below" : "the work already posted"} carry the firm. Settlers follow the work; raise the town and the tenders follow.</p>`
      }
    </section>
    ${standing}
    ${tenders}
    ${dailyCard(state)}
    ${gigBoard(state)}
    ${developments}`;
}

function events(state: GameState): string {
  if (!state.log.length) return `<p class="muted">Nothing yet.</p>`;
  return state.log
    .map(
      (l) => `
    <article class="card event ${l.kind}">
      <span class="muted small">${clock(l.time)}</span>
      <h2>${esc(l.title)}</h2>
      <p>${esc(l.body)}</p>
      ${l.realWorld ? `<div class="realworld"><span class="pixel small">On a real site</span><p>${esc(l.realWorld)}</p></div>` : ""}
    </article>`,
    )
    .join("");
}
