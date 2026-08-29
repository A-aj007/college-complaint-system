import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Building2, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';

export const AuthLayout = () => {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50 dark:bg-slate-950">
      {/* Left side: Branding & Hero */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-brand-900 via-indigo-900 to-slate-900 text-white relative overflow-hidden">
        {/* Background decorative blobs */}
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-indigo-500/20 blur-3xl" />

        {/* Top Logo */}
        <Link to="/" className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white">
            <Building2 className="w-6 h-6 text-brand-300" />
          </div>
          <span className="text-xl font-extrabold tracking-tight">CampusPulse</span>
        </Link>

        {/* Center Content */}
        <div className="relative z-10 max-w-md space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-brand-200 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Modern College Governance</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight leading-tight">
            Streamlined complaint resolution for modern campuses.
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Report maintenance issues, track real-time resolution stages, assign staff, and provide feedback with full transparency.
          </p>

          <div className="pt-4 space-y-3">
            <div className="flex items-center gap-3 text-sm text-slate-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Real-time status tracking & push notifications</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Dedicated department & staff assignment workflow</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Role-based portal for Students, Staff, and Admins</span>
            </div>
          </div>
        </div>

        {/* Bottom stats/credits */}
        <div className="relative z-10 pt-6 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
          <span>College Complaint Management System</span>
          <span className="flex items-center gap-1.5 text-slate-300">
            <ShieldCheck className="w-4 h-4 text-brand-400" /> Secured with JWT
          </span>
        </div>
      </div>

      {/* Right side: Auth Form Card */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-2 mb-8">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center text-white">
              <Building2 className="w-5 h-5" />
            </div>
            <span className="text-lg font-extrabold text-slate-900 dark:text-white">
              CampusPulse
            </span>
          </div>

          <Outlet />
        </div>
      </div>
    </div>
  );
};
