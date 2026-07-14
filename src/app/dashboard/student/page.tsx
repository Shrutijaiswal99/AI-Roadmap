'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Brain, LogOut, Trash2, BookOpen, Clock, AlertTriangle, Sparkles, Terminal, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';

interface Roadmap {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  duration: string;
  createdAt: string;
  topics: Array<{
    id: string;
    status: string;
    remediations: Array<{
      id: string;
      isCompleted: boolean;
    }>;
  }>;
}

function StudentDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [topicQuery, setTopicQuery] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Fetch session and roadmaps
  useEffect(() => {
    fetchSessionAndRoadmaps();
  }, []);

  // Check for auto-generation from query params
  useEffect(() => {
    const autoGen = searchParams.get('generate');
    if (autoGen && !loading && roadmaps.length === 0 && !generating) {
      handleGenerate(autoGen);
      // Remove query param from URL without page reload
      router.replace('/dashboard/student');
    }
  }, [searchParams, loading, roadmaps]);

  const fetchSessionAndRoadmaps = async () => {
    try {
      // 1. Fetch User Profile
      const meRes = await fetch('/api/auth/me');
      const meData = await meRes.json();
      if (!meData.user) {
        router.push('/login');
        return;
      }
      setUser(meData.user);

      // 2. Fetch Roadmaps
      const roadmapsRes = await fetch('/api/roadmaps');
      const roadmapsData = await roadmapsRes.json();
      if (roadmapsData.roadmaps) {
        setRoadmaps(roadmapsData.roadmaps);
      }
    } catch (err) {
      console.error('Failed to load dashboard data', err);
      setError('Failed to load data. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async (query: string) => {
    if (!query.trim()) return;
    setError('');
    setSuccessMsg('');
    setGenerating(true);

    try {
      const res = await fetch('/api/roadmaps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topicQuery: query }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate roadmap');
      }

      setSuccessMsg(`"${data.roadmap.title}" created successfully!`);
      setTopicQuery('');
      // Reload roadmaps list
      const roadmapsRes = await fetch('/api/roadmaps');
      const roadmapsData = await roadmapsRes.json();
      if (roadmapsData.roadmaps) {
        setRoadmaps(roadmapsData.roadmaps);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this learning roadmap? All quiz progress will be lost.')) return;

    try {
      const res = await fetch(`/api/roadmaps/${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setRoadmaps(roadmaps.filter((r) => r.id !== id));
      } else {
        const data = await res.json();
        throw new Error(data.error || 'Failed to delete');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  };

  const calculateProgress = (roadmap: Roadmap) => {
    const total = roadmap.topics.length;
    if (total === 0) return 0;
    const completed = roadmap.topics.filter((t) => t.status === 'COMPLETED').length;
    return Math.round((completed / total) * 100);
  };

  const hasActiveRemediation = (roadmap: Roadmap) => {
    return roadmap.topics.some((t) => t.status === 'REVISION');
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[500px]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm text-gray-400">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      {/* Dashboard Top Header */}
      <header className="border-b border-gray-900 bg-gray-950/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Brain className="h-6 w-6 text-blue-500" />
            <h1 className="text-lg font-bold text-white tracking-tight">
              NeuroPath <span className="gradient-text">AI</span> Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <span className="block text-sm font-semibold text-white">{user?.name}</span>
              <span className="block text-[10px] uppercase font-bold text-blue-400">Student</span>
            </div>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-800 bg-gray-900/60 px-3.5 py-2 text-sm font-medium text-gray-300 hover:text-white hover:border-gray-700 transition-all focus:outline-none"
              aria-label="Sign Out"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main content body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Onboarding / Prompt Engine */}
        <div className="glass-panel p-6 rounded-2xl border border-gray-800 mb-8 relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-blue-400" /> What do you want to learn today?
            </h2>
            <p className="text-xs text-gray-400 mt-1 max-w-2xl">
              Type any career title, technology, library, or programming concept. Our Adaptive AI Engine will design a structured 3-milestone curriculum complete with lessons, practice questions, and responsive tracking.
            </p>

            <form 
              onSubmit={(e) => { e.preventDefault(); handleGenerate(topicQuery); }} 
              className="mt-6 flex flex-col sm:flex-row gap-2 relative rounded-xl border border-gray-800 bg-gray-950 p-1.5 focus-within:border-blue-500/40 transition-all duration-300"
            >
              <div className="pl-3 flex items-center pointer-events-none text-gray-500">
                <Terminal className="h-4 w-4" />
              </div>
              <input
                type="text"
                required
                disabled={generating}
                value={topicQuery}
                onChange={(e) => setTopicQuery(e.target.value)}
                className="block w-full py-2.5 px-2 border-0 bg-transparent text-white placeholder-gray-500 focus:outline-none text-sm disabled:opacity-50"
                placeholder="e.g., Rust Systems Architect, Kubernetes Deployment, React Server Components..."
              />
              <button
                type="submit"
                disabled={generating}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-all disabled:opacity-50 shrink-0"
              >
                {generating ? (
                  <>
                    <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <span>Generate Path</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {error && (
          <div className="rounded-lg bg-red-950/50 border border-red-500/30 p-4 text-sm text-red-300 flex items-center gap-3 mb-6">
            <AlertTriangle className="h-5 w-5 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="rounded-lg bg-green-950/40 border border-green-500/30 p-4 text-sm text-green-300 flex items-center gap-3 mb-6">
            <CheckCircle2 className="h-5 w-5 text-green-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Learning Paths List */}
        <div>
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
            Your Active Learning Paths ({roadmaps.length})
          </h3>

          {roadmaps.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-gray-800 rounded-2xl bg-gray-950/20 glass-panel">
              <Brain className="h-12 w-12 text-gray-600 mx-auto mb-4" />
              <h4 className="text-base font-bold text-white">No active roadmaps</h4>
              <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
                Use the AI search engine above to input a skill or job description and launch your first adaptive curriculum.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {roadmaps.map((roadmap) => {
                const progress = calculateProgress(roadmap);
                const isRemediationActive = hasActiveRemediation(roadmap);
                
                return (
                  <div
                    key={roadmap.id}
                    onClick={() => router.push(`/roadmap/${roadmap.id}`)}
                    className="glass-panel p-6 rounded-xl border border-gray-800 hover:border-gray-700 cursor-pointer transition-all hover:scale-[1.01] flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-4">
                        <h4 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors leading-tight">
                          {roadmap.title}
                        </h4>
                        <button
                          onClick={(e) => handleDelete(roadmap.id, e)}
                          className="p-1.5 rounded-lg border border-gray-800 text-gray-500 hover:text-red-400 hover:border-red-500/30 transition-all focus:outline-none"
                          aria-label={`Delete ${roadmap.title} roadmap`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      
                      <p className="text-xs text-gray-400 mt-2 line-clamp-2">
                        {roadmap.description}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <span className="inline-flex items-center gap-1 text-[10px] bg-gray-900 border border-gray-800 text-gray-400 px-2 py-0.5 rounded-md">
                          <Clock className="h-3 w-3" /> {roadmap.duration}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] bg-gray-900 border border-gray-800 text-gray-400 px-2 py-0.5 rounded-md capitalize">
                          <BookOpen className="h-3 w-3" /> {roadmap.difficulty}
                        </span>
                        {isRemediationActive && (
                          <span className="inline-flex items-center gap-1 text-[10px] bg-orange-950/60 border border-orange-500/30 text-orange-400 px-2 py-0.5 rounded-md font-semibold animate-pulse">
                            <AlertCircle className="h-3 w-3" /> Remediation Active
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Progress Bar & Buttons */}
                    <div className="mt-6 pt-4 border-t border-gray-900">
                      <div className="flex justify-between items-center text-xs text-gray-400 mb-2">
                        <span>Curriculum Progress</span>
                        <span className="font-bold text-white">{progress}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-gray-900 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isRemediationActive ? 'bg-orange-500' : 'bg-blue-600'
                          }`}
                          style={{ width: `${progress}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function StudentDashboard() {
  return (
    <Suspense fallback={
      <div className="flex-1 flex items-center justify-center min-h-[500px]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm text-gray-400">Loading student dashboard...</span>
        </div>
      </div>
    }>
      <StudentDashboardContent />
    </Suspense>
  );
}
