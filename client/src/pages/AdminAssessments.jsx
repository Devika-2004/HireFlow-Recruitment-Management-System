import { useEffect, useState } from "react";
import axios from "axios";
import { FileText, RefreshCw, Plus, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import "./AdminAssessments.css";

const initialForm = {
    assessmentName: "",
    job: "",
    candidate: "",
    duration: 60,
    totalMarks: 100,
    passingMarks: 40,
    scheduledDate: ""
};

const createEmptyQuestion = () => ({
    questionText: "",
    options: ["", "", "", ""],
    correctAnswer: 0,
    marks: 1
});

function AdminAssessments() {
    const [assessments, setAssessments] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [candidates, setCandidates] = useState([]);

    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);

    const [form, setForm] = useState(initialForm);
    const [questions, setQuestions] = useState([createEmptyQuestion()]);
    const [results, setResults] = useState({});

    const token = localStorage.getItem("token");

    // Fetch Assessments
    const fetchAssessments = async () => {
        try {
            const response = await axios.get(
                "http://localhost:5000/api/assessments",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = Array.isArray(response.data)
                ? response.data
                : response.data.assessments || [];

            setAssessments(data);

        } catch (error) {
            toast.error("Unable to fetch assessments");
        } finally {
            setLoading(false);
        }
    };

    // Fetch Jobs and Candidates
    useEffect(() => {
        const fetchDropdownData = async () => {
            try {
                const [jobsResponse, usersResponse] = await Promise.all([
                    axios.get("http://localhost:5000/api/jobs", {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }),

                    axios.get("http://localhost:5000/api/admin/users", {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    })
                ]);

                const jobsData = Array.isArray(jobsResponse.data)
                    ? jobsResponse.data
                    : jobsResponse.data.jobs || [];

                const usersData = usersResponse.data.users || [];

                setJobs(jobsData);

                setCandidates(
                    usersData.filter(
                        (user) => user.role === "candidate" && user.isActive
                    )
                );

            } catch (error) {
                toast.error("Unable to load jobs and candidates");
            }
        };

        fetchDropdownData();
    }, [token]);

    // Initial Assessment Fetch
    useEffect(() => {
        fetchAssessments();
    }, []);

    // Update Question Field
    const handleQuestionChange = (index, field, value) => {
        setQuestions((previousQuestions) =>
            previousQuestions.map((question, questionIndex) =>
                questionIndex === index
                    ? { ...question, [field]: value }
                    : question
            )
        );
    };

    // Update Question Option
    const handleOptionChange = (questionIndex, optionIndex, value) => {
        setQuestions((previousQuestions) =>
            previousQuestions.map((question, index) => {
                if (index !== questionIndex) return question;

                const updatedOptions = [...question.options];
                updatedOptions[optionIndex] = value;

                return {
                    ...question,
                    options: updatedOptions
                };
            })
        );
    };

    // Add Question
    const handleAddQuestion = () => {
        setQuestions((previousQuestions) => [
            ...previousQuestions,
            createEmptyQuestion()
        ]);
    };

    // Remove Question
    const handleRemoveQuestion = (index) => {
        if (questions.length === 1) {
            toast.warning("At least one question is required");
            return;
        }

        setQuestions((previousQuestions) =>
            previousQuestions.filter((_, questionIndex) => questionIndex !== index)
        );
    };

    // Create Assessment
    const handleCreate = async (e) => {
        e.preventDefault();

        const calculatedTotal = questions.reduce(
            (sum, question) => sum + Number(question.marks),
            0
        );

        if (Number(form.passingMarks) > Number(form.totalMarks)) {
            toast.error("Passing marks cannot exceed total marks");
            return;
        }

        if (calculatedTotal !== Number(form.totalMarks)) {
            toast.error(
                `Total Marks must equal question marks sum (${calculatedTotal})`
            );
            return;
        }

        for (let index = 0; index < questions.length; index++) {
            const question = questions[index];

            if (!question.questionText.trim()) {
                toast.error(`Please enter Question ${index + 1}`);
                return;
            }

            if (question.options.some((option) => !option.trim())) {
                toast.error(`Please fill all 4 options in Question ${index + 1}`);
                return;
            }

            if (Number(question.marks) < 1) {
                toast.error(`Question ${index + 1} must have at least 1 mark`);
                return;
            }
        }

        try {
            setCreating(true);

            await axios.post(
                "http://localhost:5000/api/assessments",
                {
                    ...form,
                    duration: Number(form.duration),
                    totalMarks: Number(form.totalMarks),
                    passingMarks: Number(form.passingMarks),
                    questions: questions.map((question) => ({
                        ...question,
                        marks: Number(question.marks),
                        correctAnswer: Number(question.correctAnswer)
                    }))
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            toast.success("Assessment created successfully!");

            setForm({ ...initialForm });
            setQuestions([createEmptyQuestion()]);

            fetchAssessments();

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to create assessment"
            );
        } finally {
            setCreating(false);
        }
    };

    // Update Assessment Result
    const handleResultUpdate = async (id) => {
        const score = results[id];

        if (score === undefined || score === "") {
            toast.error("Please enter candidate score");
            return;
        }

        try {
            setUpdatingId(id);

            await axios.put(
                `http://localhost:5000/api/assessments/${id}/result`,
                {
                    score: Number(score),
                    remarks: "Assessment evaluated by Admin"
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            toast.success("Assessment result updated!");
            fetchAssessments();

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to update result"
            );
        } finally {
            setUpdatingId(null);
        }
    };

    if (loading) {
        return <h3>Loading assessments...</h3>;
    }

    const questionMarksTotal = questions.reduce(
        (sum, question) => sum + Number(question.marks || 0),
        0
    );

    return (
        <div className="admin-assessments-page">

            <div className="admin-assessments-header">
                <div>
                    <h1>Manage Assessments</h1>
                    <p>Create assessments and manage candidate results.</p>
                </div>

                <div className="admin-assessment-count">
                    <FileText size={20} />
                    Total Assessments: {assessments.length}
                </div>
            </div>

            <div className="assessment-form-container">
                <h2><Plus size={20} /> Create New Assessment</h2>

                <form onSubmit={handleCreate}>

                    <div className="assessment-form-grid">

                        <input
                            type="text"
                            placeholder="Assessment Name"
                            value={form.assessmentName}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    assessmentName: e.target.value
                                })
                            }
                            required
                        />

                        {/* Job Dropdown */}
                        <select
                            value={form.job}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    job: e.target.value
                                })
                            }
                            required
                        >
                            <option value="">Select Job</option>

                            {jobs.map((job) => (
                                <option key={job._id} value={job._id}>
                                    {job.title} - {job.company || "HireFlow"}
                                </option>
                            ))}
                        </select>

                        {/* Candidate Dropdown */}
                        <select
                            value={form.candidate}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    candidate: e.target.value
                                })
                            }
                            required
                        >
                            <option value="">Select Candidate</option>

                            {candidates.map((candidate) => (
                                <option
                                    key={candidate._id}
                                    value={candidate._id}
                                >
                                    {candidate.name} ({candidate.email})
                                </option>
                            ))}
                        </select>

                        <input
                            type="number"
                            placeholder="Duration (minutes)"
                            min="1"
                            value={form.duration}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    duration: e.target.value
                                })
                            }
                            required
                        />

                        <input
                            type="number"
                            placeholder="Total Marks"
                            min="1"
                            value={form.totalMarks}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    totalMarks: e.target.value
                                })
                            }
                            required
                        />

                        <input
                            type="number"
                            placeholder="Passing Marks"
                            min="0"
                            value={form.passingMarks}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    passingMarks: e.target.value
                                })
                            }
                            required
                        />

                        <input
                            type="date"
                            value={form.scheduledDate}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    scheduledDate: e.target.value
                                })
                            }
                            required
                        />

                    </div>

                    {/* MCQ Questions Section */}
                    <div className="assessment-questions-section">

                        <h2>MCQ Questions</h2>

                        {questions.map((question, index) => (
                            <div
                                className="assessment-question-card"
                                key={index}
                            >
                                <div className="assessment-question-header">
                                    <h3>Question {index + 1}</h3>

                                    <button
                                        type="button"
                                        className="assessment-remove-question"
                                        onClick={() => handleRemoveQuestion(index)}
                                    >
                                        <Trash2 size={16} />
                                        Remove
                                    </button>
                                </div>

                                <input
                                    type="text"
                                    placeholder="Enter Question"
                                    value={question.questionText}
                                    onChange={(e) =>
                                        handleQuestionChange(
                                            index,
                                            "questionText",
                                            e.target.value
                                        )
                                    }
                                    required
                                />

                                <div className="assessment-options-grid">
                                    {question.options.map((option, optionIndex) => (
                                        <input
                                            key={optionIndex}
                                            type="text"
                                            placeholder={`Option ${String.fromCharCode(65 + optionIndex)}`}
                                            value={option}
                                            onChange={(e) =>
                                                handleOptionChange(
                                                    index,
                                                    optionIndex,
                                                    e.target.value
                                                )
                                            }
                                            required
                                        />
                                    ))}
                                </div>

                                <div className="assessment-question-settings">

                                    <select
                                        value={question.correctAnswer}
                                        onChange={(e) =>
                                            handleQuestionChange(
                                                index,
                                                "correctAnswer",
                                                Number(e.target.value)
                                            )
                                        }
                                    >
                                        <option value={0}>Correct Answer: Option A</option>
                                        <option value={1}>Correct Answer: Option B</option>
                                        <option value={2}>Correct Answer: Option C</option>
                                        <option value={3}>Correct Answer: Option D</option>
                                    </select>

                                    <input
                                        type="number"
                                        placeholder="Question Marks"
                                        min="1"
                                        value={question.marks}
                                        onChange={(e) =>
                                            handleQuestionChange(
                                                index,
                                                "marks",
                                                e.target.value
                                            )
                                        }
                                        required
                                    />

                                </div>
                            </div>
                        ))}

                        <div className="assessment-question-footer">
                            <button
                                type="button"
                                className="assessment-add-question"
                                onClick={handleAddQuestion}
                            >
                                <Plus size={17} />
                                Add Question
                            </button>

                            <div className="assessment-marks-summary">
                                Question Marks Total: <strong>{questionMarksTotal}</strong>
                                {" / "}
                                <strong>{form.totalMarks}</strong>
                            </div>
                        </div>

                    </div>

                    <button
                        type="submit"
                        className="assessment-create-btn"
                        disabled={creating}
                    >
                        <Plus size={17} />
                        {creating ? "Creating..." : "Create Assessment"}
                    </button>

                </form>
            </div>

            <div className="assessment-table-container">
                <h2>Assessment Records</h2>

                <table className="assessment-table">
                    <thead>
                        <tr>
                            <th>Assessment</th>
                            <th>Candidate</th>
                            <th>Job</th>
                            <th>Duration</th>
                            <th>Marks</th>
                            <th>Scheduled Date</th>
                            <th>Result</th>
                            <th>Update Result</th>
                        </tr>
                    </thead>

                    <tbody>
                        {assessments.length > 0 ? (
                            assessments.map((item) => {
                                const latestAttempt =
                                    item.attempts?.[item.attempts.length - 1];

                                return (
                                    <tr key={item._id}>
                                        <td>{item.assessmentName}</td>

                                        <td>
                                            {item.candidate?.name || "Candidate"}
                                        </td>

                                        <td>{item.job?.title || "N/A"}</td>

                                        <td>{item.duration} min</td>

                                        <td>
                                            {latestAttempt
                                                ? `${latestAttempt.score}/${item.totalMarks}`
                                                : `-/${item.totalMarks}`}
                                        </td>

                                        <td>
                                            {new Date(item.scheduledDate).toLocaleDateString("en-IN")}
                                        </td>

                                        <td>
                                            {latestAttempt ? (
                                                <span className={
                                                    latestAttempt.result === "Pass"
                                                        ? "assessment-pass"
                                                        : "assessment-fail"
                                                }>
                                                    {latestAttempt.result}
                                                </span>
                                            ) : (
                                                <span className="assessment-pending">
                                                    Pending
                                                </span>
                                            )}
                                        </td>

                                        <td>
                                            {!latestAttempt && (
                                                <div className="assessment-result-action">
                                                    <input
                                                        type="number"
                                                        placeholder="Score"
                                                        min="0"
                                                        max={item.totalMarks}
                                                        value={results[item._id] || ""}
                                                        onChange={(e) =>
                                                            setResults({
                                                                ...results,
                                                                [item._id]: e.target.value
                                                            })
                                                        }
                                                    />

                                                    <button
                                                        onClick={() =>
                                                            handleResultUpdate(item._id)
                                                        }
                                                        disabled={updatingId === item._id}
                                                    >
                                                        <RefreshCw size={14} />
                                                        {updatingId === item._id
                                                            ? "Saving..."
                                                            : "Save"}
                                                    </button>
                                                </div>
                                            )}

                                            {latestAttempt && "Completed"}
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan="8">
                                    No assessments available.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

        </div>
    );
}

export default AdminAssessments;