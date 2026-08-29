import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  User,
  Building,
  UserCheck,
  Paperclip,
  MessageSquare,
  Star,
  CheckCircle2,
  AlertCircle,
  Clock,
  Send,
  Trash2,
  Edit3,
  ArrowLeft,
  Loader2,
  Share2,
  ExternalLink,
  Sparkles,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { useComplaintStore } from '../../store/complaintStore';
import { useAuthStore } from '../../store/authStore';
import { useSocket } from '../../hooks/useSocket';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../../components/common/Badge';
import { StatusTimeline } from '../../components/complaints/StatusTimeline';
import { FeedbackModal } from '../../components/complaints/FeedbackModal';
import { AssignModal } from '../../components/complaints/AssignModal';
import { StatusUpdateModal } from '../../components/complaints/StatusUpdateModal';
import { ResolveModal } from '../../components/complaints/ResolveModal';
import { Button } from '../../components/common/Button';
import { formatDate, formatRelativeTime } from '../../utils/constants';

export const ComplaintDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    activeComplaint,
    history,
    feedback,
    isLoading,
    error,
    fetchComplaintById,
    addComment,
    assignComplaint,
    updateStatus,
    updatePriority,
    resolveComplaint,
    closeComplaint,
    submitFeedback,
    deleteComplaint,
  } = useComplaintStore();

  const { joinComplaintRoom, leaveComplaintRoom, onComplaintUpdate, offComplaintUpdate } =
    useSocket();

  // Modals state
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showResolveModal, setShowResolveModal] = useState(false);

  // Comment input state
  const [commentText, setCommentText] = useState('');
  const [isInternalComment, setIsInternalComment] = useState(false);
  const [isSendingComment, setIsSendingComment] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');
  const chatBottomRef = useRef(null);

  useEffect(() => {
    if (id) {
      fetchComplaintById(id);
      joinComplaintRoom(id);

      onComplaintUpdate(() => {
        fetchComplaintById(id);
      });

      return () => {
        leaveComplaintRoom(id);
        offComplaintUpdate();
      };
    }
  }, [id]);

  useEffect(() => {
    if (activeComplaint) {
      if (activeComplaint.complaintId) joinComplaintRoom(activeComplaint.complaintId);
      if (activeComplaint._id) joinComplaintRoom(activeComplaint._id);
      
      // Auto-scroll chat to bottom
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeComplaint?.comments?.length, activeComplaint?._id]);

  const handleSendComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setIsSendingComment(true);
    const res = await addComment(activeComplaint.complaintId || activeComplaint._id, {
      message: commentText.trim(),
      isInternal: isInternalComment,
    });
    setIsSendingComment(false);

    if (res.success) {
      setCommentText('');
      setTimeout(() => {
        chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  const handleClose = async () => {
    if (window.confirm('Are you sure you want to mark this complaint as Closed?')) {
      const res = await closeComplaint(activeComplaint.complaintId || activeComplaint._id, {
        comment: 'Closed after student verification.',
      });
      if (res.success) {
        setActionSuccess('Complaint closed successfully');
        setTimeout(() => setActionSuccess(''), 3000);
      }
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to permanently delete this complaint?')) {
      const res = await deleteComplaint(activeComplaint.complaintId || activeComplaint._id);
      if (res.success) {
        navigate('/complaints');
      }
    }
  };

  if (isLoading && !activeComplaint) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-brand-600 mb-2" />
        <span className="text-xs">Loading complaint ticket...</span>
      </div>
    );
  }

  if (error || !activeComplaint) {
    return (
      <div className="p-8 text-center glass-card rounded-2xl max-w-lg mx-auto border border-rose-200 dark:border-rose-900">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Ticket Not Found</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
          {error || 'The requested complaint ticket does not exist or you do not have permission.'}
        </p>
        <Button onClick={() => navigate('/complaints')} size="sm">
          Return to Complaints
        </Button>
      </div>
    );
  }

  const isStudent = user?.role === 'student';
  const isStaff = user?.role === 'staff';
  const isAdmin = user?.role === 'admin';
  const isAuthor = activeComplaint.student?._id === user?._id;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Breadcrumb & Action Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        {actionSuccess && (
          <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
            {actionSuccess}
          </div>
        )}
      </div>

      {/* Main Header Banner Card */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        {/* Badges Line */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-sm font-black text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950 px-2.5 py-1 rounded-lg border border-brand-200/60 dark:border-brand-800/60">
              {activeComplaint.complaintId}
            </span>
            <CategoryBadge category={activeComplaint.category} />
            <PriorityBadge priority={activeComplaint.priority} />
          </div>
          <StatusBadge status={activeComplaint.status} />
        </div>

        {/* Title */}
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          {activeComplaint.title}
        </h1>

        {/* Metadata grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-brand-500 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase">Location</p>
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                {activeComplaint.location}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase">Submitted On</p>
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                {formatDate(activeComplaint.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-indigo-500 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase">Submitted By</p>
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                {activeComplaint.student?.name} {activeComplaint.student?.studentId ? `(${activeComplaint.student.studentId})` : ''}
              </p>
            </div>
          </div>
        </div>

        {/* Department and Assigned Staff Card */}
        <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-brand-600 flex items-center justify-center font-bold">
              <Building className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Assigned Department</span>
              <p className="text-xs font-bold text-slate-900 dark:text-white">
                {activeComplaint.department?.name || 'Pending Department Assignment'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Maintenance Staff</span>
              <p className="text-xs font-bold text-slate-900 dark:text-white">
                {activeComplaint.assignedStaff?.name ? (
                  <span>
                    {activeComplaint.assignedStaff.name} ({activeComplaint.assignedStaff.email})
                  </span>
                ) : (
                  'Unassigned'
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls Bar */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          {/* Admin Controls */}
          {isAdmin && (
            <>
              <Button onClick={() => setShowAssignModal(true)} size="sm" variant="secondary" icon={UserCheck}>
                Assign Staff / Dept
              </Button>
              <Button onClick={() => setShowStatusModal(true)} size="sm" variant="secondary" icon={Edit3}>
                Change Status
              </Button>
              <Button onClick={() => setShowResolveModal(true)} size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white" icon={CheckCircle2}>
                Mark Resolved
              </Button>
              <Button onClick={handleDelete} size="sm" variant="danger" icon={Trash2}>
                Delete
              </Button>
            </>
          )}

          {/* Staff Controls */}
          {isStaff && (
            <>
              <Button onClick={() => setShowStatusModal(true)} size="sm" variant="secondary" icon={Edit3}>
                Update Progress Status
              </Button>
              <Button onClick={() => setShowResolveModal(true)} size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white" icon={CheckCircle2}>
                Resolve Issue & Attach Proof
              </Button>
            </>
          )}

          {/* Student Controls */}
          {isStudent && isAuthor && (
            <>
              {activeComplaint.status === 'Resolved' && (
                <>
                  <Button
                    onClick={() => setShowFeedbackModal(true)}
                    size="sm"
                    className="bg-amber-500 hover:bg-amber-600 text-white font-bold animate-bounce shadow-md"
                    icon={Star}
                  >
                    {feedback ? 'Update Rating & Feedback' : '⭐️ Rate Resolution & Provide Feedback'}
                  </Button>
                  <Button onClick={handleClose} size="sm" variant="secondary" icon={CheckCircle2}>
                    Confirm & Close Ticket
                  </Button>
                </>
              )}
              {activeComplaint.status === 'Closed' && !feedback && (
                <Button
                  onClick={() => setShowFeedbackModal(true)}
                  size="sm"
                  className="bg-amber-500 hover:bg-amber-600 text-white"
                  icon={Star}
                >
                  Rate Completed Service
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Description & Attachments Box */}
      <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Complaint Description & Specific Details
        </h3>
        <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
          {activeComplaint.description}
        </p>

        {/* Attachments */}
        {activeComplaint.attachments?.length > 0 && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
              <Paperclip className="w-3.5 h-3.5" />
              Attached Proof & Photos ({activeComplaint.attachments.length})
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              {activeComplaint.attachments.map((file, idx) => (
                <a
                  key={idx}
                  href={file.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2 flex flex-col items-center justify-center hover:border-brand-500 transition-all text-center"
                >
                  {file.fileType?.startsWith('image/') ? (
                    <img
                      src={file.url}
                      alt={file.filename}
                      className="w-full h-24 object-cover rounded-xl mb-1 group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="w-full h-24 flex items-center justify-center bg-slate-100 dark:bg-slate-700 rounded-xl mb-1 text-slate-400">
                      <Paperclip className="w-6 h-6" />
                    </div>
                  )}
                  <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 truncate w-full">
                    {file.filename}
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Resolution Details Card (if resolved/closed) */}
      {activeComplaint.resolutionDetails?.resolvedAt && (
        <div className="glass-card p-6 rounded-3xl border-2 border-emerald-500/40 bg-gradient-to-r from-emerald-50/60 to-teal-50/60 dark:from-emerald-950/30 dark:to-teal-950/30 space-y-4 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-emerald-200/60 dark:border-emerald-800/60">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-sm">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-emerald-950 dark:text-emerald-200">
                  🎉 Issue Resolved by Maintenance
                </h3>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                  Resolved by {activeComplaint.resolutionDetails.resolvedBy?.name || 'Staff'} on {formatDate(activeComplaint.resolutionDetails.resolvedAt)}
                </p>
              </div>
            </div>

            {isStudent && isAuthor && !feedback && (
              <Button
                onClick={() => setShowFeedbackModal(true)}
                size="sm"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                icon={Star}
              >
                Submit Rating & Feedback
              </Button>
            )}
          </div>

          <div className="space-y-1.5">
            <span className="text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-400">Staff Resolution Summary & Action Taken:</span>
            <p className="text-xs text-slate-800 dark:text-slate-200 bg-white/90 dark:bg-slate-900/90 p-3.5 rounded-2xl border border-emerald-200/80 dark:border-emerald-800/80 leading-relaxed font-medium">
              {activeComplaint.resolutionDetails.resolutionNote || 'The issue has been completely fixed and verified.'}
            </p>
          </div>

          {/* Resolution Proof Attachments */}
          {activeComplaint.resolutionDetails.resolutionProof?.length > 0 && (
            <div className="pt-1">
              <span className="text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-400">Verification Proof Attachments:</span>
              <div className="flex flex-wrap gap-2 mt-1.5">
                {activeComplaint.resolutionDetails.resolutionProof.map((proof, idx) => (
                  <a
                    key={idx}
                    href={proof.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-900/60 px-3 py-1.5 rounded-xl hover:underline flex items-center gap-1.5 border border-emerald-300 dark:border-emerald-700"
                  >
                    <Paperclip className="w-3.5 h-3.5" />
                    <span>{proof.filename}</span>
                    <ExternalLink className="w-3 h-3 opacity-60" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Student Feedback Display (if given) */}
      {feedback && (
        <div className="glass-card p-5 rounded-3xl border border-amber-300 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              Student Satisfaction Rating: {feedback.rating} / 5 Stars
            </span>
            <span className="text-[10px] text-slate-400">{formatDate(feedback.createdAt)}</span>
          </div>
          {feedback.comment && (
            <p className="text-xs text-slate-800 dark:text-slate-200 italic bg-white/70 dark:bg-slate-900/70 p-3 rounded-xl border border-amber-200/60 dark:border-amber-900/60">
              "{feedback.comment}"
            </p>
          )}
        </div>
      )}

      {/* Stepper Progression & Detailed Audit History */}
      <StatusTimeline currentStatus={activeComplaint.status} history={history} />

      {/* Interactive Chat & Discussion Section */}
      <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-brand-500/10 text-brand-600 flex items-center justify-center font-bold">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Live Discussion & Ticket Remarks
              </h3>
              <p className="text-[10px] text-slate-400">
                Real-time communication between Student, Assigned Staff, and Administration
              </p>
            </div>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
            {activeComplaint.comments?.length || 0} Messages
          </span>
        </div>

        {/* Chat Feed */}
        <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1 p-2 rounded-2xl bg-slate-50/50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/80">
          {activeComplaint.comments?.length === 0 ? (
            <div className="text-center py-8 space-y-1 text-slate-400">
              <MessageSquare className="w-8 h-8 mx-auto opacity-40 mb-1" />
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                No discussion messages yet
              </p>
              <p className="text-[11px] text-slate-400">
                Use the box below to ask questions, post updates, or provide notes.
              </p>
            </div>
          ) : (
            activeComplaint.comments?.map((comment, index) => {
              const isCurrentUser = comment.user?._id === user?._id;
              return (
                <div
                  key={comment._id || index}
                  className={`flex gap-2.5 ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isCurrentUser && (
                    <img
                      src={
                        comment.user?.avatar ||
                        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                      }
                      alt={comment.user?.name || 'User'}
                      className="w-7 h-7 rounded-full object-cover shrink-0 mt-1 ring-1 ring-slate-200 dark:ring-slate-700"
                    />
                  )}

                  <div
                    className={`max-w-[80%] sm:max-w-[70%] p-3.5 rounded-2xl text-xs space-y-1.5 shadow-sm ${
                      comment.isInternal
                        ? 'bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                        : isCurrentUser
                        ? 'bg-brand-600 text-white rounded-tr-none'
                        : 'bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-900 dark:text-white rounded-tl-none'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 text-[10px]">
                      <div className="flex items-center gap-1.5">
                        <span className={`font-bold ${isCurrentUser ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                          {isCurrentUser ? 'You' : comment.user?.name || 'User'}
                        </span>
                        <span
                          className={`px-1.5 py-0.2 rounded font-mono uppercase text-[9px] font-bold ${
                            isCurrentUser
                              ? 'bg-white/20 text-white'
                              : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {comment.user?.role}
                        </span>
                        {comment.isInternal && (
                          <span className="px-1.5 py-0.2 rounded bg-amber-200 text-amber-900 font-bold uppercase text-[9px]">
                            Internal Staff Note
                          </span>
                        )}
                      </div>
                      <span className={`text-[10px] ${isCurrentUser ? 'text-white/70' : 'text-slate-400'}`}>
                        {formatRelativeTime(comment.createdAt)}
                      </span>
                    </div>

                    <p className={`leading-relaxed text-xs break-words ${isCurrentUser ? 'text-white' : 'text-slate-800 dark:text-slate-200'}`}>
                      {comment.message}
                    </p>
                  </div>

                  {isCurrentUser && (
                    <img
                      src={
                        user?.avatar ||
                        'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80'
                      }
                      alt={user?.name || 'Me'}
                      className="w-7 h-7 rounded-full object-cover shrink-0 mt-1 ring-1 ring-brand-300"
                    />
                  )}
                </div>
              );
            })
          )}
          <div ref={chatBottomRef} />
        </div>

        {/* Comment input box */}
        <form onSubmit={handleSendComment} className="pt-2 space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Type a message or inquiry to student / maintenance staff..."
              className="flex-1 px-4 py-2.5 text-xs rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 shadow-sm"
            />
            <Button type="submit" size="sm" isLoading={isSendingComment} icon={Send} className="rounded-2xl px-5">
              Send Message
            </Button>
          </div>

          {!isStudent && (
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={isInternalComment}
                onChange={(e) => setIsInternalComment(e.target.checked)}
                className="rounded text-brand-600 focus:ring-brand-500"
              />
              <span className="text-[11px]">Mark as Internal Staff Note (Visible only to Staff & Admins)</span>
            </label>
          )}
        </form>
      </div>

      {/* Modals */}
      <FeedbackModal
        isOpen={showFeedbackModal}
        onClose={() => setShowFeedbackModal(false)}
        onSubmit={(data) => submitFeedback(activeComplaint.complaintId || activeComplaint._id, data)}
        complaintId={activeComplaint.complaintId}
      />

      <AssignModal
        isOpen={showAssignModal}
        onClose={() => setShowAssignModal(false)}
        onAssign={(data) => assignComplaint(activeComplaint.complaintId || activeComplaint._id, data)}
        currentDepartment={activeComplaint.department}
        currentStaff={activeComplaint.assignedStaff}
      />

      <StatusUpdateModal
        isOpen={showStatusModal}
        onClose={() => setShowStatusModal(false)}
        onUpdate={(data) => updateStatus(activeComplaint.complaintId || activeComplaint._id, data)}
        currentStatus={activeComplaint.status}
      />

      <ResolveModal
        isOpen={showResolveModal}
        onClose={() => setShowResolveModal(false)}
        onResolve={(formData) =>
          resolveComplaint(activeComplaint.complaintId || activeComplaint._id, formData)
        }
      />
    </div>
  );
};
