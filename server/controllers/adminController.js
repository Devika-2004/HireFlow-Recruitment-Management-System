const User = require("../models/User");
const Job = require("../models/Job");
const Application = require("../models/Application");
const Interview = require("../models/Interview");
const Assessment = require("../models/Assessment");
// Get Admin Dashboard Statistics
const getAdminStats = async (req, res) => {
    try {
        const [
    totalUsers,
    totalCandidates,
    totalRecruiters,
    totalInterviewers,
    totalJobs,
    totalApplications,
    totalInterviews,
    totalAssessments,
    passedAssessments,
    failedAssessments
] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: "candidate" }),
    User.countDocuments({ role: "recruiter" }),
    User.countDocuments({ role: "interviewer" }),
    Job.countDocuments(),
    Application.countDocuments(),
    Interview.countDocuments(),
    Assessment.countDocuments(),
    Assessment.countDocuments({ "attempts.result": "Pass" }),
    Assessment.countDocuments({ "attempts.result": "Fail" })
]);

        return res.status(200).json({
            success: true,
            stats: {
    totalUsers,
    totalCandidates,
    totalRecruiters,
    totalInterviewers,
    totalJobs,
    totalApplications,
    totalInterviews,
    totalAssessments,
    passedAssessments,
    failedAssessments
}
        });

    } catch (error) {
        console.error("Admin Stats Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch admin statistics"
        });
    }
};


// Get All Users
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalUsers: users.length,
            users
        });

    } catch (error) {
        console.error("Get All Users Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch users"
        });
    }
};


// Update User Active / Inactive Status
const updateUserStatus = async (req, res) => {
    try {
        const { userId } = req.params;
        const { isActive } = req.body;

        if (typeof isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isActive must be true or false"
            });
        }

        // Prevent admin from deactivating their own account
        if (req.user.id.toString() === userId) {
            return res.status(400).json({
                success: false,
                message: "You cannot deactivate your own account"
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        user.isActive = isActive;
        await user.save();

        return res.status(200).json({
            success: true,
            message: `User account ${isActive ? "activated" : "deactivated"} successfully`,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isActive: user.isActive
            }
        });

    } catch (error) {
        console.error("Update User Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update user status"
        });
    }
};
// Get Recent Admin Activities
const getRecentActivities = async (req, res) => {
    try {
        const [users, jobs, applications, interviews] = await Promise.all([
            User.find()
                .select("name role createdAt")
                .sort({ createdAt: -1 })
                .limit(5)
                .lean(),

            Job.find()
                .select("title company createdAt")
                .sort({ createdAt: -1 })
                .limit(5)
                .lean(),

            Application.find()
                .populate("candidate", "name")
                .populate("job", "title")
                .sort({ createdAt: -1 })
                .limit(5)
                .lean(),

            Interview.find()
                .populate({
                    path: "application",
                    populate: [
                        { path: "candidate", select: "name" },
                        { path: "job", select: "title" }
                    ]
                })
                .populate("interviewer", "name")
                .sort({ createdAt: -1 })
                .limit(5)
                .lean()
        ]);

        const activities = [
            ...users.map(user => ({
                type: "New User",
                description: `${user.name} registered as ${user.role}`,
                date: user.createdAt
            })),

            ...jobs.map(job => ({
                type: "New Job",
                description: `${job.title} posted at ${job.company}`,
                date: job.createdAt
            })),

            ...applications.map(application => ({
                type: "New Application",
                description: `${application.candidate?.name || "Candidate"} applied for ${application.job?.title || "a job"}`,
                date: application.createdAt
            })),

            ...interviews.map(interview => ({
                type: "Interview Scheduled",
                description: `${interview.application?.candidate?.name || "Candidate"} - ${interview.application?.job?.title || "Job"} with ${interview.interviewer?.name || "Interviewer"}`,
                date: interview.createdAt
            }))
        ];

        activities.sort((a, b) => new Date(b.date) - new Date(a.date));

        return res.status(200).json({
            success: true,
            activities: activities.slice(0, 10)
        });

    } catch (error) {
        console.error("Recent Activities Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch recent activities"
        });
    }
};



module.exports = {
    getAdminStats,
    getAllUsers,
    updateUserStatus,
    getRecentActivities
};