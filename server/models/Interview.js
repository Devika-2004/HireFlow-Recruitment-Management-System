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

        feedback: {
            type: String
        },

        rating: {
            type: Number,
            min: 1,
            max: 5
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Interview", interviewSchema);