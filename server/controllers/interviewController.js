const Interview = require("../models/Interview");
const Application = require("../models/Application");
const User = require("../models/User");
const createNotification = require("../utils/notificationHelper");


// Convert time into minutes
const convertTimeToMinutes = (time) => {
    const match = time.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);

    if (!match) return null;

    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    const period = match[3]?.toUpperCase();

    if (minutes > 59) return null;

    if (period) {
        if (hours < 1 || hours > 12) return null;

        if (period === "AM" && hours === 12) hours = 0;
        if (period === "PM" && hours !== 12) hours += 12;
    } else if (hours > 23) {
        return null;
    }

    return hours * 60 + minutes;
};

// Check interviewer schedule conflict
const hasScheduleConflict = async (
    interviewerId,
    scheduledDate,
    scheduledTime,
    duration,
    excludeInterviewId = null
) => {
    const newStart = convertTimeToMinutes(scheduledTime);

    if (newStart === null) return { invalidTime: true };

    const newEnd = newStart + Number(duration);
    const dateKey = new Date(scheduledDate).toISOString().slice(0, 10);

    const existingInterviews = await Interview.find({
        interviewer: interviewerId,
        status: "Scheduled",
        ...(excludeInterviewId && {
            _id: { $ne: excludeInterviewId }
        })
    });

    const conflict = existingInterviews.find((existing) => {
        const existingDate = new Date(existing.scheduledDate)
            .toISOString()
            .slice(0, 10);

        if (existingDate !== dateKey) return false;

        const existingStart = convertTimeToMinutes(existing.scheduledTime);

        if (existingStart === null) return false;

        const existingEnd = existingStart + (existing.duration || 30);

        return newStart < existingEnd && newEnd > existingStart;
    });

    return { conflict };
};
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
                select: "postedBy title"
            })
            .populate("candidate", "name email");

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found"
            });
        }

        // Check recruiter ownership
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
        // Validate interview duration
if (!Number.isFinite(Number(duration)) || Number(duration) <= 0) {
    return res.status(400).json({
        success: false,
        message: "Interview duration must be greater than zero"
    });
}

// Check interviewer schedule conflict
const scheduleCheck = await hasScheduleConflict(
    interviewerId,
    scheduledDate,
    scheduledTime,
    Number(duration)
);

if (scheduleCheck.invalidTime) {
    return res.status(400).json({
        success: false,
        message: "Invalid interview time format"
    });
}

