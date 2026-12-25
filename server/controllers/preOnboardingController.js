const PreOnboarding = require("../models/PreOnboarding");
const Offer = require("../models/Offer");
const createNotification = require("../utils/notificationHelper");

// Create Pre-Onboarding Record
const createPreOnboarding = async (req, res) => {
    try {
        const { offerId, notes } = req.body;

        if (!offerId) {
            return res.status(400).json({
                success: false,
                message: "Offer ID is required",
            });
        }

        const offer = await Offer.findById(offerId);

        if (!offer) {
            return res.status(404).json({
                success: false,
                message: "Offer not found",
            });
        }

        if (offer.status !== "Accepted") {
            return res.status(400).json({
                success: false,
                message: "Pre-onboarding can only start for accepted offers",
            });
        }

        if (offer.recruiter.toString() !== req.user.id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to manage this offer",
            });
        }

        const existingRecord = await PreOnboarding.findOne({
            offer: offerId,
        });

        if (existingRecord) {
            return res.status(409).json({
                success: false,
                message: "Pre-onboarding record already exists",
            });
        }

        const defaultDocuments = [
            "Resume",
            "Identity Proof",
            "Address Proof",
            "Educational Certificates",
            "Passport Size Photograph",
            "Bank Details",
        ];

        const documents = defaultDocuments.map((documentName) => ({
            documentName,
            documentUrl: "",
            status: "Pending",
        }));

        const preOnboarding = await PreOnboarding.create({
            offer: offer._id,
            candidate: offer.candidate,
            recruiter: offer.recruiter,
            job: offer.job,
            joiningDate: offer.joiningDate,
            documents,
            onboardingStatus: "Not Started",
            notes: notes || "",
        });

        // Notify Candidate
        await createNotification({
            recipient: offer.candidate,
            sender: req.user.id,
            title: "Pre-Onboarding Started",
            message: "Your pre-onboarding process has started. Please submit all required documents.",
            type: "Onboarding",
            relatedId: preOnboarding._id,
        });

        return res.status(201).json({
            success: true,
            message: "Pre-onboarding record created successfully",
            preOnboarding,
        });

    } catch (error) {
        console.error("Create Pre-Onboarding Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create pre-onboarding record",
        });
    }
};


// Get Recruiter's Pre-Onboarding Records
const getRecruiterOnboarding = async (req, res) => {
    try {
        const records = await PreOnboarding.find({
            recruiter: req.user.id,
        })
            .populate("candidate", "name email")
            .populate("job")
            .populate("offer")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: records.length,
            records,
        });

    } catch (error) {
        console.error("Get Recruiter Onboarding Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch onboarding records",
        });
    }
};


// Get Candidate's Pre-Onboarding Record
const getCandidateOnboarding = async (req, res) => {
    try {
        const records = await PreOnboarding.find({
            candidate: req.user.id,
        })
            .populate("offer")
            .populate("recruiter", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: records.length,
            records,
        });

    } catch (error) {
        console.error("Get Candidate Onboarding Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch onboarding records",
        });
    }
};


// Update Document Status
const updateDocumentStatus = async (req, res) => {
    try {
        const { documentId, status, documentUrl } = req.body;

        const allowedStatuses = [
            "Pending",
            "Submitted",
            "Verified",
            "Rejected",
        ];

        if (!documentId || !allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Valid document ID and status are required",
            });
        }

        const record = await PreOnboarding.findById(req.params.id)
            .populate("job", "title");

        if (!record) {
            return res.status(404).json({
                success: false,
                message: "Pre-onboarding record not found",
            });
        }

        const isCandidate =
            record.candidate.toString() === req.user.id.toString();

        const isRecruiter =
            record.recruiter.toString() === req.user.id.toString();

        if (!isCandidate && !isRecruiter) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this record",
            });
        }

        const document = record.documents.id(documentId);

        if (!document) {
            return res.status(404).json({
                success: false,
                message: "Document not found",
            });
        }

        // Candidate Document Submission
        if (isCandidate) {
            if (status !== "Submitted") {
                return res.status(403).json({
                    success: false,
                    message: "Candidates can only submit documents",
                });
            }

            if (!documentUrl || !documentUrl.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Document URL is required",
                });
            }

            document.documentUrl = documentUrl.trim();
            document.status = "Submitted";

        } else {

            // Recruiter Document Verification
            if (!["Verified", "Rejected", "Pending"].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid recruiter document action",
                });
            }

            document.status = status;
        }

        // Update Onboarding Progress
        const allVerified = record.documents.every(
            (item) => item.status === "Verified"
        );

        const anySubmitted = record.documents.some(
            (item) =>
                item.status === "Submitted" ||
                item.status === "Verified"
        );

        if (allVerified) {
            record.onboardingStatus = "Completed";
        } else if (anySubmitted) {
            record.onboardingStatus = "In Progress";
        } else {
            record.onboardingStatus = "Not Started";
        }

        await record.save();

        // Notify Recruiter when Candidate submits document
        if (isCandidate && status === "Submitted") {
            await createNotification({
                recipient: record.recruiter,
                sender: req.user.id,
                title: "New Document Submitted",
                message: `Candidate has submitted ${document.documentName} for ${record.job?.title || "the job"}. Please review the document.`,
                type: "Onboarding",
                relatedId: record._id,
            });
        }

        // Notify Candidate when Recruiter verifies or rejects document
        if (isRecruiter && ["Verified", "Rejected"].includes(status)) {
            await createNotification({
                recipient: record.candidate,
                sender: req.user.id,
                title: `Document ${status}`,
                message: `Your ${document.documentName} has been ${status.toLowerCase()} by the recruiter.`,
                type: "Onboarding",
                relatedId: record._id,
            });
        }

        return res.status(200).json({
            success: true,
            message: "Document status updated successfully",
            record,
        });

    } catch (error) {
        console.error("Update Document Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update document status",
        });
    }
};


module.exports = {
    createPreOnboarding,
    getRecruiterOnboarding,
    getCandidateOnboarding,
    updateDocumentStatus,
};