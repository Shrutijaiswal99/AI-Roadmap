import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';

type Params = Promise<{ id: string }>;

export async function POST(req: NextRequest, { params }: { params: Params }) {
  try {
    const { id } = await params;
    const token = req.cookies.get('auth_token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== 'STUDENT') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 1. Fetch current topic
    const topic = await prisma.topic.findUnique({
      where: { id },
      include: { roadmap: true },
    });

    if (!topic) {
      return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
    }

    // Auth ownership verification
    if (topic.roadmap.userId !== decoded.userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // 2. Mark this topic as completed
    await prisma.topic.update({
      where: { id },
      data: { status: 'COMPLETED' },
    });

    // 3. Find next topic in order
    const nextTopic = await prisma.topic.findFirst({
      where: {
        roadmapId: topic.roadmapId,
        orderIndex: topic.orderIndex + 1,
      },
    });

    if (nextTopic) {
      // Unlock the next topic
      await prisma.topic.update({
        where: { id: nextTopic.id },
        data: { status: 'UNLOCKED' },
      });
    }

    return NextResponse.json({
      message: 'Topic marked as completed',
      nextUnlocked: !!nextTopic,
    });
  } catch (error) {
    console.error('Complete topic error:', error);
    return NextResponse.json({ error: 'Failed to complete topic' }, { status: 500 });
  }
}