if (scheduleCheck.conflict) {
    return res.status(409).json({
        success: false,
        message: "Interviewer already has another interview scheduled during this time"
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

        // Notify Candidate
        await createNotification({
            recipient: application.candidate._id,
            sender: req.user.id,
            title: "Interview Scheduled",
            message: `Your interview for ${application.job.title} has been scheduled on ${scheduledDate} at ${scheduledTime}.`,
            type: "Interview",
            relatedId: interview._id
        });

        // Notify Interviewer
        await createNotification({
            recipient: interviewerId,
            sender: req.user.id,
            title: "New Interview Assigned",
            message: `You have been assigned an interview for ${application.job.title} on ${scheduledDate} at ${scheduledTime}.`,
            type: "Interview",
            relatedId: interview._id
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


// Get All Interviews (Admin and Recruiter)
const getAllInterviews = async (req, res) => {
    try {
        let filter = {};

        // Recruiter can see interviews for their own jobs only
        if (req.user.role === "recruiter") {
            const recruiterJobs = await Application.find({
                job: {
                    $in: await require("../models/Job")
                        .find({ postedBy: req.user.id })
                        .distinct("_id")
                }
            }).distinct("_id");

            filter = {
                application: { $in: recruiterJobs }
            };
        }

        const interviews = await Interview.find(filter)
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
// Get Candidate Interviews
const getCandidateInterviews = async (req, res) => {
    try {
        const applications = await Application.find({
            candidate: req.user.id
        }).distinct("_id");

        const interviews = await Interview.find({
            application: { $in: applications }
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
            .populate("interviewer", "name email")
            .sort({ scheduledDate: 1 });

        return res.status(200).json({
            success: true,
            count: interviews.length,
            interviews
        });

    } catch (error) {
        console.error("Get Candidate Interviews Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch candidate interviews"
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
                populate: [
                    {
                        path: "job",
                        select: "postedBy title"
                    },
                    {
                        path: "candidate",
                        select: "name email"
                    }
                ]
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
         

        // Validate updated duration
const newDuration = duration !== undefined
    ? Number(duration)
    : interview.duration;

if (!Number.isFinite(newDuration) || newDuration <= 0) {
    return res.status(400).json({
        success: false,
        message: "Interview duration must be greater than zero"
    });
}

// Check schedule conflict while updating
const scheduleCheck = await hasScheduleConflict(
    interview.interviewer,
    newDate,
    scheduledTime || interview.scheduledTime,
    newDuration,
    interview._id
);

if (scheduleCheck.invalidTime) {
    return res.status(400).json({
        success: false,
        message: "Invalid interview time format"
    });
}

if (scheduleCheck.conflict) {
    return res.status(409).json({
        success: false,
        message: "Interviewer already has another interview scheduled during this time"
    });
}
        await interview.save();

        // Notify Candidate about interview update
        await createNotification({
            recipient: interview.application.candidate._id,
            sender: req.user.id,
            title: "Interview Updated",
            message: `Your interview for ${interview.application.job.title} has been updated to ${new Date(interview.scheduledDate).toLocaleDateString()} at ${interview.scheduledTime}.`,
            type: "Interview",
            relatedId: interview._id
        });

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
                populate: [
                    {
                        path: "job",
                        select: "postedBy title"
                    },
                    {
                        path: "candidate",
                        select: "name email"
                    }
                ]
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

        // Notify Candidate about interview cancellation
        await createNotification({
            recipient: interview.application.candidate._id,
            sender: req.user.id,
            title: "Interview Cancelled",
            message: `Your interview for ${interview.application.job.title} scheduled on ${new Date(interview.scheduledDate).toLocaleDateString()} has been cancelled.`,
            type: "Interview",
            relatedId: interview._id
        });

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
        const {
            feedback,
            rating,
            ratings,
            recommendation
        } = req.body;

        const interview = await Interview.findById(req.params.id)
    .populate({
        path: "application",
        populate: {
            path: "job",
            select: "postedBy title"
        }
    });

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: "Interview not found"
            });
        }

        if (interview.interviewer.toString() !== req.user.id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to submit feedback"
            });
        }

        if (interview.status === "Cancelled") {
            return res.status(400).json({
                success: false,
                message: "Cannot submit feedback for cancelled interview"
            });
        }

        const requiredRatings = [
            "technicalKnowledge",
            "problemSolving",
            "communication",
            "roleFit"
        ];

        if (
            !feedback?.trim() ||
            !ratings ||
            !recommendation ||
            !["Proceed", "Hold", "Reject"].includes(recommendation)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all feedback details"
            });
        }

        for (const field of requiredRatings) {
            const value = Number(ratings[field]);

            if (!Number.isInteger(value) || value < 1 || value > 5) {
                return res.status(400).json({
                    success: false,
                    message: `Valid ${field} rating (1-5) is required`
                });
            }
        }

        const overallRating = Number(rating);

        if (
            !Number.isInteger(overallRating) ||
            overallRating < 1 ||
            overallRating > 5
        ) {
            return res.status(400).json({
                success: false,
                message: "Overall rating must be between 1 and 5"
            });
        }

        // Save feedback history
        interview.feedbackHistory.push({
            feedback: feedback.trim(),
            rating: overallRating,
            ratings: {
                technicalKnowledge: Number(ratings.technicalKnowledge),
                problemSolving: Number(ratings.problemSolving),
                communication: Number(ratings.communication),
                roleFit: Number(ratings.roleFit)
            },
            recommendation,
            submittedBy: req.user.id,
            submittedAt: new Date()
        });

        // Save latest feedback
        interview.feedback = feedback.trim();
        interview.rating = overallRating;
        interview.ratings = {
            technicalKnowledge: Number(ratings.technicalKnowledge),
            problemSolving: Number(ratings.problemSolving),
            communication: Number(ratings.communication),
            roleFit: Number(ratings.roleFit)
        };

        interview.recommendation = recommendation;
        interview.status = "Completed";

        await interview.save();
        // Notify Recruiter about interview feedback
await createNotification({
    recipient: interview.application.job.postedBy,
    sender: req.user.id,
    title: "Interview Feedback Submitted",
    message: `Interview feedback for ${interview.application.job.title} has been submitted. Recommendation: ${recommendation}.`,
    type: "Interview",
    relatedId: interview._id
});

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
    getCandidateInterviews,
    submitFeedback,
    updateInterview,
    cancelInterview
};