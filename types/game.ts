export type CharacterType = 'harry' | 'dumbledore';
export type GameState = 'login' | 'character-select' | 'playing' | 'level-complete' | 'game-over' | 'win';
export type EnemyType = 'death-eater' | 'giant-death-eater' | 'bellatrix' | 'voldemort' | 'summoned-death-eater';

export interface User {
  _id?: string;
  email: string;
  name: string;
  createdAt?: Date;
}

export interface LevelProgress {
  level: number;
  completed: boolean;
  score: number;
  character: CharacterType | null;
}

export interface GameProgress {
  _id?: string;
  userId: string;
  email: string;
  currentLevel: number;
  highScore: number;
  totalScore: number;
  completedLevels: LevelProgress[];
  lastPlayed: Date;
  totalEnemiesKilled: number;
  gamesPlayed: number;
  wins: number;
}

export interface PlayerState {
  x: number;
  y: number;
  health: number;
  character: CharacterType;
}

export interface GameSessionData {
  level: number;
  score: number;
  health: number;
  character: CharacterType;
  enemiesKilled: number;
}
