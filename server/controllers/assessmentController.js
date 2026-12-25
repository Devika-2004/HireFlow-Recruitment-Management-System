const Assessment = require("../models/Assessment");
const createNotification = require("../utils/notificationHelper");

// Create Assessment
const createAssessment = async (req, res) => {
    try {
        const {
            assessmentName,
            job,
            candidate,
            duration,
            totalMarks,
            passingMarks,
            scheduledDate,
            questions
        } = req.body;

        // Validate marks
        if (passingMarks > totalMarks) {
            return res.status(400).json({
                message: "Passing marks cannot exceed total marks"
            });
        }

        // Validate questions
        if (!questions || !Array.isArray(questions) || questions.length === 0) {
            return res.status(400).json({
                message: "At least one MCQ question is required"
            });
        }

        // Validate question options and marks
        for (const question of questions) {
            if (
                !question.questionText ||
                !Array.isArray(question.options) ||
                question.options.length !== 4 ||
                question.options.some(option => !option || !option.trim()) ||
                !Number.isInteger(question.correctAnswer) ||
                question.correctAnswer < 0 ||
                question.correctAnswer > 3 ||
                !Number.isFinite(question.marks) ||
                question.marks < 1
            ) {
                return res.status(400).json({
                    message: "Invalid question data. Each question must have 4 options, a valid correct answer and marks."
                });
            }
        }

        // Validate total marks
        const calculatedTotal = questions.reduce(
            (sum, question) => sum + question.marks,
            0
        );

        if (calculatedTotal !== Number(totalMarks)) {
            return res.status(400).json({
                message: "Total marks must equal the sum of all question marks"
            });
        }

        const assessment = await Assessment.create({
            assessmentName,
            job,
            candidate,
            duration,
            totalMarks,
            passingMarks,
            scheduledDate,
            questions,
            createdBy: req.user.id
        });

        // Notify Candidate
        await createNotification({
            recipient: candidate,
            sender: req.user.id,
            title: "New Assessment Assigned",
            message: `You have been assigned a new assessment: ${assessmentName}. Please check your assessment schedule.`,
            type: "Assessment",
            relatedId: assessment._id
        });

        res.status(201).json({
            message: "Assessment created successfully",
            assessment
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Get All Assessments (Admin / Recruiter)
const getAssessments = async (req, res) => {
    try {
        const assessments = await Assessment.find()
            .populate("job", "title")
            .populate("candidate", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json(assessments);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Update Assessment Result (Admin / Recruiter)
const updateAssessmentResult = async (req, res) => {
    try {
        const { score, remarks } = req.body;

        const assessment = await Assessment.findById(req.params.id);

        if (!assessment) {
            return res.status(404).json({
                message: "Assessment not found"
            });
        }

        // Prevent Duplicate Assessment Result
        const alreadyCompleted = assessment.attempts.some(
            (attempt) => attempt.status === "Completed"
        );

        if (alreadyCompleted) {
            return res.status(400).json({
                message: "Assessment result has already been submitted"
            });
        }

        if (
            !Number.isFinite(score) ||
            score < 0 ||
            score > assessment.totalMarks
        ) {
            return res.status(400).json({
                message: "Invalid assessment score"
            });
        }

        const percentage = (score / assessment.totalMarks) * 100;
        const result = score >= assessment.passingMarks ? "Pass" : "Fail";

        assessment.attempts.push({
            score,
            percentage,
            result,
            status: "Completed",
            completedAt: new Date(),
            evaluatedBy: req.user.id,
            remarks
        });

        await assessment.save();

        // Notify Candidate about result
        await createNotification({
            recipient: assessment.candidate,
            sender: req.user.id,
            title: "Assessment Result Available",
            message: `Your assessment "${assessment.assessmentName}" result is ${result}. Score: ${score}/${assessment.totalMarks}.`,
            type: "Assessment",
            relatedId: assessment._id
        });

        res.status(200).json({
            message: "Assessment result updated successfully",
            assessment
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
// Submit Assessment (Candidate)
const submitAssessment = async (req, res) => {
    try {
        const { answers } = req.body;

        const assessment = await Assessment.findOne({
            _id: req.params.id,
            candidate: req.user.id
        });

        if (!assessment) {
            return res.status(404).json({
                message: "Assessment not found"
            });
        }

        // Prevent duplicate submission
        const alreadyCompleted = assessment.attempts.some(
            (attempt) => attempt.status === "Completed"
        );

        if (alreadyCompleted) {
            return res.status(400).json({
                message: "You have already submitted this assessment"
            });
        }

        if (!Array.isArray(answers)) {
            return res.status(400).json({
                message: "Answers must be provided as an array"
            });
        }

        const submittedAnswers = [];
        let score = 0;

        for (const question of assessment.questions) {
            const submittedAnswer = answers.find(
                (answer) =>
                    answer.questionId === question._id.toString()
            );

            const selectedOption =
                submittedAnswer?.selectedOption;

            if (
                submittedAnswer &&
                (!Number.isInteger(selectedOption) ||
                    selectedOption < 0 ||
                    selectedOption > 3)
            ) {
                return res.status(400).json({
                    message: "Invalid selected option"
                });
            }

            const isCorrect =
                submittedAnswer &&
                selectedOption === question.correctAnswer;

            const marksAwarded = isCorrect ? question.marks : 0;

            score += marksAwarded;

            submittedAnswers.push({
                questionId: question._id,
                selectedOption:
                    submittedAnswer ? selectedOption : undefined,
                isCorrect: Boolean(isCorrect),
                marksAwarded
            });
        }

        const percentage =
            (score / assessment.totalMarks) * 100;

        const result =
            score >= assessment.passingMarks ? "Pass" : "Fail";

        assessment.attempts.push({
            answers: submittedAnswers,
            score,
            percentage,
            result,
            status: "Completed",
            completedAt: new Date()
        });

        await assessment.save();

        // Notify Candidate
        await createNotification({
            recipient: assessment.candidate,
            sender: req.user.id,
            title: "Assessment Submitted Successfully",
            message: `Your assessment "${assessment.assessmentName}" has been submitted. Result: ${result}. Score: ${score}/${assessment.totalMarks}.`,
            type: "Assessment",
            relatedId: assessment._id
        });

        // Notify Admin / Recruiter who created the assessment
        if (assessment.createdBy) {
            await createNotification({
                recipient: assessment.createdBy,
                sender: req.user.id,
                title: "Assessment Completed",
                message: `A candidate has completed the assessment "${assessment.assessmentName}". Result: ${result}.`,
                type: "Assessment",
                relatedId: assessment._id
            });
        }

        res.status(200).json({
            success: true,
            message: "Assessment submitted successfully",
            result: {
                score,
                totalMarks: assessment.totalMarks,
                percentage: Number(percentage.toFixed(2)),
                status: result
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get My Assessments (Candidate)
const getMyAssessments = async (req, res) => {
    try {
        const assessments = await Assessment.find({
            candidate: req.user.id
        })
            .populate("job", "title department location")
            .sort({ scheduledDate: -1 })
            .lean();

        // Never expose correct answers to candidates
        const safeAssessments = assessments.map(assessment => ({
            ...assessment,
            questions: (assessment.questions || []).map(question => {
                const { correctAnswer, ...safeQuestion } = question;
                return safeQuestion;
            })
        }));

        res.status(200).json({
            success: true,
            count: safeAssessments.length,
            assessments: safeAssessments
        });

   } catch (error) {
    console.error("Get My Assessments Error:", error);

    res.status(500).json({
        message: error.message
    });
}
};


module.exports = {
    createAssessment,
    getAssessments,
    updateAssessmentResult,
    getMyAssessments,
    submitAssessment
};