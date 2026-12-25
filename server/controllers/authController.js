const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// User Registration
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            });
        }

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword
        });

        return res.status(201).json({
            success: true,
            message: "Registration successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Registration Error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: "Invalid user data"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Registration failed. Please try again."
        });
    }
};


// Update User Profile
const updateProfile = async (req, res) => {
    try {
        const {
            name,
            phone,
            address,
            skills,
            education,
            experience,
            linkedIn,
            portfolio
        } = req.body;

        const updateData = {};

        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Name cannot be empty"
                });
            }

            updateData.name = name.trim();
        }

        if (phone !== undefined) {
            if (typeof phone !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid phone number"
                });
            }

            updateData.phone = phone.trim();
        }

        if (address !== undefined) {
            if (typeof address !== "string" || address.length > 400) {
                return res.status(400).json({
                    success: false,
                    message: "Address cannot exceed 400 characters"
                });
            }

            updateData.address = address.trim();
        }

        if (skills !== undefined) {
            if (
                !Array.isArray(skills) ||
                skills.some(skill => typeof skill !== "string" || !skill.trim())
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Skills must be a valid array of strings"
                });
            }

            updateData.skills = [
                ...new Set(
                    skills.map(skill => skill.trim())
                )
            ];
        }

        if (education !== undefined) {
            if (typeof education !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid education details"
                });
            }

            updateData.education = education.trim();
        }

        if (experience !== undefined) {
            if (typeof experience !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid experience details"
                });
            }

            updateData.experience = experience.trim();
        }

        if (linkedIn !== undefined) {
            if (typeof linkedIn !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid LinkedIn URL"
                });
            }

            updateData.linkedIn = linkedIn.trim();
        }

        if (portfolio !== undefined) {
            if (typeof portfolio !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid portfolio URL"
                });
            }

            updateData.portfolio = portfolio.trim();
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $set: updateData },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user
        });

    } catch (error) {
        console.error("Profile Update Error:", error);

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: "Invalid profile data"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Profile update failed"
        });
    }
};


// User Login
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        }).select("+password");

        if (
            !user ||
            !user.isActive ||
            !(await bcrypt.compare(password, user.password))
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        if (!process.env.JWT_SECRET) {
            console.error("Login Error: JWT_SECRET is not configured");

            return res.status(500).json({
                success: false,
                message: "Authentication service is not configured"
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login Error:", error);

        return res.status(500).json({
            success: false,
            message: "Login failed. Please try again."
        });
    }
};


module.exports = {
    register,
    login,
    updateProfile
};