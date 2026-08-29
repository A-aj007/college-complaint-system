import React, { useEffect, useState } from 'react';
import {
  Users,
  UserPlus,
  Mail,
  Phone,
  Building,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Zap,
} from 'lucide-react';
import { departmentService } from '../../services/departmentService';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/common/EmptyState';

export const StaffManagementPage = () => {
  const [staffList, setStaffList] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('Staff@123');
  const [phone, setPhone] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [staffRes, deptRes] = await Promise.all([
        departmentService.getStaffList(),
        departmentService.getDepartments(),
      ]);
      setStaffList(staffRes.staff || []);
      setDepartments(deptRes.departments || []);
    } catch (e) {
      setError('Failed to load staff roster');
    } finally {
      setIsLoading(false);
    }
  };

  const openCreateModal = () => {
    setName('');
    setEmail('');
    setPassword('Staff@123');
    setPhone('');
    setDepartmentId('');
    setError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError('Name and Email are required.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await departmentService.createStaff({
        name: name.trim(),
        email: email.trim(),
        password: password || 'Staff@123',
        phone: phone.trim(),
        departmentId: departmentId || null,
      });
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create staff member');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <Users className="w-6 h-6 text-brand-600" />
            Maintenance Staff Personnel
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage field technicians, assign departments, and balance complaint workloads
          </p>
        </div>

        <Button onClick={openCreateModal} size="sm" icon={UserPlus}>
          Add Staff Member
        </Button>
      </div>

      {/* Staff Grid Cards */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-20 text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin text-brand-600 mb-2" />
          <span className="text-xs">Loading staff roster...</span>
        </div>
      ) : staffList.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No staff members registered"
          description="Add staff members to route issues and enable real-time complaint resolution."
          actionText="Add Staff"
          onAction={openCreateModal}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {staffList.map((staff) => (
            <div
              key={staff._id}
              className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-4 hover:border-brand-300 dark:hover:border-brand-700 transition-all"
            >
              <div className="flex items-start gap-3">
                <img
                  src={
                    staff.avatar ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      staff.name
                    )}&background=6366f1&color=fff`
                  }
                  alt={staff.name}
                  className="w-12 h-12 rounded-2xl object-cover ring-2 ring-brand-500/20 shadow-sm shrink-0"
                />
                <div className="overflow-hidden">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {staff.name}
                  </h3>
                  <p className="text-xs text-slate-400 truncate">{staff.email}</p>
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300 mt-1">
                    {staff.department?.name || 'General Maintenance'}
                  </span>
                </div>
              </div>

              {/* Workload Stats */}
              <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 text-center text-xs">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Total</p>
                  <p className="text-sm font-black text-slate-900 dark:text-white mt-0.5">
                    {staff.totalAssigned || 0}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-amber-500 font-bold uppercase">Active</p>
                  <p className="text-sm font-black text-amber-600 dark:text-amber-400 mt-0.5">
                    {staff.activeComplaints || 0}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-emerald-500 font-bold uppercase">Solved</p>
                  <p className="text-sm font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {staff.resolvedComplaints || 0}
                  </p>
                </div>
              </div>

              {/* Contact info */}
              {staff.phone && (
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <Phone className="w-3.5 h-3.5" />
                  <span>{staff.phone}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add Staff Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Staff Member"
        subtitle="Register a new staff member account and assign their department"
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Staff Full Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex Vance"
              className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Staff Email Address *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff.it@college.edu"
              className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Department
              </label>
              <select
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              >
                <option value="">-- Select Department --</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 555 0192"
                className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Temporary Password
            </label>
            <input
              type="text"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>
              Create Staff Account
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
