const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// User Registration
const register = async (req, res) => {
try {
const { name, email, password } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
        return res.status(400).json({
            success: false,
            message: "Name, email and password are required"
        });
    }

    // Validate email format
    const normalizedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
        return res.status(400).json({
            success: false,
            message: "Please enter a valid email address"
        });
    }

    // Validate password length
    if (password.length < 8) {
        return res.status(400).json({
            success: false,
            message: "Password must be at least 8 characters"
        });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
        email: normalizedEmail
    });

    if (existingUser) {
        return res.status(409).json({
            success: false,
            message: "Email already registered"
        });
    }

    // Hash password before saving
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create new user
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
        const { name, phone, address } = req.body;

        const updateData = {};

        if (name !== undefined) {
            if (!name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Name cannot be empty"
                });
            }
            updateData.name = name.trim();
        }

        if (phone !== undefined) {
            updateData.phone = phone.trim();
        }

        if (address !== undefined) {
            if (address.length > 400) {
                return res.status(400).json({
                    success: false,
                    message: "Address cannot exceed 400 characters"
                });
            }
            updateData.address = address.trim();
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

    // Validate required fields
    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Email and password are required"
        });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find user and retrieve password for comparison
    const user = await User.findOne({
        email: normalizedEmail
    }).select("+password");

    // Validate credentials and account status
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

    // Check JWT configuration
    if (!process.env.JWT_SECRET) {
        console.error("Login Error: JWT_SECRET is not configured");

        return res.status(500).json({
            success: false,
            message: "Authentication service is not configured"
        });
    }

    // Generate JWT token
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

module.exports = { register, login, updateProfile };
