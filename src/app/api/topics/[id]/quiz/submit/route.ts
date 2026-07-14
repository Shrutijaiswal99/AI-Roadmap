import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';
import { generateRemediation } from '@/lib/ai';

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

    const body = await req.json();
    const { answers } = body as { answers: Array<{ questionId: string; chosenIndex: number }> };

    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      return NextResponse.json({ error: 'No answers provided' }, { status: 400 });
    }

    // 1. Fetch current topic details
    const topic = await prisma.topic.findUnique({
      where: { id },
      include: {
        roadmap: true,
        quizzes: {
          include: {
            questions: true,
          },
        },
      },
    });

    if (!topic || topic.quizzes.length === 0) {
      return NextResponse.json({ error: 'Quiz not found for this topic' }, { status: 404 });
    }

    if (topic.roadmap.userId !== decoded.userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const quiz = topic.quizzes[0];
    const questions = quiz.questions;

    // 2. Evaluate answers
    let correctCount = 0;
    const failedSubtopicsSet = new Set<string>();
    const details = [];

    // Map answers for easy lookup
    const answerMap = new Map(answers.map((a) => [a.questionId, a.chosenIndex]));

    for (const q of questions) {
      const chosenIndex = answerMap.get(q.id);
      const isCorrect = chosenIndex !== undefined && chosenIndex === q.correctIndex;

      if (isCorrect) {
        correctCount++;
      } else {
        failedSubtopicsSet.add(q.subtopic);
      }

      // Log answer in database
      await prisma.studentAnswer.create({
        data: {
          userId: decoded.userId,
          questionId: q.id,
          chosenIndex: chosenIndex !== undefined ? chosenIndex : -1,
          isCorrect,
        },
      });

      details.push({
        questionId: q.id,
        questionText: q.questionText,
        options: JSON.parse(q.options),
        chosenIndex: chosenIndex !== undefined ? chosenIndex : -1,
        correctIndex: q.correctIndex,
        isCorrect,
        subtopic: q.subtopic,
        explanation: q.explanation,
      });
    }

    const score = Math.round((correctCount / questions.length) * 100);
    const passed = score >= 80;

    let remediationNode = null;
    let remediationTriggered = false;

    if (!passed) {
      remediationTriggered = true;
      const failedSubtopics = Array.from(failedSubtopicsSet);

      // Clean existing active remediations for this topic
      await prisma.remediationNode.deleteMany({
        where: { topicId: topic.id },
      });

      // Call AI to generate adaptive lesson content
      const remediated = await generateRemediation(topic.title, failedSubtopics);

      // Insert remediation node
      remediationNode = await prisma.remediationNode.create({
        data: {
          topicId: topic.id,
          title: remediated.title,
          description: remediated.description,
          content: remediated.content,
        },
      });

      // Set topic status to REVISION
      await prisma.topic.update({
        where: { id: topic.id },
        data: { status: 'REVISION' },
      });
    } else {
      // Mark as completed
      await prisma.topic.update({
        where: { id: topic.id },
        data: { status: 'COMPLETED' },
      });

      // Unlock next topic
      const nextTopic = await prisma.topic.findFirst({
        where: {
          roadmapId: topic.roadmapId,
          orderIndex: topic.orderIndex + 1,
        },
      });

      if (nextTopic) {
        await prisma.topic.update({
          where: { id: nextTopic.id },
          data: { status: 'UNLOCKED' },
        });
      }
    }

    return NextResponse.json({
      score,
      passed,
      remediationTriggered,
      remediation: remediationNode,
      details,
    });
  } catch (error) {
    console.error('Quiz submission error:', error);
    return NextResponse.json({ error: 'Failed to process quiz submission' }, { status: 500 });
  }
}
