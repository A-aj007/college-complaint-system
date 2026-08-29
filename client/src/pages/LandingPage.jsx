import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  ShieldAlert,
  Zap,
  ArrowRight,
  Sparkles,
  Layers,
  Users,
  Clock,
  MessageSquare,
  Star,
  ChevronRight,
  LogIn,
  UserPlus,
} from 'lucide-react';
import { CATEGORIES } from '../utils/constants';
import { useAuthStore } from '../store/authStore';

export const LandingPage = () => {
  const { isAuthenticated, user } = useAuthStore();
  const navigate = useNavigate();

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'staff') return '/staff/dashboard';
    return '/dashboard';
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 glass-panel bg-white/85 dark:bg-slate-900/85 border-b border-slate-200/80 dark:border-slate-800 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white shadow-glow">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-lg font-black tracking-tight bg-gradient-to-r from-brand-600 to-indigo-600 bg-clip-text text-transparent">
                CampusPulse
              </span>
              <span className="hidden sm:inline-block text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 ml-2 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                Complaint Hub
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                to={getDashboardPath()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-glow transition-all"
              >
                <span>Go to Dashboard ({user?.role})</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-glow transition-all"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Register</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
        {/* Background Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-50 dark:bg-brand-950/60 border border-brand-200/80 dark:border-brand-800/80 text-brand-700 dark:text-brand-300 text-xs font-bold mb-6">
            <Sparkles className="w-3.5 h-3.5 text-brand-500" />
            <span>Smart College Complaint Resolution & Tracking</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 dark:text-white max-w-4xl mx-auto leading-tight sm:leading-none">
            Empowering students with <span className="bg-gradient-to-r from-brand-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">transparent</span> campus governance.
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Submit complaints for classrooms, Wi-Fi, laboratories, and hostels. Track resolution timelines step-by-step with real-time staff assignment and student feedback.
          </p>

          {/* Call to Actions */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/complaints/create"
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-lg hover:shadow-glow transition-all duration-200"
            >
              <span>Submit a Complaint</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all duration-200 shadow-sm"
            >
              <LogIn className="w-4 h-4" />
              <span>Admin & Staff Portal</span>
            </Link>
          </div>

          {/* Quick Demo Credentials Box */}
          <div className="mt-12 max-w-2xl mx-auto glass-card p-5 rounded-2xl border border-brand-200/80 dark:border-brand-900/60 text-left">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                Pre-seeded Demo Test Accounts
              </span>
              <span className="text-[10px] text-slate-400">One-click auto-fill on login</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                <p className="font-bold text-purple-600 dark:text-purple-400">👑 Admin</p>
                <p className="text-slate-600 dark:text-slate-300 font-mono text-[11px] mt-0.5">admin@college.edu</p>
                <p className="text-slate-400 font-mono text-[10px]">Admin@123</p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                <p className="font-bold text-blue-600 dark:text-blue-400">🛠️ Staff (IT / Elect)</p>
                <p className="text-slate-600 dark:text-slate-300 font-mono text-[11px] mt-0.5">staff.it@college.edu</p>
                <p className="text-slate-400 font-mono text-[10px]">Staff@123</p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                <p className="font-bold text-emerald-600 dark:text-emerald-400">🎓 Student</p>
                <p className="text-slate-600 dark:text-slate-300 font-mono text-[11px] mt-0.5">student@college.edu</p>
                <p className="text-slate-400 font-mono text-[10px]">Student@123</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6-Step Workflow Lifecycle */}
      <section className="py-16 bg-white dark:bg-slate-900 border-y border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              End-to-End Complaint Lifecycle
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Clear accountability and transparent status progression from day one.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { step: '1', title: 'Submitted', desc: 'Student lodges issue with photos', icon: Layers, color: 'text-slate-600' },
              { step: '2', title: 'Under Review', desc: 'Admin reviews and sets priority', icon: Clock, color: 'text-amber-600' },
              { step: '3', title: 'Assigned', desc: 'Routed to specific dept & staff', icon: Users, color: 'text-indigo-600' },
              { step: '4', title: 'In Progress', desc: 'Staff conducts diagnostics & repair', icon: Zap, color: 'text-blue-600' },
              { step: '5', title: 'Resolved', desc: 'Proof submitted & fix verified', icon: CheckCircle2, color: 'text-emerald-600' },
              { step: '6', title: 'Closed', desc: 'Student leaves rating & feedback', icon: Star, color: 'text-purple-600' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70 text-center flex flex-col items-center justify-between"
                >
                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-center mb-3">
                    <Icon className={`w-5 h-5 ${item.color}`} />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Step 0{item.step}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Supported Facility Categories
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Covering all aspects of academic and residential infrastructure.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                className="p-4 rounded-xl glass-card border border-slate-200/80 dark:border-slate-800 text-center hover:border-brand-300 dark:hover:border-brand-700 transition-all cursor-pointer group"
              >
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-brand-600 dark:group-hover:text-brand-400">
                  {cat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-8 bg-white dark:bg-slate-900 border-t border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-brand-600" />
            <span className="font-bold text-slate-800 dark:text-slate-200">CampusPulse</span>
            <span>&copy; 2026 College Complaint Management System</span>
          </div>
          <div className="flex items-center gap-6">
            <span>Role-Based Access Control</span>
            <span>REST APIs</span>
            <span>MongoDB Atlas Ready</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
