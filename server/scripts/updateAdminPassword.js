const dns = require("dns");
dns.setServers(["8.8.8.8"]);

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("../models/User");

const updateAdminPassword = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Connected");

        const admin = await User.findOne({
            email: "admin@hireflow.com"
        });

        if (!admin) {
            console.log("Admin account not found.");
            return;
        }

       const newPassword = process.env.ADMIN_PASSWORD;

if (!newPassword) {
    throw new Error("ADMIN_PASSWORD is not configured");
}

        admin.password = await bcrypt.hash(newPassword, 12);
        await admin.save();

        console.log("Admin password updated successfully!");

    } catch (error) {
        console.error("Password update failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

updateAdminPassword();