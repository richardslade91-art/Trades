import "./ui/styles.css";
import { GAME_MINUTES_PER_REAL_SECOND, MINUTES_PER_DAY } from "./game/content";
import { acceptDaily, acceptGig, acceptHouseOffer, acceptSub, assignGroundwork, buyEquipment, buySubdivision, crewBuildNeed, declineDaily, declineHouseOffer, investSupply, listHouse, orderLotPackage, orderProjectPackage, sellEquipment, serviceEquipment, setLotMaterialGrade, subBuildNeed, unassignGroundwork, answerInterview, applyForCor, assignProject, assignTask, buyLand, buyTools, buyTruck, chooseBid, chooseSponsor, chooseTalk, endLiveShift, enrollCourse, fundLegacy, hire, investigatePlot, maintainTruck, orderAggregate, orderMaterials, acceptHaul, setKeepExcessFill, playMiniGameRound, refreshServiceBoard, refreshTenders, registerBusiness, requestRetire, requestSubOffers, resolveChoice, resolveLivePrompt, seePhysio, setBreakPolicy, setActiveMegaProject, setComponentTarget, setLabourModel, setLifestyle, setOfflineAssignment, setPolicyEnabled, setCompactNumbers, dismissExplainer, setLanguage, setTextScale, setHighContrast, setSound, setSoundVolume, setHaptics, setNotifications, setTownView, setSiteView, setCrewView, startResearch, equipHeirloom, maintainHeirloom, answerStoryBeat, dismissStoryBeat, startAnchorZone, startFortification, startSealing, startBloomSealing, startExpedition, upgradeTool, repairBastion, setPolicyRule, setSideFocus, pinPlan, unpinPlan, setCalendarBinding, setAppetite, startInterview, startLiveShift, submitBid, switchTown, train, travelToGig, type ActionResult } from "./game/actions";
import { dayOf } from "./game/clock";
import { advance } from "./game/sim";
import { decisionWaiting } from "./game/calendar";
import { presentedBeat } from "./game/story";
import { newGame } from "./game/state";
import { catchUpOffline, exportSave, importSave, loadGame, saveGame } from "./game/save";
import { DEFAULT_CREATION_CHOICES, creationNewGameOptions, renderCreation, renderGame, type CreationChoices, type Tab } from "./ui/render";
import type { Appetite, BreakPolicy, PolicyId, CertId, EquipmentKind, GameState, GroundTaskId, HelpId, Language, LogEntry, Margin, MaterialGrade, OfflineAssignment, OfflineProjectKind, PackageKind, ReturnReport, Role, SoundVolume, SupplyLineId, TechId, HeirloomId, SideWorkFocus, TextScale, SubPhase, TaskId, TownId, FortKind, AnchorZoneId, TradeComponentId, SiteView, CrewView } from "./game/types";
import type { LedgerMetric } from "./game/ledger";
import { formatMoneyLang, langOf, localizeText, t } from "./ui/i18n";
import {
  installState,
  isIos,
  isStandalone,
  registerServiceWorker,
  type InstallPromptEvent,
} from "./ui/pwa";
import {
  NotificationGate,
  cueForLog,
  notificationForLog,
  notifyPermission,
  playCue,
  playHaptic,
  promiseNotifications,
  requestNotifyPermission,
  showNotification,
  totalLevels,
  unlockAudio,
  type CueId,
  type SiteNotification,
} from "./ui/feedback";

const app = document.getElementById("app")!;
// ?speed=60 runs the clock 60 times faster, handy while testing balance.
const speed = Math.max(1, Number(new URLSearchParams(location.search).get("speed")) || 1);

let state: GameState | null = loadGame();
let tab: Tab = "site";
let toast: string | null = null;
let toastTimer: number | undefined;
/* View-only state (v1.12): held here so the full-DOM redraw cannot
 * wipe an exported save code or close a Training menu mid-use. */
let saveCodeText = "";
const openTrainingWorkerIds = new Set<number>();
/* Body & cards drawers (v1.44): same view-state treatment. */
const openDrawerWorkerIds = new Set<number>();
/* Folded job/lot rows (v1.45): null = untouched, render opens
 * the player's current job/lot by default. The first row tap
 * seeds the explicit set from the DOM as it stands, so rows
 * stay exactly as the player left them across redraws. */
let openJobIds: Set<string> | null = null;
/* The return report (v1.15): a dismissible card for meaningful
 * absences, held in view state until read. */
let returnReport: ReturnReport | null = null;
/* Ledger graph view (v1.28): range + metric, view state only. */
let ledgerRange = 90;
let ledgerMetric: LedgerMetric = "cash";
/* Material grade selector (v1.29), view state only. */
let orderGrade: MaterialGrade = "standard";
/* Town map (v1.37): the tile last tapped, named in the caption.
 * View state only — the iso/flat choice itself is a saved pref. */
