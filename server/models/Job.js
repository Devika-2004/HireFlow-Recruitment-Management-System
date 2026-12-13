const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
{
title: {
type: String,
required: true,
trim: true
},
company: {
    type: String,
    trim: true,
    default: "HireFlow"
},
department: {
type: String,
required: true,
trim: true
},
description: {
type: String,
required: true
},
location: {
type: String,
required: true,
trim: true
},
employmentType: {
type: String,
enum: ["Full-time", "Part-time", "Internship", "Contract"],
required: true
},
salary: {
type: Number,
min: 0,
default: 0
},
requiredSkills: {
type: [String],
default: []
},
experience: {
type: String,
default: "Fresher"
},
status: {
type: String,
enum: ["Open", "Closed"],
default: "Open"
},
postedBy: {
type: mongoose.Schema.Types.ObjectId,
ref: "User",
required: true
}
},
{
timestamps: true
}
);

module.exports = mongoose.model("Job", jobSchema);
