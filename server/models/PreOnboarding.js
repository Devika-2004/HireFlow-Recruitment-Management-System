const mongoose = require("mongoose");

const preOnboardingSchema = new mongoose.Schema(
  {
    offer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Offer",
      required: true,
    },
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    job: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Job",
  required: true,
},
    joiningDate: {
      type: Date,
      required: true,
    },
    documents: [
      {
        documentName: {
          type: String,
          required: true,
        },
        documentUrl: {
          type: String,
          default: "",
        },
        status: {
          type: String,
          enum: ["Pending", "Submitted", "Verified", "Rejected"],
          default: "Pending",
        },
      },
    ],
    onboardingStatus: {
      type: String,
      enum: ["Not Started", "In Progress", "Completed"],
      default: "Not Started",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("PreOnboarding", preOnboardingSchema);