let townTileId: string | undefined;
/* Open Doors (v1.31): creation-screen language (carried into the
 * new career's prefs), plus a persistent screen-reader live
 * region for day-rollover announcements. */
let creationLang: Language = "en";
/* Creation wizard (v1.46): step + choices in view state, captured
 * from the one form before every re-render so Back (and the
 * language toggle) never loses a choice. */
let creationStep = 1;
let creationChoices: CreationChoices = { ...DEFAULT_CREATION_CHOICES };
let creationNotice = "";

function captureCreation(): void {
  const form = document.getElementById("create") as HTMLFormElement | null;
  if (!form) return;
  const data = new FormData(form);
  creationChoices = {
    playerName: String(data.get("playerName") ?? ""),
    companyName: String(data.get("companyName") ?? ""),
    place: String(data.get("place") ?? creationChoices.place),
  };
}
let lastAnnouncedDay = 0;
/* Site Sounds (v1.32): the presentation watcher. It diffs the log,
 * total skill levels and the day between ticks and fires cues /
 * notifications for fresh beats. It writes nothing to the state;
 * baselines reset on load, import, creation and offline catch-up
 * so history never replays as a barrage. */
let lastSeenLog: LogEntry | null = null;
let lastTotalLevels = 0;
/* In the Pocket (v1.33): the captured install prompt (fired only
 * from the settings button, never unprompted), offline-cache
 * readiness, and a one-time update toast. View state only. */
let deferredInstall: InstallPromptEvent | null = null;
let offlineReady = false;
const notifyGate = new NotificationGate();
const lastCueAt = new Map<CueId, number>();

function fireCue(cue: CueId): void {
  if (!state) return;
  const now = Date.now();
  // One cue per beat kind per breath: a payment cascade pings
  // once, an incident always gets through.
  if (cue !== "incident" && now - (lastCueAt.get(cue) ?? 0) < 900) return;
  lastCueAt.set(cue, now);
  if (state.prefs?.sound) playCue(cue, (state.prefs.soundVolume ?? 50) / 100);
  if (state.prefs?.haptics) playHaptic(cue);
}

function fireNotification(note: SiteNotification): void {
  if (!state?.prefs?.notifications) return;
  if (notifyPermission() !== "granted") return;
  if (!notifyGate.allow(note.key, Date.now())) return;
  const fr = langOf(state.prefs) === "fr";
  showNotification(
    fr ? { ...note, title: localizeText(note.title), body: localizeText(note.body) } : note,
  );
}

/** Fresh beats since the last tick: new log entries (newest
 * first in the log, fired oldest first), level-ups, and promises
 * falling due tomorrow. */
function watchBeats(): void {
  if (!state) return;
  const fresh: LogEntry[] = [];
  for (const entry of state.log) {
    if (entry === lastSeenLog) break;
    fresh.push(entry);
  }
  lastSeenLog = state.log[0] ?? null;
  for (const entry of fresh.reverse()) {
    const cue = cueForLog(entry);
    if (cue) fireCue(cue);
    const note = notificationForLog(entry);
    if (note) fireNotification(note);
  }
  const levels = totalLevels(state);
  if (lastTotalLevels && levels > lastTotalLevels) fireCue("levelUp");
  lastTotalLevels = levels;
  for (const note of promiseNotifications(state, dayOf(state.time), langOf(state.prefs)))
    fireNotification(note);
}

/** Baseline without firing: history is the return report's job. */
function resetBeatBaseline(): void {
  lastSeenLog = state?.log[0] ?? null;
  lastTotalLevels = state ? totalLevels(state) : 0;
  notifyGate.reset();
}
const srLive = document.createElement("div");
srLive.className = "sr-only";
srLive.setAttribute("aria-live", "polite");
srLive.setAttribute("role", "status");
document.body.appendChild(srLive);

/* Live Shift mini-game (v1.2): the marker's current position and the
 * strikes collected toward a round live here (view state only — the
 * scoring lives in game/minigame.ts). The rAF loop moves the marker
 * by style only, so the 1s redraw cycle never fights it; it starts
 * when a draw leaves a marker in the DOM and stops when it's gone. */
let mgPos = 0;
let mgStrikes: number[] = [];
let mgRaf = 0;

function mgLoop(): void {
  const marker = document.getElementById("mg-marker");
  if (!marker || !state?.liveShift) {
    mgRaf = 0;
    return;
  }
  const t = (performance.now() % 1600) / 1600;
  mgPos = t < 0.5 ? t * 200 : 200 - t * 200; // triangle wave 0→100→0 over 1.6s
  marker.style.left = `${mgPos}%`;
  mgRaf = requestAnimationFrame(mgLoop);
}

function showToast(message: string): void {
  toast = message;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast = null;
    draw();
  }, 4000);
}

