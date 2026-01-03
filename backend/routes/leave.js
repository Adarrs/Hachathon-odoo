import express from 'express';
import Leave from '../models/Leave.js';
import User from '../models/User.js';

const router = express.Router();

// Apply for leave
router.post('/apply', async (req, res) => {
  try {
    const { userId, startDate, endDate, reason } = req.body;

    if (!userId || !startDate || !endDate || !reason) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ message: 'Invalid date format' });
    }

    if (end < start) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }

    const leave = new Leave({
      userId,
      startDate: start,
      endDate: end,
      reason,
      status: 'pending'
    });

    await leave.save();
    await leave.populate('userId', 'name email');
    res.json({ message: 'Leave application submitted successfully', leave });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user's leave requests
router.get('/my-leaves/:userId', async (req, res) => {
  try {
    const leaves = await Leave.find({ userId: req.params.userId })
      .populate('userId', 'name email')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 });

    res.json(leaves);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all leave requests (Admin only)
router.get('/all', async (req, res) => {
  try {
    const leaves = await Leave.find()
      .populate('userId', 'name email department')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 });

    res.json(leaves);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Approve or reject leave
router.put('/review/:leaveId', async (req, res) => {
  try {
    const { leaveId } = req.params;
    const { status, reviewedBy } = req.body;

    if (!status || !['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Valid status (approved/rejected) is required' });
    }

    const leave = await Leave.findByIdAndUpdate(
      leaveId,
      {
        status,
        reviewedBy,
        reviewedAt: new Date()
      },
      { new: true }
    ).populate('userId', 'name email').populate('reviewedBy', 'name');

    if (!leave) {
      return res.status(404).json({ message: 'Leave request not found' });
    }

    res.json({ message: `Leave ${status} successfully`, leave });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;

