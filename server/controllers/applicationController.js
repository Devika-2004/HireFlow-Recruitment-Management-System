const Application = require("../models/Application");
const Job = require("../models/Job");

// Apply for a Job
const applyForJob = async (req, res) => {
    try {
        const { coverLetter } = req.body;
        const { jobId } = req.params;

        // Check if job exists
        const job = await Job.findById(jobId);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found"
            });
        }

        // Check if job is open
        if (job.status !== "Open") {
            return res.status(400).json({
                success: false,
                message: "This job is no longer accepting applications"
            });
        }

        // Create application
        const application = await Application.create({
            job: jobId,
            candidate: req.user.id,
            coverLetter
        });

        return res.status(201).json({
            success: true,
            message: "Application submitted successfully",
            application
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: "You have already applied for this job"
            });
        }

        console.error("Apply Job Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to submit application"
        });
    }
};

// Get My Applications
const getMyApplications = async (req, res) => {
    try {
        const applications = await Application.find({
            candidate: req.user.id
        })
           .populate("job", "title company department location employmentType salary")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: applications.length,
            applications
        });

    } catch (error) {
        console.error("Get Applications Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch applications"
        });
    }
};
// Get All Applications (Recruiter)
const getAllApplications = async (req, res) => {
    try {
        const applications = await Application.find()
            .populate("job", "title department location")
            .populate("candidate", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: applications.length,
            applications
        });

    } catch (error) {
        console.error("Get All Applications Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch applications"
        });
    }
};
// Update Application Status
const updateApplicationStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Applied",
            "Shortlisted",
            "Rejected",
            "Hired"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application status"
            });
        }

       const application = await Application.findById(req.params.id)
    .populate("job", "postedBy");

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found"
            });
        }
     // Check if recruiter owns the job
if (
    req.user.role === "recruiter" &&
    application.job.postedBy.toString() !== req.user.id
) {
    return res.status(403).json({
        success: false,
        message: "You are not authorized to update this application"
    });
}
        application.status = status;
        await application.save();

        return res.status(200).json({
            success: true,
            message: "Application status updated successfully",
            application
        });

    } catch (error) {
        console.error("Update Application Status Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to update application status"
        });
    }
};

module.exports = {
    applyForJob,
    getMyApplications,
    getAllApplications,
    updateApplicationStatus
};