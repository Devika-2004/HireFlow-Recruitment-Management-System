const express = require("express");
const User = require("../models/User");
const {
    register,
    login,
    updateProfile
} = require("../controllers/authController");

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();
const uploadResumeMiddleware = require("../middleware/uploadMiddleware");

const {
    uploadResume,
    viewResume,
    downloadResume,
    deleteResume
} = require("../controllers/resumeController");

// Register
router.post("/register", register);

// Login
router.post("/login", login);

// Get User Profile
router.get("/profile", protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile fetched successfully",
            user
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch profile"
        });
    }
});

// Get Active Interviewers
router.get("/interviewers", protect, authorize("recruiter"), async (req, res) => {
    try {
        const interviewers = await User.find({
            role: "interviewer",
            isActive: true
        }).select("name email");

        return res.status(200).json({
            success: true,
            interviewers
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch interviewers"
        });
    }
});
// Upload or Replace Resume
router.post(
    "/resume",
    protect,
    authorize("candidate"),
    uploadResumeMiddleware,
    uploadResume
);

// Delete Resume
router.delete(
    "/resume",
    protect,
    authorize("candidate"),
    deleteResume
);
// View Candidate Resume
router.get(
    "/resume/view",
    protect,
    authorize("candidate"),
    viewResume
);

// Download Candidate Resume
router.get(
    "/resume/download",
    protect,
    authorize("candidate"),
    downloadResume
);
// Update User Profile
router.put("/profile", protect, updateProfile);

module.exports = router;