function draw(forceCreation = false): void {
  if (!state) {
    document.documentElement.lang = creationLang === "fr" ? "fr-CA" : "en-CA";
    if (forceCreation || !document.getElementById("create"))
      app.innerHTML = renderCreation(creationLang, creationStep, creationChoices, creationNotice);
    return;
  }
  document.documentElement.lang = langOf(state.prefs) === "fr" ? "fr-CA" : "en-CA";
  const active = document.activeElement;
  const saveSelection =
    active instanceof HTMLTextAreaElement && active.id === "saveCode"
      ? { start: active.selectionStart, end: active.selectionEnd }
      : null;
  /* Keyboard access (v1.31): the 1s full redraw must not throw
   * focus back to the top. Remember the focused control by its
   * data-action + dataset and restore it after the redraw. */
  // v1.52.2 QA: toggle buttons flip data-value when pressed, so the
  // value is excluded from the key; summaries carry no data-action,
  // so they key by position + text.
  const stableDataset = (el: HTMLElement): string => {
    const { value: _value, ...rest } = el.dataset;
    return JSON.stringify(rest);
  };
  const focusKey =
    active instanceof HTMLElement && active.dataset?.action
      ? `${active.dataset.action}|${stableDataset(active)}`
      : null;
  const summaryKey =
    active instanceof HTMLElement && active.tagName === "SUMMARY"
      ? `${[...app.querySelectorAll("summary")].indexOf(active)}|${active.textContent ?? ""}`
      : null;
  app.innerHTML = renderGame(state, tab, toast, {
    saveCode: saveCodeText,
    openTrainingWorkerIds,
    openDrawerWorkerIds,
    openJobIds: openJobIds ?? undefined,
    returnReport,
    ledgerRange,
    ledgerMetric,
    orderGrade,
    install: installState({ hasPrompt: !!deferredInstall, standalone: isStandalone() }),
    installIos: isIos(navigator.userAgent, navigator.maxTouchPoints),
    offlineReady,
    townTileId,
  });
  if (focusKey && !saveSelection) {
    const match = [...app.querySelectorAll<HTMLElement>("[data-action]")].find(
      (el) => `${el.dataset.action}|${stableDataset(el)}` === focusKey,
    );
    match?.focus({ preventScroll: true });
  }
  if (summaryKey && !saveSelection) {
    const summaries = [...app.querySelectorAll<HTMLElement>("summary")];
    const [idx, ...rest] = summaryKey.split("|");
    const match =
      summaries[Number(idx)]?.textContent === rest.join("|")
        ? summaries[Number(idx)]
        : summaries.find((el) => (el.textContent ?? "") === rest.join("|"));
    match?.focus({ preventScroll: true });
  }
  if (saveSelection) {
    const box = document.getElementById("saveCode") as HTMLTextAreaElement | null;
    if (box) {
      box.focus();
      box.setSelectionRange(saveSelection.start, saveSelection.end);
    }
  }
  if (state.liveShift && !mgRaf && document.getElementById("mg-marker")) {
    mgRaf = requestAnimationFrame(mgLoop);
  }
}

function handle(result: ActionResult): void {
  if (!result.ok) showToast(result.reason);
  else if (result.message) showToast(result.message);
  if (state) saveGame(state);
  watchBeats();
  draw();
}

function welcomeBack(): boolean {
  if (!state) return false;
  const summary = catchUpOffline(state);
  if (!summary) return false;
  // Meaningful absences (~2+ game hours) get the return report card:
  // what slipped at home first, then what the absence earned. Short
  // hops keep the toast.
  if (summary.minutes >= 120 && summary.report) {
    returnReport = summary.report;
    saveGame(state);
    resetBeatBaseline();
    return true;
  }
  const hours = Math.round(summary.minutes / 60);
  const sqft = Math.round(summary.sqftFramed + summary.sqftHung + summary.sqftTaped);
  showToast(
    `While you were away (${hours} game h): ${sqft.toLocaleString()} sq ft of work, cash ${summary.cashDelta >= 0 ? "+" : "-"}$${Math.abs(
      Math.round(summary.cashDelta),
    ).toLocaleString()}${summary.incidents ? `, ${summary.incidents} incident${summary.incidents > 1 ? "s" : ""}` : ""}.`,
  );
  saveGame(state);
  resetBeatBaseline();
  return true;
}

app.addEventListener("submit", (e) => {
  const form = e.target as HTMLFormElement;
  if (form.id !== "create") return;
  e.preventDefault();
  const data = new FormData(form);
  // Start Where (v1.47): the chosen place melds to the same
  // newGame inputs the old separate picks produced.
  state = newGame(
    creationNewGameOptions({
      playerName: String(data.get("playerName") ?? ""),
      companyName: String(data.get("companyName") ?? ""),
      place: String(data.get("place") ?? "halston"),
    }),
  );
  if (creationLang === "fr") state.prefs = { ...(state.prefs ?? {}), language: "fr" };
  saveGame(state);
  resetBeatBaseline();
  draw();
});

