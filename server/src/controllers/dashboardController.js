import Complaint, {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
} from '../models/Complaint.js';
import Department from '../models/Department.js';
import User from '../models/User.js';
import Feedback from '../models/Feedback.js';

// @desc    Get student dashboard metrics and recent complaints
// @route   GET /api/dashboard/student
// @access  Private (Student)
export const getStudentDashboard = async (req, res, next) => {
  try {
    const studentId = req.user._id;

    const [
      total,
      submitted,
      underReview,
      assigned,
      inProgress,
      resolved,
      closed,
      recentComplaints,
      feedbacksGiven,
    ] = await Promise.all([
      Complaint.countDocuments({ student: studentId }),
      Complaint.countDocuments({ student: studentId, status: 'Submitted' }),
      Complaint.countDocuments({ student: studentId, status: 'Under Review' }),
      Complaint.countDocuments({ student: studentId, status: 'Assigned' }),
      Complaint.countDocuments({ student: studentId, status: 'In Progress' }),
      Complaint.countDocuments({ student: studentId, status: 'Resolved' }),
      Complaint.countDocuments({ student: studentId, status: 'Closed' }),
      Complaint.find({ student: studentId })
        .populate('department', 'name')
        .populate('assignedStaff', 'name')
        .sort({ createdAt: -1 })
        .limit(5),
      Feedback.countDocuments({ studentId }),
    ]);

    const pending = submitted + underReview + assigned;

    res.status(200).json({
      success: true,
      stats: {
        total,
        pending,
        submitted,
        underReview,
        assigned,
        inProgress,
        resolved,
        closed,
        totalCompleted: resolved + closed,
        feedbacksGiven,
      },
      recentComplaints,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get admin dashboard metrics, category/department breakdowns, and recent activity
// @route   GET /api/dashboard/admin
// @access  Private (Admin)
export const getAdminDashboard = async (req, res, next) => {
  try {
    const [
      totalComplaints,
      pendingComplaints,
      inProgressComplaints,
      resolvedComplaints,
      closedComplaints,
      criticalComplaints,
      highComplaints,
      totalStudents,
      totalStaff,
      totalDepartments,
      categoryStatsRaw,
      departmentStatsRaw,
      priorityStatsRaw,
      recentComplaints,
      recentFeedbacks,
    ] = await Promise.all([
      Complaint.countDocuments(),
      Complaint.countDocuments({ status: { $in: ['Submitted', 'Under Review', 'Assigned'] } }),
      Complaint.countDocuments({ status: 'In Progress' }),
      Complaint.countDocuments({ status: 'Resolved' }),
      Complaint.countDocuments({ status: 'Closed' }),
      Complaint.countDocuments({ priority: 'Critical', status: { $nin: ['Resolved', 'Closed'] } }),
      Complaint.countDocuments({ priority: 'High', status: { $nin: ['Resolved', 'Closed'] } }),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'staff' }),
      Department.countDocuments({ isActive: true }),
      // Category Breakdown
      Complaint.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      // Department Breakdown
      Complaint.aggregate([
        { $match: { department: { $ne: null } } },
        { $group: { _id: '$department', count: { $sum: 1 } } },
        {
          $lookup: {
            from: 'departments',
            localField: '_id',
            foreignField: '_id',
            as: 'deptInfo',
          },
        },
        { $unwind: '$deptInfo' },
        {
          $project: {
            name: '$deptInfo.name',
            count: 1,
          },
        },
      ]),
      // Priority Breakdown
      Complaint.aggregate([
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),
      // Recent Complaints
      Complaint.find()
        .populate('student', 'name studentId email avatar')
        .populate('department', 'name')
        .populate('assignedStaff', 'name avatar')
        .sort({ createdAt: -1 })
        .limit(6),
      // Recent Feedbacks
      Feedback.find()
        .populate('studentId', 'name studentId')
        .populate('complaintId', 'complaintId title category')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    // Format Category Stats with zeroes for missing
    const categoryStats = COMPLAINT_CATEGORIES.map((cat) => {
      const found = categoryStatsRaw.find((c) => c._id === cat);
      return { category: cat, count: found ? found.count : 0 };
    });

    // Format Priority Stats
    const priorityStats = COMPLAINT_PRIORITIES.map((p) => {
      const found = priorityStatsRaw.find((item) => item._id === p);
      return { priority: p, count: found ? found.count : 0 };
    });

    res.status(200).json({
      success: true,
      stats: {
        totalComplaints,
        pendingComplaints,
        inProgressComplaints,
        resolvedComplaints,
        closedComplaints,
        criticalComplaints,
        highComplaints,
        totalStudents,
        totalStaff,
        totalDepartments,
        resolutionRate:
          totalComplaints > 0
            ? Math.round(((resolvedComplaints + closedComplaints) / totalComplaints) * 100)
            : 0,
      },
      categoryStats,
      departmentStats: departmentStatsRaw,
      priorityStats,
      recentComplaints,
      recentFeedbacks,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get staff dashboard metrics and assigned queue
// @route   GET /api/dashboard/staff
// @access  Private (Staff)
export const getStaffDashboard = async (req, res, next) => {
  try {
    const staffId = req.user._id;
    const deptId = req.user.department;

    const [
      totalAssigned,
      assignedPending,
      inProgress,
      resolvedByMe,
      criticalAssigned,
      recentAssignedComplaints,
    ] = await Promise.all([
      Complaint.countDocuments({ assignedStaff: staffId }),
      Complaint.countDocuments({ assignedStaff: staffId, status: 'Assigned' }),
      Complaint.countDocuments({ assignedStaff: staffId, status: 'In Progress' }),
      Complaint.countDocuments({ 'resolutionDetails.resolvedBy': staffId, status: { $in: ['Resolved', 'Closed'] } }),
      Complaint.countDocuments({ assignedStaff: staffId, priority: 'Critical', status: { $nin: ['Resolved', 'Closed'] } }),
      Complaint.find({ assignedStaff: staffId })
        .populate('student', 'name studentId email phone avatar')
        .populate('department', 'name')
        .sort({ updatedAt: -1 })
        .limit(6),
    ]);

    // Also get unassigned complaints in this staff's department
    let departmentUnassigned = [];
    if (deptId) {
      departmentUnassigned = await Complaint.find({
        department: deptId,
        assignedStaff: null,
        status: { $in: ['Submitted', 'Under Review'] },
      })
        .populate('student', 'name studentId')
        .limit(5);
    }

    res.status(200).json({
      success: true,
      stats: {
        totalAssigned,
        assignedPending,
        inProgress,
        resolvedByMe,
        criticalAssigned,
        activeQueue: assignedPending + inProgress,
      },
      recentAssignedComplaints,
      departmentUnassigned,
    });
  } catch (error) {
    next(error);
  }
};
