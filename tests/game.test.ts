import { describe, expect, it } from "vitest";
import { advance, projectCompletion } from "../src/game/sim";
import { creditLimitFor, generateTenders, newGame, makeWorker } from "../src/game/state";
import { TRAITS, traitById } from "../src/game/content";
import { createRng } from "../src/game/rng";
import { assignTask, hire, orderBoards, submitBid, taskBlocker, train } from "../src/game/actions";
import { supervisionReport } from "../src/game/supervision";
import { deserialize, serialize } from "../src/game/save";
import { levelFromXp, xpForLevel } from "../src/game/skills";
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
    orderBoards(s, 60);
    advance(s, daysToMinutes(2));
    assignTask(s, s.workers[0].id, "hangCeilings");
    advance(s, daysToMinutes(8));
    expect(s.project!.completed).toBe(true);
    expect(s.reputation).toBeGreaterThan(0);
    expect(s.cash).toBeGreaterThan(6000);
  });

  it("holds back 10% on commercial progress invoices", () => {
    const s = fresh();
    s.project!.kind = "commercial";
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
