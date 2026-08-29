import React from 'react';
import {
  CheckCircle2,
  Clock,
  ArrowRight,
  User,
  MessageSquare,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { STATUSES, formatDate, formatRelativeTime } from '../../utils/constants';

export const StatusTimeline = ({ currentStatus, history = [] }) => {
  const currentStepObj = STATUSES.find((s) => s.id === currentStatus) || STATUSES[0];
  const currentStep = currentStepObj.step;

  return (
    <div className="space-y-8">
      {/* 1. Visual Progress Stepper */}
      <div className="glass-card p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-6">
          Lifecycle Progress
        </h4>

        <div className="relative">
          {/* Progress track line */}
          <div className="hidden sm:block absolute top-1/2 left-4 right-4 -translate-y-1/2 h-1 bg-slate-200 dark:bg-slate-800 z-0" />

          {/* Stepper items */}
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-4 relative z-10">
            {STATUSES.map((status, index) => {
              const isPassed = status.step < currentStep;
              const isCurrent = status.step === currentStep;
              const isPending = status.step > currentStep;

              return (
                <div
                  key={status.id}
                  className="flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2"
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-200 ${
                      isPassed
                        ? 'bg-emerald-600 text-white shadow-sm ring-4 ring-emerald-100 dark:ring-emerald-950/40'
                        : isCurrent
                        ? 'bg-brand-600 text-white shadow-glow ring-4 ring-brand-100 dark:ring-brand-950/50 scale-110'
                        : 'bg-white dark:bg-slate-900 text-slate-400 border-2 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {isPassed ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : isCurrent ? (
                      <span className="animate-pulse">{status.step}</span>
                    ) : (
                      <span>{status.step}</span>
                    )}
                  </div>

                  <div>
                    <p
                      className={`text-xs font-bold leading-tight ${
                        isCurrent
                          ? 'text-brand-600 dark:text-brand-400'
                          : isPassed
                          ? 'text-slate-800 dark:text-slate-200'
                          : 'text-slate-400'
                      }`}
                    >
                      {status.label}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {isCurrent ? 'Current' : isPassed ? 'Completed' : 'Pending'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Detailed History Timeline Log */}
      <div className="glass-card p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center justify-between mb-6">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Activity & Audit History
          </h4>
          <span className="text-xs text-slate-400">{history.length} events recorded</span>
        </div>

        <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
          {history.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No timeline entries yet.</p>
          ) : (
            history.map((event, i) => (
              <div key={event._id || i} className="relative group">
                {/* Bullet */}
                <div className="absolute -left-6 top-1.5 w-3.5 h-3.5 rounded-full bg-brand-500 ring-4 ring-white dark:ring-slate-900 group-hover:scale-125 transition-transform" />

                <div className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60">
                  <div className="flex items-start justify-between gap-2 flex-wrap mb-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {event.action}
                    </span>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDate(event.createdAt)}
                    </span>
                  </div>

                  {event.performedBy && (
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 mb-2">
                      <User className="w-3 h-3 text-slate-400" />
                      <span className="font-semibold">{event.performedBy.name}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-200 dark:bg-slate-700 uppercase font-mono">
                        {event.performedBy.role}
                      </span>
                    </div>
                  )}

                  {event.comment && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 leading-relaxed">
                      {event.comment}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
