import { CERTS, ROLE_INFO, SKILLS, TASKS, TRAITS, certById, traitById } from "../game/content";
import { formatClock } from "../game/clock";
import { expiresInDays, hireCost, taskBlocker, winChance } from "../game/actions";
import { MARGINS, certValid, creditAvailable, creditLimitFor, creditUsed } from "../game/state";
import { boardPrice, projectCompletion } from "../game/sim";
import { levelFromXp, levelProgress, skillLevel, totalLevel } from "../game/skills";
import { isAvailable, isLead, leadCapacity, supervisionReport } from "../game/supervision";
import type { CertId, GameState, Margin, Role, SkillGroup, Worker } from "../game/types";

export type Tab = "site" | "crew" | "skills" | "bids" | "events";

export const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const money = (n: number): string => `${n < 0 ? "-" : ""}$${Math.abs(Math.round(n)).toLocaleString()}`;
const pct = (n: number): string => `${Math.round(Math.min(1, Math.max(0, n)) * 100)}%`;
const bar = (fraction: number, colour = "var(--accent)", height = 6): string =>
  `<div class="bar" style="height:${height}px"><div style="width:${pct(fraction)};background:${colour}"></div></div>`;

export function renderCreation(): string {
  const traits = TRAITS.map(
    (t, i) => `
    <label class="trait">
      <input type="radio" name="trait" value="${t.id}" ${i === 0 ? "checked" : ""} />
      <span><strong>${t.label}</strong><small>${t.upside} · ${t.cost}</small></span>
    </label>`,
  ).join("");
  return `
  <main class="screen creation">
    <h1 class="pixel">Trades Idle</h1>
    <p class="muted">Start a small drywall outfit. Hang board, pay your crew, keep the cards current, and grow.</p>
    <form id="create">
      <label class="field"><span>Your name</span><input name="playerName" maxlength="24" required placeholder="Your name" /></label>
      <label class="field"><span>Company name</span><input name="companyName" maxlength="32" required placeholder="Northline Drywall" /></label>
      <fieldset><legend>Pick a primary trait</legend>${traits}</fieldset>
      <button class="primary" type="submit">Start work</button>
    </form>
  </main>`;
}

export function renderGame(state: GameState, tab: Tab, toast: string | null): string {
  const tabs: [Tab, string][] = [
    ["site", "Site"],
    ["crew", "Crew"],
    ["skills", "Skills"],
    ["bids", "Bids"],
    ["events", `Events${state.log.some((l) => l.kind === "incident" && state.time - l.time < 1440) ? " (!)" : ""}`],
  ];
  const body =
    tab === "site" ? site(state) : tab === "crew" ? crew(state) : tab === "skills" ? skills(state) : tab === "bids" ? bids(state) : events(state);
  return `
  <div class="screen">
    <header class="top">
      <div>
        <span class="eyebrow">${esc(state.companyName)}</span>
        <h1 class="pixel cash${state.cash < 0 ? " danger" : ""}">${money(state.cash)}</h1>
        <span class="muted small">${formatClock(state.time)}</span>
      </div>
      <div class="right">
        <span class="muted small">Reputation</span>
        <span class="pixel accent">Lv ${state.reputation}</span>
      </div>
    </header>
    ${toast ? `<div class="toast" role="status">${esc(toast)}</div>` : ""}
    <main class="content">${body}</main>
    <nav class="tabs" aria-label="Main">
      ${tabs.map(([id, label]) => `<button data-action="tab" data-tab="${id}" class="${id === tab ? "active" : ""}">${label}</button>`).join("")}
    </nav>
  </div>`;
}

