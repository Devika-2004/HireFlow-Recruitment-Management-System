const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Upload folder
const uploadDir = path.join(__dirname, "../uploads/resumes");

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {
        const uniqueName =
            `${Date.now()}-${Math.round(Math.random() * 1E9)}.pdf`;

        cb(null, uniqueName);
    }
});

// Allow PDF files only
const fileFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (
        extension === ".pdf" &&
        file.mimetype === "application/pdf"
    ) {
        cb(null, true);
    } else {
        cb(new Error("Only PDF files are allowed!"));
    }
};

// Multer configuration
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    }
}).single("resume");

// Upload and validate actual PDF signature
const uploadResume = (req, res, next) => {
    upload(req, res, async (error) => {

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.code === "LIMIT_FILE_SIZE"
                    ? "Resume must not exceed 5 MB."
                    : error.message
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a PDF resume."
            });
        }

        let fileHandle;

        try {
            fileHandle = await fs.promises.open(req.file.path, "r");

            const header = Buffer.alloc(5);

            const { bytesRead } = await fileHandle.read(
                header,
                0,
                5,
                0
            );

            // Actual PDF files start with %PDF-
            if (
                bytesRead !== 5 ||
                header.toString("ascii") !== "%PDF-"
            ) {
                await fileHandle.close();
                fileHandle = null;

                await fs.promises.unlink(req.file.path);

                return res.status(400).json({
                    success: false,
                    message: "Invalid PDF file. Please upload a valid PDF."
                });
            }

            await fileHandle.close();
            fileHandle = null;

            next();

        } catch (validationError) {

            if (fileHandle) {
                await fileHandle.close().catch(() => {});
            }

            if (req.file && fs.existsSync(req.file.path)) {
                await fs.promises.unlink(req.file.path).catch(() => {});
            }

            console.error("Resume validation error:", validationError);

            return res.status(500).json({
                success: false,
                message: "Resume validation failed."
            });
        }
    });
};

module.exports = uploadResume;