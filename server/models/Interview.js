const mongoose = require("mongoose");

const interviewSchema = new mongoose.Schema(
    {
        application: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Application",
            required: true
        },

        interviewer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        scheduledDate: {
            type: Date,
            required: true
        },

        scheduledTime: {
            type: String,
            required: true
        },
        duration: {
    type: Number,
    default: 30
},

        interviewType: {
            type: String,
            enum: ["Online", "Offline"],
            required: true
        },

        meetingLink: {
            type: String
        },

        status: {
            type: String,
            enum: ["Scheduled", "Completed", "Cancelled"],
            default: "Scheduled"
        },

               // Overall Feedback
        feedback: {
            type: String,
            trim: true
        },

        // Overall Rating
        rating: {
            type: Number,
            min: 1,
            max: 5
        },

        // Individual Skill Ratings
        ratings: {
            technicalKnowledge: {
                type: Number,
                min: 1,
                max: 5
            },
            problemSolving: {
                type: Number,
                min: 1,
                max: 5
            },
            communication: {
                type: Number,
                min: 1,
                max: 5
            },
            roleFit: {
                type: Number,
                min: 1,
                max: 5
            }
        },

        // Interview Recommendation
        recommendation: {
            type: String,
            enum: ["Proceed", "Hold", "Reject"]
        },

        // Feedback History
        feedbackHistory: [
            {
                feedback: String,
                rating: Number,
                ratings: {
                    technicalKnowledge: Number,
                    problemSolving: Number,
                    communication: Number,
                    roleFit: Number
                },
                recommendation: {
                    type: String,
                    enum: ["Proceed", "Hold", "Reject"]
                },
                submittedAt: {
                    type: Date,
                    default: Date.now
                },
                submittedBy: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User"
                }
            }
        ]
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Interview", interviewSchema);