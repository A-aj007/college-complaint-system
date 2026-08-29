import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  ShieldAlert,
  CheckCircle2,
  Users,
  Building,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  Star,
  Activity,
  Layers,
  Zap,
} from 'lucide-react';
import { dashboardService } from '../../services/dashboardService';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { formatDate } from '../../utils/constants';

export const AdminDashboard = () => {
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
      const res = await dashboardService.getAdminDashboard();
      setData(res);
    } catch (e) {
      setError('Failed to load admin analytics');
    } finally {
      setIsLoading(false);
    }
  };

  const stats = data?.stats || {
    totalComplaints: 0,
    pendingComplaints: 0,
    inProgressComplaints: 0,
    resolvedComplaints: 0,
    closedComplaints: 0,
    criticalComplaints: 0,
    totalStudents: 0,
    totalStaff: 0,
    totalDepartments: 0,
    resolutionRate: 0,
  };

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Campus Complaint Analytics & Governance
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time overview of college maintenance operations, department throughput & student satisfaction
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => navigate('/admin/complaints')}
            size="sm"
            icon={FileText}
          >
            Manage All Complaints
          </Button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Complaints"
          value={stats.totalComplaints}
          subtitle={`${stats.totalStudents} Registered Students`}
          icon={Layers}
          color="brand"
          onClick={() => navigate('/admin/complaints')}
        />
        <StatCard
          title="Pending Action"
          value={stats.pendingComplaints}
          subtitle="Awaiting review / assignment"
          icon={Clock}
          color="amber"
          onClick={() => navigate('/admin/complaints?status=Submitted')}
        />
        <StatCard
          title="Critical Issues"
          value={stats.criticalComplaints}
          subtitle="High-priority emergency alerts"
          icon={ShieldAlert}
          color="rose"
          onClick={() => navigate('/admin/complaints?priority=Critical')}
        />
        <StatCard
          title="Resolution Rate"
          value={`${stats.resolutionRate}%`}
          subtitle={`${stats.resolvedComplaints + stats.closedComplaints} Total Solved`}
          icon={CheckCircle2}
          color="emerald"
        />
      </div>

      {/* Second Row: Breakdown Charts & Department Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Breakdown Progress Bars */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Complaints by Category
            </h3>
            <Activity className="w-4 h-4 text-brand-500" />
          </div>

          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {data?.categoryStats?.map((cat) => {
              const maxCount = Math.max(
                ...data.categoryStats.map((c) => c.count),
                1
              );
              const percentage = Math.round((cat.count / (stats.totalComplaints || 1)) * 100);

              return (
                <div key={cat.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-slate-700 dark:text-slate-300">{cat.category}</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {cat.count} <span className="text-[10px] text-slate-400 font-normal">({percentage}%)</span>
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-500 to-indigo-600 transition-all duration-500"
                      style={{ width: `${Math.max((cat.count / maxCount) * 100, 2)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Department Throughput & Workload */}
        <div className="lg:col-span-2 glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Department Operations
            </h3>
            <Link
              to="/admin/departments"
              className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1"
            >
              <span>Manage Departments</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-3 py-2.5 rounded-l-lg">Department</th>
                  <th className="px-3 py-2.5">Total Tickets</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5 rounded-r-lg text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {data?.departmentStats?.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="py-4 text-center text-slate-400">
                      No department data available
                    </td>
                  </tr>
                ) : (
                  data?.departmentStats?.map((dept, i) => (
                    <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-3 py-3 font-bold text-slate-800 dark:text-slate-200">
                        {dept.name}
                      </td>
                      <td className="px-3 py-3 font-mono font-bold text-brand-600 dark:text-brand-400">
                        {dept.count}
                      </td>
                      <td className="px-3 py-3">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                          Active
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <Link
                          to={`/admin/complaints?department=${dept._id}`}
                          className="font-bold text-brand-600 dark:text-brand-400 hover:underline"
                        >
                          View →
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Third Row: Recent Complaints Feed & Recent Feedback */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Complaints */}
        <div className="lg:col-span-2 glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Latest Maintenance Submissions
            </h3>
            <Link
              to="/admin/complaints"
              className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {data?.recentComplaints?.map((c) => (
              <div
                key={c._id}
                onClick={() => navigate(`/complaints/${c.complaintId || c._id}`)}
                className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 px-2 rounded-xl cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400">
                    {c.complaintId}
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-1">
                      {c.title}
                    </h4>
                    <p className="text-[11px] text-slate-400">{c.location}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <PriorityBadge priority={c.priority} />
                  <StatusBadge status={c.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Student Feedback Reviews */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              Student Satisfaction
            </h3>
          </div>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {data?.recentFeedbacks?.length === 0 ? (
              <p className="text-xs text-slate-400 italic text-center py-4">
                No feedback received yet.
              </p>
            ) : (
              data?.recentFeedbacks?.map((f) => (
                <div
                  key={f._id}
                  className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 space-y-1 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {f.studentId?.name || 'Student'}
                    </span>
                    <span className="text-amber-500 font-bold">
                      {'★'.repeat(f.rating)}
                      <span className="text-slate-300 dark:text-slate-700">
                        {'★'.repeat(5 - f.rating)}
                      </span>
                    </span>
                  </div>

                  <p className="text-slate-600 dark:text-slate-300 italic text-[11px]">
                    "{f.comment || 'No comment'}"
                  </p>

                  <p className="text-[10px] text-brand-600 dark:text-brand-400 font-mono pt-1">
                    {f.complaintId?.complaintId}: {f.complaintId?.title}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
