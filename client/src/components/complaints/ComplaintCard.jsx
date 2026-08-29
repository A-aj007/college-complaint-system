import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  MessageSquare,
  Paperclip,
  UserCheck,
  Building,
  ChevronRight,
} from 'lucide-react';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../common/Badge';
import { formatDate, formatRelativeTime } from '../../utils/constants';

export const ComplaintCard = ({ complaint }) => {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/complaints/${complaint.complaintId || complaint._id}`)}
      className="group glass-card p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 hover:border-brand-300 dark:hover:border-brand-700 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex flex-col justify-between"
    >
      <div>
        {/* Top Header: ID, Badges */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/60 px-2 py-0.5 rounded-md border border-brand-200/50 dark:border-brand-800/50">
              {complaint.complaintId}
            </span>
            <CategoryBadge category={complaint.category} />
            <PriorityBadge priority={complaint.priority} />
          </div>
          <StatusBadge status={complaint.status} />
        </div>

        {/* Title */}
        <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-1 mb-1.5">
          {complaint.title}
        </h3>

        {/* Description Snippet */}
        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-4 leading-relaxed">
          {complaint.description}
        </p>
      </div>

      {/* Footer Info */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            <span className="truncate max-w-[140px] sm:max-w-[200px]">{complaint.location}</span>
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>{formatRelativeTime(complaint.createdAt)}</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          {complaint.assignedStaff && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/40 px-2 py-0.5 rounded-full">
              <UserCheck className="w-3 h-3" />
              <span>{complaint.assignedStaff.name}</span>
            </span>
          )}

          {complaint.attachments?.length > 0 && (
            <span className="flex items-center gap-1 text-[11px]">
              <Paperclip className="w-3 h-3 text-slate-400" />
              <span>{complaint.attachments.length}</span>
            </span>
          )}

          {complaint.comments?.length > 0 && (
            <span className="flex items-center gap-1 text-[11px]">
              <MessageSquare className="w-3 h-3 text-slate-400" />
              <span>{complaint.comments.length}</span>
            </span>
          )}

          <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-brand-500 group-hover:translate-x-0.5 transition-all" />
        </div>
      </div>
    </div>
  );
};
