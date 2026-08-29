import Department from '../models/Department.js';
import User from '../models/User.js';
import Complaint from '../models/Complaint.js';

// @desc    Get all departments
// @route   GET /api/departments
// @access  Private
export const getDepartments = async (req, res, next) => {
  try {
    const departments = await Department.find()
      .populate('head', 'name email phone avatar')
      .populate('staff', 'name email phone avatar');

    // Aggregate active complaints count per department
    const complaintCounts = await Complaint.aggregate([
      { $match: { status: { $nin: ['Resolved', 'Closed'] }, department: { $ne: null } } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
    ]);

    const countMap = {};
    complaintCounts.forEach((c) => {
      countMap[c._id.toString()] = c.count;
    });

    const departmentsWithStats = departments.map((dept) => {
      const d = dept.toObject();
      d.activeComplaintsCount = countMap[dept._id.toString()] || 0;
      d.staffCount = dept.staff?.length || 0;
      return d;
    });

    res.status(200).json({
      success: true,
      departments: departmentsWithStats,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single department
// @route   GET /api/departments/:id
// @access  Private
export const getDepartmentById = async (req, res, next) => {
  try {
    const department = await Department.findById(req.params.id)
      .populate('head', 'name email phone avatar')
      .populate('staff', 'name email phone avatar');

    if (!department) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }

    res.status(200).json({
      success: true,
      department,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new department
// @route   POST /api/departments
// @access  Private (Admin)
export const createDepartment = async (req, res, next) => {
  try {
    const { name, description, headId, staffIds } = req.body;

    const existing = await Department.findOne({ name: name.trim() });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'A department with this name already exists.',
      });
    }

    const department = await Department.create({
      name: name.trim(),
      description: description || '',
      head: headId || null,
      staff: staffIds || [],
    });

    // If staff provided, update their department references
    if (staffIds && staffIds.length > 0) {
      await User.updateMany(
        { _id: { $in: staffIds } },
        { $set: { department: department._id } }
      );
    }

    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      department,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update department
// @route   PUT /api/departments/:id
// @access  Private (Admin)
export const updateDepartment = async (req, res, next) => {
  try {
    const { name, description, headId, staffIds, isActive } = req.body;

    const department = await Department.findById(req.params.id);
    if (!department) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }

    if (name) department.name = name.trim();
    if (description !== undefined) department.description = description;
    if (headId !== undefined) department.head = headId || null;
    if (isActive !== undefined) department.isActive = isActive;
    if (staffIds !== undefined) {
      department.staff = staffIds;
      // Sync user records
      await User.updateMany(
        { _id: { $in: staffIds } },
        { $set: { department: department._id } }
      );
    }

    await department.save();

    res.status(200).json({
      success: true,
      message: 'Department updated successfully',
      department,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete department
// @route   DELETE /api/departments/:id
// @access  Private (Admin)
export const deleteDepartment = async (req, res, next) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }

    // Check if complaints are assigned to this department
    const activeComplaints = await Complaint.countDocuments({
      department: department._id,
      status: { $nin: ['Resolved', 'Closed'] },
    });

    if (activeComplaints > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete department with ${activeComplaints} active complaints. Reassign them first or deactivate the department.`,
      });
    }

    // Clear department reference on staff users
    await User.updateMany({ department: department._id }, { $set: { department: null } });
    await Department.findByIdAndDelete(department._id);

    res.status(200).json({
      success: true,
      message: 'Department deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
