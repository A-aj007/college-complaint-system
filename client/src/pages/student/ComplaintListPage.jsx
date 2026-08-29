import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  FileText,
  PlusCircle,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Layers,
  UserCheck,
  Building,
  Globe,
} from 'lucide-react';
import { useComplaintStore } from '../../store/complaintStore';
import { useAuthStore } from '../../store/authStore';
import { useSocket } from '../../hooks/useSocket';
import { departmentService } from '../../services/departmentService';
import { ComplaintCard } from '../../components/complaints/ComplaintCard';
import { ComplaintFilter } from '../../components/complaints/ComplaintFilter';
import { EmptyState } from '../../components/common/EmptyState';
import { Button } from '../../components/common/Button';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../../components/common/Badge';
import { formatDate } from '../../utils/constants';

export const ComplaintListPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  const { onComplaintUpdate, offComplaintUpdate } = useSocket();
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
  } = useComplaintStore();

  const [viewMode, setViewMode] = useState('grid');
  const [departments, setDepartments] = useState([]);
  const [staffScope, setStaffScope] = useState('all'); // 'all' | 'assigned' | 'department'

  useEffect(() => {
    // Read query params from URL if present
    const params = new URLSearchParams(location.search);
    const initialStatus = params.get('status');
    const initialCategory = params.get('category');
    const initialScope = params.get('scope');

    const updateFilters = {};
    if (initialStatus) updateFilters.status = initialStatus;
    if (initialCategory) updateFilters.category = initialCategory;
    if (initialScope) {
      updateFilters.scope = initialScope;
      setStaffScope(initialScope);
    } else if (user?.role === 'staff') {
      updateFilters.scope = 'all';
    }

    if (Object.keys(updateFilters).length > 0) {
      setFilters(updateFilters);
    } else {
      fetchComplaints();
    }

    if (user?.role === 'admin' || user?.role === 'staff') {
      departmentService.getDepartments().then((res) => {
        setDepartments(res.departments || []);
      });
    }

    // Real-time updates when new complaints are submitted or updated
    onComplaintUpdate(() => {
      fetchComplaints();
    });

    return () => {
      offComplaintUpdate();
    };
  }, [location.search, user?.role]);

  const handleStaffScopeChange = (scope) => {
    setStaffScope(scope);
    setFilters({ scope });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {user?.role === 'student'
              ? 'My Submitted Complaints'
              : user?.role === 'staff'
              ? 'Assigned Maintenance Complaints'
              : 'All College Complaints'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Showing {complaints.length} of {total} total records
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* View toggle */}
          <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {user?.role === 'student' && (
            <Button
              onClick={() => navigate('/complaints/create')}
              size="sm"
              icon={PlusCircle}
            >
              New Complaint
            </Button>
          )}
        </div>
      </div>

      {/* Staff Scope Tabs */}
      {user?.role === 'staff' && (
        <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 max-w-fit">
          <button
            onClick={() => handleStaffScopeChange('all')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              staffScope === 'all'
                ? 'bg-brand-600 text-white shadow-md'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>All Campus Complaints</span>
          </button>
          <button
            onClick={() => handleStaffScopeChange('assigned')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              staffScope === 'assigned'
                ? 'bg-brand-600 text-white shadow-md'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Assigned to Me</span>
          </button>
          <button
            onClick={() => handleStaffScopeChange('department')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              staffScope === 'department'
                ? 'bg-brand-600 text-white shadow-md'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            <span>My Department Queue</span>
          </button>
        </div>
      )}

      {/* Filter Component */}
      <ComplaintFilter
        filters={filters}
        onFilterChange={setFilters}
        onReset={resetFilters}
        showDepartmentFilter={user?.role === 'admin'}
        departments={departments}
      />

      {/* Complaint List View */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-16 text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin text-brand-600 mb-2" />
          <span className="text-xs font-medium">Loading complaints...</span>
        </div>
      ) : complaints.length === 0 ? (
        <EmptyState
          title="No complaints found"
          description="Try modifying your filter parameters or search keywords."
          actionText={user?.role === 'student' ? 'Lodge a Complaint' : 'Clear Filters'}
          onAction={user?.role === 'student' ? () => navigate('/complaints/create') : resetFilters}
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {complaints.map((complaint) => (
            <ComplaintCard key={complaint._id} complaint={complaint} />
          ))}
        </div>
      ) : (
        /* Table View */
        <div className="glass-card rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider border-b border-slate-200/80 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Title & Location</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Submitted</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {complaints.map((c) => (
                  <tr
                    key={c._id}
                    onClick={() => navigate(`/complaints/${c.complaintId || c._id}`)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3 font-mono font-bold text-brand-600 dark:text-brand-400">
                      {c.complaintId}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900 dark:text-white line-clamp-1">
                        {c.title}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">{c.location}</p>
                    </td>
                    <td className="px-4 py-3">
                      <CategoryBadge category={c.category} />
                    </td>
                    <td className="px-4 py-3">
                      <PriorityBadge priority={c.priority} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {formatDate(c.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline">
                        Details →
                      </span>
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
            Page {page} of {totalPages}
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
    </div>
  );
};
