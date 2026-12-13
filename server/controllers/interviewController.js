const Interview = require("../models/Interview");
const Application = require("../models/Application");
const User = require("../models/User");

// Schedule Interview
const scheduleInterview = async (req, res) => {
    try {
        const {
            applicationId,
            interviewerId,
            scheduledDate,
            scheduledTime,
            interviewType,
            duration,
            meetingLink
            
        } = req.body;
        // Validate required fields
if (
    !applicationId ||
    !interviewerId ||
    !scheduledDate ||
    !scheduledTime ||
    !interviewType ||
    !duration
) {
    return res.status(400).json({
        success: false,
        message: "Please provide all required interview details"
    });
}

// Validate interview type
if (!["Online", "Offline"].includes(interviewType)) {
    return res.status(400).json({
        success: false,
        message: "Interview type must be Online or Offline"
    });
}

// Validate interview date
const interviewDate = new Date(scheduledDate);

if (isNaN(interviewDate.getTime()) || interviewDate <= new Date()) {
    return res.status(400).json({
        success: false,
        message: "Interview date must be a valid future date"
    });
}

// Validate meeting link for online interview
if (interviewType === "Online" && !meetingLink) {
    return res.status(400).json({
        success: false,
        message: "Meeting link is required for online interviews"
    });
}

        // Check if application exists
        const application = await Application.findById(applicationId)
    .populate({
        path: "job",
        select: "postedBy"
    });

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found"
            });
        }
        console.log(
    "Job Owner ID:",
    application.job.postedBy.toString(),
    "Logged-in Recruiter ID:",
    req.user.id
);
        // Check if recruiter owns the job
if (
    req.user.role === "recruiter" &&
    application.job.postedBy.toString() !== req.user.id.toString()
) {
    return res.status(403).json({
        success: false,
        message: "You are not authorized to schedule this interview"
    });
}

        // Check application status
        if (application.status !== "Shortlisted") {
            return res.status(400).json({
                success: false,
                message: "Only shortlisted candidates can be scheduled for interview"
            });
        }

        // Check if interviewer exists
        const interviewer = await User.findById(interviewerId);

        if (!interviewer || interviewer.role !== "interviewer") {
            return res.status(404).json({
                success: false,
                message: "Valid interviewer not found"
            });
        }

        // Create interview
        const interview = await Interview.create({
            application: applicationId,
            interviewer: interviewerId,
            scheduledDate,
            scheduledTime,
            interviewType,
            duration: duration || 30,
            meetingLink
        });

        return res.status(201).json({
            success: true,
            message: "Interview scheduled successfully",
            interview
        });

    } catch (error) {
        console.error("Schedule Interview Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to schedule interview"
        });
    }
};

// Get All Interviews
const getAllInterviews = async (req, res) => {
    try {
        const interviews = await Interview.find()
            .populate({
                path: "application",
                populate: [
                    {
                        path: "candidate",
                        select: "name email"
                    },
                    {
                        path: "job",
                        select: "title department location"
                    }
                ]
            })
            .populate("interviewer", "name email")
            .sort({ scheduledDate: 1 });

        return res.status(200).json({
            success: true,
            count: interviews.length,
            interviews
        });

    } catch (error) {
        console.error("Get All Interviews Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch interviews"
        });
    }
};

// Get My Assigned Interviews
const getMyInterviews = async (req, res) => {
    try {
        const interviews = await Interview.find({
            interviewer: req.user.id
        })
            .populate({
                path: "application",
                populate: [
                    {
                        path: "candidate",
                        select: "name email"
                    },
                    {
                        path: "job",
                        select: "title department location"
                    }
                ]
            })
            .sort({ scheduledDate: 1 });

        return res.status(200).json({
            success: true,
            count: interviews.length,
            interviews
        });

    } catch (error) {
        console.error("Get My Interviews Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch assigned interviews"
        });
    }
};

