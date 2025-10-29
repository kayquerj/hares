export type RiskType = 'low' | 'medium' | 'high';

export interface GameSession {
  session_id: string;
  player_id: string;
  game_id: string;
  operator_id: string;
  created_at: string;
}

export interface BetRequest {
  session_id: string;
  amount: number;
  risk: RiskType;
  game_id: string;
  operator_id: string;
}

export interface BetResponse {
  success: boolean;
  bet_id?: string;
  message?: string;
}

export interface WinRequest {
  session_id: string;
  win_amount: number;
  multiplier: number;
  game_id: string;
  operator_id: string;
}

export interface WinResponse {
  success: boolean;
  message?: string;
}

export interface SessionStartRequest {
  player_id: string;
  game_id: string;
  operator_id: string;
}

export interface MultiplierTable {
  low: number[];
  medium: number[];
  high: number[];
}

export interface HistoryEntry {
  id: string;
  timestamp: Date;
  amount: number;
  risk: RiskType;
  multiplier: number;
  winAmount: number;
}

export interface PlayerStats {
  totalBet: number;
  totalWon: number;
  gamesPlayed: number;
}

export interface BallPath {
  positions: { x: number; y: number }[];
  finalSlot: number;
  multiplier: number;
}

export interface GameConfig {
  lines: number;
  minBet: number;
  maxBet: number;
  maxBalls: number;
}
