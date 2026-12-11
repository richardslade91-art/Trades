import type { GameState, LogEntry } from "../game/types";
import { levelFromXp } from "../game/skills";

/**
 * Site Sounds (v1.32): sound, haptics and notifications.
 *
 * Presentation only, like Open Doors before it: nothing here is
 * read by the sim, no state is written, and the same career plays
 * byte-identically with every cue on or off (proven in
 * docs/balance.md). The watcher in main.ts diffs the log, skill
 * levels and the calendar day between ticks and asks this module
 * what a beat should sound / feel / ping like.
 *
 * No audio assets: every cue is synthesized with WebAudio, so the
 * bundle carries recipes, not recordings. Sound and haptics are
 * off by default and never carry information on their own — every
 * beat they mark is already written in the log, the toast or the
 * day announcement. The incident cue is a low, serious alarm;
 * somebody got hurt, and the game never plays that for laughs.
 */

export type CueId =
  | "taskStart" // hammer tap
  | "payment" // coin / bill
  | "inspection" // inspector's knock
  | "levelUp" // chime
  | "incident" // serious alarm
  | "dayBell"; // soft day-rollover bell

export const CUE_IDS: CueId[] = [
  "taskStart",
  "payment",
  "inspection",
  "levelUp",
  "incident",
  "dayBell",
];

/** One synthesized note: frequency, offset and length in seconds. */
export interface ToneSpec {
  freq: number;
  at: number;
  dur: number;
  type: OscillatorType;
  /** Peak gain before the player's volume, 0..1. */
  gain: number;
  /** Optional pitch glide target (hammer thump, coin ring). */
  glideTo?: number;
}

/** A short filtered-noise burst (hammer strike, knock body). */
export interface NoiseSpec {
  at: number;
  dur: number;
  /** Lowpass cutoff — low is a thud, high is a tap. */
  cutoff: number;
  gain: number;
}

export interface CueSpec {
  tones: ToneSpec[];
  noise: NoiseSpec[];
  /** navigator.vibrate pattern, milliseconds. */
  vibrate: number[];
}

/**
 * The cue recipes. Pure data, so tests can hold every cue to
 * account: bounded length, bounded gain, distinct shapes.
 */
export const CUES: Record<CueId, CueSpec> = {
  // One hammer tap: a bright strike over a short woody thump.
  taskStart: {
    tones: [{ freq: 180, at: 0, dur: 0.09, type: "sine", gain: 0.5, glideTo: 90 }],
    noise: [{ at: 0, dur: 0.045, cutoff: 3200, gain: 0.55 }],
    vibrate: [18],
  },
  // Coin/bill: two quick high pings, the second a fourth up.
  payment: {
    tones: [
      { freq: 1568, at: 0, dur: 0.14, type: "sine", gain: 0.32 },
      { freq: 2093, at: 0.07, dur: 0.22, type: "sine", gain: 0.3 },
    ],
    noise: [],
    vibrate: [12, 40, 12],
  },
  // The inspector's knock: two knuckles on the door frame.
  inspection: {
    tones: [
      { freq: 140, at: 0, dur: 0.1, type: "sine", gain: 0.55, glideTo: 80 },
      { freq: 140, at: 0.22, dur: 0.1, type: "sine", gain: 0.55, glideTo: 80 },
    ],
    noise: [
      { at: 0, dur: 0.05, cutoff: 900, gain: 0.5 },
      { at: 0.22, dur: 0.05, cutoff: 900, gain: 0.5 },
    ],
    vibrate: [30, 90, 30],
  },
  // Level-up chime: a small major arpeggio, earned not fanfared.
  levelUp: {
    tones: [
      { freq: 659, at: 0, dur: 0.22, type: "triangle", gain: 0.34 },
      { freq: 880, at: 0.11, dur: 0.22, type: "triangle", gain: 0.34 },
      { freq: 1319, at: 0.22, dur: 0.4, type: "triangle", gain: 0.32 },
    ],
    noise: [],
    vibrate: [16, 50, 16, 50, 28],
  },
  // Incident: two low, flat pulses. Serious, never comic.
  incident: {
    tones: [
      { freq: 196, at: 0, dur: 0.34, type: "square", gain: 0.22 },
      { freq: 196, at: 0.44, dur: 0.44, type: "square", gain: 0.22 },
    ],
    noise: [],
    vibrate: [120, 70, 120, 70, 200],
  },
  // Day rollover: one soft bell with its harmonic, left to decay.
  dayBell: {
    tones: [
      { freq: 784, at: 0, dur: 0.9, type: "sine", gain: 0.26 },
      { freq: 1568, at: 0, dur: 0.55, type: "sine", gain: 0.1 },
    ],
    noise: [],
    vibrate: [24],
  },
};

