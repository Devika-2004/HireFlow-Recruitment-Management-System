const dns = require("dns");
dns.setServers(["8.8.8.8"]);
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("../models/User");

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Connected");

        const adminEmail = "admin@hireflow.com";

        const existingAdmin = await User.findOne({
            email: adminEmail
        });

        if (existingAdmin) {
            console.log("Admin account already exists.");
            return;
        }

        const adminPassword = process.env.ADMIN_PASSWORD;

if (!adminPassword) {
    throw new Error("ADMIN_PASSWORD is not configured");
}

const hashedPassword = await bcrypt.hash(adminPassword, 12);

        await User.create({
            name: "HireFlow Admin",
            email: adminEmail,
            password: hashedPassword,
            role: "admin"
        });

        console.log("Admin account created successfully.");
    } catch (error) {
        console.error("Admin creation failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();