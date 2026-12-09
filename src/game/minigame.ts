/**
 * "Run the box" — the hands-on taping mini-game (v1.2). A marker
 * sweeps a track; the player strikes as it crosses. Dead centre is a
 * glass-smooth pass; the edges drag and gouge. Pure functions only —
 * the sweeping animation lives in the UI layer (main.ts), the scoring
 * lives here so it can be unit-tested.
 *
 * Hands-on work is the ONLY route to Finish Level 5: the completion
 * roll in sim.ts caps at Level 4 unless the project was worked by
 * hand (Project.handsOn, set by playMiniGameRound in actions.ts).
 */

/**
 * Score one strike. pos is the marker position, 0–100 across the
 * track; 50 is dead centre. Inside the sweet zone (44–56) the pass is
 * nearly perfect; outside it the score falls off fast.
 */
export const strikeScore = (pos: number): number => {
  const d = Math.abs(pos - 50);
  if (d <= 6) return Math.round(100 - d * 2);
  return Math.max(0, Math.round(60 - (d - 6) * 3));
};

/** A round is five strikes; the round score is their average. */
export const roundScore = (positions: number[]): number =>
  positions.length === 0
    ? 0
    : Math.round(positions.reduce((sum, p) => sum + strikeScore(p), 0) / positions.length);

/** Grade bands for a round, in the language of the trade. */
export const roundGrade = (avg: number): string =>
  avg < 40 ? "Rough" : avg < 70 ? "Clean" : avg < 90 ? "Smooth" : "Glass";
