import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';

type Params = Promise<{ id: string }>;

export async function GET(req: NextRequest, { params }: { params: Params }) {
  try {
    const { id } = await params;
    const token = req.cookies.get('auth_token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Retrieve roadmap
    const roadmap = await prisma.roadmap.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        topics: {
          orderBy: { orderIndex: 'asc' },
          include: {
            subtopics: true,
            remediations: {
              orderBy: { createdAt: 'desc' },
            },
            quizzes: {
              include: {
                questions: {
                  select: {
                    id: true,
                    questionText: true,
                    options: true,
                    correctIndex: true, // Exposed for simple verification in client
                    subtopic: true,
                    explanation: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!roadmap) {
      return NextResponse.json({ error: 'Roadmap not found' }, { status: 404 });
    }

    // Check authorization: Must be the owner student, or a teacher
    if (decoded.role !== 'TEACHER' && roadmap.userId !== decoded.userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json({ roadmap });
  } catch (error) {
    console.error('Fetch roadmap error:', error);
    return NextResponse.json({ error: 'Failed to fetch roadmap details' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Params }) {
  try {
    const { id } = await params;
    const token = req.cookies.get('auth_token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check ownership
    const roadmap = await prisma.roadmap.findUnique({
      where: { id },
    });

    if (!roadmap) {
      return NextResponse.json({ error: 'Roadmap not found' }, { status: 404 });
    }

    if (decoded.role !== 'TEACHER' && roadmap.userId !== decoded.userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await prisma.roadmap.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Roadmap deleted successfully' });
  } catch (error) {
    console.error('Delete roadmap error:', error);
    return NextResponse.json({ error: 'Failed to delete roadmap' }, { status: 500 });
  }
}
