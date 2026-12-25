const Offer = require("../models/Offer");
const Application = require("../models/Application");
const Job = require("../models/Job");
const createNotification = require("../utils/notificationHelper");

// Create Offer
const createOffer = async (req, res) => {
    try {
        const { applicationId, salary, joiningDate, offerLetter, notes } = req.body;

        if (!applicationId || salary === undefined || !joiningDate) {
            return res.status(400).json({
                success: false,
                message: "Application, salary and joining date are required",
            });
        }

        if (Number(salary) <= 0 || !Number.isFinite(Number(salary))) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid salary",
            });
        }

        const joining = new Date(joiningDate);

        if (Number.isNaN(joining.getTime()) || joining <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Joining date must be a valid future date",
            });
        }

        const application = await Application.findById(applicationId);

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found",
            });
        }

        if (application.status !== "Shortlisted") {
            return res.status(400).json({
                success: false,
                message: "Offer can only be created for shortlisted candidates",
            });
        }

        const job = await Job.findById(application.job);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found",
            });
        }

        if (job.postedBy.toString() !== req.user.id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to create an offer for this job",
            });
        }

        const existingOffer = await Offer.findOne({ application: applicationId });

        if (existingOffer) {
            return res.status(400).json({
                success: false,
                message: "An offer already exists for this application",
            });
        }

        const offer = await Offer.create({
            application: application._id,
            candidate: application.candidate,
            job: job._id,
            recruiter: req.user.id,
            salary: Number(salary),
            joiningDate: joining,
            offerLetter: offerLetter || "",
            notes: notes || "",
        });

        // Notify Candidate about new offer
        await createNotification({
            recipient: application.candidate,
            sender: req.user.id,
            title: "New Job Offer Received",
            message: `You have received a job offer for ${job.title}. Please review and respond to the offer.`,
            type: "Offer",
            relatedId: offer._id,
        });

        return res.status(201).json({
            success: true,
            message: "Offer created successfully",
            offer,
        });

    } catch (error) {
        console.error("Create Offer Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create offer",
        });
    }
};


// Get Recruiter's Offers
const getRecruiterOffers = async (req, res) => {
    try {
        const offers = await Offer.find({ recruiter: req.user.id })
            .populate("candidate", "name email")
            .populate("job", "title department location")
            .populate("application")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: offers.length,
            offers,
        });

    } catch (error) {
        console.error("Get Recruiter Offers Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch offers",
        });
    }
};


// Get Candidate's Offers
const getCandidateOffers = async (req, res) => {
    try {
        const offers = await Offer.find({ candidate: req.user.id })
            .populate("job", "title department location")
            .populate("recruiter", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: offers.length,
            offers,
        });

    } catch (error) {
        console.error("Get Candidate Offers Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch candidate offers",
        });
    }
};


// Candidate Accept or Reject Offer
const respondToOffer = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Accepted", "Rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be Accepted or Rejected",
            });
        }

        const offer = await Offer.findById(req.params.id)
            .populate("job", "title");

        if (!offer) {
            return res.status(404).json({
                success: false,
                message: "Offer not found",
            });
        }

        if (offer.candidate.toString() !== req.user.id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to respond to this offer",
            });
        }

        if (offer.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: "This offer has already been responded to or withdrawn",
            });
        }

        offer.status = status;
        offer.responseDate = new Date();

        await offer.save();

        // Notify Recruiter about candidate response
        await createNotification({
            recipient: offer.recruiter,
            sender: req.user.id,
            title: `Offer ${status}`,
            message: `The candidate has ${status.toLowerCase()} the offer for ${offer.job.title}.`,
            type: "Offer",
            relatedId: offer._id,
        });

        return res.status(200).json({
            success: true,
            message: `Offer ${status.toLowerCase()} successfully`,
            offer,
        });

    } catch (error) {
        console.error("Respond to Offer Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to respond to offer",
        });
    }
};


module.exports = {
    createOffer,
    getRecruiterOffers,
    getCandidateOffers,
    respondToOffer,
};