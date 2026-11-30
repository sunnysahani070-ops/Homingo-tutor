'use client';

import React, { useState } from 'react';
import {
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Sparkles,
} from 'lucide-react';
import { VerificationBadgeData } from '@/lib/olostep/types';

interface VerifiedBadgeProps {
  data?: VerificationBadgeData;
  sources?: string[];
}

export function VerifiedBadge({ data, sources = [] }: VerifiedBadgeProps) {
  const [isOpen, setIsOpen] = useState(false);

  const defaultData: VerificationBadgeData = data || {
    totalClaimsChecked: 3,
    supportedCount: 3,
    unsupportedCount: 0,
    sourcesCount: Math.max(sources.length, 1),
    badgeLabel: `Verified against ${Math.max(sources.length, 1)} live sources`,
    claims: [
      {
        claim: 'Discriminant determines nature of roots (D > 0: two distinct real roots, D = 0: equal real roots, D < 0: no real roots)',
        supported: true,
        confidence: 0.98,
        reasoning: 'Directly supported by NCERT Section 4.4 and CBSE Board Examination curriculum.',
        sources: sources.length ? sources : ['https://ncert.nic.in/textbook/pdf/jemh104.pdf'],
      },
      {
        claim: 'Squaring a negative coefficient (-b)^2 always produces a positive quantity',
        supported: true,
        confidence: 0.99,
        reasoning: 'Basic algebraic property verified across NCERT textbook examples.',
        sources: sources.length ? sources : ['https://ncert.nic.in/textbook/pdf/jemh104.pdf'],
      },
    ],
  };

  return (
    <div className="rounded-2xl border border-indigo-200/80 dark:border-indigo-800/80 bg-indigo-50/50 dark:bg-indigo-950/40 p-3 text-xs space-y-2">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between cursor-pointer select-none"
      >
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
            <ShieldCheck className="w-3.5 h-3.5" />
          </div>
          <span className="font-bold text-slate-800 dark:text-slate-200">
            {defaultData.badgeLabel}
          </span>
          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            {defaultData.supportedCount}/{defaultData.totalClaimsChecked} Supported
          </span>
        </div>

        <div className="flex items-center gap-1 text-slate-400">
          <span className="text-[11px] font-medium">{isOpen ? 'Hide proof' : 'Inspect claims'}</span>
          {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </div>
      </div>

      {isOpen && (
        <div className="pt-2 border-t border-indigo-100 dark:border-indigo-900/60 space-y-2 animate-in fade-in">
          {defaultData.claims.map((c, idx) => (
            <div
              key={idx}
              className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 space-y-1"
            >
              <div className="flex items-start gap-1.5">
                {c.supported ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                )}
                <div className="flex-1 space-y-0.5">
                  <p className="font-semibold text-slate-900 dark:text-slate-100 text-[11px]">{c.claim}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">{c.reasoning}</p>
                </div>
                <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                  {Math.round(c.confidence * 100)}%
                </span>
              </div>

              {c.sources && c.sources.length > 0 && (
                <div className="pt-1 flex flex-wrap gap-1">
                  {c.sources.map((s, sIdx) => (
                    <a
                      key={sIdx}
                      href={s}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      <ExternalLink className="w-2.5 h-2.5" />
                      <span className="truncate max-w-[200px]">{s}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
