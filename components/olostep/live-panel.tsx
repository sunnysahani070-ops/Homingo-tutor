'use client';

import React, { useState, useEffect } from 'react';
import {
  Globe,
  ChevronUp,
  ChevronDown,
  Activity,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Database,
  Search,
  FileText,
  Clock,
  Sparkles,
} from 'lucide-react';
import { OlostepTelemetryEvent } from '@/lib/olostep/types';

export function OlostepLivePanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [events, setEvents] = useState<OlostepTelemetryEvent[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchEvents = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/olostep/live-events');
      if (res.ok) {
        const data = await res.json();
        setEvents(data.events || []);
      }
    } catch {
      // Silently catch
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
    if (!autoRefresh) return;
    const interval = setInterval(fetchEvents, 4000);
    return () => clearInterval(interval);
  }, [autoRefresh]);

  const endpointIcons: Record<string, any> = {
    scrapes: FileText,
    searches: Search,
    maps: Globe,
    crawls: Database,
    answers: Sparkles,
    schedules: Clock,
  };

  return (
    <aside
      aria-label="Olostep Live Activity Feed"
      className="fixed bottom-4 right-4 z-40 max-w-md w-full sm:w-96 select-none"
    >
      {/* Header bar / Toggle Button */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between px-4 py-2.5 rounded-2xl bg-slate-900/90 dark:bg-slate-800/95 text-white backdrop-blur-md shadow-2xl border border-indigo-500/30 cursor-pointer hover:border-indigo-400/60 transition-all active:scale-98"
      >
        <div className="flex items-center gap-2.5">
          <div className="relative flex items-center justify-center">
            <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </div>
          <div className="flex items-center gap-1.5 font-bold text-xs tracking-wide">
            <Globe className="w-3.5 h-3.5 text-indigo-400" />
            <span>Olostep Web Grounding Engine</span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-mono text-[10px] border border-indigo-500/30">
            {events.length} calls
          </span>
          {isOpen ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronUp className="w-4 h-4 text-slate-400" />}
        </div>
      </div>

      {/* Expanded Live Telemetry Drawer */}
      {isOpen && (
        <div className="mt-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-4 space-y-3 max-h-[420px] overflow-hidden flex flex-col animate-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
              <Activity className="w-3.5 h-3.5 text-indigo-600" />
              <span>Live API Call Trace</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={fetchEvents}
                disabled={isLoading}
                title="Refresh call log"
                className="p-1 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-indigo-600' : ''}`} />
              </button>
            </div>
          </div>

          {/* Event Stream List */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-1 text-xs">
            {events.length === 0 ? (
              <div className="py-8 text-center text-slate-400 space-y-1">
                <Globe className="w-6 h-6 mx-auto text-slate-300 dark:text-slate-600 animate-pulse" />
                <p className="text-xs">No Olostep calls logged yet.</p>
                <p className="text-[10px] text-slate-400">Scrape, Search, or Map calls will appear here live.</p>
              </div>
            ) : (
              events.map((ev) => {
                const Icon = endpointIcons[ev.endpoint] || Globe;
                return (
                  <div
                    key={ev.id}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-1.5 font-bold font-mono">
                        <Icon className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
                        <span className="uppercase text-indigo-700 dark:text-indigo-300">/v1/{ev.endpoint}</span>
                      </div>

                      <div className="flex items-center gap-1.5 font-mono text-[10px]">
                        <span className="text-slate-500">{ev.latencyMs}ms</span>
                        <span
                          className={`px-1.5 py-0.2 rounded font-bold uppercase text-[9px] ${
                            ev.status === 'SUCCESS'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : ev.status === 'CACHED'
                              ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                          }`}
                        >
                          {ev.status}
                        </span>
                      </div>
                    </div>

                    <div className="text-[11px] font-mono text-slate-700 dark:text-slate-300 truncate" title={ev.input}>
                      <span className="text-slate-400 mr-1">input:</span>
                      {ev.input}
                    </div>

                    {ev.sourceLinks && ev.sourceLinks.length > 0 && (
                      <div className="pt-1 border-t border-slate-200/60 dark:border-slate-700/60 flex flex-wrap gap-1">
                        {ev.sourceLinks.slice(0, 2).map((s, idx) => (
                          <a
                            key={idx}
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline max-w-[160px] truncate"
                          >
                            <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                            <span className="truncate">{s.title || s.url}</span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400 flex items-center justify-between">
            <span>Grounding every lesson in live web sources</span>
            <span className="font-mono text-indigo-600 dark:text-indigo-400">api.olostep.com</span>
          </div>
        </div>
      )}
    </aside>
  );
}
