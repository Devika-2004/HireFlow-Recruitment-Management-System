require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const createRecruiter = async () => {
try {
await mongoose.connect(process.env.MONGO_URI);

    const email = "recruiter@example.com";

    const existingUser = await User.findOne({ email });

    if (existingUser) {
        console.log("Recruiter account already exists.");
        return;
    }

    const recruiterPassword = process.env.RECRUITER_PASSWORD;

if (!recruiterPassword) {
    throw new Error("RECRUITER_PASSWORD is not configured");
}

const hashedPassword = await bcrypt.hash(recruiterPassword, 12);

    await User.create({
        name: "Test Recruiter",
        email,
        password: hashedPassword,
        role: "recruiter"
    });

    console.log("Recruiter account created successfully.");
    console.log("Email:", email);
} catch (error) {
    console.error("Error:", error.message);
} finally {
    await mongoose.disconnect();
}


};

createRecruiter();