/** Total seconds a cue occupies, start to last decay. */
export const cueLength = (cue: CueId): number =>
  Math.max(
    0,
    ...CUES[cue].tones.map((t) => t.at + t.dur),
    ...CUES[cue].noise.map((n) => n.at + n.dur),
  );

/**
 * Which cue a fresh log entry earns, if any. The log is the
 * game's own record of beats, so the mapping reads its titles —
 * the same words the player sees in the Events tab. Money that
 * lands pings; inspections knock pass or fail alike (the knock
 * is the visit, the log carries the verdict); incidents alarm.
 * Everything else stays silent: a cue for everything is noise.
 */
export function cueForLog(entry: Pick<LogEntry, "kind" | "title">): CueId | null {
  const title = entry.title;
  if (entry.kind === "incident" || title.startsWith("Incident:")) return "incident";
  if (/inspection (passed|failed)|corrections (noted|accepted)|passed — Lot|fault — Lot/.test(title))
    return "inspection";
  if (
    title === "Payment received" ||
    title === "Prompt payment" ||
    title === "Quality bonus" ||
    title === "Premium spec met" ||
    title === "Upgrade bonus paid" ||
    title.startsWith("Sold — Lot")
  )
    return "payment";
  if (title === "Training complete" || title.startsWith("Achievement:") || title.startsWith("Challenge complete"))
    return "levelUp";
  return null;
}

/** Sum of every worker's skill levels — the level-up watcher's
 * yardstick. A rise between ticks means somebody levelled. */
export function totalLevels(state: GameState): number {
  let total = 0;
  for (const w of state.workers)
    for (const xp of Object.values(w.xp)) total += levelFromXp(xp ?? 0);
  return total;
}

/* ---------- Notifications ---------- */

export interface SiteNotification {
  /** Dedupe identity: the same beat never pings twice. */
  key: string;
  title: string;
  body: string;
}

/**
 * Which fresh log entries are worth a system notification:
 * inspection results, research coming online, a house sold.
 * (Promise-due-tomorrow is state, not log — see below.) The
 * title and body are the log's own words.
 */
export function notificationForLog(
  entry: Pick<LogEntry, "kind" | "title" | "body" | "time">,
): SiteNotification | null {
  const title = entry.title;
  const wanted =
    /inspection (passed|failed)|corrections (noted|accepted)|passed — Lot|fault — Lot/.test(title) ||
    title.endsWith("— online") ||
    title.startsWith("Sold — Lot");
  if (!wanted) return null;
  return { key: `log:${entry.time}:${title}`, title, body: entry.body };
}

/**
 * Promises falling due tomorrow, read off held gigs. One ping
 * per gig per due day — the key carries both, so the gate below
 * dedupes it for the whole session.
 */
export function promiseNotifications(
  state: GameState,
  today: number,
  lang: "en" | "fr",
): SiteNotification[] {
  const out: SiteNotification[] = [];
  const projects = state.projects ?? (state.project ? [state.project] : []);
  for (const p of projects) {
    if (p.completed || !p.gig || p.gig.promiseDay !== today + 1) continue;
    out.push({
      key: `promise:${p.id}:${p.gig.promiseDay}`,
      title: lang === "fr" ? "Promesse due demain" : "Promise due tomorrow",
      body:
        lang === "fr"
          ? `${p.name} — ${p.gig.client}. La promesse tombe due demain; le calendrier a encore de la place pour un tampon.`
          : `${p.name} — ${p.gig.client}. The promise falls due tomorrow; the calendar still has room for a buffer.`,
    });
  }
  return out;
}

/**
 * The notification gate: dedupe plus a frequency cap, as pure
 * logic over an injected clock so tests can drive it. A beat
 * pings at most once per session; pings keep a minimum spacing
 * and an hourly ceiling, so a busy day cannot become a barrage.
 * Beats refused by the cap are NOT marked seen — a later tick
 * may still deliver them while they matter.
 */
