'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { CleanQuestion } from '@/lib/types';
import { MathView } from '@/components/math/math-view';
import { OlostepLivePanel } from '@/components/olostep/live-panel';
import confetti from 'canvas-confetti';
import { Loader2, ArrowRight, Award, AlertCircle, BookOpen, ExternalLink, ShieldAlert } from 'lucide-react';

interface SourceProofFeedback {
  supportingPassage: string;
  sourceUrl: string;
  sourceTitle?: string;
  isFinished: boolean;
  nextQuestion: any;
  finishData?: any;
}

export default function RetestPage() {
  const router = useRouter();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<CleanQuestion | null>(null);
  const [selectedOption, setSelectedOption] = useState<'A' | 'B' | 'C' | 'D' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [startTime, setStartTime] = useState(Date.now());
  const [sourceProofFeedback, setSourceProofFeedback] = useState<SourceProofFeedback | null>(null);
  const hasInitialized = useRef(false);

  useEffect(() => {
    if (hasInitialized.current) return;
    hasInitialized.current = true;

    async function initRetest() {
      try {
        const sId = localStorage.getItem('homingo_session_id');
        const language = localStorage.getItem('homingo_language') || 'hinglish';

        if (!sId) {
          router.push('/onboard');
          return;
        }

        setSessionId(sId);

        const res = await fetch('/api/retest/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId: sId, language }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to start retest');

        setCurrentQuestion(data.firstQuestion);
        setStartTime(Date.now());
      } catch (err: any) {
        setError(err.message || 'Error generating retest');
      } finally {
        setIsLoading(false);
      }
    }

    initRetest();
  }, [router]);

  const handleSelectOption = (optId: 'A' | 'B' | 'C' | 'D') => {
    if (isSubmitting) return;
    setSelectedOption(optId);
  };

  const handleConfirmAnswer = async () => {
    if (!sessionId || !currentQuestion || !selectedOption || isSubmitting) return;
    setIsSubmitting(true);
    const timeSpent = Math.max(1, Math.round((Date.now() - startTime) / 1000));

    try {
      const res = await fetch('/api/retest/answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          questionId: currentQuestion.id,
          selectedAnswer: selectedOption,
          timeSpentSeconds: timeSpent,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit retest answer');

      // If wrong answer, pause to show the supporting passage and "Read the source" link
      if (!data.wasCorrect && data.supportingPassage && data.sourceUrl) {
        let finishData: any = null;
        if (data.isFinished || !data.nextQuestion) {
          const finishRes = await fetch('/api/retest/finish', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sessionId }),
          });
          finishData = await finishRes.json();
        }

        setSourceProofFeedback({
          supportingPassage: data.supportingPassage,
          sourceUrl: data.sourceUrl,
          sourceTitle: data.sourceTitle,
          isFinished: Boolean(data.isFinished || !data.nextQuestion),
          nextQuestion: data.nextQuestion,
          finishData,
        });
        return;
      }

      if (data.isFinished || !data.nextQuestion) {
        // Retest finished: compute learning gain and generate proof report
        const finishRes = await fetch('/api/retest/finish', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId }),
        });

        const finishData = await finishRes.json();
        if (!finishRes.ok) throw new Error(finishData.error || 'Failed to finalize report');

        // Trigger confetti celebration only on positive learning gain (honest assessment)
        if (finishData.learningGain > 0) {
          try {
            confetti({
              particleCount: 100,
              spread: 70,
              origin: { y: 0.6 },
            });
          } catch {}
        }

        router.push(`/report/${finishData.reportId}?token=${finishData.shareToken}`);
      } else {
        setCurrentQuestion(data.nextQuestion);
        setSelectedOption(null);
        setStartTime(Date.now());
      }
    } catch (err: any) {
      setError(err.message || 'Retest submission error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContinueAfterFeedback = () => {
    if (!sourceProofFeedback) return;
    if (sourceProofFeedback.isFinished && sourceProofFeedback.finishData) {
      const finishData = sourceProofFeedback.finishData;
      if (finishData.learningGain > 0) {
        try {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
          });
        } catch {}
      }
      router.push(`/report/${finishData.reportId}?token=${finishData.shareToken}`);
    } else {
      setCurrentQuestion(sourceProofFeedback.nextQuestion);
      setSelectedOption(null);
      setSourceProofFeedback(null);
      setStartTime(Date.now());
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center space-y-4 py-20 text-center">
        <Loader2 className="w-10 h-10 text-emerald-600 animate-spin mx-auto" />
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">
          Generating Fresh Retest Questions...
        </h2>
        <p className="text-xs text-slate-500 max-w-sm">
          Guaranteeing zero duplicate questions via SHA-256 hash validation to truly prove learning.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 rounded-3xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-rose-600 mx-auto" />
        <h3 className="text-lg font-bold text-rose-900 dark:text-rose-200">Retest Generation Glitch</h3>
        <p className="text-xs text-rose-700 dark:text-rose-300">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 rounded-xl bg-rose-600 text-white font-bold text-xs"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto py-4 sm:py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
          <Award className="w-3.5 h-3.5" />
          Retest Question {currentQuestion?.currentIndex} of {currentQuestion?.totalQuestions}
        </div>
        <span className="text-xs font-medium text-slate-500 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
          {currentQuestion?.concept}
        </span>
      </div>

      <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-emerald-500 transition-all duration-300"
          style={{
            width: `${((currentQuestion?.currentIndex || 1) / (currentQuestion?.totalQuestions || 5)) * 100}%`,
          }}
        />
      </div>

      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <MathView
          content={currentQuestion?.question_text || ''}
          className="text-base sm:text-lg font-bold text-slate-900 dark:text-white"
        />

        <div className="space-y-3">
          {currentQuestion?.options.map((opt) => (
            <button
              key={opt.id}
              data-option-id={opt.id}
              type="button"
              onClick={() => handleSelectOption(opt.id as any)}
              className={`w-full p-4 rounded-2xl text-left border flex items-center gap-3 transition-all ${
                selectedOption === opt.id
                  ? 'bg-emerald-50 dark:bg-emerald-950/70 border-emerald-600 dark:border-emerald-500 ring-2 ring-emerald-500/30'
                  : 'bg-slate-50/50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 hover:border-slate-300'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                  selectedOption === opt.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {opt.id}
              </div>
              <MathView content={opt.text} className="text-sm font-medium text-slate-800 dark:text-slate-200" inline />
            </button>
          ))}
        </div>
      </div>

      {sourceProofFeedback ? (
        <div className="p-6 rounded-3xl bg-amber-50/90 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700/80 shadow-lg space-y-4 animate-in fade-in">
          <div className="flex items-center gap-2 text-amber-800 dark:text-amber-200 font-bold text-sm">
            <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <span>Misconception Detected in Retest</span>
          </div>

          <div className="space-y-1.5 text-xs text-amber-900 dark:text-amber-100">
            <p className="font-semibold text-slate-700 dark:text-slate-300">Supporting Curriculum Passage:</p>
            <blockquote className="pl-3 border-l-2 border-amber-500 italic bg-white/70 dark:bg-slate-900/60 p-2.5 rounded-r-xl">
              <MathView content={sourceProofFeedback.supportingPassage} />
            </blockquote>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <a
              href={sourceProofFeedback.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-400 hover:underline"
            >
              <BookOpen className="w-4 h-4" />
              <span>Read the verified source</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={handleContinueAfterFeedback}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs flex items-center justify-center gap-2 hover:opacity-90 active:scale-95 transition-all shadow-md"
            >
              <span>{sourceProofFeedback.isFinished ? 'View Final Proof Report' : 'Next Question'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleConfirmAnswer}
          disabled={!selectedOption || isSubmitting}
          className="w-full py-4 rounded-2xl font-extrabold text-base bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white shadow-xl shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Calculating Proof of Learning...</span>
            </>
          ) : (
            <>
              <span>Submit Retest Answer</span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      )}

      {/* Floating Olostep Live Activity Feed */}
      <OlostepLivePanel />
    </div>
  );
}