// Update Interview
const updateInterview = async (req, res) => {
    try {
        const {
            scheduledDate,
            scheduledTime,
            interviewType,
            duration,
            meetingLink
        } = req.body;

        const interview = await Interview.findById(req.params.id)
            .populate({
                path: "application",
                populate: {
                    path: "job",
                    select: "postedBy"
                }
            });

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: "Interview not found"
            });
        }

        // Check recruiter ownership
        if (
            req.user.role === "recruiter" &&
            interview.application.job.postedBy.toString() !== req.user.id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this interview"
            });
        }

        if (interview.status === "Completed" || interview.status === "Cancelled") {
            return res.status(400).json({
                success: false,
                message: "Completed or cancelled interviews cannot be updated"
            });
        }

        const newDate = scheduledDate || interview.scheduledDate;

        if (new Date(newDate) <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Interview date must be in the future"
            });
        }

        const newType = interviewType || interview.interviewType;

        if (!["Online", "Offline"].includes(newType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid interview type"
            });
        }

        const newMeetingLink = meetingLink !== undefined
            ? meetingLink
            : interview.meetingLink;

        if (newType === "Online" && !newMeetingLink) {
            return res.status(400).json({
                success: false,
                message: "Meeting link is required for online interviews"
            });
        }

        interview.scheduledDate = newDate;
        interview.scheduledTime = scheduledTime || interview.scheduledTime;
        interview.interviewType = newType;
        interview.duration = duration !== undefined
            ? Number(duration)
            : interview.duration;
        interview.meetingLink = newType === "Online"
            ? newMeetingLink
            : "";

        await interview.save();

        return res.status(200).json({
            success: true,
            message: "Interview updated successfully",
            interview
        });

    } catch (error) {
        console.error("Update Interview Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to update interview"
        });
    }
};


// Cancel Interview
const cancelInterview = async (req, res) => {
    try {
        const interview = await Interview.findById(req.params.id)
            .populate({
                path: "application",
                populate: {
                    path: "job",
                    select: "postedBy"
                }
            });

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: "Interview not found"
            });
        }

        // Check recruiter ownership
        if (
            req.user.role === "recruiter" &&
            interview.application.job.postedBy.toString() !== req.user.id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to cancel this interview"
            });
        }

        if (interview.status === "Completed") {
            return res.status(400).json({
                success: false,
                message: "Completed interviews cannot be cancelled"
            });
        }

        if (interview.status === "Cancelled") {
            return res.status(400).json({
                success: false,
                message: "Interview is already cancelled"
            });
        }

        interview.status = "Cancelled";
        await interview.save();

        return res.status(200).json({
            success: true,
            message: "Interview cancelled successfully",
            interview
        });

    } catch (error) {
        console.error("Cancel Interview Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to cancel interview"
        });
    }
};

// Submit Interview Feedback
const submitFeedback = async (req, res) => {
    try {
        const { status, feedback, rating } = req.body;
        // Validate interview status
if (status && !["Completed", "Cancelled"].includes(status)) {
    return res.status(400).json({
        success: false,
        message: "Invalid interview status"
    });
}

// Validate rating
if (rating !== undefined && (rating < 1 || rating > 5)) {
    return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5"
    });
}

        const interview = await Interview.findById(req.params.id);

        // Check if the logged-in interviewer is assigned to this interview
if (interview.interviewer.toString() !== req.user.id.toString()) {
    return res.status(403).json({
        success: false,
        message: "You are not authorized to submit feedback for this interview"
    });
}

        interview.status = status || interview.status;
        interview.feedback = feedback;
        interview.rating = rating;

        await interview.save();

        return res.status(200).json({
            success: true,
            message: "Interview feedback submitted successfully",
            interview
        });

    } catch (error) {
        console.error("Submit Feedback Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to submit interview feedback"
        });
    }
};

module.exports = {
    scheduleInterview,
    getAllInterviews,
    getMyInterviews,
    submitFeedback,
    updateInterview,
    cancelInterview
};