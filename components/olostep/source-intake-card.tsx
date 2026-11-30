'use client';

import React, { useState } from 'react';
import {
  Globe,
  Search,
  Link as LinkIcon,
  Sparkles,
  CheckCircle2,
  ExternalLink,
  Loader2,
  BookOpen,
  ShieldCheck,
} from 'lucide-react';
import { GroundedLesson } from '@/lib/olostep/types';

interface SourceIntakeCardProps {
  onLessonGrounded?: (lesson: GroundedLesson) => void;
  currentChapter?: string;
}

export function SourceIntakeCard({ onLessonGrounded, currentChapter }: SourceIntakeCardProps) {
  const [inputVal, setInputVal] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [groundedLesson, setGroundedLesson] = useState<GroundedLesson | null>(null);

  const presets = [
    {
      label: 'NCERT Ch 4: Quadratic Equations',
      val: 'https://ncert.nic.in/textbook/pdf/jemh104.pdf',
    },
    {
      label: 'NCERT Ch 1: Real Numbers',
      val: 'https://ncert.nic.in/textbook/pdf/jemh101.pdf',
    },
    {
      label: 'Live Web: Discriminant Nature of Roots',
      val: 'CBSE Class 10 Discriminant Nature of Roots Proof',
    },
  ];

  const handleGroundSource = async (customInput?: string) => {
    const targetInput = (customInput || inputVal).trim();
    if (!targetInput) return;

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/olostep/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: targetInput }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to ground source with Olostep');

      const lesson: GroundedLesson = data.lesson;
      setGroundedLesson(lesson);

      if (typeof window !== 'undefined') {
        localStorage.setItem('homingo_grounded_source', JSON.stringify(lesson));
      }

      if (onLessonGrounded) {
        onLessonGrounded(lesson);
      }
    } catch (err: any) {
      setError(err.message || 'Grounding error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-indigo-50/70 via-white to-purple-50/50 dark:from-slate-900 dark:via-slate-900/90 dark:to-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/80 shadow-md space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">
            <Globe className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
              <span>Source-Proof Grounding</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                Powered by Olostep
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Paste an NCERT URL or topic to ground the tutor in live web sources
            </p>
          </div>
        </div>

        {groundedLesson && (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[11px] font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Grounded on Live Web</span>
          </div>
        )}
      </div>

      {/* Input row */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleGroundSource()}
            placeholder="Paste syllabus URL or search topic..."
            className="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          />
          <LinkIcon className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3.5" />
        </div>

        <button
          type="button"
          onClick={() => handleGroundSource()}
          disabled={!inputVal.trim() || isLoading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white font-bold text-xs shadow-md shadow-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Scraping with Olostep...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ground Lesson</span>
            </>
          )}
        </button>
      </div>

      {/* Quick Presets */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs">
        <span className="text-[11px] font-semibold text-slate-400 mr-1">Demo presets:</span>
        {presets.map((p, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              setInputVal(p.val);
              handleGroundSource(p.val);
            }}
            disabled={isLoading}
            className="px-2.5 py-1 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-slate-700 dark:text-slate-300 text-[11px] font-medium transition-colors"
          >
            {p.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
          <span>{error}</span>
        </div>
      )}

      {/* Grounded Active Source Banner */}
      {groundedLesson && (
        <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 text-xs space-y-1.5 animate-in fade-in">
          <div className="flex items-center justify-between">
            <span className="font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Source Grounded: {groundedLesson.title}</span>
            </span>
            <a
              href={groundedLesson.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              <span>View Source</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <p className="text-[11px] text-emerald-800 dark:text-emerald-300">
            {groundedLesson.chunks.length} verifiable source chunks parsed. The Socratic tutor will now teach strictly within this material.
          </p>
        </div>
      )}
    </div>
  );
}
