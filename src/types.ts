export interface Material {
  name: string;
  score: number;
  color: string;
}

export type Stage = 'input' | 'table' | 'race';

export interface ChatMessage {
  id: number;
  text: string;
  timestamp: number;
}

export interface LeaderboardEntry {
  name: string;
  position: number;
  speed: number;
  color: string;
}
