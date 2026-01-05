
export type GameState = 'IDLE' | 'STARTING' | 'FLYING' | 'CRASHED';

export interface HistoryItem {
  id: string;
  multiplier: number;
  time: number;
}

export interface Bet {
  amount: number;
  autoCashOut?: number;
  isPlaced: boolean;
  cashedOut: boolean;
  cashOutMultiplier?: number;
}
