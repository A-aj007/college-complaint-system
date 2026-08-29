import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  Bell,
  User,
  Building,
  Users,
  ShieldCheck,
  CheckSquare,
  BarChart3,
  X,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useNotificationStore } from '../../store/notificationStore';

export const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuthStore();
  const { unreadCount } = useNotificationStore();

  const getLinks = () => {
    if (user?.role === 'admin') {
      return [
        { label: 'Admin Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
        { label: 'All Complaints', to: '/admin/complaints', icon: FileText },
        { label: 'Departments', to: '/admin/departments', icon: Building },
        { label: 'Staff Management', to: '/admin/staff', icon: Users },
        { label: 'Notifications', to: '/notifications', icon: Bell, badge: unreadCount },
        { label: 'Profile', to: '/profile', icon: User },
      ];
    } else if (user?.role === 'staff') {
      return [
        { label: 'Staff Dashboard', to: '/staff/dashboard', icon: LayoutDashboard },
        { label: 'Assigned Complaints', to: '/complaints', icon: CheckSquare },
        { label: 'Notifications', to: '/notifications', icon: Bell, badge: unreadCount },
        { label: 'Profile', to: '/profile', icon: User },
      ];
    } else {
      // Student
      return [
        { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
        { label: 'My Complaints', to: '/complaints', icon: FileText },
        { label: 'Submit Complaint', to: '/complaints/create', icon: PlusCircle },
        { label: 'Notifications', to: '/notifications', icon: Bell, badge: unreadCount },
        { label: 'Profile', to: '/profile', icon: User },
      ];
    }
  };

  const navLinks = getLinks();

  return (
    <>
      {/* Backdrop for mobile */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar aside */}
      <aside
        className={`fixed top-0 left-0 bottom-0 z-40 w-64 glass-panel bg-white/95 dark:bg-slate-900/95 border-r border-slate-200/80 dark:border-slate-800 flex flex-col justify-between transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Header */}
          <div className="h-16 flex items-center justify-between px-6 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white shadow-glow">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-white">
                CampusPulse
              </span>
            </div>
            <button
              onClick={onClose}
              className="lg:hidden text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User profile capsule in sidebar */}
          <div className="p-4 mx-3 my-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 flex items-center gap-3">
            <img
              src={
                user?.avatar ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  user?.name || 'User'
                )}&background=6366f1&color=fff`
              }
              alt={user?.name}
              className="w-10 h-10 rounded-lg object-cover ring-2 ring-brand-500/20"
            />
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                {user?.name}
              </p>
              <p className="text-[10px] font-semibold text-brand-600 dark:text-brand-400 capitalize">
                {user?.role} Portal
              </p>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="px-3 space-y-1 mt-2">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 ${
                      isActive
                        ? 'bg-brand-600 text-white shadow-sm shadow-brand-500/30'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`
                  }
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-rose-500 text-white">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Footer info */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800">
          <div className="px-3 py-2 rounded-xl bg-gradient-to-br from-brand-50 to-indigo-50 dark:from-slate-800/80 dark:to-slate-800/30 border border-brand-100 dark:border-slate-700">
            <p className="text-[11px] font-bold text-brand-900 dark:text-slate-200">
              Campus Support
            </p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
              Available 24/7 for urgent campus maintenance
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};
