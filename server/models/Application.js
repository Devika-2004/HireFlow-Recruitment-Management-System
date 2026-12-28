
const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
    {
        job: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Job",
            required: true
        },

        candidate: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        coverLetter: {
            type: String,
            trim: true
        },

        status: {
    type: String,
    enum: [
        "Submitted",
        "Screening",
        "Shortlisted",
        "Aptitude",
        "Technical Interview",
        "HR Interview",
        "Selected",
        "Rejected",
        "Withdrawn"
    ],
    default: "Submitted"
},

statusHistory: [
    {
        status: {
            type: String,
            enum: [
                "Applied",
                "Submitted",
                "Screening",
                "Shortlisted",
                "Aptitude",
                "Technical Interview",
                "HR Interview",
                "Selected",
                "Rejected",
                "Withdrawn"
            ],
            required: true
        },
        changedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },
        changedAt: {
            type: Date,
            default: Date.now
        }
    }
]
    },
    {
        timestamps: true
    }
);

// Prevent duplicate applications for the same job
applicationSchema.index(
    { job: 1, candidate: 1 },
    { unique: true }
);

module.exports = mongoose.model("Application", applicationSchema);
