import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';

dotenv.config();

const seedUsers = async () => {
  try {
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/dayflow';
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');
    console.log(`Database: ${MONGODB_URI}`);

    // Clear existing users
    await User.deleteMany({});

    // Create admin user
    const admin = new User({
      email: 'admin@dayflow.com',
      password: 'admin123',
      role: 'admin',
      name: 'Admin User',
      department: 'HR',
      position: 'HR Manager',
      phone: '1234567890',
      employeeId: 'ADMIN001'
    });

    // Create employee user
    const employee = new User({
      email: 'employee@dayflow.com',
      password: 'emp123',
      role: 'employee',
      name: 'John Doe',
      department: 'Engineering',
      position: 'Software Developer',
      phone: '9876543210',
      employeeId: 'EMP00001'
    });

    // Create demo user
    const demo = new User({
      email: 'demo@dayflow.com',
      password: 'demo123',
      role: 'employee',
      name: 'Demo User',
      department: 'Sales',
      position: 'Sales Representative',
      phone: '5555555555',
      employeeId: 'EMP00002'
    });

    await admin.save();
    await employee.save();
    await demo.save();

    console.log('Seed data created successfully!');
    console.log('Admin: admin@dayflow.com / admin123');
    console.log('Employee: employee@dayflow.com / emp123');
    console.log('Demo: demo@dayflow.com / demo123');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedUsers();
