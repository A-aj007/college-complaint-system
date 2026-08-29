import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  PlusCircle,
  FileText,
  Clock,
  Zap,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { dashboardService } from '../../services/dashboardService';
import { StatCard } from '../../components/common/StatCard';
import { ComplaintCard } from '../../components/complaints/ComplaintCard';
import { Button } from '../../components/common/Button';

export const StudentDashboard = () => {
  const { user } = useAuthStore();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setIsLoading(true);
    try {
      const res = await dashboardService.getStudentDashboard();
      setData(res);
    } catch (e) {
      setError('Failed to load dashboard metrics');
    } finally {
      setIsLoading(false);
    }
  };

  const stats = data?.stats || {
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    closed: 0,
  };

  return (
    <div className="space-y-8">
      {/* Greeting Banner */}
      <div className="relative overflow-hidden p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-brand-900 via-indigo-900 to-slate-900 text-white shadow-xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 bg-brand-500/20 rounded-full blur-3xl" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-brand-200 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Student Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Hello, {user?.name || 'Student'} 👋
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-lg">
              Track maintenance tickets across campus or lodge a new complaint for your classroom, lab, or hostel.
            </p>
          </div>

          <Link
            to="/complaints/create"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-brand-900 font-bold text-xs hover:bg-slate-100 transition-all shadow-lg hover:shadow-glow shrink-0"
          >
            <PlusCircle className="w-4 h-4 text-brand-600" />
            <span>Submit New Complaint</span>
          </Link>
        </div>
      </div>

      {/* KPI StatCards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Submitted"
          value={stats.total}
          subtitle="All complaints logged"
          icon={FileText}
          color="brand"
          onClick={() => navigate('/complaints')}
        />
        <StatCard
          title="Pending Review"
          value={stats.pending}
          subtitle="Awaiting staff assignment"
          icon={Clock}
          color="amber"
          onClick={() => navigate('/complaints?status=Submitted')}
        />
        <StatCard
          title="In Progress"
          value={stats.inProgress}
          subtitle="Currently being resolved"
          icon={Zap}
          color="purple"
          onClick={() => navigate('/complaints?status=In Progress')}
        />
        <StatCard
          title="Resolved"
          value={stats.resolved + stats.closed}
          subtitle="Successfully completed"
          icon={CheckCircle2}
          color="emerald"
          onClick={() => navigate('/complaints?status=Resolved')}
        />
      </div>

      {/* Recent Complaints Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Recent Complaints
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Latest maintenance requests submitted by you
            </p>
          </div>

          <Link
            to="/complaints"
            className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700 dark:text-brand-400 transition-colors"
          >
            <span>View all complaints</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-40 rounded-2xl glass-card animate-pulse bg-slate-200/50 dark:bg-slate-800/50"
              />
            ))}
          </div>
        ) : data?.recentComplaints?.length === 0 ? (
          <div className="glass-card p-10 rounded-2xl text-center border border-dashed border-slate-200 dark:border-slate-800">
            <FileText className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              No complaints filed yet
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
              Have you noticed broken classroom equipment, Wi-Fi issues, or hostel maintenance?
            </p>
            <Button onClick={() => navigate('/complaints/create')} size="sm">
              Lodge Your First Complaint
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data?.recentComplaints?.map((complaint) => (
              <ComplaintCard key={complaint._id} complaint={complaint} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
