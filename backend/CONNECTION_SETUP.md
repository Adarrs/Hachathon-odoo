# MongoDB Connection Setup

## How to Change MongoDB Connection

The application uses environment variables to configure the MongoDB connection. You can change it in several ways:

### Option 1: Create a `.env` file (Recommended)

Create a `.env` file in the `backend` folder with your MongoDB connection string:

```env
MONGODB_URI=your_connection_string_here
PORT=5000
```

### Option 2: Set Environment Variable Directly

**Windows PowerShell:**
```powershell
$env:MONGODB_URI="your_connection_string_here"
npm start
```

**Windows Command Prompt:**
```cmd
set MONGODB_URI=your_connection_string_here
npm start
```

**Linux/Mac:**
```bash
export MONGODB_URI="your_connection_string_here"
npm start
```

## Connection String Examples

### Local MongoDB
```
mongodb://localhost:27017/dayflow
```

### MongoDB Atlas (Cloud)
```
mongodb+srv://username:password@cluster.mongodb.net/dayflow?retryWrites=true&w=majority
```

### Remote MongoDB Server
```
mongodb://username:password@hostname:27017/dayflow
```

### MongoDB with Authentication
```
mongodb://username:password@localhost:27017/dayflow?authSource=admin
```

## Getting MongoDB Atlas Connection String

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Click "Connect" on your cluster
4. Choose "Connect your application"
5. Copy the connection string
6. Replace `<password>` with your database user password
7. Add `/dayflow` at the end (or your preferred database name)

Example:
```
mongodb+srv://myuser:mypassword@cluster0.xxxxx.mongodb.net/dayflow?retryWrites=true&w=majority
```

## Verify Connection

When you start the server, you should see:
```
Connected to MongoDB
Database: mongodb://...
Server running on port 5000
```

If you see an error, check:
- MongoDB is running (for local)
- Connection string is correct
- Network access is allowed (for Atlas)
- Credentials are correct

