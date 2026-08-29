import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { departmentService } from '../../services/departmentService';

export const AssignModal = ({ isOpen, onClose, onAssign, currentDepartment, currentStaff }) => {
  const [departments, setDepartments] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [selectedDept, setSelectedDept] = useState(currentDepartment?._id || '');
  const [selectedStaff, setSelectedStaff] = useState(currentStaff?._id || '');
  const [comment, setComment] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      loadData();
      setSelectedDept(currentDepartment?._id || '');
      setSelectedStaff(currentStaff?._id || '');
      setComment('');
    }
  }, [isOpen, currentDepartment, currentStaff]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [deptRes, staffRes] = await Promise.all([
        departmentService.getDepartments(),
        departmentService.getStaffList(),
      ]);
      setDepartments(deptRes.departments || []);
      setStaffList(staffRes.staff || []);
    } catch (e) {
      setError('Failed to load departments or staff members');
    } finally {
      setIsLoading(false);
    }
  };

  // Filter staff by selected department if one is selected
  const filteredStaff = selectedDept
    ? staffList.filter((s) => s.department?._id === selectedDept || s.department === selectedDept)
    : staffList;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDept && !selectedStaff) {
      setError('Please select at least a department or staff member.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    const res = await onAssign({
      departmentId: selectedDept || null,
      staffId: selectedStaff || null,
      comment,
    });

    setIsSubmitting(false);
    if (res.success) {
      onClose();
    } else {
      setError(res.message);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Assign Department & Staff"
      subtitle="Route this complaint to the appropriate team"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs">
            {error}
          </div>
        )}

        {/* Department select */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
            Department
          </label>
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
          >
            <option value="">-- Select Department --</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        {/* Staff select */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
            Assign Specific Staff Member
          </label>
          <select
            value={selectedStaff}
            onChange={(e) => setSelectedStaff(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
          >
            <option value="">-- Unassigned (Department Queue) --</option>
            {filteredStaff.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name} ({s.department?.name || 'General Staff'}) - {s.activeComplaints || 0} active
              </option>
            ))}
          </select>
        </div>

        {/* Note/Comment */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
            Assignment Note (Optional)
          </label>
          <textarea
            rows="2"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Special instructions for the assigned staff member..."
            className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm" isLoading={isSubmitting}>
            Save Assignment
          </Button>
        </div>
      </form>
    </Modal>
  );
};
