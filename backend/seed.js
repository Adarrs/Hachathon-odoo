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
      phone: '1234567890'
    });

    // Create employee user
    const employee = new User({
      email: 'employee@dayflow.com',
      password: 'emp123',
      role: 'employee',
      name: 'John Doe',
      department: 'Engineering',
      position: 'Software Developer',
      phone: '9876543210'
    });

    await admin.save();
    await employee.save();

    console.log('Seed data created successfully!');
    console.log('Admin: admin@dayflow.com / admin123');
    console.log('Employee: employee@dayflow.com / emp123');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedUsers();