export class NotificationGate {
  private seen = new Set<string>();
  private sentAt: number[] = [];

  constructor(
    private minGapMs = 15_000,
    private maxPerHour = 6,
  ) {}

  /** True (and records the send) when this ping may go out now. */
  allow(key: string, nowMs: number): boolean {
    if (this.seen.has(key)) return false;
    const hourAgo = nowMs - 3_600_000;
    this.sentAt = this.sentAt.filter((t) => t > hourAgo);
    if (this.sentAt.length >= this.maxPerHour) return false;
    const last = this.sentAt[this.sentAt.length - 1];
    if (last !== undefined && nowMs - last < this.minGapMs) return false;
    this.seen.add(key);
    this.sentAt.push(nowMs);
    return true;
  }

  /** Forget dedupe history (new career, imported save). The
   * frequency cap keeps its memory — quiet is quiet. */
  reset(): void {
    this.seen.clear();
  }
}

/* ---------- The synth + the buzz (browser only) ---------- */

let audioCtx: AudioContext | null = null;

/**
 * Create/resume the AudioContext. Browsers only allow this from
 * a user gesture, so main.ts calls it from the click handler —
 * never on load, never from a timer. Returns whether sound can
 * actually play right now.
 */
export function unlockAudio(): boolean {
  try {
    if (!audioCtx) {
      const AC =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return false;
      audioCtx = new AC();
    }
    if (audioCtx.state === "suspended") void audioCtx.resume();
    return audioCtx.state === "running" || audioCtx.state === "suspended";
  } catch {
    return false;
  }
}

/** Play one cue at the player's volume (0..1). No context, no
 * sound, no error — cues are decoration, never a failure mode. */
export function playCue(cue: CueId, volume: number): void {
  if (!audioCtx || volume <= 0) return;
  try {
    const ctx = audioCtx;
    const master = ctx.createGain();
    master.gain.value = Math.min(1, volume);
    master.connect(ctx.destination);
    const start = ctx.currentTime + 0.01;
    for (const tone of CUES[cue].tones) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = tone.type;
      osc.frequency.setValueAtTime(tone.freq, start + tone.at);
      if (tone.glideTo)
        osc.frequency.exponentialRampToValueAtTime(tone.glideTo, start + tone.at + tone.dur);
      gain.gain.setValueAtTime(0, start + tone.at);
      gain.gain.linearRampToValueAtTime(tone.gain, start + tone.at + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + tone.at + tone.dur);
      osc.connect(gain).connect(master);
      osc.start(start + tone.at);
      osc.stop(start + tone.at + tone.dur + 0.05);
    }
    for (const burst of CUES[cue].noise) {
      const frames = Math.max(1, Math.floor(ctx.sampleRate * burst.dur));
      const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = burst.cutoff;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(burst.gain, start + burst.at);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + burst.at + burst.dur);
      source.connect(filter).connect(gain).connect(master);
      source.start(start + burst.at);
    }
  } catch {
    /* A silent site is a fine site. */
  }
}

/** Buzz the cue's pattern where the device supports it (the
 * Pixel in Richard's pocket does; most desktops politely don't). */
export function playHaptic(cue: CueId): void {
  try {
    navigator.vibrate?.(CUES[cue].vibrate);
  } catch {
    /* No motor, no problem. */
  }
}

export type NotifyPermission = "granted" | "denied" | "default" | "unsupported";

/** Where notification permission stands, without asking. */
export function notifyPermission(): NotifyPermission {
  if (typeof Notification === "undefined") return "unsupported";
  return Notification.permission;
}

/**
 * Ask for notification permission. Called ONLY from the settings
 * toggle click — a user gesture with intent — never on load.
 */
export async function requestNotifyPermission(): Promise<NotifyPermission> {
  if (typeof Notification === "undefined") return "unsupported";
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

/** Show one notification; clicking it focuses the tab. Only ever
 * called while the tab is open (hidden is fine) — there is no
 * service worker and no push, and the settings copy says so. */
export function showNotification(note: SiteNotification): void {
  try {
    const n = new Notification(note.title, { body: note.body, tag: note.key });
    n.onclick = () => {
      window.focus();
      n.close();
    };
  } catch {
    /* Permission raced away; the log still has the words. */
  }
}
