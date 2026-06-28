import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import GameProgress from '@/lib/models/GameProgress';
import User from '@/lib/models/User';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    await connectDB();
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const progress = await GameProgress.findOne({ userId: user._id });
    return NextResponse.json({ progress });
  } catch (error) {
    console.error('Progress GET error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, currentLevel, score, enemiesKilled, levelData, completed, won } = body;

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    await connectDB();
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    let progress = await GameProgress.findOne({ userId: user._id });
    if (!progress) {
      progress = await GameProgress.create({
        userId: user._id,
        email: email.toLowerCase(),
        currentLevel: 1,
        completedLevels: [],
      });
    }

    progress.lastPlayed = new Date();
    progress.gamesPlayed += 1;

    if (score > progress.highScore) {
      progress.highScore = score;
    }
    progress.totalScore += score;
    progress.totalEnemiesKilled += enemiesKilled || 0;

    if (completed && currentLevel) {
      const existingLevel = progress.completedLevels.find(
        (l: { level: number }) => l.level === currentLevel
      );
      if (!existingLevel) {
        progress.completedLevels.push({
          level: currentLevel,
          completed: true,
          score: score,
          character: levelData?.character || null,
        });
      } else if (score > existingLevel.score) {
        existingLevel.score = score;
        existingLevel.character = levelData?.character || existingLevel.character;
      }

      if (currentLevel >= progress.currentLevel) {
        progress.currentLevel = Math.min(currentLevel + 1, 4);
      }
    }

    if (won) {
      progress.wins += 1;
    }

    await progress.save();

    return NextResponse.json({ progress });
  } catch (error) {
    console.error('Progress POST error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
