import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/lib/models/User';
import GameProgress from '@/lib/models/GameProgress';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, name } = body;

    if (!email || !name) {
      return NextResponse.json({ error: 'Email and name are required' }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
    }

    await connectDB();

    let user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      user = await User.create({ email: email.toLowerCase(), name });
      const progress = await GameProgress.create({
        userId: user._id,
        email: email.toLowerCase(),
        currentLevel: 1,
        completedLevels: [],
      });
      return NextResponse.json({
        user: { _id: user._id, email: user.email, name: user.name },
        progress: progress,
        isNew: true,
      });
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

    return NextResponse.json({
      user: { _id: user._id, email: user.email, name: user.name },
      progress: progress,
      isNew: false,
    });
  } catch (error) {
    console.error('Auth error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
