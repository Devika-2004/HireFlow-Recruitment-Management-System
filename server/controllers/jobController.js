const Job = require("../models/Job");

// @desc    Create a new job
// @route   POST /api/jobs
// @access  Admin, Recruiter
const createJob = async (req, res) => {
try {
const {
title,
department,
description,
location,
employmentType,
salary,
requiredSkills,
experience
} = req.body;


    if (
        !title ||
        !department ||
        !description ||
        !location ||
        !employmentType
    ) {
        return res.status(400).json({
            success: false,
            message: "Please provide all required job details"
        });
    }

    const job = await Job.create({
        title,
        department,
        description,
        location,
        employmentType,
        salary,
        requiredSkills,
        experience,
        postedBy: req.user.id
    });

    return res.status(201).json({
        success: true,
        message: "Job created successfully",
        job
    });
} catch (error) {
    console.error("Create Job Error:", error.message);

    return res.status(500).json({
        success: false,
        message: "Failed to create job"
    });
}


};

// @desc    Get all jobs
// @route   GET /api/jobs
// @access  Public
const getJobs = async (req, res) => {
try {
const jobs = await Job.find()
.populate("postedBy", "name email")
.sort({ createdAt: -1 });

    return res.status(200).json({
        success: true,
        count: jobs.length,
        jobs
    });
} catch (error) {
    console.error("Get Jobs Error:", error.message);

    return res.status(500).json({
        success: false,
        message: "Failed to fetch jobs"
    });
}


};
const updateJob = async (req, res) => {
try {
const allowedFields = [
"title",
"department",
"description",
"location",
"employmentType",
"salary",
"requiredSkills",
"experience",
"status"
];

    const updates = {};

    for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
            updates[field] = req.body[field];
        }
    }

    if (Object.keys(updates).length === 0) {
        return res.status(400).json({
            success: false,
            message: "Please provide at least one valid field to update"
        });
    }

    const job = await Job.findById(req.params.id);

    if (!job) {
        return res.status(404).json({
            success: false,
            message: "Job not found"
        });
    }

    const isOwner = job.postedBy.toString() === req.user.id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
        return res.status(403).json({
            success: false,
            message: "You are not authorized to update this job"
        });
    }

    Object.assign(job, updates);

    await job.save();

    return res.status(200).json({
        success: true,
        message: "Job updated successfully",
        job
    });
} catch (error) {
    console.error("Update Job Error:", error.message);

    if (error.name === "ValidationError" || error.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: "Invalid job data or job ID"
        });
    }

    return res.status(500).json({
        success: false,
        message: "Failed to update job"
    });
}


};
const deleteJob = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found"
            });
        }

        const isOwner = job.postedBy.toString() === req.user.id.toString();
        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this job"
            });
        }

        await job.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Job deleted successfully"
        });

    } catch (error) {
        console.error("Delete Job Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to delete job"
        });
    }
};
// @desc Get jobs posted by logged-in recruiter
// @route GET /api/jobs/my-jobs
// @access Recruiter
const getMyJobs = async (req, res) => {
    try {
        const jobs = await Job.find({
            postedBy: req.user.id
        })
        .populate("postedBy", "name email")
        .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: jobs.length,
            jobs
        });

    } catch (error) {
        console.error("Get My Jobs Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch your jobs"
        });
    }
};


module.exports = { createJob, getJobs, updateJob, deleteJob, getMyJobs };