function site(state: GameState): string {
  const p = state.project;
  const onOrder = state.orders.reduce((s, o) => s + o.boards, 0);
  const price = boardPrice(state);
  const rushPrice = price * 1.25;
  const materials = `
    <section class="card">
      <h2>Materials</h2>
      <div class="stats">
        <div><span class="pixel">${Math.floor(state.boardsYard)}</span><small>in the yard</small></div>
        <div><span class="pixel">${Math.floor(state.boardsFloor)}</span><small>on the floor</small></div>
        <div><span class="pixel">${onOrder}</span><small>on order</small></div>
      </div>
      <p class="muted small">5/8" board at $${price.toFixed(2)} each · supplier has ${Math.floor(state.supplier.stock)}</p>
      <p class="muted small">Standard delivery ≈ ${Math.max(4, Math.round(state.supplier.leadHours))}h · Rush ≈ ${Math.max(1, Math.ceil(Math.max(4, state.supplier.leadHours) / 4))}h (+25%)</p>
      <div class="row">
        ${[25, 50, 100].map((n) => `<button data-action="order" data-n="${n}">+${n} (${money(n * price)})</button>`).join("")}
      </div>
      <div class="row">
        ${[25, 50, 100].map((n) => `<button data-action="order" data-rush="1" data-n="${n}">Rush +${n} (${money(n * rushPrice)})</button>`).join("")}
      </div>
    </section>`;
  const finances = `
    <section class="card">
      <h2>Finances</h2>
      <div class="line"><span>Line of credit limit</span><span>${money(creditLimitFor(state.reputation))}</span></div>
      <div class="line"><span>Used</span><span>${money(creditUsed(state))}</span></div>
      <div class="line"><span>Available</span><span>${money(creditAvailable(state))}</span></div>
      <p class="muted small">Interest 0.15%/day on what you use. Your limit grows with reputation.</p>
    </section>`;
  const receivables = state.receivables.length
    ? `<section class="card"><h2>Money owed to you</h2>${state.receivables
        .map((r) => `<div class="line"><span>${esc(r.label)}</span><span>${money(r.amount)} · day ${Math.floor(r.dueAt / 1440) + 1}</span></div>`)
        .join("")}</section>`
    : "";
  if (!p) return materials + finances + receivables;
  const wallsScope = p.totalSqFt * (1 - p.ceilingShare);
  const ceilScope = p.totalSqFt * p.ceilingShare;
  const stopped = p.stopWorkUntil > state.time;
  return `
    <section class="card site">
      <div class="line"><h2>${esc(p.name)}</h2><span class="pixel accent">${pct(projectCompletion(p))}</span></div>
      <p class="muted small">${p.totalSqFt.toLocaleString()} sq ft · ${money(p.contractValue)} · ${p.kind} · ${esc(p.quirk.label)}</p>
      ${stopped ? `<p class="danger">Stop-work order until ${formatClock(p.stopWorkUntil)}</p>` : ""}
      ${p.completed ? `<p class="good">Complete. Pick your next job in Bids.</p>` : ""}
      <div class="progress"><span>Walls hung</span>${bar(p.hungWalls / wallsScope)}<span>${pct(p.hungWalls / wallsScope)}</span></div>
      <div class="progress"><span>Ceilings hung</span>${bar(p.hungCeilings / ceilScope)}<span>${pct(p.hungCeilings / ceilScope)}</span></div>
      <div class="progress"><span>Taped</span>${bar(p.taped / p.totalSqFt, "var(--blue)")}<span>${pct(p.taped / p.totalSqFt)}</span></div>
      ${hints(state)}
    </section>
    ${materials}
    ${finances}
    ${receivables}`;
}

function hints(state: GameState): string {
  const p = state.project;
  if (!p || p.completed) return "";
  const out: string[] = [];
  const hanging = state.workers.some((w) => w.task === "hangWalls" || w.task === "hangCeilings");
  if (hanging && state.boardsFloor < 1) out.push("Hangers are waiting on board. Stock the floors or order more.");
  if (p.hungWalls >= p.totalSqFt * (1 - p.ceilingShare) * 0.999 && p.hungCeilings < p.totalSqFt * p.ceilingShare && !state.workers.some((w) => w.task === "hangCeilings"))
    out.push("Walls are done. Put someone with Working at Heights on ceilings.");
  if (state.workers.every((w) => w.task === "idle")) out.push("Your whole crew is idle. Assign tasks in the Crew tab.");
  return out.map((h) => `<p class="warn small">${h}</p>`).join("");
}

function certChip(state: GameState, w: Worker, id: CertId): string {
  const exp = w.certs[id];
  if (exp === undefined) return "";
  const days = expiresInDays(state, exp);
  const valid = certValid(w, id, state.time);
  const cls = !valid ? "chip bad" : days !== null && days <= 14 ? "chip warn" : "chip";
  const label = !valid ? "expired" : days === null ? "" : `${days}d`;
  return `<span class="${cls}">${certById(id).name}${label ? ` · ${label}` : ""}</span>`;
}

