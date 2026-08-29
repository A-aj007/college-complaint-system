import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  FileText,
  Search,
  Filter,
  UserCheck,
  Building,
  MoreVertical,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Loader2,
} from 'lucide-react';
import { useComplaintStore } from '../../store/complaintStore';
import { departmentService } from '../../services/departmentService';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../../components/common/Badge';
import { ComplaintFilter } from '../../components/complaints/ComplaintFilter';
import { AssignModal } from '../../components/complaints/AssignModal';
import { StatusUpdateModal } from '../../components/complaints/StatusUpdateModal';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDate } from '../../utils/constants';

export const AdminComplaintsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    complaints,
    total,
    page,
    totalPages,
    isLoading,
    filters,
    setFilters,
    resetFilters,
    setPage,
    fetchComplaints,
    assignComplaint,
    updateStatus,
  } = useComplaintStore();

  const [departments, setDepartments] = useState([]);
  const [assignTarget, setAssignTarget] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const initialStatus = params.get('status');
    const initialPriority = params.get('priority');
    const initialDept = params.get('department');

    const newF = {};
    if (initialStatus) newF.status = initialStatus;
    if (initialPriority) newF.priority = initialPriority;
    if (initialDept) newF.department = initialDept;

    if (Object.keys(newF).length > 0) {
      setFilters(newF);
    } else {
      fetchComplaints();
    }

    departmentService.getDepartments().then((res) => {
      setDepartments(res.departments || []);
    });
  }, [location.search]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Campus Complaint Registry
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage, assign, prioritize, and resolve all student maintenance requests ({total} total)
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <ComplaintFilter
        filters={filters}
        onFilterChange={setFilters}
        onReset={resetFilters}
        showDepartmentFilter={true}
        departments={departments}
      />

      {/* Complaints Table */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-20 text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin text-brand-600 mb-2" />
          <span className="text-xs">Loading complaint tickets...</span>
        </div>
      ) : complaints.length === 0 ? (
        <EmptyState
          title="No complaints match current filters"
          description="Try broadening your search term or clearing the selected filters."
          actionText="Reset Filters"
          onAction={resetFilters}
        />
      ) : (
        <div className="glass-card rounded-3xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/90 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider border-b border-slate-200/80 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3.5">ID</th>
                  <th className="px-4 py-3.5">Title & Location</th>
                  <th className="px-4 py-3.5">Student</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Priority</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Assigned To</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {complaints.map((c) => (
                  <tr
                    key={c._id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td
                      onClick={() => navigate(`/complaints/${c.complaintId || c._id}`)}
                      className="px-4 py-3.5 font-mono font-bold text-brand-600 dark:text-brand-400 cursor-pointer hover:underline"
                    >
                      {c.complaintId}
                    </td>

                    <td
                      onClick={() => navigate(`/complaints/${c.complaintId || c._id}`)}
                      className="px-4 py-3.5 cursor-pointer"
                    >
                      <p className="font-bold text-slate-900 dark:text-white line-clamp-1 max-w-xs">
                        {c.title}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate max-w-xs">{c.location}</p>
                    </td>

                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        {c.student?.name || 'Student'}
                      </p>
                      {c.student?.studentId && (
                        <p className="text-[10px] text-slate-400 font-mono">
                          {c.student.studentId}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      <CategoryBadge category={c.category} />
                    </td>

                    <td className="px-4 py-3.5">
                      <PriorityBadge priority={c.priority} />
                    </td>

                    <td className="px-4 py-3.5">
                      <StatusBadge status={c.status} />
                    </td>

                    <td className="px-4 py-3.5">
                      {c.assignedStaff ? (
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {c.assignedStaff.name}
                        </span>
                      ) : c.department ? (
                        <span className="text-slate-500 italic">{c.department.name}</span>
                      ) : (
                        <span className="text-amber-600 dark:text-amber-400 font-medium">
                          Unassigned
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setAssignTarget(c)}
                        >
                          Assign
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setStatusTarget(c)}
                        >
                          Status
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/complaints/${c.complaintId || c._id}`)}
                        >
                          View →
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-slate-200/80 dark:border-slate-800 text-xs">
          <span className="text-slate-500 dark:text-slate-400">
            Page {page} of {totalPages} ({total} items)
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              icon={ChevronLeft}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      )}

      {/* Modals for Quick Actions in Table */}
      {assignTarget && (
        <AssignModal
          isOpen={!!assignTarget}
          onClose={() => {
            setAssignTarget(null);
            fetchComplaints();
          }}
          onAssign={(data) => assignComplaint(assignTarget.complaintId || assignTarget._id, data)}
          currentDepartment={assignTarget.department}
          currentStaff={assignTarget.assignedStaff}
        />
      )}

      {statusTarget && (
        <StatusUpdateModal
          isOpen={!!statusTarget}
          onClose={() => {
            setStatusTarget(null);
            fetchComplaints();
          }}
          onUpdate={(data) => updateStatus(statusTarget.complaintId || statusTarget._id, data)}
          currentStatus={statusTarget.status}
        />
      )}
    </div>
  );
};
