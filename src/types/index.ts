export interface Interruption {
  oversCompleted: number;   // overs batted/bowled before stoppage (decimal: 10.3 = 10 overs 3 balls)
  wicketsLost: number;      // wickets at time of stoppage
  oversResumedWith: number; // overs remaining after play resumes
}

export interface Team1Input {
  oversAllocated: number;
  score: number;
  wickets: number;
  interruptions: Interruption[];
}

export interface Team2Input {
  oversAllocated: number;
  interruptions: Interruption[];
  // live tracking (optional — for par score during Team 2 innings)
  currentScore?: number;
  currentWickets?: number;
  currentOvers?: number;
}

export interface MatchInput {
  format: 'T20' | 'ODI' | 'Custom';
  maxOvers: number;         // 20 | 50 | custom
  team1: Team1Input;
  team2: Team2Input;
}

export interface DLSResult {
  r1: number;
  r2: number;
  parScore: number;
  target: number;
  isValid: boolean;
  errorMsg?: string;
  currentPar?: number;
  resourcesLostTeam1: number;
  resourcesLostTeam2: number;
}

export interface ParRow {
  over: number;
  pars: number[];   // index = wickets fallen (0..9)
}
