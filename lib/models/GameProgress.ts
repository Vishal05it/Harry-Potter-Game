import mongoose, { Schema, Document } from 'mongoose';

export interface ILevelProgress {
  level: number;
  completed: boolean;
  score: number;
  character: string | null;
}

export interface IGameProgress extends Document {
  userId: mongoose.Types.ObjectId;
  email: string;
  currentLevel: number;
  highScore: number;
  totalScore: number;
  completedLevels: ILevelProgress[];
  lastPlayed: Date;
  totalEnemiesKilled: number;
  gamesPlayed: number;
  wins: number;
}

const LevelProgressSchema = new Schema<ILevelProgress>({
  level: { type: Number, required: true },
  completed: { type: Boolean, default: false },
  score: { type: Number, default: 0 },
  character: { type: String, default: null },
});

const GameProgressSchema = new Schema<IGameProgress>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    email: { type: String, required: true, lowercase: true },
    currentLevel: { type: Number, default: 1 },
    highScore: { type: Number, default: 0 },
    totalScore: { type: Number, default: 0 },
    completedLevels: { type: [LevelProgressSchema], default: [] },
    lastPlayed: { type: Date, default: Date.now },
    totalEnemiesKilled: { type: Number, default: 0 },
    gamesPlayed: { type: Number, default: 0 },
    wins: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.GameProgress ||
  mongoose.model<IGameProgress>('GameProgress', GameProgressSchema);
