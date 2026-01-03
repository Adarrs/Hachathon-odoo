import express from 'express';
import User from '../models/User.js';

const router = express.Router();

// Sign Up (Employee Registration)
router.post('/signup', async (req, res) => {
  try {
    const { email, password, name, department, position, phone } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ message: 'Email, password, and name are required' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Create new employee (role defaults to 'employee')
    const user = new User({
      email,
      password, // Plain text for MVP
      name,
      department: department || '',
      position: position || '',
      phone: phone || '',
      role: 'employee' // Only employees can sign up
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
        phone: user.phone
      }
    });
  } catch (error) {
    if (error.code === 11000) {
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
        phone: user.phone
      }
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;