app.addEventListener("input", (e) => {
  const el = e.target as HTMLElement;
  if (el.id === "saveCode") saveCodeText = (el as HTMLTextAreaElement).value;
});

// Toggle does not reliably bubble, so listen in the capture phase.
app.addEventListener(
  "toggle",
  (e) => {
    const el = e.target as HTMLElement;
    const workerId = el.dataset?.trainingWorker;
    if (workerId) {
      if ((el as HTMLDetailsElement).open) openTrainingWorkerIds.add(Number(workerId));
      else openTrainingWorkerIds.delete(Number(workerId));
      return;
    }
    const drawerId = el.dataset?.drawerWorker;
    if (drawerId) {
      if ((el as HTMLDetailsElement).open) openDrawerWorkerIds.add(Number(drawerId));
      else openDrawerWorkerIds.delete(Number(drawerId));
      return;
    }
    const jobRow = el.dataset?.jobRow;
    if (!jobRow) return;
    if (openJobIds === null) {
      // First tap: adopt the rows as they stand (the toggle has
      // already landed in the DOM), then track explicitly.
      openJobIds = new Set(
        [...app.querySelectorAll<HTMLDetailsElement>("details[data-job-row][open]")].map(
          (row) => row.dataset.jobRow!,
        ),
      );
    } else if ((el as HTMLDetailsElement).open) openJobIds.add(jobRow);
    else openJobIds.delete(jobRow);
  },
  true,
);

/* One action dispatch for buttons and drop-down pickers
 * (v1.45): a picker change fills the dataset field the button
 * it replaced carried (data-value-field names it) and runs the
 * identical case. Empty picker value = placeholder, no action. */
/** v1.52: a decision card open pauses the online clock —
 * 30 game-minutes is under 3 real seconds, so reading time
 * is real time now. Story beats and live-shift prompts count
 * as decision cards. Offline catch-up is untouched. */
const decisionPaused = (): boolean =>
  !!state && (decisionWaiting(state) || presentedBeat(state) !== null);

/** While paused, only reading-room actions stay live — the pause
 * is for reading, not pause-scumming the market (v1.52.2 QA: the
 * old denylist left hire/train/town-switch/house offers and more
 * open). The decision itself, tabs, views and prefs stay live. */
const PAUSE_ALLOWED = new Set([
  "tab", "choice", "story-answer", "story-dismiss", "live-prompt", "live-end",
  "dismiss-report", "help-dismiss", "export", "compact-toggle",
  "pref-contrast", "pref-haptics", "pref-lang", "pref-notify", "pref-sound",
  "pref-text", "pref-volume", "site-view", "crew-view", "town-view", "town-tile",
  "ledger-metric", "ledger-range", "order-grade", "pwa-install",
]);

