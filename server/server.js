const express = require("express");
const cors = require("cors");
require("dotenv").config();

const jobRoutes = require("./routes/jobRoutes");
const authRoutes = require("./routes/authRoutes");
const connectDB = require("./config/db");
const applicationRoutes = require("./routes/applicationRoutes");
const interviewRoutes = require("./routes/interviewRoutes");
const adminRoutes = require("./routes/adminRoutes");
const assessmentRoutes = require("./routes/assessmentRoutes");
const offerRoutes = require("./routes/offerRoutes");
const preOnboardingRoutes = require("./routes/preOnboardingRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Authentication Routes
app.use("/api/auth", authRoutes);

// Job Routes
app.use("/api/jobs", jobRoutes);

// Application Routes
app.use("/api/applications", applicationRoutes);

// Interview Routes
app.use("/api/interviews", interviewRoutes);

// Assessment Routes
app.use("/api/assessments", assessmentRoutes);

// Admin Routes
app.use("/api/admin", adminRoutes);

// Offer Routes
app.use("/api/offers", offerRoutes);

// Pre-Onboarding Routes
app.use("/api/pre-onboarding", preOnboardingRoutes);

// Notification Routes
app.use("/api/notifications", notificationRoutes);

// Health Check API
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Recruitment Management System API is running!"
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();