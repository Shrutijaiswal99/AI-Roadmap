'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Brain, ArrowLeft, BookOpen, HelpCircle, Award, CheckCircle2, Lock, AlertTriangle, Sparkles, RefreshCw, ChevronRight } from 'lucide-react';

interface Subtopic {
  id: string;
  name: string;
}

interface Remediation {
  id: string;
  title: string;
  description: string;
  content: string;
  isCompleted: boolean;
}

interface Question {
  id: string;
  questionText: string;
  options: string; // JSON string
  correctIndex: number;
  subtopic: string;
  explanation: string;
}

interface Quiz {
  id: string;
  questions: Question[];
}

interface Topic {
  id: string;
  title: string;
  description: string;
  orderIndex: number;
  content: string;
  status: 'LOCKED' | 'UNLOCKED' | 'COMPLETED' | 'REVISION';
  subtopics: Subtopic[];
  quizzes: Quiz[];
  remediations: Remediation[];
}

interface Roadmap {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  duration: string;
  topics: Topic[];
}

type Params = Promise<{ id: string }>;

export default function RoadmapViewer({ params }: { params: Params }) {
  const router = useRouter();
  const { id: roadmapId } = use(params);
  
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [activeTopic, setActiveTopic] = useState<Topic | null>(null);
  const [activeRemediation, setActiveRemediation] = useState<Remediation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Quiz States
  const [quizMode, setQuizMode] = useState(false);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<any>(null);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);
  const [quizError, setQuizError] = useState('');

  // Remediation complete state
  const [completingRemediation, setCompletingRemediation] = useState(false);

  useEffect(() => {
    fetchRoadmapDetails();
  }, [roadmapId]);

  const fetchRoadmapDetails = async () => {
    try {
      const res = await fetch(`/api/roadmaps/${roadmapId}`);
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load roadmap details');
      }

      setRoadmap(data.roadmap);
      
      // Auto-select first unlocked/active topic
      const topics = data.roadmap.topics as Topic[];
      const active = topics.find((t) => t.status === 'REVISION' || t.status === 'UNLOCKED') || topics[0];
      setActiveTopic(active);
      
      // Check if active topic has unresolved remediation
      if (active && active.status === 'REVISION') {
        const unresolved = active.remediations.find((r) => !r.isCompleted);
        if (unresolved) setActiveRemediation(unresolved);
      } else {
        setActiveRemediation(null);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleNodeClick = (topic: Topic) => {
    if (topic.status === 'LOCKED') return; // Cannot inspect locked nodes
    setActiveTopic(topic);
    setQuizMode(false);
    setQuizResult(null);
    setSelectedAnswers({});
    setCurrentQuestionIdx(0);
    setQuizError('');

    const unresolved = topic.remediations.find((r) => !r.isCompleted);
    if (topic.status === 'REVISION' && unresolved) {
      setActiveRemediation(unresolved);
    } else {
      setActiveRemediation(null);
    }
  };

  const startQuiz = () => {
    if (!activeTopic || activeTopic.quizzes.length === 0) return;
    setQuizMode(true);
    setQuizResult(null);
    setSelectedAnswers({});
    setCurrentQuestionIdx(0);
    setQuizError('');
  };

  const handleOptionSelect = (questionId: string, optionIdx: number) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [questionId]: optionIdx,
    });
  };

  const submitQuiz = async () => {
    if (!activeTopic || activeTopic.quizzes.length === 0) return;
    
    const quiz = activeTopic.quizzes[0];
    const unanswered = quiz.questions.some((q) => selectedAnswers[q.id] === undefined);
    
    if (unanswered) {
      setQuizError('Please answer all questions before submitting.');
      return;
    }

    setQuizError('');
    setSubmittingQuiz(true);

    try {
      const formattedAnswers = Object.entries(selectedAnswers).map(([questionId, chosenIndex]) => ({
        questionId,
        chosenIndex,
      }));

      const res = await fetch(`/api/topics/${activeTopic.id}/quiz/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: formattedAnswers }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit quiz');

      setQuizResult(data);
      
      // Refresh roadmap details to update locked/unlocked nodes
      await fetchRoadmapDetails();
    } catch (err: any) {
      setQuizError(err.message);
    } finally {
      setSubmittingQuiz(false);
    }
  };

  const completeRemediation = async (remId: string) => {
    setCompletingRemediation(true);
    try {
      const res = await fetch(`/api/remediations/${remId}/complete`, {
        method: 'POST',
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to resolve remediation');
      }

      // Refresh roadmap details
      await fetchRoadmapDetails();
      
      // Clear active remediation view
      setActiveRemediation(null);
      setQuizMode(false);
      setQuizResult(null);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setCompletingRemediation(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[500px]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm text-gray-400">Loading learning environment...</span>
        </div>
      </div>
    );
  }

  if (error || !roadmap) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center glass-panel p-8 rounded-xl border border-red-500/20 max-w-md w-full">
          <AlertTriangle className="h-12 w-12 text-red-400 mx-auto mb-4 animate-bounce" />
          <h3 className="text-lg font-bold text-white">Error Loading Roadmap</h3>
          <p className="text-xs text-gray-400 mt-2">{error || 'Roadmap not found'}</p>
          <Link href="/dashboard/student" className="inline-flex items-center gap-1.5 text-xs text-blue-400 font-semibold hover:text-blue-300 transition-colors mt-6">
            <ArrowLeft className="h-3 w-3" /> Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      {/* Header */}
      <header className="border-b border-gray-900 bg-gray-950/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard/student"
              className="p-2 rounded-lg border border-gray-800 text-gray-400 hover:text-white hover:border-gray-700 transition-all focus:outline-none"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-sm md:text-base font-bold text-white leading-tight">
                {roadmap.title}
              </h1>
              <span className="text-[10px] text-gray-500 block">Adaptive Study Environment</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-blue-500" />
            <span className="text-xs font-semibold text-gray-400">NeuroPath Core</span>
          </div>
        </div>
      </header>

      {/* Main Workspace split-screen layout */}
      <main className="flex-1 flex flex-col lg:flex-row relative">
        
        {/* Left Side: Interactive SVG Node Graph Panel */}
        <div className="w-full lg:w-96 border-r border-gray-900 bg-gray-950/40 p-6 flex flex-col items-center select-none justify-start shrink-0 overflow-y-auto">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-8 self-start">
            Interactive Node Tree
          </h2>

          {/* SVG Node Graph */}
          <div className="relative w-full max-w-[280px] min-h-[350px]">
            <svg className="absolute inset-0 w-full h-full" style={{ pointerEvents: 'none' }}>
              {roadmap.topics.map((t, index) => {
                if (index === roadmap.topics.length - 1) return null;
                const nextTopic = roadmap.topics[index + 1];
                const isLineActive = t.status === 'COMPLETED' && nextTopic.status !== 'LOCKED';
                
                // Line coordinates (x: 140, y1: center, y2: nextCenter)
                const y1 = 40 + index * 120;
                const y2 = 40 + (index + 1) * 120;

                return (
                  <line
                    key={`line-${index}`}
                    x1="140"
                    y1={y1}
                    x2="140"
                    y2={y2}
                    stroke={isLineActive ? '#3b82f6' : '#1f2937'}
                    strokeWidth="4"
                    strokeDasharray={nextTopic.status === 'LOCKED' ? '6,6' : 'none'}
                    className="transition-colors duration-500"
                  />
                );
              })}

              {/* Remediation Branching Lines */}
              {roadmap.topics.map((t, index) => {
                const activeRem = t.status === 'REVISION' && t.remediations.some(r => !r.isCompleted);
                if (!activeRem) return null;
                
                const yTopic = 40 + index * 120;
                const yRem = yTopic + 40; // below parent topic

                return (
                  <g key={`rem-branch-${index}`}>
                    {/* Horizontal split */}
                    <path
                      d={`M 140 ${yTopic} C 180 ${yTopic}, 220 ${yTopic}, 220 ${yRem}`}
                      fill="none"
                      stroke="#f97316"
                      strokeWidth="3.5"
                      className="animate-pulse"
                    />
                  </g>
                );
              })}
            </svg>

            {/* Render interactive HTML nodes over SVG coordinates */}
            <div className="relative w-full h-full flex flex-col gap-[72px] items-center pt-3">
              {roadmap.topics.map((topic, index) => {
                const isActive = activeTopic?.id === topic.id && !activeRemediation;
                const isCompleted = topic.status === 'COMPLETED';
                const isLocked = topic.status === 'LOCKED';
                const isRevision = topic.status === 'REVISION';
                const hasRem = isRevision && topic.remediations.some((r) => !r.isCompleted);

                return (
                  <div key={topic.id} className="relative flex flex-col items-center w-full">
                    {/* Core Topic Node */}
                    <button
                      onClick={() => handleNodeClick(topic)}
                      disabled={isLocked}
                      className={`h-14 w-14 rounded-full flex items-center justify-center z-10 transition-all border shadow-lg ${
                        isCompleted
                          ? 'bg-blue-950/70 border-blue-500 text-blue-400 hover:bg-blue-900/50'
                          : isRevision
                          ? 'bg-orange-950/50 border-orange-500 text-orange-400 hover:bg-orange-950/80 animate-pulse'
                          : isLocked
                          ? 'bg-gray-900 border-gray-800 text-gray-600 cursor-not-allowed'
                          : 'bg-gray-950 border-gray-700 text-gray-300 hover:border-blue-500/50'
                      } ${isActive ? 'ring-4 ring-blue-500/30 border-blue-400 scale-105' : ''}`}
                      aria-label={`Milestone ${index + 1}: ${topic.title}`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-6 w-6" />
                      ) : isLocked ? (
                        <Lock className="h-5 w-5" />
                      ) : (
                        <span className="font-bold text-sm">{index + 1}</span>
                      )}
                    </button>

                    {/* Topic Node Floating Label */}
                    <div className="absolute left-[70px] top-3.5 w-32 text-left pointer-events-none">
                      <span className={`block text-xs font-semibold leading-tight line-clamp-1 ${isLocked ? 'text-gray-600' : 'text-white'}`}>
                        {topic.title}
                      </span>
                      <span className="text-[9px] text-gray-500 block uppercase font-bold tracking-wider">
                        {topic.status}
                      </span>
                    </div>

                    {/* Branching Remediation Node Overlay */}
                    {hasRem && (
                      <div className="absolute left-[130px] top-[40px] flex flex-col items-center z-10">
                        <button
                          onClick={() => {
                            const unresolved = topic.remediations.find((r) => !r.isCompleted);
                            if (unresolved) {
                              setActiveTopic(topic);
                              setActiveRemediation(unresolved);
                              setQuizMode(false);
                            }
                          }}
                          className={`h-10 w-10 rounded-full flex items-center justify-center border bg-orange-950/80 border-orange-500 text-orange-400 hover:bg-orange-900/70 transition-all ${
                            activeRemediation ? 'ring-4 ring-orange-500/30 scale-105' : ''
                          }`}
                          aria-label="Active Remediation Pathway Node"
                        >
                          <Sparkles className="h-4.5 w-4.5" />
                        </button>
                        <div className="absolute left-[50px] top-2 w-28 text-left">
                          <span className="block text-[10px] font-bold text-orange-400 leading-tight">AI Reinforcement</span>
                          <span className="text-[8px] text-gray-500 uppercase font-bold tracking-wider">Failed concepts</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side: Dynamic study / quiz workspace */}
        <div className="flex-1 bg-gray-950 p-6 md:p-8 overflow-y-auto max-h-[calc(100vh-4rem)]">
          {activeRemediation ? (
            /* Active Remediation Study View */
            <div className="max-w-3xl mx-auto space-y-6">
              <div className="rounded-xl border border-orange-500/30 bg-orange-950/20 p-5 flex flex-col md:flex-row items-center gap-4 relative overflow-hidden">
                <div className="absolute top-0 right-0 h-16 w-16 bg-orange-500/10 rounded-bl-full flex items-center justify-center">
                  <Sparkles className="h-6 w-6 text-orange-500 animate-pulse" />
                </div>
                <div className="h-12 w-12 rounded-full bg-orange-500/20 text-orange-400 flex items-center justify-center shrink-0">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Adaptive Remediation Branch</h3>
                  <p className="text-xs text-gray-400 mt-1">
                    This custom module was synthesized by our AI Engine to address failed concepts. Review the material below to unlock the next standard milestone.
                  </p>
                </div>
              </div>

              <div className="glass-panel p-8 rounded-xl border border-gray-800 shadow-xl prose prose-invert max-w-none">
                <h2 className="text-2xl font-bold text-orange-400 mb-6">{activeRemediation.title}</h2>
                <div className="space-y-4 text-sm text-gray-300 leading-relaxed white-space-pre-wrap">
                  {/* Render content paragraphs nicely */}
                  {activeRemediation.content.split('\n\n').map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>
              </div>

              {/* Complete Remediation button */}
              <div className="flex justify-end pt-4">
                <button
                  onClick={() => completeRemediation(activeRemediation.id)}
                  disabled={completingRemediation}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 px-6 py-3 text-sm font-semibold text-white shadow-md transition-all active:scale-95 disabled:opacity-50"
                >
                  {completingRemediation ? (
                    <>
                      <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Resolving blocker...</span>
                    </>
                  ) : (
                    <>
                      <span>Mark Remediation as Resolved</span>
                      <ChevronRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : activeTopic ? (
            /* Standard Topic Panel */
            <div className="max-w-3xl mx-auto space-y-6">
              
              {!quizMode ? (
                /* Lesson view */
                <>
                  <div className="glass-panel p-8 rounded-xl border border-gray-800 shadow-xl">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-900 pb-4 mb-6 gap-4">
                      <div>
                        <h2 className="text-2xl font-bold text-white">{activeTopic.title}</h2>
                        <p className="text-xs text-gray-400 mt-1">{activeTopic.description}</p>
                      </div>
                      <div className="flex flex-wrap gap-1.5 shrink-0">
                        {activeTopic.subtopics.map((s) => (
                          <span key={s.id} className="text-[9px] bg-gray-900 border border-gray-800 text-gray-400 px-2 py-0.5 rounded-md font-semibold">
                            {s.name}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Lesson Content Markdown */}
                    <div className="space-y-4 text-sm text-gray-300 leading-relaxed white-space-pre-wrap">
                      {activeTopic.content.split('\n\n').map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>
                  </div>

                  {/* Actions footer */}
                  <div className="flex justify-between items-center pt-4">
                    <span className="text-xs text-gray-500">Read this guide and test your understanding</span>
                    {activeTopic.status === 'COMPLETED' ? (
                      <div className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900/30 border border-blue-500/20 px-5 py-3 text-sm font-semibold text-blue-300">
                        <CheckCircle2 className="h-4 w-4 text-blue-400" /> Milestone Completed
                      </div>
                    ) : (
                      <button
                        onClick={startQuiz}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-md transition-all active:scale-95 focus:outline-none"
                      >
                        <HelpCircle className="h-4 w-4" /> Take Practice Quiz
                      </button>
                    )}
                  </div>
                </>
              ) : (
                /* Quiz Mode panel */
                <div className="glass-panel p-8 rounded-xl border border-gray-800 shadow-xl">
                  {quizResult ? (
                    /* Quiz Results summary view */
                    <div className="space-y-6">
                      <div className="text-center pb-6 border-b border-gray-900">
                        <span className="text-xs uppercase font-bold text-gray-500 tracking-widest block">Quiz Score</span>
                        <span className={`text-5xl font-black block mt-2 ${quizResult.passed ? 'text-green-400' : 'text-red-400'}`}>
                          {quizResult.score}%
                        </span>
                        <span className="text-sm text-gray-400 mt-2 block">
                          {quizResult.passed ? 'Excellent! You passed the milestone.' : 'Failed. A customized remediation path has been generated.'}
                        </span>
                      </div>

                      {/* Question review detail lists */}
                      <div className="space-y-6">
                        <h4 className="text-xs uppercase font-bold text-gray-400 tracking-wider">Question Review</h4>
                        {quizResult.details.map((item: any, idx: number) => (
                          <div key={item.questionId} className={`p-4 rounded-xl border ${item.isCorrect ? 'border-green-500/20 bg-green-950/10' : 'border-red-500/20 bg-red-950/10'}`}>
                            <div className="flex justify-between text-[10px] text-gray-500 font-bold mb-2">
                              <span>QUESTION {idx + 1} • {item.subtopic}</span>
                              <span className={item.isCorrect ? 'text-green-400' : 'text-red-400'}>
                                {item.isCorrect ? 'CORRECT' : 'INCORRECT'}
                              </span>
                            </div>
                            <p className="text-sm font-semibold text-white mb-3">{item.questionText}</p>
                            
                            <div className="space-y-2 mb-4">
                              {item.options.map((opt: string, optIdx: number) => {
                                const isSelected = item.chosenIndex === optIdx;
                                const isCorrectOpt = item.correctIndex === optIdx;
                                return (
                                  <div
                                    key={optIdx}
                                    className={`p-2.5 rounded-lg text-xs border ${
                                      isCorrectOpt
                                        ? 'bg-green-900/30 border-green-500 text-green-300 font-medium'
                                        : isSelected
                                        ? 'bg-red-900/30 border-red-500 text-red-300'
                                        : 'bg-gray-900/40 border-gray-800 text-gray-400'
                                    }`}
                                  >
                                    {opt}
                                  </div>
                                );
                              })}
                            </div>
                            
                            <div className="text-xs text-gray-400 border-t border-gray-800/60 pt-2 leading-relaxed">
                              <strong>Explanation:</strong> {item.explanation}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-end pt-4">
                        <button
                          onClick={() => {
                            setQuizMode(false);
                            setQuizResult(null);
                          }}
                          className="rounded-lg border border-gray-800 bg-gray-900/60 px-6 py-2.5 text-sm font-semibold text-gray-300 hover:text-white hover:border-gray-700 transition-all"
                        >
                          Close Review
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* Active Quiz Taker questions view */
                    <div className="space-y-6">
                      {/* Quiz progress header */}
                      {activeTopic.quizzes.length > 0 && (
                        (() => {
                          const quiz = activeTopic.quizzes[0];
                          const total = quiz.questions.length;
                          const currentQuestion = quiz.questions[currentQuestionIdx];
                          const options = JSON.parse(currentQuestion.options) as string[];

                          return (
                            <>
                              <div className="flex justify-between items-center text-xs text-gray-500 font-bold border-b border-gray-900 pb-3">
                                <span>Concept Check: {activeTopic.title}</span>
                                <span>QUESTION {currentQuestionIdx + 1} OF {total}</span>
                              </div>

                              <div>
                                <span className="text-[10px] uppercase font-bold text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded-full mb-3 inline-block">
                                  Topic: {currentQuestion.subtopic}
                                </span>
                                <h3 className="text-lg font-bold text-white leading-relaxed mt-1">
                                  {currentQuestion.questionText}
                                </h3>
                              </div>

                              {/* MCQ options list */}
                              <div className="space-y-3 pt-4">
                                {options.map((option, idx) => {
                                  const isSelected = selectedAnswers[currentQuestion.id] === idx;
                                  return (
                                    <button
                                      key={idx}
                                      onClick={() => handleOptionSelect(currentQuestion.id, idx)}
                                      className={`w-full text-left p-4 rounded-xl border text-xs md:text-sm transition-all focus:outline-none ${
                                        isSelected
                                          ? 'border-blue-500 bg-blue-900/20 text-blue-300 ring-1 ring-blue-500/30'
                                          : 'border-gray-800 bg-gray-900/40 text-gray-400 hover:border-gray-700 hover:text-white'
                                      }`}
                                    >
                                      {option}
                                    </button>
                                  );
                                })}
                              </div>

                              {quizError && (
                                <div className="text-xs text-red-400 font-semibold flex items-center gap-1.5">
                                  <AlertTriangle className="h-4 w-4" /> {quizError}
                                </div>
                              )}

                              {/* Footer navigation */}
                              <div className="flex justify-between items-center pt-6 border-t border-gray-900 mt-8">
                                <button
                                  onClick={() => setCurrentQuestionIdx(currentQuestionIdx - 1)}
                                  disabled={currentQuestionIdx === 0}
                                  className="rounded-lg border border-gray-800 bg-gray-900/60 px-4 py-2 text-xs font-semibold text-gray-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none"
                                >
                                  Previous
                                </button>

                                {currentQuestionIdx === total - 1 ? (
                                  <button
                                    onClick={submitQuiz}
                                    disabled={submittingQuiz}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-6 py-2.5 text-xs font-semibold text-white shadow-md disabled:opacity-50"
                                  >
                                    {submittingQuiz ? (
                                      <>
                                        <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        <span>Grading...</span>
                                      </>
                                    ) : (
                                      <>Submit Answers</>
                                    )}
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => {
                                      if (selectedAnswers[currentQuestion.id] === undefined) {
                                        setQuizError('Please select an option before proceeding.');
                                        return;
                                      }
                                      setQuizError('');
                                      setCurrentQuestionIdx(currentQuestionIdx + 1);
                                    }}
                                    className="rounded-lg bg-gray-900 border border-gray-800 px-5 py-2 text-xs font-semibold text-white hover:border-gray-700"
                                  >
                                    Next Question
                                  </button>
                                )}
                              </div>
                            </>
                          );
                        })()
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-16 text-gray-500">
              No topic selected
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
