import express from 'express';
import User from '../models/User.js';

const router = express.Router();

// Sign Up (Registration)
router.post('/signup', async (req, res) => {
  try {
    const { email, password, name, role, department, position, phone, employeeId } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ message: 'Email, password, and name are required' });
    }

    // Validate role
    const validRoles = ['employee', 'admin'];
    const userRole = role || 'employee';
    if (!validRoles.includes(userRole)) {
      return res.status(400).json({ message: 'Invalid role. Must be employee or admin' });
    }

    // Validate Employee ID (must be exactly 8 characters for employees)
    if (userRole === 'employee') {
      if (!employeeId || employeeId.length !== 8) {
        return res.status(400).json({ message: 'Employee ID must be exactly 8 characters' });
      }
      
      // Check if employee ID already exists
      const existingEmployeeId = await User.findOne({ employeeId });
      if (existingEmployeeId) {
        return res.status(400).json({ message: 'Employee ID already exists' });
      }
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Create new user
    const user = new User({
      email,
      password, // Plain text for MVP
      name,
      department: department || '',
      position: position || '',
      phone: phone || '',
      employeeId: userRole === 'employee' ? employeeId : undefined,
      role: userRole
    });

    await user.save();

    // Return user data (without password)
    res.status(201).json({
      message: 'Registration successful',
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
    if (error.code === 11000) {
      if (error.keyPattern?.employeeId) {
        return res.status(400).json({ message: 'Employee ID already exists' });
      }
      return res.status(400).json({ message: 'User with this email already exists' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Sign In
router.post('/signin', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Plain text password comparison for MVP
    if (user.password !== password) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Return user data (without password)
    res.json({
      message: 'Sign in successful',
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
    if (error.code === 11000) {
      if (error.keyPattern?.employeeId) {
        return res.status(400).json({ message: 'Employee ID already exists' });
      }
      return res.status(400).json({ message: 'User with this email already exists' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Forgot Password - Generate OTP
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal if user exists for security
      return res.json({ message: 'If email exists, OTP has been sent' });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store OTP in user document (for MVP, we'll use a simple approach)
    // In production, use Redis or a separate OTP collection with expiration
    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    await user.save();

    // In production, send OTP via email/SMS
    // For MVP, we'll return it (NOT for production!)
    console.log(`OTP for ${email}: ${otp}`);

    res.json({ 
      message: 'OTP sent to email (check console for MVP)', 
      otp: otp // Remove this in production!
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Reset Password with OTP
router.post('/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ message: 'Email, OTP, and new password are required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check OTP
    if (!user.otp || user.otp !== otp) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    // Check OTP expiry
    if (!user.otpExpiry || new Date() > user.otpExpiry) {
      return res.status(400).json({ message: 'OTP has expired' });
    }

    // Update password
    user.password = newPassword;
    user.otp = undefined;
    user.otpExpiry = undefined;
    await user.save();

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// OTP Login - Generate OTP
router.post('/otp-login', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal if user exists for security
      return res.json({ message: 'If email exists, OTP has been sent' });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store OTP in user document
    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    await user.save();

    // In production, send OTP via email/SMS
    // For MVP, we'll return it (NOT for production!)
    console.log(`OTP for ${email}: ${otp}`);

    res.json({ 
      message: 'OTP sent to email (check console for MVP)', 
      otp: otp // Remove this in production!
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Verify OTP and Login
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: 'Email and OTP are required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check OTP
    if (!user.otp || user.otp !== otp) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    // Check OTP expiry
    if (!user.otpExpiry || new Date() > user.otpExpiry) {
      return res.status(400).json({ message: 'OTP has expired' });
    }

    // Clear OTP
    user.otp = undefined;
    user.otpExpiry = undefined;
    await user.save();

    // Return user data (without password)
    res.json({
      message: 'OTP verified successfully',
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

export default router;