function crew(state: GameState): string {
  const r = supervisionReport(state);
  const supFrac = r.capacity ? r.supervised / r.capacity : 1;
  const supColour = r.supervised > r.capacity ? "var(--red)" : supFrac > 0.85 ? "var(--yellow)" : "var(--green)";
  const roles: Role[] = ["labourer", "apprentice", "journeyperson", "foreman"];
  const workers = state.workers
    .map((w) => {
      const available = isAvailable(w, state.time);
      const status =
        w.injuredUntil && w.injuredUntil > state.time
          ? `<span class="chip bad">Injured until ${formatClock(w.injuredUntil)}</span>`
          : w.trainingUntil && w.trainingUntil > state.time
            ? `<span class="chip">Training: ${certById(w.trainingCert!).name}</span>`
            : "";
      const tasks = TASKS.map((t) => {
        const blocked = taskBlocker(state, w.id, t.id);
        if (blocked && blocked.includes("can't")) return "";
        return `<button class="task ${w.task === t.id ? "on" : ""}" data-action="task" data-w="${w.id}" data-t="${t.id}" ${
          blocked || !available ? `disabled title="${esc(blocked ?? "Unavailable")}"` : ""
        }>${t.label}${blocked ? " (locked)" : ""}</button>`;
      }).join("");
      const certs = CERTS.map((c) => certChip(state, w, c.id)).join("");
      const trainable = CERTS.filter((c) => c.id !== "awareness" && !(c.id === "tradeCert" && w.role === "labourer"))
        .filter((c) => !certValid(w, c.id, state.time) || (expiresInDays(state, w.certs[c.id]) ?? 999) <= 30)
        .map((c) => `<button class="small" data-action="train" data-w="${w.id}" data-c="${c.id}">${c.name} · ${money(c.cost)} · ${c.hours}h</button>`)
        .join("");
      const lead = isLead(w, state.time);
      return `
      <article class="card worker">
        <div class="line">
          <div class="avatar ${w.isPlayer ? "you" : ""}">${w.isPlayer ? "YOU" : esc(w.name.slice(0, 2).toUpperCase())}</div>
          <div class="grow">
            <div class="line"><strong>${esc(w.name)}</strong><span class="muted small">${ROLE_INFO[w.role].label}${lead ? ` · leads ${leadCapacity(w)}` : ""}</span></div>
            <span class="muted small">${traitById(w.trait).label} · ${w.isPlayer ? "owner" : `$${w.wagePerHour}/h`} · fatigue ${Math.round(w.fatigue)}</span>
            ${bar(w.fatigue / 100, w.fatigue > 70 ? "var(--red)" : "var(--muted)", 4)}
          </div>
        </div>
        ${status}
        <div class="chips">${certs}</div>
        <div class="tasks">${tasks}</div>
        ${trainable ? `<details><summary>Training</summary><div class="tasks">${trainable}</div></details>` : ""}
      </article>`;
    })
    .join("");
  return `
    <section class="card">
      <div class="line"><h2>Supervision</h2><span class="pixel">${r.supervised} / ${r.capacity}</span></div>
      ${bar(Math.min(1, supFrac), supColour, 8)}
      <p class="muted small">${r.leads} lead${r.leads === 1 ? "" : "s"} on site. ${
        r.supervised > r.capacity
          ? `Over capacity: crew output at ${pct(r.efficiency)} and incident risk up. Hire or train a lead.`
          : `${r.capacity - r.supervised} spot${r.capacity - r.supervised === 1 ? "" : "s"} left.`
      }</p>
      ${r.apprentices > r.apprenticeLimit ? `<p class="warn small">Too many apprentices for your journeypersons (${r.apprentices}/${r.apprenticeLimit}).</p>` : ""}
    </section>
    <section class="card">
      <h2>Hire</h2>
      <div class="row wrap">
        ${roles.map((role) => `<button data-action="hire" data-role="${role}">${ROLE_INFO[role].label} · $${ROLE_INFO[role].wage}/h (${money(hireCost(role))} up front)</button>`).join("")}
      </div>
    </section>
    ${workers}`;
}

function skills(state: GameState): string {
  const player = state.workers.find((w) => w.isPlayer)!;
  const groups: SkillGroup[] = ["Procurement", "Field", "Oversight", "Business"];
  const training = player.task !== "idle" ? TASKS.find((t) => t.id === player.task)?.skill : null;
  return `
    <section class="card">
      <div class="line"><h2>${esc(player.name)}</h2><span class="pixel accent">Total ${totalLevel(player)}</span></div>
      <p class="muted small">Skills train while you work, and keep training while you're away.</p>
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
            <span class="pixel">${levelFromXp(player.xp[s.id])}</span>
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

function bids(state: GameState): string {
  const busy = state.project && !state.project.completed;
  const margins: Margin[] = ["tight", "fair", "rich"];
  const tenders = state.tenders.length
    ? state.tenders
        .map(
          (t) => `
      <article class="card">
        <div class="line"><h2>${esc(t.name)}</h2><span class="chip">${t.kind}</span></div>
        <p class="muted small">${t.totalSqFt.toLocaleString()} sq ft · est. cost ${money(t.estimatedCost)} · ${esc(t.quirk.label)}</p>
        <div class="row wrap">
          ${margins
            .map(
              (m) => `<button data-action="bid" data-id="${t.id}" data-m="${m}" ${busy ? "disabled" : ""}>${MARGINS[m].label}: ${money(
                t.estimatedCost * (1 + MARGINS[m].markup),
              )} · ${pct(winChance(state, m))} win</button>`,
            )
            .join("")}
        </div>
      </article>`,
        )
        .join("")
    : `<p class="muted">No open tenders.</p>`;
  return `
    <section class="card">
      <h2>Tenders</h2>
      <p class="muted small">${
        busy ? "Finish the current project before bidding again." : "Tighter bids win more often but leave less margin for surprises."
      } Commercial work bills in 10% steps with 10% holdback, paid 35 days later.</p>
      <button data-action="refresh">Check the plan room for new tenders ($150)</button>
    </section>
    ${tenders}`;
}

function events(state: GameState): string {
  if (!state.log.length) return `<p class="muted">Nothing yet.</p>`;
  return state.log
    .map(
      (l) => `
    <article class="card event ${l.kind}">
      <span class="muted small">${formatClock(l.time)}</span>
      <h2>${esc(l.title)}</h2>
      <p>${esc(l.body)}</p>
      ${l.realWorld ? `<div class="realworld"><span class="pixel small">On a real site</span><p>${esc(l.realWorld)}</p></div>` : ""}
    </article>`,
    )
    .join("");
}

