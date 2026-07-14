import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('auth_token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== 'TEACHER') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // 1. Total student count
    const totalStudents = await prisma.user.count({
      where: { role: 'STUDENT' },
    });

    // 2. Total roadmaps generated
    const totalRoadmaps = await prisma.roadmap.count();

    // 3. Average quiz score (percentage of correct answers)
    const totalAnswers = await prisma.studentAnswer.count();
    const correctAnswers = await prisma.studentAnswer.count({
      where: { isCorrect: true },
    });
    const avgScore = totalAnswers > 0 ? Math.round((correctAnswers / totalAnswers) * 100) : 0;

    // 4. Most common failing subtopics
    const incorrectAnswers = await prisma.studentAnswer.findMany({
      where: { isCorrect: false },
      include: {
        question: {
          select: {
            subtopic: true,
          },
        },
      },
    });

    const subtopicFailureCounts: Record<string, number> = {};
    for (const ans of incorrectAnswers) {
      const sub = ans.question.subtopic;
      subtopicFailureCounts[sub] = (subtopicFailureCounts[sub] || 0) + 1;
    }

    const commonFailingSubtopics = Object.entries(subtopicFailureCounts)
      .map(([subtopic, count]) => ({ subtopic, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // 5. Active and past remediation nodes tracking
    const remediations = await prisma.remediationNode.findMany({
      include: {
        topic: {
          select: {
            title: true,
            roadmap: {
              select: {
                title: true,
                user: {
                  select: {
                    name: true,
                    email: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const remediationLogs = remediations.map((rem) => ({
      id: rem.id,
      title: rem.title,
      description: rem.description,
      isCompleted: rem.isCompleted,
      createdAt: rem.createdAt,
      studentName: rem.topic.roadmap.user.name,
      studentEmail: rem.topic.roadmap.user.email,
      roadmapTitle: rem.topic.roadmap.title,
      topicTitle: rem.topic.title,
    }));

    // 6. Student Progress Leaderboard/Summary
    const students = await prisma.user.findMany({
      where: { role: 'STUDENT' },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        roadmaps: {
          select: {
            id: true,
            title: true,
            topics: {
              select: {
                status: true,
              },
            },
          },
        },
      },
    });

    const studentSummary = students.map((s) => {
      const roadmapCount = s.roadmaps.length;
      let completedTopics = 0;
      let totalTopics = 0;

      for (const r of s.roadmaps) {
        totalTopics += r.topics.length;
        completedTopics += r.topics.filter((t) => t.status === 'COMPLETED').length;
      }

      return {
        id: s.id,
        name: s.name,
        email: s.email,
        roadmapCount,
        progressPercent: totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0,
      };
    });

    return NextResponse.json({
      metrics: {
        totalStudents,
        totalRoadmaps,
        avgScore,
      },
      commonFailingSubtopics,
      remediationLogs,
      studentSummary,
    });
  } catch (error) {
    console.error('Teacher analytics retrieval error:', error);
    return NextResponse.json({ error: 'Failed to retrieve analytics' }, { status: 500 });
  }
}
