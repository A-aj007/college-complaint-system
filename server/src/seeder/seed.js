import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

import User from '../models/User.js';
import Department from '../models/Department.js';
import Complaint from '../models/Complaint.js';
import ComplaintHistory from '../models/ComplaintHistory.js';
import Notification from '../models/Notification.js';
import Feedback from '../models/Feedback.js';

dotenv.config();

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/college_complaint_system';
    await mongoose.connect(mongoUri);
    console.log(`[Seeder] Connected to MongoDB at: ${mongoUri}`);

    // Clear existing collections
    console.log('[Seeder] Clearing existing data...');
    await Promise.all([
      User.deleteMany(),
      Department.deleteMany(),
      Complaint.deleteMany(),
      ComplaintHistory.deleteMany(),
      Notification.deleteMany(),
      Feedback.deleteMany(),
    ]);

    console.log('[Seeder] Creating Users...');

    // 1. Create Admin
    const admin = await User.create({
      name: 'System Administrator',
      email: 'admin@college.edu',
      password: 'Admin@123',
      role: 'admin',
      phone: '+1 (555) 019-2834',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      isActive: true,
      lastLogin: new Date(),
    });

    // 2. Create Staff Members
    const staffIT = await User.create({
      name: 'Alex Vance',
      email: 'staff.it@college.edu',
      password: 'Staff@123',
      role: 'staff',
      phone: '+1 (555) 019-3344',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      isActive: true,
    });

    const staffElectrical = await User.create({
      name: 'Sarah Jenkins',
      email: 'staff.electrical@college.edu',
      password: 'Staff@123',
      role: 'staff',
      phone: '+1 (555) 019-4455',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      isActive: true,
    });

    const staffHostel = await User.create({
      name: 'Marcus Sterling',
      email: 'staff.hostel@college.edu',
      password: 'Staff@123',
      role: 'staff',
      phone: '+1 (555) 019-5566',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      isActive: true,
    });

    const staffCivil = await User.create({
      name: 'David Miller',
      email: 'staff.civil@college.edu',
      password: 'Staff@123',
      role: 'staff',
      phone: '+1 (555) 019-6677',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
      isActive: true,
    });

    // 3. Create Students
    const student1 = await User.create({
      name: 'Rohit Sharma',
      email: 'student@college.edu',
      password: 'Student@123',
      role: 'student',
      studentId: 'STU-2024-001',
      phone: '+1 (555) 019-1122',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
      isActive: true,
      lastLogin: new Date(),
    });

    const student2 = await User.create({
      name: 'Priya Patel',
      email: 'priya.patel@college.edu',
      password: 'Student@123',
      role: 'student',
      studentId: 'STU-2024-042',
      phone: '+1 (555) 019-7788',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      isActive: true,
    });

    const student3 = await User.create({
      name: 'Arjun Kumar',
      email: 'arjun.kumar@college.edu',
      password: 'Student@123',
      role: 'student',
      studentId: 'STU-2024-108',
      phone: '+1 (555) 019-8899',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
      isActive: true,
    });

    console.log('[Seeder] Creating Departments...');
    // 4. Create Departments
    const deptIT = await Department.create({
      name: 'IT & Network Services',
      description: 'Campus Wi-Fi, Computer Labs, Server Infrastructure & Portal Maintenance',
      head: admin._id,
      staff: [staffIT._id],
    });

    const deptElectrical = await Department.create({
      name: 'Electrical & Power Supply',
      description: 'Power backup, classroom projectors, lighting, air conditioning & wiring',
      head: admin._id,
      staff: [staffElectrical._id],
    });

    const deptHostel = await Department.create({
      name: 'Hostel & Residential Facilities',
      description: 'Dormitory rooms, mess sanitation, water coolers, and student amenities',
      head: staffHostel._id,
      staff: [staffHostel._id],
    });

    const deptCivil = await Department.create({
      name: 'Infrastructure & Civil Works',
      description: 'Building maintenance, carpentry, plumbing, washrooms & sports facilities',
      head: admin._id,
      staff: [staffCivil._id],
    });

    const deptCleanliness = await Department.create({
      name: 'Cleanliness & Sanitation',
      description: 'Daily housekeeping, waste management, campus hygiene & sanitization',
      head: admin._id,
      staff: [],
    });

    const deptLibrary = await Department.create({
      name: 'Library & Academic Resources',
      description: 'Central library, quiet study zones, e-resource portals, and book management',
      head: admin._id,
      staff: [],
    });

    // Update staff with department IDs
    staffIT.department = deptIT._id;
    await staffIT.save();
    staffElectrical.department = deptElectrical._id;
    await staffElectrical.save();
    staffHostel.department = deptHostel._id;
    await staffHostel.save();
    staffCivil.department = deptCivil._id;
    await staffCivil.save();

    console.log('[Seeder] Creating Sample Complaints & Timelines...');

    // Complaint 1: Resolved Complaint with Feedback
    const complaint1 = await Complaint.create({
      complaintId: 'CMP-2026-0001',
      title: 'High-speed Wi-Fi not working in Computer Lab 3',
      description:
        'The wireless router in CS Computer Lab 3 has been disconnecting every 5 minutes during the afternoon sessions. Students are unable to submit practical lab assignments on time.',
      category: 'Wi-Fi / Internet',
      location: 'Block B, 3rd Floor, Lab 3',
      priority: 'High',
      status: 'Resolved',
      student: student1._id,
      department: deptIT._id,
      assignedStaff: staffIT._id,
      resolutionDetails: {
        resolvedBy: staffIT._id,
        resolvedAt: new Date(Date.now() - 24 * 3600 * 1000),
        resolutionNote:
          'Replaced the faulty switch port and reset the AP firmware. Signal strength tested and verified with 100Mbps stable throughput.',
      },
      comments: [
        {
          user: student1._id,
          message: 'Is there any ETA on this? We have an evaluation tomorrow.',
          createdAt: new Date(Date.now() - 48 * 3600 * 1000),
        },
        {
          user: staffIT._id,
          message: 'Inspecting the router right now. Will replace the switch by evening.',
          createdAt: new Date(Date.now() - 36 * 3600 * 1000),
        },
      ],
      createdAt: new Date(Date.now() - 72 * 3600 * 1000),
    });

    await ComplaintHistory.create([
      {
        complaintId: complaint1._id,
        action: 'Complaint Submitted',
        previousStatus: '',
        newStatus: 'Submitted',
        performedBy: student1._id,
        comment: 'Complaint registered by student.',
        createdAt: new Date(Date.now() - 72 * 3600 * 1000),
      },
      {
        complaintId: complaint1._id,
        action: 'Staff Assigned',
        previousStatus: 'Submitted',
        newStatus: 'Assigned',
        performedBy: admin._id,
        comment: 'Assigned to Alex Vance (IT Department)',
        createdAt: new Date(Date.now() - 60 * 3600 * 1000),
      },
      {
        complaintId: complaint1._id,
        action: 'Status Changed to In Progress',
        previousStatus: 'Assigned',
        newStatus: 'In Progress',
        performedBy: staffIT._id,
        comment: 'Hardware diagnostics initiated on router AP-03.',
        createdAt: new Date(Date.now() - 40 * 3600 * 1000),
      },
      {
        complaintId: complaint1._id,
        action: 'Complaint Resolved',
        previousStatus: 'In Progress',
        newStatus: 'Resolved',
        performedBy: staffIT._id,
        comment: 'Replaced faulty switch port and verified connection.',
        createdAt: new Date(Date.now() - 24 * 3600 * 1000),
      },
    ]);

    await Feedback.create({
      complaintId: complaint1._id,
      studentId: student1._id,
      rating: 5,
      comment: 'Super fast turnaround! The internet is working seamlessly now. Thanks Alex!',
      createdAt: new Date(Date.now() - 12 * 3600 * 1000),
    });

    // Complaint 2: In Progress Critical Complaint
    const complaint2 = await Complaint.create({
      complaintId: 'CMP-2026-0002',
      title: 'Power fluctuation and projector sparking in Seminar Hall A',
      description:
        'During the guest lecture, the main overhead projector sparked and shut off. The electrical socket is emitting a burnt odor. Poses potential safety hazard.',
      category: 'Electrical',
      location: 'Main Auditorium Block, Seminar Hall A',
      priority: 'Critical',
      status: 'In Progress',
      student: student2._id,
      department: deptElectrical._id,
      assignedStaff: staffElectrical._id,
      comments: [
        {
          user: staffElectrical._id,
          message:
            'Circuit breaker has been tripped for safety. Procuring replacement fuse and surge suppressor.',
          createdAt: new Date(Date.now() - 6 * 3600 * 1000),
        },
      ],
      createdAt: new Date(Date.now() - 14 * 3600 * 1000),
    });

    await ComplaintHistory.create([
      {
        complaintId: complaint2._id,
        action: 'Complaint Submitted',
        previousStatus: '',
        newStatus: 'Submitted',
        performedBy: student2._id,
        comment: 'Critical hazard reported.',
        createdAt: new Date(Date.now() - 14 * 3600 * 1000),
      },
      {
        complaintId: complaint2._id,
        action: 'Escalated & Assigned',
        previousStatus: 'Submitted',
        newStatus: 'Assigned',
        performedBy: admin._id,
        comment: 'Priority set to Critical. Assigned immediately to Sarah Jenkins.',
        createdAt: new Date(Date.now() - 12 * 3600 * 1000),
      },
      {
        complaintId: complaint2._id,
        action: 'Status Changed to In Progress',
        previousStatus: 'Assigned',
        newStatus: 'In Progress',
        performedBy: staffElectrical._id,
        comment: 'Emergency maintenance team dispatched.',
        createdAt: new Date(Date.now() - 8 * 3600 * 1000),
      },
    ]);

    // Complaint 3: Assigned Hostel Complaint
    const complaint3 = await Complaint.create({
      complaintId: 'CMP-2026-0003',
      title: 'Water cooler leaking and cooling unit broken in Hostel Wing B',
      description:
        'The water cooler on the 2nd floor of Hostel Wing B is dispensing room-temperature water and continuously leaking onto the corridor tiles, making the floor slippery.',
      category: 'Hostel',
      location: 'Boys Hostel Wing B, 2nd Floor Corridor',
      priority: 'Medium',
      status: 'Assigned',
      student: student1._id,
      department: deptHostel._id,
      assignedStaff: staffHostel._id,
      createdAt: new Date(Date.now() - 8 * 3600 * 1000),
    });

    await ComplaintHistory.create([
      {
        complaintId: complaint3._id,
        action: 'Complaint Submitted',
        previousStatus: '',
        newStatus: 'Submitted',
        performedBy: student1._id,
        comment: 'Student submitted water cooler repair request.',
        createdAt: new Date(Date.now() - 8 * 3600 * 1000),
      },
      {
        complaintId: complaint3._id,
        action: 'Department Assigned',
        previousStatus: 'Submitted',
        newStatus: 'Assigned',
        performedBy: admin._id,
        comment: 'Assigned to Marcus Sterling (Hostel Warden)',
        createdAt: new Date(Date.now() - 4 * 3600 * 1000),
      },
    ]);

    // Complaint 4: Under Review Classroom Complaint
    const complaint4 = await Complaint.create({
      complaintId: 'CMP-2026-0004',
      title: 'Broken benches and damaged whiteboard in Lecture Room 204',
      description:
        'Three dual-desk benches have loose iron frames and sharp edges. Also the whiteboard has deep marker scratches that cannot be erased.',
      category: 'Classroom',
      location: 'Academic Block 1, Room 204',
      priority: 'Low',
      status: 'Under Review',
      student: student3._id,
      createdAt: new Date(Date.now() - 5 * 3600 * 1000),
    });

    await ComplaintHistory.create([
      {
        complaintId: complaint4._id,
        action: 'Complaint Submitted',
        previousStatus: '',
        newStatus: 'Submitted',
        performedBy: student3._id,
        comment: 'Classroom repair request submitted.',
        createdAt: new Date(Date.now() - 5 * 3600 * 1000),
      },
      {
        complaintId: complaint4._id,
        action: 'Status Changed to Under Review',
        previousStatus: 'Submitted',
        newStatus: 'Under Review',
        performedBy: admin._id,
        comment: 'Admin reviewing resource requirements.',
        createdAt: new Date(Date.now() - 2 * 3600 * 1000),
      },
    ]);

    // Complaint 5: Newly Submitted Cleanliness Complaint
    const complaint5 = await Complaint.create({
      complaintId: 'CMP-2026-0005',
      title: 'Overflowing dustbins and uncleaned washroom in Library Ground Floor',
      description:
        'The trash bins outside the digital reading area are overflowing, and the ground floor washrooms lack hand soap and paper towels.',
      category: 'Cleanliness',
      location: 'Central Library, Ground Floor East Wing',
      priority: 'High',
      status: 'Submitted',
      student: student2._id,
      createdAt: new Date(Date.now() - 1 * 3600 * 1000),
    });

    await ComplaintHistory.create([
      {
        complaintId: complaint5._id,
        action: 'Complaint Submitted',
        previousStatus: '',
        newStatus: 'Submitted',
        performedBy: student2._id,
        comment: 'Complaint created by Priya Patel.',
        createdAt: new Date(Date.now() - 1 * 3600 * 1000),
      },
    ]);

    // Complaint 6: Closed Infrastructure Complaint
    const complaint6 = await Complaint.create({
      complaintId: 'CMP-2026-0006',
      title: 'Main entrance gate pedestrian latch jamming',
      description: 'The small pedestrian turnstile gate at the south entrance was sticking.',
      category: 'Infrastructure',
      location: 'Campus South Gate',
      priority: 'Low',
      status: 'Closed',
      student: student1._id,
      department: deptCivil._id,
      assignedStaff: staffCivil._id,
      resolutionDetails: {
        resolvedBy: staffCivil._id,
        resolvedAt: new Date(Date.now() - 5 * 24 * 3600 * 1000),
        resolutionNote: 'Lubricated hinges and realigned lock latch pin.',
      },
      createdAt: new Date(Date.now() - 7 * 24 * 3600 * 1000),
    });

    await ComplaintHistory.create([
      {
        complaintId: complaint6._id,
        action: 'Complaint Resolved',
        previousStatus: 'In Progress',
        newStatus: 'Resolved',
        performedBy: staffCivil._id,
        comment: 'Lock latch fixed.',
        createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000),
      },
      {
        complaintId: complaint6._id,
        action: 'Complaint Closed',
        previousStatus: 'Resolved',
        newStatus: 'Closed',
        performedBy: admin._id,
        comment: 'Verified and closed.',
        createdAt: new Date(Date.now() - 4 * 24 * 3600 * 1000),
      },
    ]);

    // Create Initial Notifications
    console.log('[Seeder] Creating Notifications...');
    await Notification.create([
      {
        user: student1._id,
        complaint: complaint1._id,
        title: 'Complaint Resolved!',
        message: 'Your complaint (CMP-2026-0001: High-speed Wi-Fi) has been resolved by Alex Vance.',
        type: 'resolution',
        isRead: true,
        createdAt: new Date(Date.now() - 24 * 3600 * 1000),
      },
      {
        user: student2._id,
        complaint: complaint2._id,
        title: 'Complaint In Progress',
        message: 'Your complaint (CMP-2026-0002) is currently being worked on by Sarah Jenkins.',
        type: 'status_update',
        isRead: false,
        createdAt: new Date(Date.now() - 8 * 3600 * 1000),
      },
      {
        user: staffIT._id,
        complaint: complaint1._id,
        title: '5-Star Feedback Received',
        message: 'Rohit Sharma gave 5-star rating for complaint CMP-2026-0001.',
        type: 'comment',
        isRead: false,
        createdAt: new Date(Date.now() - 12 * 3600 * 1000),
      },
      {
        user: staffElectrical._id,
        complaint: complaint2._id,
        title: 'Critical Complaint Assigned',
        message: 'You have been assigned critical complaint CMP-2026-0002.',
        type: 'assignment',
        isRead: false,
        createdAt: new Date(Date.now() - 12 * 3600 * 1000),
      },
    ]);

    console.log('====================================================');
    console.log('✅ Database Seeded Successfully!');
    console.log('====================================================');
    console.log('🔑 TEST CREDENTIALS:');
    console.log('----------------------------------------------------');
    console.log('👑 Admin:');
    console.log('   Email:    admin@college.edu');
    console.log('   Password: Admin@123');
    console.log('----------------------------------------------------');
    console.log('🛠️ Staff Members:');
    console.log('   Email:    staff.it@college.edu');
    console.log('   Email:    staff.electrical@college.edu');
    console.log('   Email:    staff.hostel@college.edu');
    console.log('   Email:    staff.civil@college.edu');
    console.log('   Password: Staff@123');
    console.log('----------------------------------------------------');
    console.log('🎓 Students:');
    console.log('   Email:    student@college.edu');
    console.log('   Email:    priya.patel@college.edu');
    console.log('   Email:    arjun.kumar@college.edu');
    console.log('   Password: Student@123');
    console.log('====================================================');

    process.exit(0);
  } catch (error) {
    console.error('[Seeder Error]', error);
    process.exit(1);
  }
};

seedData();
