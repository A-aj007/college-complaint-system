import Complaint from '../models/Complaint.js';
import ComplaintHistory from '../models/ComplaintHistory.js';
import Notification from '../models/Notification.js';
import Feedback from '../models/Feedback.js';
import User from '../models/User.js';
import Department from '../models/Department.js';
import { generateComplaintId } from '../utils/helpers.js';
import { emitToUser, emitToRole, emitToComplaint } from '../config/socket.js';

// Helper to find complaint by ObjectId or complaintId string
const findComplaintByIdOrCode = async (idParam) => {
  if (idParam.match(/^[0-9a-fA-F]{24}$/)) {
    return await Complaint.findById(idParam);
  }
  return await Complaint.findOne({ complaintId: idParam });
};

// @desc    Get complaints list with filtering, searching, and pagination
// @route   GET /api/complaints
// @access  Private (Role-based filtering)
export const getComplaints = async (req, res, next) => {
  try {
    const {
      status,
      category,
      priority,
      department,
      assignedStaff,
      student,
      scope, // 'assigned' | 'department' | 'all'
      search,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      order = 'desc',
    } = req.query;

    const query = {};

    // Role-based scoping
    if (req.user.role === 'student') {
      // By default, students see their own complaints
      query.student = req.user._id;
    } else if (req.user.role === 'staff') {
      // For staff: provide full transparency with scope options
      if (scope === 'assigned') {
        query.assignedStaff = req.user._id;
      } else if (scope === 'department' && req.user.department) {
        query.department = req.user.department;
      }
      // If scope === 'all' or not specified with assigned filter, staff can see all campus complaints
    }

    // Apply filters
    if (status && status !== 'all') {
      query.status = status;
    }
    if (category && category !== 'all') {
      query.category = category;
    }
    if (priority && priority !== 'all') {
      query.priority = priority;
    }
    if (department && department !== 'all') {
      query.department = department;
    }
    if (assignedStaff && assignedStaff !== 'all') {
      query.assignedStaff = assignedStaff;
    }
    if (student && (req.user.role === 'admin' || req.user.role === 'staff')) {
      query.student = student;
    }

    // Search keyword in title, complaintId, location, or description
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { title: searchRegex },
          { complaintId: searchRegex },
          { location: searchRegex },
          { description: searchRegex },
        ],
      });
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const skip = (pageNum - 1) * limitNum;
    const sortOrder = order === 'asc' ? 1 : -1;

    const [complaints, total] = await Promise.all([
      Complaint.find(query)
        .populate('student', 'name email studentId avatar')
        .populate('department', 'name')
        .populate('assignedStaff', 'name email phone avatar')
        .populate('resolutionDetails.resolvedBy', 'name role')
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limitNum),
      Complaint.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: complaints.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      complaints,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new complaint
// @route   POST /api/complaints
// @access  Private (Student)
export const createComplaint = async (req, res, next) => {
  try {
    const { title, description, category, location, priority, department } = req.body;

    const complaintId = await generateComplaintId(Complaint);

    // Process attachments from Multer
    const attachments = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => {
        attachments.push({
          url: `/uploads/${file.filename}`,
          filename: file.originalname,
          fileType: file.mimetype,
          size: file.size,
        });
      });
    }

    const complaint = await Complaint.create({
      complaintId,
      title,
      description,
      category,
      location,
      priority: priority || 'Medium',
      status: 'Submitted',
      student: req.user._id,
      department: department || null,
      attachments,
    });

    // Create initial history log
    await ComplaintHistory.create({
      complaintId: complaint._id,
      action: 'Complaint Submitted',
      previousStatus: '',
      newStatus: 'Submitted',
      performedBy: req.user._id,
      comment: 'Complaint created and submitted for review.',
    });

    // 1. Create student confirmation notification
    await Notification.create({
      user: req.user._id,
      complaint: complaint._id,
      title: 'Complaint Submitted',
      message: `Your complaint (${complaintId}: ${title}) has been registered successfully.`,
      type: 'status_update',
    });

    // 2. Notify all Admin and Staff users so there is full transparency
    const staffAndAdmins = await User.find({
      role: { $in: ['admin', 'staff'] },
      isActive: true,
    });

    if (staffAndAdmins.length > 0) {
      const staffNotifications = staffAndAdmins.map((u) => ({
        user: u._id,
        complaint: complaint._id,
        title: `New ${complaint.priority} Complaint: ${complaint.category}`,
        message: `${req.user.name} reported: "${complaint.title}" at ${complaint.location}`,
        type: 'general',
      }));
      await Notification.insertMany(staffNotifications);
    }

    // Emit live events via socket to both admin & staff
    const socketPayload = {
      complaintId: complaint.complaintId,
      _id: complaint._id,
      title: complaint.title,
      category: complaint.category,
      priority: complaint.priority,
      location: complaint.location,
      studentName: req.user.name,
      createdAt: complaint.createdAt,
    };

    emitToRole('admin', 'new_complaint', socketPayload);
    emitToRole('staff', 'new_complaint', socketPayload);
    emitToRole('admin', 'notification', socketPayload);
    emitToRole('staff', 'notification', socketPayload);

    const populatedComplaint = await Complaint.findById(complaint._id)
      .populate('student', 'name email studentId avatar')
      .populate('department', 'name');

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      complaint: populatedComplaint,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single complaint details with history, comments & feedback
// @route   GET /api/complaints/:id
// @access  Private
export const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await findComplaintByIdOrCode(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    // Authorization check: Student can only view their own complaint unless admin/staff
    if (
      req.user.role === 'student' &&
      complaint.student.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this complaint',
      });
    }

    // Populate relations
    await complaint.populate([
      { path: 'student', select: 'name email studentId phone avatar' },
      { path: 'department', select: 'name description head' },
      { path: 'assignedStaff', select: 'name email phone avatar department' },
      { path: 'resolutionDetails.resolvedBy', select: 'name role avatar' },
      { path: 'comments.user', select: 'name role avatar' },
    ]);

    // Fetch history and feedback in parallel
    const [history, feedback] = await Promise.all([
      ComplaintHistory.find({ complaintId: complaint._id })
        .populate('performedBy', 'name role avatar')
        .sort({ createdAt: 1 }),
      Feedback.findOne({ complaintId: complaint._id })
        .populate('studentId', 'name studentId'),
    ]);

    res.status(200).json({
      success: true,
      complaint,
      history,
      feedback,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update complaint basic details (if editable)
// @route   PUT /api/complaints/:id
// @access  Private (Author or Admin)
export const updateComplaint = async (req, res, next) => {
  try {
    const complaint = await findComplaintByIdOrCode(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    // Author check
    const isOwner = complaint.student.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to edit this complaint',
      });
    }

    // If student, can only edit if status is Submitted or Under Review
    if (isOwner && !['Submitted', 'Under Review'].includes(complaint.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot edit complaint once it is in '${complaint.status}' status.`,
      });
    }

    const { title, description, category, location, priority, department } = req.body;

    if (title) complaint.title = title;
    if (description) complaint.description = description;
    if (category) complaint.category = category;
    if (location) complaint.location = location;
    if (priority && isAdmin) complaint.priority = priority;
    if (department !== undefined && isAdmin) complaint.department = department;

    // Handle new attachments if uploaded
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => {
        complaint.attachments.push({
          url: `/uploads/${file.filename}`,
          filename: file.originalname,
          fileType: file.mimetype,
          size: file.size,
        });
      });
    }

    await complaint.save();

    await ComplaintHistory.create({
      complaintId: complaint._id,
      action: 'Complaint Updated',
      previousStatus: complaint.status,
      newStatus: complaint.status,
      performedBy: req.user._id,
      comment: 'Complaint details were updated.',
    });

    res.status(200).json({
      success: true,
      message: 'Complaint updated successfully',
      complaint,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete complaint
// @route   DELETE /api/complaints/:id
// @access  Private (Author if Submitted, or Admin)
export const deleteComplaint = async (req, res, next) => {
  try {
    const complaint = await findComplaintByIdOrCode(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    const isOwner = complaint.student.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isAdmin && (!isOwner || complaint.status !== 'Submitted')) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own complaint when in Submitted status.',
      });
    }

    await Promise.all([
      Complaint.findByIdAndDelete(complaint._id),
      ComplaintHistory.deleteMany({ complaintId: complaint._id }),
      Notification.deleteMany({ complaint: complaint._id }),
      Feedback.deleteMany({ complaintId: complaint._id }),
    ]);

    res.status(200).json({
      success: true,
      message: 'Complaint and related records deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign department and/or staff to a complaint
// @route   PUT /api/complaints/:id/assign
// @access  Private (Admin)
export const assignComplaint = async (req, res, next) => {
  try {
    const { departmentId, staffId, comment } = req.body;

    const complaint = await findComplaintByIdOrCode(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    let staffUser = null;
    if (staffId) {
      staffUser = await User.findById(staffId);
      if (!staffUser || staffUser.role !== 'staff') {
        return res.status(400).json({ success: false, message: 'Invalid staff member specified' });
      }
      complaint.assignedStaff = staffUser._id;
    }

    let dept = null;
    if (departmentId) {
      dept = await Department.findById(departmentId);
      if (!dept) {
        return res.status(400).json({ success: false, message: 'Invalid department specified' });
      }
      complaint.department = dept._id;
    }

    const previousStatus = complaint.status;
    if (['Submitted', 'Under Review'].includes(complaint.status)) {
      complaint.status = 'Assigned';
    }

    await complaint.save();

    // Log history
    const assignDescription = staffUser
      ? `Assigned to ${staffUser.name}${dept ? ` (${dept.name})` : ''}`
      : dept
      ? `Assigned to Department: ${dept.name}`
      : 'Assignment updated';

    await ComplaintHistory.create({
      complaintId: complaint._id,
      action: 'Staff/Department Assigned',
      previousStatus,
      newStatus: complaint.status,
      performedBy: req.user._id,
      comment: comment || assignDescription,
    });

    // Notify Student
    await Notification.create({
      user: complaint.student,
      complaint: complaint._id,
      title: 'Complaint Assigned',
      message: `Your complaint (${complaint.complaintId}) has been assigned to ${staffUser ? staffUser.name : 'the department'}.`,
      type: 'assignment',
    });
    emitToUser(complaint.student, 'notification', {
      title: 'Complaint Assigned',
      complaintId: complaint.complaintId,
    });

    // Notify Assigned Staff
    if (staffUser) {
      await Notification.create({
        user: staffUser._id,
        complaint: complaint._id,
        title: 'New Complaint Assigned',
        message: `You have been assigned complaint ${complaint.complaintId}: ${complaint.title}.`,
        type: 'assignment',
      });
      emitToUser(staffUser._id, 'notification', {
        title: 'New Complaint Assigned',
        complaintId: complaint.complaintId,
      });
    }

    const assignPayload = {
      complaintId: complaint.complaintId,
      complaintMongoId: complaint._id,
      status: complaint.status,
      assignedStaff: staffUser ? { _id: staffUser._id, name: staffUser.name, email: staffUser.email } : null,
    };

    emitToComplaint(complaint.complaintId, 'complaint_updated', assignPayload);
    emitToComplaint(complaint._id.toString(), 'complaint_updated', assignPayload);
    emitToUser(complaint.student, 'complaint_updated', assignPayload);
    emitToRole('admin', 'complaint_updated', assignPayload);
    emitToRole('staff', 'complaint_updated', assignPayload);

    res.status(200).json({
      success: true,
      message: 'Complaint assigned successfully',
      complaint,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update complaint status
// @route   PUT /api/complaints/:id/status
// @access  Private (Admin or Assigned Staff)
export const updateStatus = async (req, res, next) => {
  try {
    const { status, comment } = req.body;

    const complaint = await findComplaintByIdOrCode(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    // Role verification
    const isAdmin = req.user.role === 'admin';
    const isAssignedStaff =
      req.user.role === 'staff' &&
      complaint.assignedStaff &&
      complaint.assignedStaff.toString() === req.user._id.toString();

    if (!isAdmin && !isAssignedStaff) {
      return res.status(403).json({
        success: false,
        message: 'Only admins or the assigned staff member can change the status.',
      });
    }

    const previousStatus = complaint.status;
    complaint.status = status;
    await complaint.save();

    // Log history
    await ComplaintHistory.create({
      complaintId: complaint._id,
      action: `Status Changed to ${status}`,
      previousStatus,
      newStatus: status,
      performedBy: req.user._id,
      comment: comment || `Status updated from ${previousStatus} to ${status}`,
    });

    // Notify student
    await Notification.create({
      user: complaint.student,
      complaint: complaint._id,
      title: `Status Updated: ${status}`,
      message: `Your complaint (${complaint.complaintId}) status is now '${status}'.`,
      type: 'status_update',
    });
    emitToUser(complaint.student, 'notification', {
      title: `Status Updated: ${status}`,
      complaintId: complaint.complaintId,
    });

    const statusPayload = {
      complaintId: complaint.complaintId,
      complaintMongoId: complaint._id,
      status,
    };

    emitToComplaint(complaint.complaintId, 'complaint_updated', statusPayload);
    emitToComplaint(complaint._id.toString(), 'complaint_updated', statusPayload);
    emitToUser(complaint.student, 'complaint_updated', statusPayload);
    emitToRole('admin', 'complaint_updated', statusPayload);
    emitToRole('staff', 'complaint_updated', statusPayload);

    res.status(200).json({
      success: true,
      message: `Status updated to ${status}`,
      complaint,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update complaint priority
// @route   PUT /api/complaints/:id/priority
// @access  Private (Admin)
export const updatePriority = async (req, res, next) => {
  try {
    const { priority, comment } = req.body;

    const complaint = await findComplaintByIdOrCode(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    const previousPriority = complaint.priority;
    complaint.priority = priority;
    await complaint.save();

    await ComplaintHistory.create({
      complaintId: complaint._id,
      action: `Priority Changed to ${priority}`,
      previousStatus: complaint.status,
      newStatus: complaint.status,
      performedBy: req.user._id,
      comment: comment || `Priority changed from ${previousPriority} to ${priority}`,
    });

    emitToComplaint(complaint.complaintId, 'complaint_updated', { priority });

    res.status(200).json({
      success: true,
      message: `Priority updated to ${priority}`,
      complaint,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add comment/discussion to complaint
// @route   POST /api/complaints/:id/comments
// @access  Private
export const addComment = async (req, res, next) => {
  try {
    const { message, isInternal } = req.body;

    const complaint = await findComplaintByIdOrCode(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    const isStudent = req.user.role === 'student';
    const isOwner = complaint.student.toString() === req.user._id.toString();

    if (isStudent && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'You can only comment on your own complaints.',
      });
    }

    const newComment = {
      user: req.user._id,
      message,
      isInternal: !isStudent && isInternal ? true : false,
      createdAt: new Date(),
    };

    complaint.comments.push(newComment);
    await complaint.save();

    // Log history
    await ComplaintHistory.create({
      complaintId: complaint._id,
      action: 'Comment Added',
      previousStatus: complaint.status,
      newStatus: complaint.status,
      performedBy: req.user._id,
      comment: `Comment: "${message.substring(0, 80)}${message.length > 80 ? '...' : ''}"`,
    });

    // Notify recipient
    if (isStudent) {
      // Notify admin & assigned staff
      if (complaint.assignedStaff) {
        await Notification.create({
          user: complaint.assignedStaff,
          complaint: complaint._id,
          title: `New Comment on ${complaint.complaintId}`,
          message: `${req.user.name} (Student): "${message.substring(0, 60)}${message.length > 60 ? '...' : ''}"`,
          type: 'comment',
        });
        emitToUser(complaint.assignedStaff, 'notification', {
          title: `New Comment on ${complaint.complaintId}`,
          complaintId: complaint.complaintId,
        });
      }

      // Also notify Admins
      const adminUsers = await User.find({ role: 'admin', isActive: true });
      if (adminUsers.length > 0) {
        const adminNotifs = adminUsers.map((adm) => ({
          user: adm._id,
          complaint: complaint._id,
          title: `Student Comment: ${complaint.complaintId}`,
          message: `${req.user.name}: "${message.substring(0, 60)}${message.length > 60 ? '...' : ''}"`,
          type: 'comment',
        }));
        await Notification.insertMany(adminNotifs);
        emitToRole('admin', 'notification', {
          title: `Student Comment: ${complaint.complaintId}`,
          complaintId: complaint.complaintId,
        });
      }
    } else {
      // Staff or Admin commented, notify Student if not internal
      if (!newComment.isInternal) {
        await Notification.create({
          user: complaint.student,
          complaint: complaint._id,
          title: `New Message from ${req.user.role === 'admin' ? 'Admin' : 'Staff'}`,
          message: `${req.user.name}: "${message.substring(0, 60)}${message.length > 60 ? '...' : ''}"`,
          type: 'comment',
        });
        emitToUser(complaint.student, 'notification', {
          title: 'New Message',
          complaintId: complaint.complaintId,
        });
      }

      // If staff commented, notify admin too
      if (req.user.role === 'staff') {
        const adminUsers = await User.find({ role: 'admin', isActive: true });
        if (adminUsers.length > 0) {
          const adminNotifs = adminUsers.map((adm) => ({
            user: adm._id,
            complaint: complaint._id,
            title: `Staff Remark: ${complaint.complaintId}`,
            message: `${req.user.name} (Staff): "${message.substring(0, 60)}"`,
            type: 'comment',
          }));
          await Notification.insertMany(adminNotifs);
        }
      }
    }

    const commentBroadcastData = {
      complaintId: complaint.complaintId,
      complaintMongoId: complaint._id,
      comment: {
        user: {
          _id: req.user._id,
          name: req.user.name,
          role: req.user.role,
          avatar: req.user.avatar,
        },
        message,
        isInternal: newComment.isInternal,
        createdAt: newComment.createdAt,
      },
    };

    emitToComplaint(complaint.complaintId, 'new_comment', commentBroadcastData);
    emitToComplaint(complaint._id.toString(), 'new_comment', commentBroadcastData);
    emitToUser(complaint.student, 'new_comment', commentBroadcastData);
    if (complaint.assignedStaff) {
      emitToUser(complaint.assignedStaff, 'new_comment', commentBroadcastData);
    }
    emitToRole('admin', 'new_comment', commentBroadcastData);

    res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      comments: complaint.comments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Resolve complaint with resolution details
// @route   PUT /api/complaints/:id/resolve
// @access  Private (Staff or Admin)
export const resolveComplaint = async (req, res, next) => {
  try {
    const { resolutionNote } = req.body;

    const complaint = await findComplaintByIdOrCode(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    // Process resolution proof attachments if any
    const resolutionProof = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => {
        resolutionProof.push({
          url: `/uploads/${file.filename}`,
          filename: file.originalname,
          fileType: file.mimetype,
          size: file.size,
        });
      });
    }

    const previousStatus = complaint.status;
    complaint.status = 'Resolved';
    complaint.resolutionDetails = {
      resolvedBy: req.user._id,
      resolvedAt: new Date(),
      resolutionNote: resolutionNote || 'The issue has been resolved.',
      resolutionProof,
    };

    await complaint.save();

    // Log history
    await ComplaintHistory.create({
      complaintId: complaint._id,
      action: 'Complaint Resolved',
      previousStatus,
      newStatus: 'Resolved',
      performedBy: req.user._id,
      comment: resolutionNote || 'Issue marked as resolved.',
    });

    // Notify student
    await Notification.create({
      user: complaint.student,
      complaint: complaint._id,
      title: '🎉 Complaint Resolved!',
      message: `Your complaint (${complaint.complaintId}) has been resolved by ${req.user.name}. Please review the resolution and rate the service.`,
      type: 'resolution',
    });
    emitToUser(complaint.student, 'notification', {
      title: 'Complaint Resolved',
      complaintId: complaint.complaintId,
    });

    // Notify Admins
    const adminUsers = await User.find({ role: 'admin', isActive: true });
    if (adminUsers.length > 0) {
      const adminNotifs = adminUsers.map((adm) => ({
        user: adm._id,
        complaint: complaint._id,
        title: `Complaint Resolved: ${complaint.complaintId}`,
        message: `${req.user.name} (${req.user.role}) marked ticket as Resolved.`,
        type: 'resolution',
      }));
      await Notification.insertMany(adminNotifs);
      emitToRole('admin', 'notification', {
        title: `Complaint Resolved: ${complaint.complaintId}`,
        complaintId: complaint.complaintId,
      });
    }

    const updatePayload = {
      complaintId: complaint.complaintId,
      complaintMongoId: complaint._id,
      status: 'Resolved',
      resolutionDetails: complaint.resolutionDetails,
    };

    emitToComplaint(complaint.complaintId, 'complaint_updated', updatePayload);
    emitToComplaint(complaint._id.toString(), 'complaint_updated', updatePayload);
    emitToUser(complaint.student, 'complaint_updated', updatePayload);
    emitToRole('admin', 'complaint_updated', updatePayload);
    emitToRole('staff', 'complaint_updated', updatePayload);

    res.status(200).json({
      success: true,
      message: 'Complaint resolved successfully',
      complaint,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Close complaint
// @route   PUT /api/complaints/:id/close
// @access  Private (Student or Admin)
export const closeComplaint = async (req, res, next) => {
  try {
    const { comment } = req.body;

    const complaint = await findComplaintByIdOrCode(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    const previousStatus = complaint.status;
    complaint.status = 'Closed';
    await complaint.save();

    await ComplaintHistory.create({
      complaintId: complaint._id,
      action: 'Complaint Closed',
      previousStatus,
      newStatus: 'Closed',
      performedBy: req.user._id,
      comment: comment || 'Complaint was formally closed.',
    });

    // Notify student if closed by admin
    if (req.user.role === 'admin') {
      await Notification.create({
        user: complaint.student,
        complaint: complaint._id,
        title: 'Complaint Closed',
        message: `Your complaint (${complaint.complaintId}) has been closed.`,
        type: 'status_update',
      });
      emitToUser(complaint.student, 'notification', {
        title: 'Complaint Closed',
        complaintId: complaint.complaintId,
      });
    }

    emitToComplaint(complaint.complaintId, 'complaint_updated', { status: 'Closed' });

    res.status(200).json({
      success: true,
      message: 'Complaint closed successfully',
      complaint,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit student feedback for resolved/closed complaint
// @route   POST /api/complaints/:id/feedback
// @access  Private (Student)
export const submitFeedback = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;

    const complaint = await findComplaintByIdOrCode(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    if (complaint.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only submit feedback for your own complaints.',
      });
    }

    if (!['Resolved', 'Closed'].includes(complaint.status)) {
      return res.status(400).json({
        success: false,
        message: 'Feedback can only be submitted after the complaint is Resolved.',
      });
    }

    const existingFeedback = await Feedback.findOne({ complaintId: complaint._id });
    if (existingFeedback) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted feedback for this complaint.',
      });
    }

    const feedback = await Feedback.create({
      complaintId: complaint._id,
      studentId: req.user._id,
      rating: Number(rating),
      comment: comment || '',
    });

    await ComplaintHistory.create({
      complaintId: complaint._id,
      action: 'Feedback Submitted',
      previousStatus: complaint.status,
      newStatus: complaint.status,
      performedBy: req.user._id,
      comment: `Student gave a ${rating}-star rating: "${comment || 'No comment'}"`,
    });

    res.status(201).json({
      success: true,
      message: 'Thank you! Your feedback has been recorded.',
      feedback,
    });
  } catch (error) {
    next(error);
  }
};
