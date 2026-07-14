'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Brain, Terminal, ArrowRight, Shield, Award, Sparkles, BookOpen, Layers } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const [topicQuery, setTopicQuery] = useState('');
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  // Check if user has active session
  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setUser({ name: data.user.name, role: data.user.role });
        }
      })
      .catch((err) => console.error('Session check failed', err))
      .finally(() => setCheckingSession(false));
  }, []);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicQuery.trim()) return;

    if (user) {
      // User logged in - route to student dashboard with query
      router.push(`/dashboard/student?generate=${encodeURIComponent(topicQuery)}`);
    } else {
      // Redirect to register, keeping query as parameter
      router.push(`/register?topicQuery=${encodeURIComponent(topicQuery)}`);
    }
  };

  const handleTrackSelect = (trackName: string) => {
    if (user) {
      router.push(`/dashboard/student?generate=${encodeURIComponent(trackName)}`);
    } else {
      router.push(`/register?topicQuery=${encodeURIComponent(trackName)}`);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      {/* Top Header Navigation */}
      <header className="border-b border-gray-900 bg-gray-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Brain className="h-6 w-6 text-blue-500 animate-pulse" />
            <h1 className="text-xl font-bold text-white tracking-tight">
              NeuroPath <span className="gradient-text">AI</span>
            </h1>
          </div>

          <nav className="flex items-center gap-4">
            {checkingSession ? (
              <div className="h-8 w-20 bg-gray-900 animate-pulse rounded-lg"></div>
            ) : user ? (
              <Link
                href={user.role === 'TEACHER' ? '/dashboard/teacher' : '/dashboard/student'}
                className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-all focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-semibold text-gray-300 hover:text-white transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-all focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  Register
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Interactive Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-center py-12 md:py-20">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400 mb-6 border border-blue-500/20">
            <Sparkles className="h-3.5 w-3.5" /> Adaptive Learning Engine v2.0
          </div>
          <h2 className="text-4xl md:text-6xl font-black text-white tracking-tight leading-tight">
            Forge Your Path. <br />Master Any Skill with <span className="gradient-text">Adaptive AI</span>
          </h2>
          <p className="mt-4 text-base md:text-lg text-gray-400 leading-relaxed">
            Input any target career, framework, or technology. Our system generates a tailored curriculum, assesses your knowledge limits, and adapts the roadmap in real-time to fix your weak areas.
          </p>
        </div>

        {/* Input prompt interface */}
        <div className="max-w-2xl w-full mx-auto mb-16">
          <form onSubmit={handleGenerate} className="relative rounded-xl border border-gray-800 bg-gray-950/80 p-2 shadow-2xl glass-panel flex items-center gap-2 group focus-within:border-blue-500/50 transition-all duration-300">
            <div className="pl-3 flex items-center pointer-events-none text-gray-500">
              <Terminal className="h-5 w-5 group-focus-within:text-blue-400 transition-colors" />
            </div>
            <input
              type="text"
              required
              value={topicQuery}
              onChange={(e) => setTopicQuery(e.target.value)}
              className="block w-full py-3 px-2 border-0 bg-transparent text-white placeholder-gray-500 focus:outline-none focus:ring-0 text-sm md:text-base"
              placeholder="e.g., Rust Systems Developer, Web3 Smart Contract Auditor..."
              aria-label="Enter target skill or career to master"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 md:px-6 py-2.5 md:py-3 text-sm font-semibold text-white transition-all shadow-md active:scale-95 shrink-0"
            >
              <span>Generate</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Preset Baselines */}
        <div className="max-w-4xl w-full mx-auto">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider text-center mb-6">
            Or launch a curated baseline pathway
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Front-End Developer */}
            <button
              onClick={() => handleTrackSelect('Frontend Web Developer')}
              className="glass-panel text-left p-6 rounded-xl border border-gray-800 hover:border-blue-500/40 hover:scale-[1.01] transition-all duration-300 flex flex-col justify-between group focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-400">
                    <BookOpen className="h-5 w-5" />
                  </span>
                  <span className="text-[10px] uppercase font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full">
                    Beginner
                  </span>
                </div>
                <h4 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">
                  Frontend Web Developer
                </h4>
                <p className="mt-2 text-sm text-gray-400 line-clamp-2">
                  HTML/CSS layouts, flexbox structures, asynchronous event APIs, and state management frameworks.
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between text-xs text-gray-500 border-t border-gray-900 pt-4">
                <span>12 Weeks • 2 Milestones</span>
                <span className="text-cyan-400 font-semibold group-hover:translate-x-1 transition-transform flex items-center gap-1">
                  Launch <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </button>

            {/* Python ML */}
            <button
              onClick={() => handleTrackSelect('Python & Machine Learning')}
              className="glass-panel text-left p-6 rounded-xl border border-gray-800 hover:border-purple-500/40 hover:scale-[1.01] transition-all duration-300 flex flex-col justify-between group focus:outline-none focus:ring-2 focus:ring-purple-400"
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10 text-purple-400">
                    <Layers className="h-5 w-5" />
                  </span>
                  <span className="text-[10px] uppercase font-bold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-full">
                    Intermediate
                  </span>
                </div>
                <h4 className="text-lg font-bold text-white group-hover:text-purple-300 transition-colors">
                  Python & Machine Learning
                </h4>
                <p className="mt-2 text-sm text-gray-400 line-clamp-2">
                  Core collections, array indexing with NumPy, mathematical modeling, and training simple models.
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between text-xs text-gray-500 border-t border-gray-900 pt-4">
                <span>16 Weeks • 1 Milestone</span>
                <span className="text-purple-400 font-semibold group-hover:translate-x-1 transition-transform flex items-center gap-1">
                  Launch <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Feature section */}
        <div className="mt-24 grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-5xl mx-auto border-t border-gray-900 pt-16">
          <div className="text-center">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400 mb-3">
              <Shield className="h-5 w-5" />
            </div>
            <h5 className="font-semibold text-white text-sm">Strict Security Control</h5>
            <p className="mt-1 text-xs text-gray-400 px-2">
              All learning endpoints are gated by JWT session hashes with isolated student contexts.
            </p>
          </div>
          <div className="text-center">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500/10 text-orange-400 mb-3">
              <Brain className="h-5 w-5" />
            </div>
            <h5 className="font-semibold text-white text-sm">Adaptive Remediation</h5>
            <p className="mt-1 text-xs text-gray-400 px-2">
              Automated gap analyzer inserts specific remedial study guides and practice quizzes on failure.
            </p>
          </div>
          <div className="text-center">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10 text-purple-400 mb-3">
              <Award className="h-5 w-5" />
            </div>
            <h5 className="font-semibold text-white text-sm">Universal Accessibility</h5>
            <p className="mt-1 text-xs text-gray-400 px-2">
              Dyslexia font models, text zoom scaling, and high contrast settings available on demand.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