function runAction(d: Record<string, string | undefined>): void {
  if (!state) return;
  if (d.action && !PAUSE_ALLOWED.has(d.action) && decisionPaused()) {
    showToast(
      langOf(state.prefs) === "fr"
        ? "⏸ Horloge en pause — répondez à la décision d'abord."
        : "⏸ Clock paused — answer the decision first.",
    );
    return;
  }
  // Autoplay policy: the AudioContext is born/resumed here, inside
  // a real tap — never on load, never from a timer (v1.32).
  if (state.prefs?.sound) unlockAudio();
  switch (d.action) {
    case "tab":
      tab = d.tab as Tab;
      draw();
      window.scrollTo(0, 0);
      break;
    case "order":
      handle(orderMaterials(state, (d.kind as "boards" | "lumber") ?? "boards", Number(d.n), { rush: d.rush === "1", grade: (d.grade as MaterialGrade) ?? orderGrade }));
      break;
    case "order-aggregate":
      handle(orderAggregate(state, Number(d.n), { rush: d.rush === "1" }));
      break;
    case "keep-fill":
      handle(setKeepExcessFill(state, d.value === "1"));
      break;
    case "haul-accept":
      handle(acceptHaul(state));
      break;
    case "order-grade":
      orderGrade = (d.grade as MaterialGrade) ?? "standard";
      draw();
      break;
    case "fleet-buy":
      handle(buyEquipment(state, d.kind as EquipmentKind));
      break;
    case "supply-invest":
      handle(investSupply(state, d.town as TownId, d.line as SupplyLineId));
      break;
    case "lot-package":
      handle(orderLotPackage(state, String(d.lot ?? ""), d.kind as PackageKind, String(d.firm ?? "")));
      break;
    case "project-package":
      handle(orderProjectPackage(state, String(d.p ?? ""), d.kind as PackageKind, String(d.firm ?? "")));
      break;
    case "fleet-service":
      handle(serviceEquipment(state, Number(d.id)));
      break;
    case "fleet-sell":
      handle(sellEquipment(state, Number(d.id)));
      break;
    case "lot-grade":
      handle(setLotMaterialGrade(state, String(d.lot ?? ""), (d.grade as MaterialGrade) ?? "standard"));
      break;
    case "task": {
      const result = assignTask(state, Number(d.w), d.t as TaskId);
      if (result.ok) fireCue("taskStart");
      handle(result);
      break;
    }
    case "assign": {
      const result = assignProject(state, Number(d.w), d.p ?? "");
      if (result.ok) fireCue("taskStart");
      handle(result);
      break;
    }
    case "hire":
      handle(hire(state, d.role as Role));
      break;
    case "labour":
      handle(setLabourModel(state, d.m as "open" | "union"));
      break;
    case "lifestyle":
      handle(setLifestyle(state, d.id ?? ""));
      break;
    case "truck":
      handle(buyTruck(state, Number(d.id)));
      break;
    case "maintain":
      handle(maintainTruck(state));
      break;
    case "physio":
      handle(seePhysio(state));
      break;
    case "course":
      handle(enrollCourse(state, d.id ?? ""));
      break;
    case "cor":
      handle(applyForCor(state));
      break;
    case "train":
      handle(train(state, Number(d.w), d.c as CertId));
      break;
    case "tools":
      handle(buyTools(state, Number(d.w)));
      break;
    case "export": {
      // Hold the code in view state first: draw() rebuilds the DOM,
      // and renderGame re-renders it into the fresh textarea.
      saveCodeText = exportSave(state);
      showToast("Save code ready — copy it from the box on the Record tab.");
      draw();
      const box = document.getElementById("saveCode") as HTMLTextAreaElement | null;
      if (box) {
        box.focus();
        box.select();
      }
      break;
    }
    case "import": {
      const box = document.getElementById("saveCode") as HTMLTextAreaElement | null;
      if (box) saveCodeText = box.value;
      const imported = importSave(saveCodeText);
      if (imported) {
        state = imported;
        saveCodeText = "";
        // v1.52.2 QA: the imported career's absence counts too —
        // catch up before the first save stamps over it.
        if (!welcomeBack()) {
          saveGame(state);
          resetBeatBaseline();
        }
        showToast("Save imported. Welcome to the new device.");
      } else {
        showToast("That code didn't parse — your current save is untouched.");
      }
      draw();
      break;
    }
    case "bid":
      handle(submitBid(state, Number(d.id), d.m as Margin));
      break;
    case "investigate":
      handle(investigatePlot(state, Number(d.id)));
      break;
    case "choice":
      handle(resolveChoice(state, state.pendingChoice?.id ?? "", d.id ?? ""));
      break;
    case "gig":
      handle(acceptGig(state, Number(d.id)));
      break;
    case "daily-accept":
      handle(acceptDaily(state));
      break;
    case "daily-decline":
      handle(declineDaily(state));
      break;
    case "travel":
      handle(travelToGig(state, String(d.id)));
      break;
    case "interview-start":
      handle(startInterview(state));
      break;
    case "interview-answer":
      handle(answerInterview(state, Number(d.a)));
      break;
    case "sponsor":
      handle(chooseSponsor(state, d.id ?? ""));
      break;
    case "register":
      handle(registerBusiness(state));
      break;
    case "refresh":
      handle(refreshTenders(state));
      break;
    case "refresh-service":
      handle(refreshServiceBoard(state));
      break;
    case "side-focus":
      handle(setSideFocus(state, d.id as SideWorkFocus));
      break;
    case "break-policy":
      handle(setBreakPolicy(state, d.id as BreakPolicy));
      break;
    case "policy-toggle":
      handle(setPolicyEnabled(state, d.id as PolicyId, d.value === "1"));
      break;
    case "policy-rule":
      handle(setPolicyRule(state, d.id as PolicyId, d.rule ?? "", d.value ?? ""));
      break;
    case "plan-pin":
      handle(
        pinPlan(
          state,
          d.kind as "project" | "lot",
          d.id ?? "",
          (d.task ?? "") as TaskId | GroundTaskId,
          dayOf(state.time) + Number(d.offset ?? 0),
        ),
      );
      break;
    case "plan-unpin":
      handle(unpinPlan(state, Number(d.id)));
      break;
    case "plan-binding":
      handle(setCalendarBinding(state, d.value === "1"));
      break;
    case "appetite":
      handle(setAppetite(state, (d.value ?? "steady") as Appetite));
      break;
    case "offline-assign":
      handle(setOfflineAssignment(state, Number(d.w), d.id as OfflineAssignment));
      break;
    case "mega-active":
      handle(setActiveMegaProject(state, d.id as OfflineProjectKind));
      break;
    case "trade-target":
      handle(setComponentTarget(state, d.id as TradeComponentId));
      break;
    case "help-dismiss":
      handle(dismissExplainer(state, d.id as HelpId));
      break;
    case "compact-toggle":
      handle(setCompactNumbers(state, d.value === "1"));
      break;
    case "pref-lang":
      handle(setLanguage(state, d.lang === "fr" ? "fr" : "en"));
      break;
    case "pref-text":
      handle(setTextScale(state, Number(d.scale) as TextScale));
      break;
    case "pref-contrast":
      handle(setHighContrast(state, d.value === "1"));
      break;
    case "pref-sound": {
      const on = d.value === "1";
      if (on) unlockAudio();
      handle(setSound(state, on));
      if (on) fireCue("taskStart"); // hear what you just switched on
      break;
    }
    case "pref-volume":
      handle(setSoundVolume(state, Number(d.volume) as SoundVolume));
      if (state.prefs?.sound) {
        unlockAudio();
        lastCueAt.delete("payment");
        fireCue("payment"); // preview at the new volume
      }
      break;
    case "pref-haptics": {
      const on = d.value === "1";
      handle(setHaptics(state, on));
      if (on) fireCue("dayBell"); // feel the pattern family
      break;
    }
    case "pref-notify": {
      if (d.value !== "1") {
        handle(setNotifications(state, false));
        break;
      }
      // Permission is asked only here, from this tap — never on
      // load. The pref records intent only once granted.
      void requestNotifyPermission().then((permission) => {
        if (!state) return;
        const fr = langOf(state.prefs) === "fr";
        if (permission === "granted") {
          handle(setNotifications(state, true));
        } else {
          handle(setNotifications(state, false));
          showToast(
            fr
              ? permission === "unsupported"
                ? "Ce navigateur n'offre pas les notifications."
                : "Permission refusée — les réglages du site dans le navigateur peuvent la rouvrir."
              : permission === "unsupported"
                ? "This browser does not offer notifications."
                : "Permission denied — the browser's site settings can reopen it.",
          );
          draw();
        }
      });
      break;
    }
    case "pwa-install": {
      // The browser's own install sheet, from this tap only.
      const promptEvent = deferredInstall;
      deferredInstall = null;
      if (!promptEvent) {
        draw();
        break;
      }
      const lang = langOf(state.prefs);
      void promptEvent
        .prompt()
        .then(() => promptEvent.userChoice)
        .then((choice) => {
          showToast(
            t(lang, choice.outcome === "accepted" ? "settings.installAccepted" : "settings.installDismissed"),
          );
          draw();
        })
        .catch(() => draw());
      break;
    }
    case "ledger-range":
      ledgerRange = Number(d.days ?? 90);
      draw();
      break;
    case "ledger-metric":
      ledgerMetric = (d.id as LedgerMetric) ?? "cash";
      draw();
      break;
    case "dismiss-report":
      returnReport = null;
      draw();
      break;
    case "town":
      townTileId = undefined;
      handle(switchTown(state, d.id ?? ""));
      break;
    case "town-tile":
      // Naming a tile is view state only: no save, no sim read.
      townTileId = d.id ?? undefined;
      draw();
      break;
    case "town-view":
      handle(setTownView(state, d.id === "flat" ? "flat" : "iso"));
      break;
    case "site-view":
      handle(setSiteView(state, (d.id ?? "work") as SiteView));
      window.scrollTo(0, 0);
      break;
    case "crew-view":
      handle(setCrewView(state, (d.id ?? "roster") as CrewView));
      window.scrollTo(0, 0);
      break;
    case "sub-buy":
      handle(buySubdivision(state));
      break;
    case "ground-assign": {
      const result = assignGroundwork(state, Number(d.w), String(d.lot ?? ""));
      if (result.ok) fireCue("taskStart");
      handle(result);
      break;
    }
    case "house-list":
      handle(listHouse(state, String(d.lot ?? "")));
      break;
    case "house-accept":
      handle(acceptHouseOffer(state, String(d.lot ?? "")));
      break;
    case "house-decline":
      handle(declineHouseOffer(state, String(d.lot ?? "")));
      break;
    case "need-crew":
      handle(crewBuildNeed(state, String(d.lot ?? "")));
      break;
    case "need-sub":
      handle(subBuildNeed(state, String(d.lot ?? "")));
      break;
    case "ground-unassign":
      handle(unassignGroundwork(state, Number(d.w)));
      break;
    case "dev-buy":
      handle(buyLand(state, Number(d.id)));
      break;
    case "dev-bid":
      handle(chooseBid(state, Number(d.id), Number(d.b)));
      break;
    case "sub-offers":
      handle(requestSubOffers(state, d.p ?? "", (d.phase ?? "framing") as SubPhase));
      break;
    case "sub-accept":
      handle(acceptSub(state, d.p ?? "", Number(d.b)));
      break;
    case "legacy":
      handle(fundLegacy(state, d.id ?? ""));
      break;
    case "research":
      handle(startResearch(state, d.id as TechId));
      break;
    case "heirloom-equip":
      handle(
        equipHeirloom(
          state,
          d.id as HeirloomId,
          d.w === undefined || d.w === "" ? null : Number(d.w),
        ),
      );
      break;
    case "heirloom-maintain":
      handle(maintainHeirloom(state, d.id as HeirloomId));
      break;
    case "story-answer":
      handle(answerStoryBeat(state, d.id ?? "", d.a ?? ""));
      break;
    case "story-dismiss":
      handle(dismissStoryBeat(state, d.id ?? ""));
      break;
    case "fort-build":
      handle(startFortification(state, d.town as TownId, d.kind as FortKind));
      break;
    case "seal-creep":
      handle(startSealing(state, d.town as TownId));
      break;
    case "fort-repair":
      handle(repairBastion(state, d.town as TownId));
      break;
    case "seal-bloom":
      handle(startBloomSealing(state, d.town as TownId));
      break;
    case "expedition":
      handle(startExpedition(state, d.town as TownId, Number(d.depth) as 1 | 2 | 3));
      break;
    case "tool-upgrade":
      handle(upgradeTool(state, Number(d.id)));
      break;
    case "anchor-build":
      handle(startAnchorZone(state, d.zone as AnchorZoneId));
      break;
    case "retire-ask":
      handle(requestRetire(state));
      break;
    case "live-start":
      mgStrikes = [];
      handle(startLiveShift(state));
      break;
    case "live-end":
      mgStrikes = [];
      handle(endLiveShift(state));
      break;
    case "talk":
      handle(chooseTalk(state, d.id ?? ""));
      break;
    case "live-prompt":
      handle(resolveLivePrompt(state, d.id ?? ""));
      break;
    case "mg-strike": {
      if (!state.liveShift) break;
      fireCue("taskStart"); // the taping knife taps (v1.32)
      mgStrikes.push(mgPos);
      if (mgStrikes.length >= 5) {
        const positions = mgStrikes;
        mgStrikes = [];
        handle(playMiniGameRound(state, positions));
      } else {
        showToast(`Strike ${mgStrikes.length} of 5 — keep them in the green.`);
        draw();
      }
      break;
    }
  }
}

