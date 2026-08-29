export const CATEGORIES = [
  { id: 'Classroom', label: 'Classroom', icon: 'BookOpen', color: 'blue' },
  { id: 'Laboratory', label: 'Laboratory', icon: 'FlaskConical', color: 'purple' },
  { id: 'Wi-Fi / Internet', label: 'Wi-Fi / Internet', icon: 'Wifi', color: 'indigo' },
  { id: 'Hostel', label: 'Hostel', icon: 'Home', color: 'amber' },
  { id: 'Library', label: 'Library', icon: 'Library', color: 'emerald' },
  { id: 'Infrastructure', label: 'Infrastructure', icon: 'Building2', color: 'cyan' },
  { id: 'Electrical', label: 'Electrical', icon: 'Zap', color: 'yellow' },
  { id: 'Cleanliness', label: 'Cleanliness', icon: 'Sparkles', color: 'teal' },
  { id: 'Transport', label: 'Transport', icon: 'Bus', color: 'orange' },
  { id: 'Security', label: 'Security', icon: 'ShieldAlert', color: 'red' },
  { id: 'Canteen', label: 'Canteen', icon: 'UtensilsCrossed', color: 'rose' },
  { id: 'Other', label: 'Other', icon: 'HelpCircle', color: 'slate' },
];

export const PRIORITIES = [
  { id: 'Low', label: 'Low', badgeClass: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700' },
  { id: 'Medium', label: 'Medium', badgeClass: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800' },
  { id: 'High', label: 'High', badgeClass: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800' },
  { id: 'Critical', label: 'Critical', badgeClass: 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse-subtle dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800' },
];

export const STATUSES = [
  { id: 'Submitted', label: 'Submitted', step: 1, color: 'slate', badgeClass: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700' },
  { id: 'Under Review', label: 'Under Review', step: 2, color: 'amber', badgeClass: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800' },
  { id: 'Assigned', label: 'Assigned', step: 3, color: 'indigo', badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800' },
  { id: 'In Progress', label: 'In Progress', step: 4, color: 'blue', badgeClass: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800' },
  { id: 'Resolved', label: 'Resolved', step: 5, color: 'emerald', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800' },
  { id: 'Closed', label: 'Closed', step: 6, color: 'gray', badgeClass: 'bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700' },
];

export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const d = new Date(dateString);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatRelativeTime = (dateString) => {
  if (!dateString) return '';
  const now = new Date();
  const date = new Date(dateString);
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return 'just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  return formatDate(dateString);
};
