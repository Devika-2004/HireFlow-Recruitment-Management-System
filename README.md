# HireFlow – Recruitment Management System

HireFlow is a MERN Stack-based Recruitment Management System designed to simplify and manage the recruitment process through role-based access and dedicated dashboards.

## Features

- **Admin Dashboard:** Manage users and oversee recruitment activities.
- **Recruiter Dashboard:** Create and manage job postings, review applications, and schedule interviews.
- **Candidate Dashboard:** Browse job openings, apply for jobs, and track application status.
- **Interviewer Dashboard:** View assigned interviews and submit interview feedback.
- **Interview Management:** Schedule, update, cancel, and provide feedback on interviews.
- **Authentication & Authorization:** Secure login and role-based access control.

## Technology Stack

**Frontend:** React.js, Vite, Bootstrap, React Router, Axios  
**Backend:** Node.js, Express.js  
**Database:** MongoDB, Mongoose  
**Authentication:** JWT, bcrypt

## Project Structure

```text
recruitment-management-system/
├── client/       # React frontend
├── server/       # Node.js and Express backend
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Devika-2004/HireFlow-Recruitment-Management-System.git
cd HireFlow-Recruitment-Management-System
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the server folder and configure:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` and the backend runs at `http://localhost:5000`.

## Author

**Devika Warekar**

GitHub: https://github.com/Devika-2004