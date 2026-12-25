import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

const API_URL = "http://localhost:5000/api";

function CandidateAssessmentTest() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [assessment, setAssessment] = useState(null);
    const [loading, setLoading] = useState(true);
    const [started, setStarted] = useState(false);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState({});
    const [timeLeft, setTimeLeft] = useState(0);
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState(null);

    const token = localStorage.getItem("token");

    // Fetch Assessment
    useEffect(() => {
        const fetchAssessment = async () => {
            try {
                const response = await axios.get(
                    `${API_URL}/assessments/my-assessments`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const found = response.data.assessments.find(
                    (item) => item._id === id
                );

                if (!found) {
                    toast.error("Assessment not found.");
                    setAssessment(null);
                    return;
                }

                setAssessment(found);

                const completedAttempt = [...(found.attempts || [])]
                    .reverse()
                    .find((attempt) => attempt.status === "Completed");

                if (completedAttempt) {
                    setResult({
                        score: completedAttempt.score,
                        totalMarks: found.totalMarks,
                        percentage: completedAttempt.percentage,
                        status: completedAttempt.result
                    });
                }
            } catch (error) {
                console.error("Assessment fetch error:", error);
                toast.error(
                    error.response?.data?.message ||
                    "Unable to load assessment."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchAssessment();
    }, [id, token]);

    // Timer
    useEffect(() => {
        if (!started || result || submitting) return;

        if (timeLeft <= 0) {
            handleSubmit();
            return;
        }

        const timer = setTimeout(() => {
            setTimeLeft((previous) => previous - 1);
        }, 1000);

        return () => clearTimeout(timer);
    }, [started, timeLeft, result, submitting]);

    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        return `${String(minutes).padStart(2, "0")}:${String(
            remainingSeconds
        ).padStart(2, "0")}`;
    };

    const handleStart = () => {
        if (!assessment?.questions?.length) {
            toast.error("No questions available in this assessment.");
            return;
        }

        setTimeLeft(assessment.duration * 60);
        setStarted(true);
    };

    const handleAnswer = (questionId, selectedOption) => {
        setAnswers((previous) => ({
            ...previous,
            [questionId]: selectedOption
        }));
    };

    const handleSubmit = async () => {
        if (submitting || result) return;

        setSubmitting(true);

        const formattedAnswers = Object.entries(answers).map(
            ([questionId, selectedOption]) => ({
                questionId,
                selectedOption
            })
        );

        try {
            const response = await axios.post(
                `${API_URL}/assessments/${id}/submit`,
                {
                    answers: formattedAnswers
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setResult(response.data.result);
            setStarted(false);

            toast.success("Assessment submitted successfully!");
        } catch (error) {
            console.error("Assessment submission error:", error);

            toast.error(
                error.response?.data?.message ||
                "Unable to submit assessment."
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div style={styles.center}>
                <h3>Loading Assessment...</h3>
            </div>
        );
    }

    if (!assessment) {
        return (
            <div style={styles.center}>
                <h2>Assessment Not Found</h2>
                <button
                    style={styles.primaryButton}
                    onClick={() => navigate("/candidate-dashboard")}
                >
                    Back to Dashboard
                </button>
            </div>
        );
    }

    const questions = assessment.questions || [];
    const question = questions[currentQuestion];

    // Result Screen
    if (result) {
        return (
            <div style={styles.page}>
                <div style={styles.resultCard}>
                    <div style={styles.resultIcon}>
                        {result.status === "Pass" ? "🎉" : "📋"}
                    </div>

                    <h1>Assessment Completed!</h1>

                    <h2 style={{
                        color: result.status === "Pass" ? "#16a34a" : "#dc2626"
                    }}>
                        {result.status}
                    </h2>

                    <div style={styles.scoreBox}>
                        <h2>
                            {result.score} / {result.totalMarks}
                        </h2>
                        <p>Total Score</p>
                    </div>

                    <h3>{result.percentage}%</h3>
                    <p>Your assessment has been submitted successfully.</p>

                    <button
                        style={styles.primaryButton}
                        onClick={() => navigate("/candidate-dashboard")}
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    // Assessment Instructions Screen
    if (!started) {
        return (
            <div style={styles.page}>
                <div style={styles.card}>
                    <button
                        style={styles.backButton}
                        onClick={() => navigate("/candidate-dashboard")}
                    >
                        ← Back to Dashboard
                    </button>

                    <div style={styles.header}>
                        <h1>{assessment.assessmentName}</h1>
                        <p>Online Assessment</p>
                    </div>

                    <div style={styles.detailsGrid}>
                        <div style={styles.detailBox}>
                            <span>💼</span>
                            <p>Job Position</p>
                            <strong>
                                {assessment.job?.title || "N/A"}
                            </strong>
                        </div>

                        <div style={styles.detailBox}>
                            <span>⏱️</span>
                            <p>Duration</p>
                            <strong>{assessment.duration} Minutes</strong>
                        </div>

                        <div style={styles.detailBox}>
                            <span>❓</span>
                            <p>Questions</p>
                            <strong>{questions.length}</strong>
                        </div>

                        <div style={styles.detailBox}>
                            <span>🏆</span>
                            <p>Total Marks</p>
                            <strong>{assessment.totalMarks}</strong>
                        </div>

                        <div style={styles.detailBox}>
                            <span>🎯</span>
                            <p>Passing Marks</p>
                            <strong>{assessment.passingMarks}</strong>
                        </div>
                    </div>

                    <div style={styles.instructions}>
                        <h3>📌 Instructions</h3>
                        <ul>
                            <li>Read every question carefully.</li>
                            <li>Each question has four options.</li>
                            <li>Select one option for each question.</li>
                            <li>You can move between questions.</li>
                            <li>Unanswered questions will receive zero marks.</li>
                            <li>The test will be submitted automatically when the timer ends.</li>
                            <li>You cannot attempt the same assessment again after submission.</li>
                        </ul>
                    </div>

                    <button
                        style={styles.startButton}
                        onClick={handleStart}
                    >
                        Start Assessment →
                    </button>
                </div>
            </div>
        );
    }

    // Test Screen
    return (
        <div style={styles.page}>
            <div style={styles.testCard}>
                <div style={styles.testHeader}>
                    <div>
                        <h2>{assessment.assessmentName}</h2>
                        <p>Question {currentQuestion + 1} of {questions.length}</p>
                    </div>

                    <div style={styles.timer}>
                        ⏱️ {formatTime(timeLeft)}
                    </div>
                </div>

                <div style={styles.progressTrack}>
                    <div
                        style={{
                            ...styles.progressFill,
                            width: `${((currentQuestion + 1) / questions.length) * 100}%`
                        }}
                    />
                </div>

                <div style={styles.questionSection}>
                    <div style={styles.questionNumber}>
                        Question {currentQuestion + 1}
                        <span>{question.marks} Marks</span>
                    </div>

                    <h3>{question.questionText}</h3>

                    <div style={styles.options}>
                        {question.options.map((option, index) => (
                            <label
                                key={index}
                                style={{
                                    ...styles.option,
                                    ...(answers[question._id] === index
                                        ? styles.selectedOption
                                        : {})
                                }}
                            >
                                <input
                                    type="radio"
                                    name={`question-${question._id}`}
                                    checked={answers[question._id] === index}
                                    onChange={() =>
                                        handleAnswer(question._id, index)
                                    }
                                />

                                <span>
                                    {String.fromCharCode(65 + index)}.
                                </span>

                                {option}
                            </label>
                        ))}
                    </div>
                </div>

                <div style={styles.navigation}>
                    <button
                        style={styles.secondaryButton}
                        disabled={currentQuestion === 0}
                        onClick={() =>
                            setCurrentQuestion((previous) => previous - 1)
                        }
                    >
                        ← Previous
                    </button>

                    {currentQuestion < questions.length - 1 ? (
                        <button
                            style={styles.primaryButton}
                            onClick={() =>
                                setCurrentQuestion((previous) => previous + 1)
                            }
                        >
                            Next →
                        </button>
                    ) : (
                        <button
                            style={styles.submitButton}
                            disabled={submitting}
                            onClick={() => {
                                const confirmed = window.confirm(
                                    "Are you sure you want to submit the assessment?"
                                );

                                if (confirmed) handleSubmit();
                            }}
                        >
                            {submitting ? "Submitting..." : "Submit Assessment"}
                        </button>
                    )}
                </div>

                <div style={styles.questionFooter}>
                    Answered: {Object.keys(answers).length} / {questions.length}
                </div>
            </div>
        </div>
    );
}

const styles = {
    page: {
        minHeight: "100vh",
        background: "#f3f4f6",
        padding: "35px 16px",
        fontFamily: "Arial, sans-serif",
        boxSizing: "border-box"
    },

    center: {
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: "15px"
    },

    card: {
        maxWidth: "850px",
        margin: "auto",
        background: "#fff",
        padding: "30px",
        borderRadius: "14px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.07)"
    },

    testCard: {
        maxWidth: "850px",
        margin: "auto",
        background: "#fff",
        padding: "30px",
        borderRadius: "14px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.07)"
    },

    resultCard: {
        maxWidth: "550px",
        margin: "70px auto",
        background: "#fff",
        padding: "40px",
        textAlign: "center",
        borderRadius: "16px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.07)"
    },

    resultIcon: {
        fontSize: "55px"
    },

    scoreBox: {
        background: "#f3f4f6",
        padding: "15px",
        borderRadius: "10px",
        margin: "20px 0"
    },

    backButton: {
        background: "none",
        border: "none",
        color: "#4f46e5",
        cursor: "pointer",
        fontSize: "15px",
        marginBottom: "20px"
    },

    header: {
        textAlign: "center",
        marginBottom: "30px"
    },

    detailsGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
        gap: "15px",
        marginBottom: "30px"
    },

    detailBox: {
        background: "#f8fafc",
        padding: "18px 10px",
        borderRadius: "10px",
        textAlign: "center",
        border: "1px solid #e5e7eb"
    },

    instructions: {
        background: "#eef2ff",
        padding: "20px",
        borderRadius: "10px",
        lineHeight: "1.9",
        marginBottom: "25px"
    },

    startButton: {
        width: "100%",
        padding: "14px",
        background: "#4f46e5",
        color: "#fff",
        border: "none",
        borderRadius: "8px",
        fontSize: "16px",
        cursor: "pointer"
    },

    testHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "15px",
        flexWrap: "wrap"
    },

    timer: {
        background: "#fff1f2",
        color: "#dc2626",
        padding: "12px 18px",
        borderRadius: "8px",
        fontWeight: "bold",
        fontSize: "18px"
    },

    progressTrack: {
        height: "8px",
        background: "#e5e7eb",
        borderRadius: "10px",
        margin: "25px 0",
        overflow: "hidden"
    },

    progressFill: {
        height: "100%",
        background: "#4f46e5",
        transition: "width 0.3s"
    },

    questionSection: {
        padding: "20px 0",
        minHeight: "300px"
    },

    questionNumber: {
        display: "flex",
        justifyContent: "space-between",
        color: "#4f46e5",
        fontWeight: "bold",
        marginBottom: "20px"
    },

    options: {
        display: "grid",
        gap: "12px",
        marginTop: "25px"
    },

    option: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "15px",
        border: "1px solid #d1d5db",
        borderRadius: "9px",
        cursor: "pointer"
    },

    selectedOption: {
        background: "#eef2ff",
        border: "2px solid #4f46e5"
    },

    navigation: {
        display: "flex",
        justifyContent: "space-between",
        gap: "12px",
        flexWrap: "wrap",
        borderTop: "1px solid #e5e7eb",
        paddingTop: "20px"
    },

    primaryButton: {
        background: "#4f46e5",
        color: "#fff",
        border: "none",
        padding: "12px 22px",
        borderRadius: "8px",
        cursor: "pointer"
    },

    secondaryButton: {
        background: "#e5e7eb",
        color: "#374151",
        border: "none",
        padding: "12px 22px",
        borderRadius: "8px",
        cursor: "pointer"
    },

    submitButton: {
        background: "#16a34a",
        color: "#fff",
        border: "none",
        padding: "12px 22px",
        borderRadius: "8px",
        cursor: "pointer"
    },

    questionFooter: {
        textAlign: "center",
        color: "#6b7280",
        marginTop: "20px",
        fontSize: "14px"
    }
};

export default CandidateAssessmentTest;