import { describe, expect, it } from "vitest";
import { advance, framedOf, inspectedFramedOf, inspectedHungOf, projectCompletion } from "../src/game/sim";
import { certValid, creditLimitFor, gcRepOf, generateTenders, newGame, makeWorker } from "../src/game/state";
import { TRAITS, traitById } from "../src/game/content";
import { createRng } from "../src/game/rng";
import { assignTask, hire, hireCost, orderBoards, orderMaterials, setLabourModel, submitBid, taskBlocker, train } from "../src/game/actions";
import { supervisionReport } from "../src/game/supervision";
import { deserialize, serialize } from "../src/game/save";
import { levelFromXp, skillLevel, xpForLevel } from "../src/game/skills";
import { daysToMinutes } from "../src/game/clock";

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
    expect(s.project?.kind).toBe("residential");
    expect(s.tenders.length).toBeGreaterThan(0);
  });
});

describe("simulation", () => {
  it("makes progress during shifts and none overnight", () => {
    const s = fresh();
    advance(s, 60 * 2); // 06:30 to 08:30
    const after = projectCompletion(s.project!);
    expect(after).toBeGreaterThan(0);
    const night = fresh();
    night.time = 20 * 60;
    advance(night, 60 * 6);
    expect(projectCompletion(night.project!)).toBe(0);
  });

  it("finishes the starter basement and gets paid", () => {
    const s = fresh(3);
    const proj = () => s.project!;
    orderBoards(s, 60);
    orderMaterials(s, "lumber", 20);
    const [player, apprentice, labourer] = s.workers;
    const total = proj().totalSqFt;
    // Drive the job phase by phase, the way the sequencing rules demand:
    // frame → (framing inspection) → hang → (close-in inspection) → tape.
    const decide = () => {
      const p = proj();
      const framed = framedOf(p);
      const inspF = inspectedFramedOf(p);
      const inspH = inspectedHungOf(p);
      const hung = p.hungWalls + p.hungCeilings;
      labourer.task = s.boardsYard > 0 || (s.lumberYard ?? 0) > 0 ? "stockFloors" : "idle";
      for (const w of [player, apprentice]) {
        if (framed < total * 0.999) {
          // If the floor is bare but the yard has bundles, stock instead.
          w.task = (s.lumberFloor ?? 0) < 0.25 && (s.lumberYard ?? 0) > 0 ? "stockFloors" : "frameWalls";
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
    s.project!.kind = "commercial";
    s.project!.framed = s.project!.totalSqFt * 0.25;
    s.project!.hungWalls = s.project!.totalSqFt * 0.65;
    s.project!.taped = s.project!.totalSqFt * 0.0;
    advance(s, 60);
    const invoice = s.receivables[0];
    expect(invoice).toBeDefined();
    expect(invoice.amount).toBeCloseTo(s.project!.contractValue * 0.3 * 0.9, 0);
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
    s.cash = -10000;
    advance(s, daysToMinutes(10));
    expect(s.cash).toBeLessThan(-10100);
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
    expect(s.project!.hungWalls).toBe(0);
    expect(s.project!.hungCeilings).toBe(0);
  });

  it("framing consumes lumber off the floor", () => {
    const s = fresh();
    s.lumberFloor = 5;
    s.time = 7 * 60;
    s.workers[0].task = "frameWalls";
    s.workers[1].task = "frameWalls";
    advance(s, 4 * 60);
    expect(framedOf(s.project!)).toBeGreaterThan(0);
    expect(s.lumberFloor!).toBeLessThan(5);
  });

  it("a booked framing inspection resolves", () => {
    const s = fresh();
    s.project!.framed = s.project!.totalSqFt;
    const resolved = () =>
      (s.project!.inspectedFramed ?? 0) > 0 || (s.project!.inspectionsFailed ?? 0) > 0;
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
    const p = s.project!;
    p.gcId = "mapleCity";
    p.gcName = "Maple City Builders";
    p.payDelta = -3;
    p.framed = p.totalSqFt;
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
    const mean = Math.round(
      (["harbourline", "mapleCity", "trueNorth", "cornerstone"] as const).reduce(
        (a, id) => a + gcRepOf(s, id),
        0,
      ) / 4,
    );
    expect(s.reputation).toBe(mean);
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
    const un = fresh();
    un.project = null;
    un.labourModel = "union";
    advance(open, daysToMinutes(3));
    advance(un, daysToMinutes(3));
    const diff = open.cash - un.cash; // 3 workers × $2/day × 3 days = $18
    expect(diff).toBeGreaterThan(10);
    expect(diff).toBeLessThan(26);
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
