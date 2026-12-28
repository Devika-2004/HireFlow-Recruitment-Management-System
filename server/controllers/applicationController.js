const Application = require("../models/Application");
const Job = require("../models/Job");
const createNotification = require("../utils/notificationHelper");

// Apply for a Job
const applyForJob = async (req, res) => {
    try {
        const { coverLetter } = req.body;
        const { jobId } = req.params;

        const job = await Job.findById(jobId);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found"
            });
        }

        if (job.status !== "Open") {
            return res.status(400).json({
                success: false,
                message: "This job is no longer accepting applications"
            });
        }

        const application = await Application.create({
            job: jobId,
            candidate: req.user.id,
            coverLetter,
           status: "Submitted",
statusHistory: [
    {
        status: "Submitted",
                    changedBy: req.user.id,
                    changedAt: new Date()
                }
            ]
        });

        await createNotification({
            recipient: job.postedBy,
            sender: req.user.id,
            title: "New Job Application",
            message: `A candidate has applied for your job: ${job.title}`,
            type: "Application",
            relatedId: application._id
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
            .populate(
                "job",
                "title company department location employmentType salary"
            )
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


// Get All Applications + Resume Screening
const getAllApplications = async (req, res) => {
    try {
        let filter = {};

        // Recruiters can only see applications for their own jobs.
        if (req.user.role === "recruiter") {
            const recruiterJobs = await Job.find({
                postedBy: req.user.id
            }).select("_id");

            const jobIds = recruiterJobs.map((job) => job._id);

            filter = {
                job: { $in: jobIds }
            };
        }

        const applications = await Application.find(filter)
            .populate(
                "job",
                "title department location requiredSkills postedBy"
            )
            .populate(
                "candidate",
                "name email skills education experience"
            )
            .sort({ createdAt: -1 });

        const normalizeSkill = (skill) =>
            typeof skill === "string"
                ? skill.trim().replace(/\s+/g, " ").toLowerCase()
                : "";

        // Calculate Candidate Skill Matching
        const screenedApplications = applications.map((application) => {
            const candidateSkills = Array.isArray(application.candidate?.skills)
                ? application.candidate.skills.filter(
                    (skill) => typeof skill === "string" && skill.trim()
                )
                : [];

            const requiredSkills = Array.isArray(application.job?.requiredSkills)
                ? application.job.requiredSkills.filter(
                    (skill) => typeof skill === "string" && skill.trim()
                )
                : [];

            const normalizedCandidateSkills = new Set(
                candidateSkills.map(normalizeSkill)
            );

            const matchedSkills = requiredSkills.filter((skill) =>
                normalizedCandidateSkills.has(normalizeSkill(skill))
            );

            const missingSkills = requiredSkills.filter(
                (skill) =>
                    !normalizedCandidateSkills.has(normalizeSkill(skill))
            );

            const hasRequiredSkills = requiredSkills.length > 0;

            const skillMatchPercentage = hasRequiredSkills
                ? Math.round(
                    (matchedSkills.length / requiredSkills.length) * 100
                )
                : null;

            return {
                ...application.toObject(),

                screening: {
                    candidateSkills,
                    requiredSkills,
                    matchedSkills,
                    missingSkills,
                    hasRequiredSkills,
                    skillMatchPercentage
                }
            };
        });

        return res.status(200).json({
            success: true,
            count: screenedApplications.length,
            applications: screenedApplications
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
    "Submitted",
    "Screening",
    "Shortlisted",
    "Aptitude",
    "Technical Interview",
    "HR Interview",
    "Selected",
    "Rejected",
    "Withdrawn"
];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application status"
            });
        }

        const application = await Application.findById(req.params.id)
            .populate("job", "title postedBy")
            .populate("candidate", "name email");

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found"
            });
        }

        if (!application.job || !application.candidate) {
            return res.status(404).json({
                success: false,
                message: "Job or candidate information not found"
            });
        }


        if (
            req.user.role === "recruiter" &&
            application.job.postedBy?.toString() !== req.user.id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this application"
            });
        }

        const previousStatus = application.status;

        // Validate Application Status Transitions
const allowedTransitions = {
    Submitted: ["Screening", "Withdrawn"],
    Screening: ["Shortlisted", "Rejected", "Withdrawn"],
    Shortlisted: ["Aptitude", "Rejected", "Withdrawn"],
    Aptitude: ["Technical Interview", "Rejected", "Withdrawn"],
    "Technical Interview": ["HR Interview", "Rejected", "Withdrawn"],
    "HR Interview": ["Selected", "Rejected", "Withdrawn"],
    Selected: [],
    Rejected: [],
    Withdrawn: []
};

if (
    !allowedTransitions[previousStatus] ||
    !allowedTransitions[previousStatus].includes(status)
) {
    return res.status(400).json({
        success: false,
        message: `Cannot change application status from ${previousStatus} to ${status}`
    });
}

        // Save status history only when status changes
        if (previousStatus !== status) {
            application.statusHistory.push({
                status,
                changedBy: req.user.id,
                changedAt: new Date()
            });
        }

        application.status = status;
        await application.save();

        if (previousStatus !== status) {
            await createNotification({
                recipient: application.candidate._id,
                sender: req.user.id,
                title: "Application Status Updated",
                message: `Your application for ${application.job.title} has been updated to ${status}.`,
                type: "Application",
                relatedId: application._id
            });
        }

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