app.addEventListener("click", (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>("[data-action]");
  if (!el || (el as HTMLButtonElement).disabled) return;
  // A picker handles its own taps; its change event dispatches.
  if (el instanceof HTMLSelectElement) return;
  if (!state && el.dataset.action === "creation-lang") {
    captureCreation();
    creationLang = el.dataset.lang === "fr" ? "fr" : "en";
    draw(true);
    return;
  }
  if (!state && el.dataset.action === "creation-step") {
    captureCreation();
    creationStep = Math.min(3, Math.max(1, Number(el.dataset.step) || 1));
    creationNotice = "";
    draw(true);
    document.getElementById(`wizard-heading-${creationStep}`)?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    return;
  }
  if (!state && el.dataset.action === "creation-import") {
    captureCreation();
    const box = document.getElementById("saveCode") as HTMLTextAreaElement | null;
    const imported = importSave(box?.value ?? "");
    if (imported) {
      state = imported;
      creationNotice = "";
      if (!welcomeBack()) {
        saveGame(state);
        resetBeatBaseline();
      }
      draw();
    } else {
      creationNotice = t(creationLang, "creation.importBad");
      draw(true);
    }
    return;
  }
  runAction({ ...el.dataset });
});

app.addEventListener("change", (e) => {
  const el = e.target as HTMLElement;
  if (!(el instanceof HTMLSelectElement) || !el.dataset.action) return;
  const field = el.dataset.valueField;
  if (!field || el.value === "") return;
  runAction({ ...el.dataset, [field]: el.value });
});

