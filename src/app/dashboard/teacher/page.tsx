'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Brain, LogOut, Users, BookOpen, BarChart3, AlertCircle, RefreshCw, CheckCircle2, XCircle } from 'lucide-react';

interface Metrics {
  totalStudents: number;
  totalRoadmaps: number;
  avgScore: number;
}

interface FailingSubtopic {
  subtopic: string;
  count: number;
}

interface RemediationLog {
  id: string;
  title: string;
  description: string;
  isCompleted: boolean;
  createdAt: string;
  studentName: string;
  studentEmail: string;
  roadmapTitle: string;
  topicTitle: string;
}

interface StudentSummary {
  id: string;
  name: string;
  email: string;
  roadmapCount: number;
  progressPercent: number;
}

export default function TeacherDashboard() {
  const router = useRouter();
  const [metrics, setMetrics] = useState<Metrics>({ totalStudents: 0, totalRoadmaps: 0, avgScore: 0 });
  const [failingSubtopics, setFailingSubtopics] = useState<FailingSubtopic[]>([]);
  const [remediationLogs, setRemediationLogs] = useState<RemediationLog[]>([]);
  const [studentSummary, setStudentSummary] = useState<StudentSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnalytics = async () => {
    try {
      const res = await fetch('/api/teacher/analytics');
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load analytics');
      }

      setMetrics(data.metrics);
      setFailingSubtopics(data.commonFailingSubtopics || []);
      setRemediationLogs(data.remediationLogs || []);
      setStudentSummary(data.studentSummary || []);
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[500px]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm text-gray-400">Loading analytics dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      {/* Top Header */}
      <header className="border-b border-gray-900 bg-gray-950/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Brain className="h-6 w-6 text-blue-500" />
            <h1 className="text-lg font-bold text-white tracking-tight">
              NeuroPath <span className="gradient-text">AI</span> Educator Cockpit
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <span className="block text-sm font-semibold text-white">Dr. Eleanor Vance</span>
              <span className="block text-[10px] uppercase font-bold text-blue-400">Educator</span>
            </div>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-800 bg-gray-900/60 px-3.5 py-2 text-sm font-medium text-gray-300 hover:text-white hover:border-gray-700 transition-all focus:outline-none"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Content wrapper */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Dashboard Title & Refresh */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-white">Class Cohort Analytics</h2>
            <p className="text-xs text-gray-400">Monitor learning progression, concept blockers, and active remediation nodes</p>
          </div>
          <button
            onClick={() => { setLoading(true); fetchAnalytics(); }}
            className="p-2 rounded-lg border border-gray-800 text-gray-400 hover:text-white hover:border-gray-700 transition-all flex items-center gap-1.5 text-xs focus:outline-none"
            aria-label="Refresh telemetry data"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh Data
          </button>
        </div>

        {error && (
          <div className="rounded-lg bg-red-950/50 border border-red-500/30 p-4 text-sm text-red-300 flex items-center gap-3 mb-8">
            <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 1. Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div className="glass-panel p-6 rounded-xl border border-gray-800 flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/20">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <span className="block text-xs font-semibold text-gray-400 uppercase">Active Students</span>
              <span className="text-2xl font-bold text-white mt-1 block">{metrics.totalStudents}</span>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-xl border border-gray-800 flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/20">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <span className="block text-xs font-semibold text-gray-400 uppercase">Roadmaps Generated</span>
              <span className="text-2xl font-bold text-white mt-1 block">{metrics.totalRoadmaps}</span>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-xl border border-gray-800 flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <BarChart3 className="h-6 w-6" />
            </div>
            <div>
              <span className="block text-xs font-semibold text-gray-400 uppercase">Average Quiz Score</span>
              <span className="text-2xl font-bold text-white mt-1 block">{metrics.avgScore}%</span>
            </div>
          </div>
        </div>

        {/* 2. Middle Row: Student list & Learning Gaps */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          
          {/* Student list */}
          <div className="glass-panel p-6 rounded-xl border border-gray-800 lg:col-span-2">
            <h3 className="text-base font-bold text-white mb-4">Student Enrollment & Progress</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-gray-900 text-gray-400">
                    <th className="py-3 font-semibold">Name</th>
                    <th className="py-3 font-semibold">Email</th>
                    <th className="py-3 font-semibold text-center">Paths</th>
                    <th className="py-3 font-semibold text-right">Average Progress</th>
                  </tr>
                </thead>
                <tbody>
                  {studentSummary.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-gray-500">No students registered yet</td>
                    </tr>
                  ) : (
                    studentSummary.map((student) => (
                      <tr key={student.id} className="border-b border-gray-900/40 hover:bg-gray-900/10">
                        <td className="py-3 font-medium text-white">{student.name}</td>
                        <td className="py-3 text-gray-400">{student.email}</td>
                        <td className="py-3 text-center text-white">{student.roadmapCount}</td>
                        <td className="py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <span className="font-bold text-white">{student.progressPercent}%</span>
                            <div className="w-16 h-1 bg-gray-900 rounded-full overflow-hidden inline-block">
                              <div className="h-full bg-blue-600 rounded-full" style={{ width: `${student.progressPercent}%` }}></div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Learning gaps bottleneck */}
          <div className="glass-panel p-6 rounded-xl border border-gray-800">
            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-orange-400" /> Learning Bottlenecks
            </h3>
            <p className="text-xs text-gray-400 mb-4">Subtopics with the highest failure rates on quiz submissions</p>
            
            {failingSubtopics.length === 0 ? (
              <div className="text-center py-12 text-gray-500 text-xs">No concepts currently flagged as bottlenecks</div>
            ) : (
              <div className="space-y-4">
                {failingSubtopics.map((item, idx) => (
                  <div key={idx} className="flex flex-col gap-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-white">{item.subtopic}</span>
                      <span className="text-orange-400 font-bold bg-orange-500/10 px-2 py-0.5 rounded-full">{item.count} errors</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-900 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-orange-600 to-amber-500 rounded-full"
                        style={{ width: `${Math.min(item.count * 15, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 3. Bottom Row: Active Remediation Log */}
        <div className="glass-panel p-6 rounded-xl border border-gray-800">
          <h3 className="text-base font-bold text-white mb-4">AI Remediation Log</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-900 text-gray-400">
                  <th className="py-3 font-semibold">Student</th>
                  <th className="py-3 font-semibold">Roadmap</th>
                  <th className="py-3 font-semibold">Failed Concept</th>
                  <th className="py-3 font-semibold">Adaptive Path Generated</th>
                  <th className="py-3 font-semibold">Date Triggered</th>
                  <th className="py-3 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {remediationLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-500">No remediation loops recorded yet</td>
                  </tr>
                ) : (
                  remediationLogs.map((log) => (
                    <tr key={log.id} className="border-b border-gray-900/40 hover:bg-gray-900/10">
                      <td className="py-3">
                        <span className="block font-medium text-white">{log.studentName}</span>
                        <span className="block text-[10px] text-gray-500">{log.studentEmail}</span>
                      </td>
                      <td className="py-3 text-gray-400">{log.roadmapTitle}</td>
                      <td className="py-3 font-medium text-white">{log.topicTitle}</td>
                      <td className="py-3 text-xs text-orange-400 font-semibold">{log.title}</td>
                      <td className="py-3 text-gray-500">{new Date(log.createdAt).toLocaleDateString()}</td>
                      <td className="py-3 text-right">
                        {log.isCompleted ? (
                          <span className="inline-flex items-center gap-1 text-[10px] bg-green-500/10 border border-green-500/20 text-green-400 px-2 py-0.5 rounded-full font-semibold">
                            <CheckCircle2 className="h-3 w-3" /> Resolved
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] bg-orange-500/10 border border-orange-500/20 text-orange-400 px-2 py-0.5 rounded-full font-semibold">
                            <XCircle className="h-3 w-3 animate-pulse" /> Active Blocker
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </main>
    </div>
  );
}
