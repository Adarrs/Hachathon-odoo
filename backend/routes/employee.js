import express from 'express';
import User from '../models/User.js';
import Attendance from '../models/Attendance.js';
import Leave from '../models/Leave.js';

const router = express.Router();

// Get employee profile
router.get('/profile/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select('-password -otp -otpExpiry');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update employee profile
router.put('/profile/:userId', async (req, res) => {
  try {
    const { name, department, position, phone, profilePicture, jobDetails } = req.body;
    const updateData = { name, department, position, phone };
    
    if (profilePicture !== undefined) updateData.profilePicture = profilePicture;
    if (jobDetails) updateData.jobDetails = jobDetails;
    // Salary structure removed - only admin can update via /salary endpoint
    
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      updateData,
      { new: true, runValidators: true }
    ).select('-password -otp -otpExpiry');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Ensure salary structure currency is always INR if it exists
    if (user.salaryStructure) {
      user.salaryStructure.currency = 'INR';
      // Calculate net salary
      const basic = user.salaryStructure.basicSalary || 0;
      const allowances = user.salaryStructure.allowances || {};
      const deductions = user.salaryStructure.deductions || {};
      const totalAllowances = (allowances.housing || 0) + (allowances.transport || 0) + 
                             (allowances.medical || 0) + (allowances.other || 0);
      const totalDeductions = (deductions.tax || 0) + (deductions.insurance || 0) + 
                             (deductions.other || 0);
      user.salaryStructure.netSalary = basic + totalAllowances - totalDeductions;
      await user.save();
    }

    res.json({ 
      message: 'Profile updated successfully', 
      user: {
        id: user._id.toString(),
        email: user.email,
        role: user.role,
        name: user.name,
        department: user.department,
        position: user.position,
        phone: user.phone,
        employeeId: user.employeeId,
        profilePicture: user.profilePicture,
        jobDetails: user.jobDetails,
        salaryStructure: user.salaryStructure,
        documents: user.documents
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Upload document
router.post('/documents/:userId', async (req, res) => {
  try {
    const { name, type, url } = req.body;
    const user = await User.findById(req.params.userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.documents.push({ name, type, url });
    await user.save();

    res.json({ 
      message: 'Document uploaded successfully',
      documents: user.documents
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete document
router.delete('/documents/:userId/:docId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.documents = user.documents.filter(doc => doc._id.toString() !== req.params.docId);
    await user.save();

    res.json({ 
      message: 'Document deleted successfully',
      documents: user.documents
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all employees (Admin only)
router.get('/all', async (req, res) => {
  try {
    const employees = await User.find({ role: 'employee' })
      .select('-password -otp -otpExpiry')
      .sort({ name: 1 });
    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get employee details with attendance and leave stats
router.get('/details/:userId', async (req, res) => {
  try {
    const employee = await User.findById(req.params.userId).select('-password -otp -otpExpiry');
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Get attendance records (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const attendance = await Attendance.find({
      userId: req.params.userId,
      date: { $gte: thirtyDaysAgo }
    }).sort({ date: -1 });

    // Get all leave requests
    const leaves = await Leave.find({ userId: req.params.userId })
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 });

    // Calculate leave balance (assuming 20 days per year)
    const currentYear = new Date().getFullYear();
    const yearStart = new Date(currentYear, 0, 1);
    const approvedLeaves = leaves.filter(leave => 
      leave.status === 'approved' && 
      new Date(leave.startDate) >= yearStart
    );
    
    let totalDaysUsed = 0;
    approvedLeaves.forEach(leave => {
      const start = new Date(leave.startDate);
      const end = new Date(leave.endDate);
      const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
      totalDaysUsed += days;
    });

    const totalLeaveDays = 20; // Annual leave allocation
    const remainingLeave = Math.max(0, totalLeaveDays - totalDaysUsed);

    res.json({
      employee,
      attendance,
      leaves,
      leaveStats: {
        totalAllocated: totalLeaveDays,
        used: totalDaysUsed,
        remaining: remainingLeave
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update employee salary structure (Admin only)
router.put('/salary/:userId', async (req, res) => {
  try {
    const { salaryStructure } = req.body;
    
    // Ensure currency is always INR
    if (salaryStructure) {
      salaryStructure.currency = 'INR';
    }

    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { salaryStructure },
      { new: true, runValidators: true }
    ).select('-password -otp -otpExpiry');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Calculate net salary
    const basic = user.salaryStructure?.basicSalary || 0;
    const allowances = user.salaryStructure?.allowances || {};
    const deductions = user.salaryStructure?.deductions || {};
    const totalAllowances = (allowances.housing || 0) + (allowances.transport || 0) + 
                           (allowances.medical || 0) + (allowances.other || 0);
    const totalDeductions = (deductions.tax || 0) + (deductions.insurance || 0) + 
                           (deductions.other || 0);
    const netSalary = basic + totalAllowances - totalDeductions;
    
    // Update net salary
    if (user.salaryStructure) {
      user.salaryStructure.netSalary = netSalary;
      await user.save();
    }

    res.json({ 
      message: 'Salary structure updated successfully', 
      user: {
        id: user._id.toString(),
        email: user.email,
        role: user.role,
        name: user.name,
        department: user.department,
        position: user.position,
        phone: user.phone,
        employeeId: user.employeeId,
        salaryStructure: user.salaryStructure
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;