/* Arrow keys walk the tab bar (v1.31 keyboard access); Home/End
 * jump to the ends. Focus restoration in draw() keeps the ring. */
app.addEventListener("keydown", (e) => {
  /* Town tiles (v1.37) are button-role SVG groups: Enter/Space
   * names the tile, like a tap. */
  const tile = (e.target as HTMLElement).closest<HTMLElement>('[data-action="town-tile"]');
  if (tile && (e.key === "Enter" || e.key === " ")) {
    e.preventDefault();
    tile.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    return;
  }
  const el = (e.target as HTMLElement).closest<HTMLElement>('.tabs [data-action="tab"]');
  if (!el) return;
  const buttons = [...app.querySelectorAll<HTMLElement>('.tabs [data-action="tab"]')];
  const i = buttons.indexOf(el);
  let j: number | null = null;
  if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % buttons.length;
  else if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i - 1 + buttons.length) % buttons.length;
  else if (e.key === "Home") j = 0;
  else if (e.key === "End") j = buttons.length - 1;
  if (j === null) return;
  e.preventDefault();
  buttons[j].focus();
  buttons[j].click();
});

/* A picker closing (v1.45) releases the paused redraw: refresh
 * once, after the change dispatch has had its turn. */
app.addEventListener("focusout", (e) => {
  if (e.target instanceof HTMLSelectElement)
    window.setTimeout(() => draw(), 0);
});

