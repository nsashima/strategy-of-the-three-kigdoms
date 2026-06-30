export type FactionId = 'yamato' | 'buoh' | 'seii' | 'none';

export interface Faction {
  id: FactionId;
  name: string;
  color: string;
  accentColor: string;
  population: number;
  food: number;
  army: number;
  isPlayer: boolean;
}

export type Region = 
  | 'hokkaido' 
  | 'tohoku' 
  | 'kanto' 
  | 'chubu' 
  | 'kansai' 
  | 'chugoku' 
  | 'shikoku' 
  | 'kyushu';

export interface Base {
  id: string;
  name: string;
  x: number; // 0 - 100 (% of map width)
  y: number; // 0 - 100 (% of map height)
  region: Region;
  isLocked: boolean; // For future expansion (Hokkaido, Kyushu)
  factionId: FactionId;
  population: number;
  food: number;
  army: number;
}

export type GamePhase = 
  | 'setup' 
  | 'player_action' 
  | 'ai_turn' 
  | 'harvest' 
  | 'game_over';

export interface LogMessage {
  turn: number;
  text: string;
  type: 'info' | 'success' | 'warning' | 'danger';
}

export interface GameState {
  turn: number;
  phase: GamePhase;
  playerFactionId: FactionId;
  selectedBaseId: string | null;
  bases: Record<string, Base>;
  factions: Record<FactionId, Faction>;
  logs: LogMessage[];
  winnerFactionId: FactionId | null;
}
