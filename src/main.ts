import "./ui/styles.css";
import { GAME_MINUTES_PER_REAL_SECOND } from "./game/content";
import { acceptGig, answerInterview, assignProject, assignTask, buyTools, chooseSponsor, hire, investigatePlot, orderMaterials, refreshTenders, registerBusiness, resolveChoice, setLabourModel, startInterview, submitBid, train, type ActionResult } from "./game/actions";
import { advance } from "./game/sim";
import { newGame } from "./game/state";
import { catchUpOffline, exportSave, importSave, loadGame, saveGame } from "./game/save";
import { renderCreation, renderGame, type Tab } from "./ui/render";
import type { CertId, Difficulty, GameState, Margin, Role, TaskId, TraitId } from "./game/types";

const app = document.getElementById("app")!;
// ?speed=60 runs the clock 60 times faster, handy while testing balance.
const speed = Math.max(1, Number(new URLSearchParams(location.search).get("speed")) || 1);

let state: GameState | null = loadGame();
let tab: Tab = "site";
let toast: string | null = null;
let toastTimer: number | undefined;

function showToast(message: string): void {
  toast = message;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast = null;
    draw();
  }, 4000);
}

function draw(): void {
  if (!state) {
    if (!document.getElementById("create")) app.innerHTML = renderCreation();
    return;
  }
  app.innerHTML = renderGame(state, tab, toast);
}

function handle(result: ActionResult): void {
  if (!result.ok) showToast(result.reason);
  else if (result.message) showToast(result.message);
  if (state) saveGame(state);
  draw();
}

function welcomeBack(): void {
  if (!state) return;
  const summary = catchUpOffline(state);
  if (!summary) return;
  const hours = Math.round(summary.minutes / 60);
  const sqft = Math.round(summary.sqftHung + summary.sqftTaped);
  showToast(
    `While you were away (${hours} game h): ${sqft.toLocaleString()} sq ft of work, cash ${summary.cashDelta >= 0 ? "+" : "-"}$${Math.abs(
      Math.round(summary.cashDelta),
    ).toLocaleString()}${summary.incidents ? `, ${summary.incidents} incident${summary.incidents > 1 ? "s" : ""}` : ""}.`,
  );
  saveGame(state);
}

app.addEventListener("submit", (e) => {
  const form = e.target as HTMLFormElement;
  if (form.id !== "create") return;
  e.preventDefault();
  const data = new FormData(form);
  const mode = String(data.get("scenario") ?? "career");
  const minor = String(data.get("traitMinor") ?? "none");
  state = newGame({
    playerName: String(data.get("playerName") ?? "").trim(),
    companyName: String(data.get("companyName") ?? "").trim(),
    trait: String(data.get("trait")) as TraitId,
    traitMinor: minor === "none" ? undefined : (minor as TraitId),
    scenarioId: mode === "career" || mode === "quick" ? undefined : mode,
    careerStart: mode === "career",
    difficulty: String(data.get("difficulty") ?? "journeyperson") as Difficulty,
  });
  saveGame(state);
  draw();
});

app.addEventListener("click", (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>("[data-action]");
  if (!el || !state || (el as HTMLButtonElement).disabled) return;
  const d = el.dataset;
  switch (d.action) {
    case "tab":
      tab = d.tab as Tab;
      draw();
      window.scrollTo(0, 0);
      break;
    case "order":
      handle(orderMaterials(state, (d.kind as "boards" | "lumber") ?? "boards", Number(d.n), { rush: d.rush === "1" }));
      break;
    case "task":
      handle(assignTask(state, Number(d.w), d.t as TaskId));
      break;
    case "assign":
      handle(assignProject(state, Number(d.w), d.p ?? ""));
      break;
    case "hire":
      handle(hire(state, d.role as Role));
      break;
    case "labour":
      handle(setLabourModel(state, d.m as "open" | "union"));
      break;
    case "train":
      handle(train(state, Number(d.w), d.c as CertId));
      break;
    case "tools":
      handle(buyTools(state, Number(d.w)));
      break;
    case "export": {
      const box = document.getElementById("saveCode") as HTMLTextAreaElement | null;
      if (box) {
        box.value = exportSave(state);
        box.focus();
        box.select();
      }
      showToast("Save code ready — copy it from the box on the Record tab.");
      draw();
      break;
    }
    case "import": {
      const box = document.getElementById("saveCode") as HTMLTextAreaElement | null;
      const imported = box ? importSave(box.value) : null;
      if (imported) {
        state = imported;
        saveGame(state);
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
  }
});

// The clock: one real second is one game minute (times ?speed).
window.setInterval(() => {
  if (!state || document.hidden) return;
  advance(state, GAME_MINUTES_PER_REAL_SECOND * speed);
  // Don't redraw over an open training menu or a save code being edited.
  if (!app.querySelector("details[open], textarea:focus")) draw();
}, 1000);

window.setInterval(() => state && saveGame(state), 10_000);

document.addEventListener("visibilitychange", () => {
  if (!state) return;
  if (document.hidden) saveGame(state);
  else {
    welcomeBack();
    draw();
  }
});

welcomeBack();
draw();
