import React from 'react';
import { PRIORITIES, STATUSES } from '../../utils/constants';

export const StatusBadge = ({ status }) => {
  const statusConfig = STATUSES.find((s) => s.id === status) || {
    label: status,
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusConfig.badgeClass}`}
    >
      <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-current opacity-80" />
      {statusConfig.label}
    </span>
  );
};

export const PriorityBadge = ({ priority }) => {
  const priorityConfig = PRIORITIES.find((p) => p.id === priority) || {
    label: priority,
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${priorityConfig.badgeClass}`}
    >
      {priority === 'Critical' && (
        <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-rose-500 animate-ping" />
      )}
      {priorityConfig.label}
    </span>
  );
};

export const CategoryBadge = ({ category }) => {
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-brand-50 text-brand-700 border border-brand-200/60 dark:bg-brand-950/40 dark:text-brand-300 dark:border-brand-800/60">
      {category}
    </span>
  );
};
