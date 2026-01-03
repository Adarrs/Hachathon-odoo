import express from 'express';
import User from '../models/User.js';

const router = express.Router();

// Get employee profile
router.get('/profile/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select('-password');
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
    const { name, department, position, phone } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { name, department, position, phone },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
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
        phone: user.phone
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;

