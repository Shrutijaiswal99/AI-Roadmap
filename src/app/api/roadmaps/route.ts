import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';
import { generateRoadmap } from '@/lib/ai';
import { z } from 'zod';

const generateSchema = z.object({
  topicQuery: z.string().min(2, 'Topic search query must be at least 2 characters'),
});

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('auth_token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Role-based retrieval
    if (decoded.role === 'TEACHER') {
      // Teachers can see all roadmaps along with student info
      const roadmaps = await prisma.roadmap.findMany({
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          topics: {
            select: {
              id: true,
              status: true,
              remediations: {
                select: {
                  id: true,
                  isCompleted: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
      return NextResponse.json({ roadmaps });
    } else {
      // Students see only their own roadmaps
      const roadmaps = await prisma.roadmap.findMany({
        where: { userId: decoded.userId },
        include: {
          topics: {
            select: {
              id: true,
              status: true,
              remediations: {
                select: {
                  id: true,
                  isCompleted: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
      return NextResponse.json({ roadmaps });
    }
  } catch (error) {
    console.error('Fetch roadmaps error:', error);
    return NextResponse.json({ error: 'Failed to fetch roadmaps' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get('auth_token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== 'STUDENT') {
      return NextResponse.json({ error: 'Only students can generate roadmaps' }, { status: 403 });
    }

    const body = await req.json();
    const result = generateSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0].message }, { status: 400 });
    }

    const { topicQuery } = result.data;

    // Call the AI Engine to construct the curriculum layout
    const generated = await generateRoadmap(topicQuery);

    // Save in Transaction to maintain database integrity
    const roadmap = await prisma.$transaction(async (tx) => {
      // 1. Create Roadmap Node
      const dbRoadmap = await tx.roadmap.create({
        data: {
          userId: decoded.userId,
          title: generated.title,
          description: generated.description,
          difficulty: generated.difficulty,
          duration: generated.duration,
        },
      });

      // 2. Loop and Create Topics
      for (const topic of generated.topics) {
        const dbTopic = await tx.topic.create({
          data: {
            roadmapId: dbRoadmap.id,
            title: topic.title,
            description: topic.description,
            orderIndex: topic.orderIndex,
            content: topic.content,
            status: topic.orderIndex === 0 ? 'UNLOCKED' : 'LOCKED', // first milestone starts unlocked
          },
        });

        // 3. Create Subtopics
        for (const sub of topic.subtopics) {
          await tx.subtopic.create({
            data: {
              topicId: dbTopic.id,
              name: sub,
            },
          });
        }

        // 4. Create Quiz and its Questions
        if (topic.questions && topic.questions.length > 0) {
          const dbQuiz = await tx.quiz.create({
            data: {
              topicId: dbTopic.id,
            },
          });

          for (const q of topic.questions) {
            await tx.question.create({
              data: {
                quizId: dbQuiz.id,
                questionText: q.questionText,
                options: JSON.stringify(q.options),
                correctIndex: q.correctIndex,
                subtopic: q.subtopic,
                explanation: q.explanation,
              },
            });
          }
        }
      }

      return dbRoadmap;
    });

    return NextResponse.json({ roadmap }, { status: 201 });
  } catch (error) {
    console.error('Roadmap generation error:', error);
    return NextResponse.json({ error: 'Failed to generate roadmap' }, { status: 500 });
  }
}