// The clock: one real second is one game minute (times ?speed).
// During a Live Shift the clock runs 15× — one shift (07:00–15:00)
// in about 32 real minutes — and the shift settles itself at 15:00.
let wasDecisionPaused = false;
window.setInterval(() => {
  if (!state || document.hidden) return;
  // v1.52: decision cards pause the clock; announce both edges
  // to screen readers, redraw so the ⏸ badge stands.
  const paused = decisionPaused();
  if (paused !== wasDecisionPaused) {
    wasDecisionPaused = paused;
    const fr = langOf(state.prefs) === "fr";
    srLive.textContent = paused
      ? fr
        ? "Horloge en pause. Une décision attend — aucun minuteur pendant la lecture."
        : "Clock paused. A decision is waiting — no timer while you read."
      : fr
        ? "Horloge reprise."
        : "Clock resumed.";
    draw();
  }
  if (paused) return;
  const unlockedBefore = new Set(Object.keys(state.delegation?.unlocked ?? {}));
  advance(state, GAME_MINUTES_PER_REAL_SECOND * speed * (state.liveShift ? 15 : 1));
  /* Day rollover, announced once to screen readers (v1.31). */
  const today = dayOf(state.time);
  if (lastAnnouncedDay && today > lastAnnouncedDay) {
    const fr = langOf(state.prefs) === "fr";
    srLive.textContent = fr
      ? `Jour ${today}. Encaisse ${formatMoneyLang("fr", state.cash, false)}.`
      : `Day ${today}. Cash ${formatMoneyLang("en", state.cash, false)}.`;
    fireCue("dayBell");
  }
  lastAnnouncedDay = today;
  watchBeats();
  for (const id of Object.keys(state.delegation?.unlocked ?? {})) {
    if (!unlockedBefore.has(id)) showToast(`Delegation earned — check the Crew tab to set your rules.`);
  }
  if (
    state.liveShift &&
    (dayOf(state.time) > dayOf(state.liveShift.startedAt) || state.time % MINUTES_PER_DAY >= 15 * 60)
  ) {
    const result = endLiveShift(state);
    mgStrikes = [];
    if (result.ok && result.message) showToast(result.message);
    saveGame(state);
  }
  // Training disclosures now re-render open from view state, so only
  // a save code being edited — or an open drop-down picker
  // (v1.45), whose native wheel a redraw would slam shut —
  // pauses the visible redraw. The clock never pauses.
  if (!app.querySelector("textarea:focus, select:focus")) draw();
}, 1000);

window.setInterval(() => {
  if (!state) return;
  // v1.52.2 QA: never re-stamp the save while hidden — the clock is
  // paused, nothing changed, and stamping would erase the absence
  // the offline catch-up is meant to simulate. The hide transition
  // already saved.
  if (!document.hidden) saveGame(state);
  // While the tab sits hidden the game clock pauses, but a promise
  // due tomorrow is already known — this throttled interval still
  // gets its ping out (deduped and capped by the gate).
  if (document.hidden)
    for (const note of promiseNotifications(state, dayOf(state.time), langOf(state.prefs)))
      fireNotification(note);
}, 10_000);

document.addEventListener("visibilitychange", () => {
  if (!state) return;
  if (document.hidden) {
    saveGame(state);
    for (const note of promiseNotifications(state, dayOf(state.time), langOf(state.prefs)))
      fireNotification(note);
  } else {
    welcomeBack();
    draw();
  }
});

/* In the Pocket (v1.33): capture the install offer instead of
 * letting the browser nag; the settings card holds the button.
 * Registration is guarded and silent where service workers
 * cannot run; an update toasts once, never force-reloads — the
 * save in localStorage carries over either way. */
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstall = e as InstallPromptEvent;
  draw();
});
window.addEventListener("appinstalled", () => {
  deferredInstall = null;
  showToast(t(state ? langOf(state.prefs) : creationLang, "settings.installAccepted"));
  draw();
});
registerServiceWorker({
  onReady: () => {
    if (!offlineReady) {
      offlineReady = true;
      draw();
    }
  },
  onUpdate: () => {
    showToast(t(state ? langOf(state.prefs) : creationLang, "settings.updateReady"));
    draw();
  },
});

resetBeatBaseline();
welcomeBack();
draw();
