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

    // 1. Fetch remediation details
    const remediation = await prisma.remediationNode.findUnique({
      where: { id },
      include: {
        topic: {
          include: {
            roadmap: true,
          },
        },
      },
    });

    if (!remediation) {
      return NextResponse.json({ error: 'Remediation node not found' }, { status: 404 });
    }

    // Verification
    if (remediation.topic.roadmap.userId !== decoded.userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // 2. Update status of remediation node
    await prisma.remediationNode.update({
      where: { id },
      data: { isCompleted: true },
    });

    // 3. Mark the parent topic as COMPLETED
    await prisma.topic.update({
      where: { id: remediation.topicId },
      data: { status: 'COMPLETED' },
    });

    // 4. Unlock the next topic in order
    const nextTopic = await prisma.topic.findFirst({
      where: {
        roadmapId: remediation.topic.roadmapId,
        orderIndex: remediation.topic.orderIndex + 1,
      },
    });

    if (nextTopic) {
      await prisma.topic.update({
        where: { id: nextTopic.id },
        data: { status: 'UNLOCKED' },
      });
    }

    return NextResponse.json({
      message: 'Remediation completed successfully. Next milestone unlocked.',
      nextUnlocked: !!nextTopic,
    });
  } catch (error) {
    console.error('Complete remediation error:', error);
    return NextResponse.json({ error: 'Failed to resolve remediation node' }, { status: 500 });
  }
}
