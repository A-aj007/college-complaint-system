import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  CheckSquare,
  Clock,
  Zap,
  CheckCircle2,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  MapPin,
  Calendar,
  Loader2,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { dashboardService } from '../../services/dashboardService';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { formatDate, formatRelativeTime } from '../../utils/constants';

export const StaffDashboard = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setIsLoading(true);
    try {
      const res = await dashboardService.getStaffDashboard();
      setData(res);
    } catch (e) {
      setError('Failed to load staff dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const stats = data?.stats || {
    totalAssigned: 0,
    assignedPending: 0,
    inProgress: 0,
    resolvedByMe: 0,
    criticalAssigned: 0,
    activeQueue: 0,
  };

  return (
    <div className="space-y-8">
      {/* Staff Greeting Banner */}
      <div className="relative overflow-hidden p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white shadow-xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-blue-200 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Maintenance Staff Workspace</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome, {user?.name} 🛠️
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-lg">
              Department: <span className="font-bold text-white">{user?.department?.name || 'General Maintenance'}</span>. Review tickets, diagnose issues, and submit resolution summaries.
            </p>
          </div>

          <Button
            onClick={() => navigate('/complaints')}
            size="sm"
            className="bg-white text-blue-900 hover:bg-slate-100 shrink-0 font-bold"
          >
            View Assigned Queue ({stats.activeQueue})
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Assigned to You"
          value={stats.totalAssigned}
          subtitle="All tickets received"
          icon={CheckSquare}
          color="brand"
          onClick={() => navigate('/complaints')}
        />
        <StatCard
          title="Active Queue"
          value={stats.activeQueue}
          subtitle="Pending & In Progress"
          icon={Zap}
          color="amber"
          onClick={() => navigate('/complaints?status=In Progress')}
        />
        <StatCard
          title="Critical Tasks"
          value={stats.criticalAssigned}
          subtitle="Urgent campus issues"
          icon={ShieldAlert}
          color="rose"
          onClick={() => navigate('/complaints?priority=Critical')}
        />
        <StatCard
          title="Resolved by You"
          value={stats.resolvedByMe}
          subtitle="Completed maintenance jobs"
          icon={CheckCircle2}
          color="emerald"
          onClick={() => navigate('/complaints?status=Resolved')}
        />
      </div>

      {/* Assigned Complaints Feed */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Active Assigned Tasks
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Complaints directly routed to your attention
            </p>
          </div>

          <Link
            to="/complaints"
            className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700 dark:text-brand-400"
          >
            <span>Full Task Queue</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center p-16 text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin text-brand-600 mb-2" />
            <span className="text-xs">Loading tasks...</span>
          </div>
        ) : data?.recentAssignedComplaints?.length === 0 ? (
          <div className="glass-card p-10 rounded-3xl text-center border border-dashed border-slate-200 dark:border-slate-800">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              Your queue is clear!
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              No pending assigned complaints at the moment.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data?.recentAssignedComplaints?.map((c) => (
              <div
                key={c._id}
                onClick={() => navigate(`/complaints/${c.complaintId || c._id}`)}
                className="glass-card p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 hover:border-brand-400 dark:hover:border-brand-600 transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400">
                        {c.complaintId}
                      </span>
                      <PriorityBadge priority={c.priority} />
                    </div>
                    <StatusBadge status={c.status} />
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1 mb-1">
                    {c.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">
                    {c.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    <span className="truncate max-w-[160px]">{c.location}</span>
                  </span>
                  <span className="font-bold text-brand-600 dark:text-brand-400 hover:underline">
                    Work on Issue →
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Unassigned Department Queue (if available) */}
      {data?.departmentUnassigned?.length > 0 && (
        <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Unassigned in Your Department ({data.departmentUnassigned.length})
            </h3>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {data.departmentUnassigned.map((c) => (
              <div
                key={c._id}
                onClick={() => navigate(`/complaints/${c.complaintId || c._id}`)}
                className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 px-2 rounded-xl cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400">
                    {c.complaintId}
                  </span>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-1">
                    {c.title}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={c.status} />
                  <span className="text-xs font-bold text-brand-600 hover:underline">
                    View & Claim →
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
