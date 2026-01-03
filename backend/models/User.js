import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'employee'],
    default: 'employee'
  },
  name: {
    type: String,
    required: true
  },
  department: {
    type: String,
    default: ''
  },
  position: {
    type: String,
    default: ''
  },
  phone: {
    type: String,
    default: ''
  },
  employeeId: {
    type: String,
    unique: true,
    sparse: true,
    validate: {
      validator: function(v) {
        return !v || v.length === 8;
      },
      message: 'Employee ID must be exactly 8 characters'
    }
  },
  otp: {
    type: String,
    default: null
  },
  otpExpiry: {
    type: Date,
    default: null
  },
  profilePicture: {
    type: String,
    default: ''
  },
  jobDetails: {
    jobTitle: { type: String, default: '' },
    joiningDate: { type: Date, default: null },
    workLocation: { type: String, default: '' },
    manager: { type: String, default: '' },
    employmentType: { type: String, default: '' }, // Full-time, Part-time, Contract
    workSchedule: { type: String, default: '' }
  },
  salaryStructure: {
    basicSalary: { type: Number, default: 0 },
    allowances: {
      housing: { type: Number, default: 0 },
      transport: { type: Number, default: 0 },
      medical: { type: Number, default: 0 },
      other: { type: Number, default: 0 }
    },
    deductions: {
      tax: { type: Number, default: 0 },
      insurance: { type: Number, default: 0 },
      other: { type: Number, default: 0 }
    },
    netSalary: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },
    payFrequency: { type: String, default: 'Monthly' } // Monthly, Weekly, Bi-weekly
  },
  documents: [{
    name: { type: String, required: true },
    type: { type: String, required: true }, // Contract, ID, Certificate, etc.
    url: { type: String, required: true },
    uploadDate: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true
});

export default mongoose.model('User', userSchema);

