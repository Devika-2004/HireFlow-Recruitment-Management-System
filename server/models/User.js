const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        phone: {
            type: String,
            trim: true,
            default: ""
        },

        address: {
            type: String,
            trim: true,
            maxlength: 400,
            default: ""
        },

        // Candidate Profile Details
        skills: {
            type: [String],
            default: []
        },

        education: {
            type: String,
            trim: true,
            default: ""
        },

        experience: {
            type: String,
            trim: true,
            default: ""
        },

        linkedIn: {
            type: String,
            trim: true,
            default: ""
        },

        portfolio: {
            type: String,
            trim: true,
            default: ""
        },

        // Resume Details
        resume: {
            fileName: {
                type: String,
                default: ""
            },
            fileUrl: {
                type: String,
                default: ""
            },
            uploadedAt: {
                type: Date,
                default: null
            }
        },

        password: {
            type: String,
            required: true,
            minlength: 8,
            select: false
        },

        role: {
            type: String,
            enum: ["admin", "recruiter", "interviewer", "candidate"],
            default: "candidate"
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);