<<<<<<< HEAD
# Dayflow - Human Resource Management System (HRMS)

A hackathon MVP for an HRMS system built with React (Vite) and Node.js + Express + MongoDB.

## Features

- ✅ Secure authentication (Sign In only, MVP)
- ✅ Role-based access (Admin vs Employee)
- ✅ Employee profile management (basic view/edit)
- ✅ Attendance tracking (daily/weekly - simple)
- ✅ Leave & time-off management
- ✅ Approval workflow for Admin/HR

## Tech Stack

### Frontend
- React (Vite)
- Plain CSS (no UI frameworks)
- Axios for API calls
- React Router for navigation

### Backend
- Node.js + Express
- MongoDB (local)
- Mongoose

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB installed and running locally
- MongoDB Compass (optional, for viewing database)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Make sure MongoDB is running on `mongodb://localhost:27017`

4. Seed initial data (creates admin and employee users):
```bash
node seed.js
```

5. Start the backend server:
```bash
npm start
```

The backend will run on `http://localhost:5001`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## Demo Credentials

After running the seed script, you can use these credentials:

**Admin:**
- Email: `admin@dayflow.com`
- Password: `admin123`

**Employee:**
- Email: `employee@dayflow.com`
- Password: `emp123`

## Project Structure

```
.
├── backend/
│   ├── models/          # MongoDB models (User, Attendance, Leave)
│   ├── routes/          # API routes (auth, employee, attendance, leave)
│   ├── server.js        # Express server setup
│   ├── seed.js          # Database seeding script
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/       # React pages (SignIn, EmployeeDashboard, AdminDashboard)
│   │   ├── App.jsx      # Main app component with routing
│   │   └── main.jsx     # Entry point
│   └── package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Sign up (Employee Registration)
- `POST /api/auth/signin` - Sign in with email and password

### Employee
- `GET /api/employee/profile/:userId` - Get employee profile
- `PUT /api/employee/profile/:userId` - Update employee profile

### Attendance
- `POST /api/attendance/mark` - Mark present for today
- `GET /api/attendance/history/:userId` - Get attendance history (last 5-7 days)

### Leave
- `POST /api/leave/apply` - Apply for leave
- `GET /api/leave/my-leaves/:userId` - Get user's leave requests
- `GET /api/leave/all` - Get all leave requests (Admin only)
- `PUT /api/leave/review/:leaveId` - Approve/reject leave (Admin only)

## Notes

This is a hackathon MVP with simplified security:
- Plain-text passwords (for demo purposes only)
- No JWT or OAuth
- No password hashing
- No email verification
- Simple role-based access via conditional rendering

## License

MIT

=======
# Hachathon-odoo
>>>>>>> 0a671b2b3cd91fc89bcfce4a1b74bb0ca6f2ce59
