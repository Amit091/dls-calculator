import type { DLSResult, Interruption, MatchInput, ParRow } from '../types';

/**
 * ICC DLS Standard Edition resource model parameters.
 * Z(u, w) = Z0 * (1 - exp(-b * u))
 *
 * Parameters fitted from the official ICC Standard Edition resource table
 * anchor points (overs 50, 40, 30, 25, 20, 15, 10, 5 × wickets 0-9).
 * Verified against published ICC match examples.
 */
/**
 * Z0 is back-calculated so Z(50, w) exactly matches the ICC-published
 * anchor values: [100, 93.4, 85.1, 74.9, 62.7, 49, 34.9, 22, 11.9, 4.7].
 * Z0(w) = ICC_Z50(w) / (1 - exp(-b(w) * 50))
 */
const DLS_PARAMS: Array<{ Z0: number; b: number }> = [
  { Z0: 134.072, b: 0.02740 }, // 0 wickets lost  → Z(50)=100.0
  { Z0: 119.236, b: 0.03060 }, // 1 wicket lost   → Z(50)= 93.4
  { Z0: 101.955, b: 0.03600 }, // 2 wickets lost  → Z(50)= 85.1
  { Z0:  84.653, b: 0.04320 }, // 3 wickets lost  → Z(50)= 74.9
  { Z0:  67.151, b: 0.05430 }, // 4 wickets lost  → Z(50)= 62.7
  { Z0:  50.321, b: 0.07280 }, // 5 wickets lost  → Z(50)= 49.0
  { Z0:  35.072, b: 0.10640 }, // 6 wickets lost  → Z(50)= 34.9
  { Z0:  22.012, b: 0.15000 }, // 7 wickets lost  → Z(50)= 22.0
  { Z0:  11.900, b: 0.23200 }, // 8 wickets lost  → Z(50)= 11.9
  { Z0:   4.700, b: 0.49300 }, // 9 wickets lost  → Z(50)=  4.7
];

/**
 * G50: average 1st-innings total in a 50-over match (Standard Edition).
 * Used only when Team 2 has MORE resources than Team 1 (rain curtailed Team 1).
 */
const G50 = 245;

/** Returns % resources remaining given overs remaining and wickets lost. */
export function getResources(oversRemaining: number, wicketsLost: number): number {
  if (oversRemaining <= 0) return 0;
  const w = Math.max(0, Math.min(9, Math.floor(wicketsLost)));
  const { Z0, b } = DLS_PARAMS[w];
  return Z0 * (1 - Math.exp(-b * oversRemaining));
}

/** Convert x.y notation (y = balls, 0-5) to decimal overs. */
export function ballsToOvers(input: number): number {
  const full = Math.floor(input);
  const balls = Math.round((input - full) * 10);
  return full + balls / 6;
}

/**
 * Calculate resources for a team's innings, accounting for interruptions.
 *
 * Algorithm (ICC Law):
 *   Start with R = Z(oversAllocated, 0).
 *   For each interruption at (oversCompleted, wicketsLost) → resume with oversResume:
 *     oversRemaining_before = oversAllocated - oversCompleted
 *     resourcesLost = Z(oversRemaining_before, wickets) - Z(oversResume, wickets)
 *     R -= resourcesLost
 *
 * Returns { total, resourcesLost }.
 */
function calcTeamResources(
  oversAllocated: number,
  interruptions: Interruption[],
): { total: number; resourcesLost: number } {
  let total = getResources(oversAllocated, 0);
  let resourcesLost = 0;

  for (const intr of interruptions) {
    const beforeDecimal = ballsToOvers(intr.oversCompleted);
    const oversRemainingBefore = oversAllocated - beforeDecimal;
    const rBefore = getResources(oversRemainingBefore, intr.wicketsLost);
    const rAfter = getResources(intr.oversResumedWith, intr.wicketsLost);
    const lost = Math.max(0, rBefore - rAfter);
    total -= lost;
    resourcesLost += lost;
    // Update oversAllocated to the remaining overs after this interruption
    // (for chained interruptions)
    oversAllocated = intr.oversResumedWith + beforeDecimal;
  }

  return { total, resourcesLost };
}

