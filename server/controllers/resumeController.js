const fs = require("fs");
const path = require("path");

const User = require("../models/User");
const Application = require("../models/Application");

const resumeDirectory = path.join(__dirname, "../uploads/resumes");

// Helper: Get Resume File Path
const getResumeFilePath = async (user) => {
    if (!user || !user.resume?.fileName) {
        return null;
    }

    const fileName = path.basename(user.resume.fileName);
    const filePath = path.join(resumeDirectory, fileName);

    await fs.promises.access(filePath, fs.constants.R_OK);

    return {
        fileName,
        filePath
    };
};


// Upload or Replace Resume
const uploadResume = async (req, res) => {
    let newFileSaved = false;

    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a PDF resume."
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            await fs.promises.unlink(req.file.path).catch(() => {});

            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        let oldFilePath = null;

        if (user.resume?.fileName) {
            oldFilePath = path.join(
                resumeDirectory,
                path.basename(user.resume.fileName)
            );
        }

        user.resume = {
            fileName: req.file.filename,
            fileUrl: "/uploads/resumes/" + req.file.filename,
            uploadedAt: new Date()
        };

        await user.save();
        newFileSaved = true;

        if (oldFilePath && oldFilePath !== req.file.path) {
            await fs.promises.unlink(oldFilePath).catch((error) => {
                if (error.code !== "ENOENT") {
                    console.error("Old resume cleanup error:", error);
                }
            });
        }

        return res.status(200).json({
            success: true,
            message: "Resume uploaded successfully!",
            resume: user.resume
        });

    } catch (error) {
        if (!newFileSaved && req.file) {
            await fs.promises.unlink(req.file.path).catch(() => {});
        }

        console.error("Resume upload error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to upload resume."
        });
    }
};


// View Own Resume (Candidate)
const viewResume = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const resume = await getResumeFilePath(user);

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "No resume found."
            });
        }

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
            "Content-Disposition",
            `inline; filename="${resume.fileName}"`
        );
        res.setHeader("X-Content-Type-Options", "nosniff");

        return res.sendFile(resume.filePath);

    } catch (error) {
        if (error.code === "ENOENT") {
            return res.status(404).json({
                success: false,
                message: "Resume file not found."
            });
        }

        console.error("Resume view error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to view resume."
        });
    }
};


// Download Own Resume (Candidate)
const downloadResume = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const resume = await getResumeFilePath(user);

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "No resume found."
            });
        }

        return res.download(resume.filePath, resume.fileName, (error) => {
            if (error) {
                console.error("Resume download error:", error);

                if (!res.headersSent) {
                    res.status(500).json({
                        success: false,
                        message: "Failed to download resume."
                    });
                }
            }
        });

    } catch (error) {
        if (error.code === "ENOENT") {
            return res.status(404).json({
                success: false,
                message: "Resume file not found."
            });
        }

        console.error("Resume download error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to download resume."
        });
    }
};


// Helper: Find Candidate Resume Through Application
const getCandidateResume = async (req) => {
    const application = await Application.findById(req.params.applicationId)
        .populate("job", "postedBy")
        .select("job candidate");

    if (!application || !application.job) {
        return {
            error: "Application not found.",
            status: 404
        };
    }

    // Recruiter can access only applications for their own jobs
    if (
        req.user.role === "recruiter" &&
       application.job.postedBy.toString() !== req.user.id.toString()
    ) {
        return {
            error: "You are not authorized to access this candidate's resume.",
            status: 403
        };
    }

    const candidate = await User.findById(application.candidate);

    if (!candidate) {
        return {
            error: "Candidate not found.",
            status: 404
        };
    }

    const resume = await getResumeFilePath(candidate);

    if (!resume) {
        return {
            error: "Candidate has not uploaded a resume.",
            status: 404
        };
    }

    return { resume };
};


// View Candidate Resume (Recruiter/Admin)
const viewCandidateResume = async (req, res) => {
    try {
        const result = await getCandidateResume(req);

        if (result.error) {
            return res.status(result.status).json({
                success: false,
                message: result.error
            });
        }

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
            "Content-Disposition",
            `inline; filename="${result.resume.fileName}"`
        );
        res.setHeader("X-Content-Type-Options", "nosniff");

        return res.sendFile(result.resume.filePath);

    } catch (error) {
        if (error.code === "ENOENT") {
            return res.status(404).json({
                success: false,
                message: "Resume file not found."
            });
        }

        console.error("Candidate resume view error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to view candidate resume."
        });
    }
};


// Download Candidate Resume (Recruiter/Admin)
const downloadCandidateResume = async (req, res) => {
    try {
        const result = await getCandidateResume(req);

        if (result.error) {
            return res.status(result.status).json({
                success: false,
                message: result.error
            });
        }

        return res.download(
            result.resume.filePath,
            result.resume.fileName,
            (error) => {
                if (error) {
                    console.error("Candidate resume download error:", error);

                    if (!res.headersSent) {
                        res.status(500).json({
                            success: false,
                            message: "Failed to download candidate resume."
                        });
                    }
                }
            }
        );

    } catch (error) {
        if (error.code === "ENOENT") {
            return res.status(404).json({
                success: false,
                message: "Resume file not found."
            });
        }

        console.error("Candidate resume download error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to download candidate resume."
        });
    }
};


// Delete Own Resume
const deleteResume = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        if (!user.resume?.fileName) {
            return res.status(404).json({
                success: false,
                message: "No resume found."
            });
        }

        const filePath = path.join(
            resumeDirectory,
            path.basename(user.resume.fileName)
        );

        user.resume = {
            fileName: "",
            fileUrl: "",
            uploadedAt: null
        };

        await user.save();

        await fs.promises.unlink(filePath).catch((error) => {
            if (error.code !== "ENOENT") {
                console.error("Resume file cleanup error:", error);
            }
        });

        return res.status(200).json({
            success: true,
            message: "Resume deleted successfully."
        });

    } catch (error) {
        console.error("Resume deletion error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete resume."
        });
    }
};


module.exports = {
    uploadResume,
    viewResume,
    downloadResume,
    deleteResume,
    viewCandidateResume,
    downloadCandidateResume
};