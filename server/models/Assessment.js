const mongoose = require("mongoose");

// MCQ Question Schema
const questionSchema = new mongoose.Schema({
    questionText: {
        type: String,
        required: true,
        trim: true
    },

    options: {
        type: [String],
        required: true,
        validate: {
            validator: function (options) {
                return options.length === 4 &&
                    options.every(option => option.trim() !== "");
            },
            message: "Each question must have exactly 4 non-empty options"
        }
    },

    correctAnswer: {
        type: Number,
        required: true,
        min: 0,
        max: 3
    },

    marks: {
        type: Number,
        required: true,
        min: 1
    }
});

// Candidate Answer Schema
const answerSchema = new mongoose.Schema({
    questionId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },

    selectedOption: {
        type: Number,
        min: 0,
        max: 3
    },

    isCorrect: {
        type: Boolean,
        default: false
    },

    marksAwarded: {
        type: Number,
        default: 0
    }
});

// Assessment Schema
const assessmentSchema = new mongoose.Schema(
    {
        assessmentName: {
            type: String,
            required: true,
            trim: true
        },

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

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        duration: {
            type: Number,
            required: true,
            min: 1
        },

        totalMarks: {
            type: Number,
            required: true,
            min: 1
        },

        passingMarks: {
            type: Number,
            required: true,
            min: 0
        },

        scheduledDate: {
            type: Date,
            required: true
        },

        questions: {
            type: [questionSchema],
            default: []
        },

        attempts: [
            {
                answers: {
                    type: [answerSchema],
                    default: []
                },

                score: {
                    type: Number,
                    min: 0
                },

                percentage: {
                    type: Number,
                    min: 0,
                    max: 100
                },

                result: {
                    type: String,
                    enum: ["Pass", "Fail"]
                },

                status: {
                    type: String,
                    enum: ["Pending", "Completed"],
                    default: "Pending"
                },

                completedAt: {
                    type: Date
                },

                evaluatedBy: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User"
                },

                remarks: {
                    type: String,
                    trim: true
                }
            }
        ]
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Assessment", assessmentSchema);