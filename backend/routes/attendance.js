import express from 'express';
import Attendance from '../models/Attendance.js';

const router = express.Router();

// Mark present
router.post('/mark', async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    // Set date to start of day for consistency
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if already marked today
    const existing = await Attendance.findOne({
      userId,
      date: today
    });

    if (existing) {
      return res.status(400).json({ message: 'Attendance already marked for today' });
    }

    const attendance = new Attendance({
      userId,
      date: today,
      status: 'present'
    });

    await attendance.save();
    res.json({ message: 'Attendance marked successfully', attendance });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Attendance already marked for today' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get attendance history (last 5-7 days)
router.get('/history/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const days = parseInt(req.query.days) || 7;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    const attendance = await Attendance.find({
      userId,
      date: { $gte: startDate }
    }).sort({ date: -1 });

    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;

