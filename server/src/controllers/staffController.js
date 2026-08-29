import User from '../models/User.js';
import Department from '../models/Department.js';
import Complaint from '../models/Complaint.js';

// @desc    Get all staff members with workload statistics
// @route   GET /api/staff
// @access  Private (Admin & Staff)
export const getStaffList = async (req, res, next) => {
  try {
    const staffMembers = await User.find({ role: 'staff' })
      .populate('department', 'name')
      .sort({ name: 1 });

    // Aggregate workload metrics for each staff
    const assignedComplaints = await Complaint.aggregate([
      { $match: { assignedStaff: { $ne: null } } },
      {
        $group: {
          _id: '$assignedStaff',
          totalAssigned: { $sum: 1 },
          activeComplaints: {
            $sum: {
              $cond: [{ $in: ['$status', ['Assigned', 'In Progress', 'Under Review']] }, 1, 0],
            },
          },
          resolvedComplaints: {
            $sum: {
              $cond: [{ $in: ['$status', ['Resolved', 'Closed']] }, 1, 0],
            },
          },
        },
      },
    ]);

    const statsMap = {};
    assignedComplaints.forEach((s) => {
      statsMap[s._id.toString()] = s;
    });

    const staffWithWorkload = staffMembers.map((staff) => {
      const s = staff.toObject();
      const stats = statsMap[staff._id.toString()] || {
        totalAssigned: 0,
        activeComplaints: 0,
        resolvedComplaints: 0,
      };
      s.totalAssigned = stats.totalAssigned;
      s.activeComplaints = stats.activeComplaints;
      s.resolvedComplaints = stats.resolvedComplaints;
      return s;
    });

    res.status(200).json({
      success: true,
      staff: staffWithWorkload,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new staff member
// @route   POST /api/staff
// @access  Private (Admin)
export const createStaff = async (req, res, next) => {
  try {
    const { name, email, password, phone, departmentId } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'A user with this email address already exists.',
      });
    }

    let department = null;
    if (departmentId) {
      department = await Department.findById(departmentId);
      if (!department) {
        return res.status(400).json({ success: false, message: 'Invalid department specified' });
      }
    }

    const newStaff = await User.create({
      name,
      email: email.toLowerCase(),
      password: password || 'Staff@123',
      role: 'staff',
      phone: phone || '',
      department: department ? department._id : null,
      isActive: true,
    });

    if (department) {
      if (!department.staff.includes(newStaff._id)) {
        department.staff.push(newStaff._id);
        await department.save();
      }
    }

    const staffObj = newStaff.toObject();
    delete staffObj.password;

    res.status(201).json({
      success: true,
      message: 'Staff member created successfully',
      staff: staffObj,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update staff member
// @route   PUT /api/staff/:id
// @access  Private (Admin)
export const updateStaff = async (req, res, next) => {
  try {
    const { name, phone, departmentId, isActive, password } = req.body;

    const staff = await User.findOne({ _id: req.params.id, role: 'staff' });
    if (!staff) {
      return res.status(404).json({ success: false, message: 'Staff member not found' });
    }

    if (name) staff.name = name;
    if (phone !== undefined) staff.phone = phone;
    if (isActive !== undefined) staff.isActive = isActive;
    if (password) staff.password = password;

    if (departmentId !== undefined) {
      const oldDeptId = staff.department;
      staff.department = departmentId || null;

      // Update old department staff array
      if (oldDeptId) {
        await Department.findByIdAndUpdate(oldDeptId, {
          $pull: { staff: staff._id },
        });
      }

      // Add to new department staff array
      if (departmentId) {
        await Department.findByIdAndUpdate(departmentId, {
          $addToSet: { staff: staff._id },
        });
      }
    }

    await staff.save();

    res.status(200).json({
      success: true,
      message: 'Staff member updated successfully',
      staff,
    });
  } catch (error) {
    next(error);
  }
};