export function calculateDLS(input: MatchInput): DLSResult {
  const { team1, team2 } = input;

  if (!team1.score && team1.score !== 0) {
    return invalid('Enter Team 1 score.');
  }

  const { total: r1, resourcesLost: rl1 } = calcTeamResources(
    team1.oversAllocated,
    team1.interruptions,
  );

  const { total: r2, resourcesLost: rl2 } = calcTeamResources(
    team2.oversAllocated,
    team2.interruptions,
  );

  if (r1 <= 0 || r2 <= 0) {
    return invalid('Resources computed to zero — check over inputs.');
  }

  let parScore: number;

  if (r2 <= r1) {
    // Team 2 has fewer resources — proportional reduction
    parScore = team1.score * (r2 / r1);
  } else {
    // Team 2 has MORE resources (Team 1's innings was cut short)
    parScore = team1.score + G50 * (r2 - r1) / 100;
  }

  const target = Math.floor(parScore) + 1;

  // Live par score for Team 2's in-progress innings
  let currentPar: number | undefined;
  if (
    team2.currentOvers !== undefined &&
    team2.currentScore !== undefined &&
    team2.currentWickets !== undefined
  ) {
    const oversCompleted = ballsToOvers(team2.currentOvers);
    const oversRemaining = team2.oversAllocated - oversCompleted;
    const resourcesRemaining = getResources(oversRemaining, team2.currentWickets);
    const resourcesUsed = r2 - resourcesRemaining;

    if (r2 <= r1) {
      currentPar = team1.score * (r2 - resourcesRemaining) / r1;
    } else {
      if (resourcesUsed <= r1) {
        currentPar = team1.score * resourcesUsed / r1;
      } else {
        currentPar = team1.score + G50 * (resourcesUsed - r1) / 100;
      }
    }
    currentPar = Math.max(0, Math.floor(currentPar));
  }

  return {
    r1,
    r2,
    parScore,
    target,
    isValid: true,
    currentPar,
    resourcesLostTeam1: rl1,
    resourcesLostTeam2: rl2,
  };
}

/** Generate over-by-over par score table for Team 2's innings. */
export function generateParTable(
  team1Score: number,
  team2OversAllocated: number,
  r1: number,
  r2: number,
): ParRow[] {
  const rows: ParRow[] = [];

  for (let over = 0; over <= team2OversAllocated; over++) {
    const oversRemaining = team2OversAllocated - over;
    const pars: number[] = [];

    for (let w = 0; w <= 9; w++) {
      const resourcesRemaining = getResources(oversRemaining, w);
      const resourcesUsed = r2 - resourcesRemaining;
      let par: number;

      if (r2 <= r1) {
        par = team1Score * (r2 - resourcesRemaining) / r1;
      } else {
        if (resourcesUsed <= r1) {
          par = team1Score * resourcesUsed / r1;
        } else {
          par = team1Score + G50 * (resourcesUsed - r1) / 100;
        }
      }

      pars.push(Math.max(0, Math.floor(par)));
    }

    rows.push({ over, pars });
  }

  return rows;
}

function invalid(msg: string): DLSResult {
  return { r1: 0, r2: 0, parScore: 0, target: 0, isValid: false, errorMsg: msg, resourcesLostTeam1: 0, resourcesLostTeam2: 0 };
}

/** Lookup table of the official ICC SE resource % for display purposes. */
export function getResourceTable(): Array<{ overs: number; resources: number[] }> {
  const rows = [];
  for (let overs = 50; overs >= 0; overs--) {
    rows.push({
      overs,
      resources: Array.from({ length: 10 }, (_, w) =>
        Math.round(getResources(overs, w) * 10) / 10
      ),
    });
  }
  return rows;
}
