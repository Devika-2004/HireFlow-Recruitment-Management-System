import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {
  LayoutDashboard,
  CalendarDays,
  LogOut,
  Star,
  UserCircle,
  BriefcaseBusiness,
} from "lucide-react";
import "./InterviewerDashboard.css";

const API = "http://localhost:5000/api";

function InterviewerDashboard() {
  const navigate = useNavigate();

  const [interviews, setInterviews] = useState([]);
  const [feedbackData, setFeedbackData] = useState({});
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  // Fetch Assigned Interviews
  const fetchInterviews = async () => {
    try {
      const response = await axios.get(`${API}/interviews/my-interviews`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setInterviews(response.data.interviews || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load interviews"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterviews();
  }, []);

  // Handle Feedback Form Changes
  const handleFeedbackChange = (id, field, value) => {
    setFeedbackData((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }));
  };

  // Submit Interview Feedback
  const submitFeedback = async (id) => {
    const data = feedbackData[id];

    if (
      !data?.rating ||
      !data?.feedback?.trim() ||
      !data?.recommendation ||
      !data?.technicalKnowledge ||
      !data?.problemSolving ||
      !data?.communication ||
      !data?.roleFit
    ) {
      toast.warning("Please complete all feedback fields");
      return;
    }

    try {
      await axios.put(
        `${API}/interviews/${id}/feedback`,
        {
          status: "Completed",
          rating: Number(data.rating),
          feedback: data.feedback,
          recommendation: data.recommendation,
          ratings: {
            technicalKnowledge: Number(data.technicalKnowledge),
            problemSolving: Number(data.problemSolving),
            communication: Number(data.communication),
            roleFit: Number(data.roleFit),
          },
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      toast.success("Feedback submitted successfully!");
      fetchInterviews();

      setFeedbackData((prev) => {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to submit feedback"
      );
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  // Reusable Rating Options
  const renderRatingOptions = () =>
    [1, 2, 3, 4, 5].map((rating) => (
      <option key={rating} value={rating}>
        {rating} / 5
      </option>
    ));

  return (
    <div className="interviewer-layout">
      {/* Sidebar */}
      <aside className="interviewer-sidebar">
        <h2 className="interviewer-logo">
          Hire<span>Flow</span>
        </h2>

        <div className="interviewer-menu active">
          <LayoutDashboard size={19} />
          Dashboard
        </div>

        <div
          className="interviewer-menu"
          onClick={() => navigate("/my-interviews")}
        >
          <CalendarDays size={19} />
          My Interviews
        </div>

        <div className="interviewer-logout" onClick={handleLogout}>
          <LogOut size={19} />
          Logout
        </div>
      </aside>

      {/* Main Dashboard */}
      <main className="interviewer-main">
        <header className="interviewer-header">
          <div>
            <h1>Interviewer Dashboard</h1>
            <p>View your interviews and submit candidate feedback.</p>
          </div>

          <UserCircle size={35} color="#7654e8" />
        </header>

        {/* Statistics */}
        <div className="interviewer-stats">
          <div className="interviewer-stat-card">
            <p>Total Interviews</p>
            <h2>{interviews.length}</h2>
          </div>

          <div className="interviewer-stat-card">
            <p>Completed</p>
            <h2>
              {interviews.filter((item) => item.status === "Completed").length}
            </h2>
          </div>

          <div className="interviewer-stat-card">
            <p>Scheduled</p>
            <h2>
              {interviews.filter((item) => item.status === "Scheduled").length}
            </h2>
          </div>
        </div>

        {/* Interview List */}
        <section className="interviewer-section">
          <h2>My Interviews</h2>
          {loading ? (
            <p>Loading interviews...</p>
          ) : interviews.length === 0 ? (
            <div className="interviewer-empty">
              No interviews assigned yet.
            </div>
          ) : (
            <div className="interviewer-grid">
              {interviews.map((interview) => {
                const application = interview.application;
                const candidate = application?.candidate;
                const job = application?.job;

                return (
                  <div className="interview-card" key={interview._id}>
                    <div className="interview-card-top">
                      <CalendarDays size={22} color="#7654e8" />

                      <span
                        className={`interview-status ${interview.status?.toLowerCase()}`}
                      >
                        {interview.status}
                      </span>
                    </div>

                    <h3>{candidate?.name || "Candidate"}</h3>

                    <p className="interview-job">
                      <BriefcaseBusiness size={16} />
                      {job?.title || "Job Position"}
                    </p>

                    <div className="interview-details">
                      <p>
                        <strong>Date:</strong>{" "}
                        {interview.scheduledDate
                          ? new Date(
                              interview.scheduledDate
                            ).toLocaleDateString()
                          : "Not available"}
                      </p>

                      <p>
                        <strong>Time:</strong>{" "}
                        {interview.scheduledTime || "Not available"}
                      </p>

                      <p>
                        <strong>Duration:</strong>{" "}
                        {interview.duration || 30} min
                      </p>

                      <p>
                        <strong>Type:</strong>{" "}
                        {interview.interviewType || "Online"}
                      </p>
                    </div>

                    {/* Meeting Link */}
                    {interview.meetingLink && (
                      <a
                        href={interview.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="interview-meeting-link"
                      >
                        Join Meeting
                      </a>
                    )}

                    {/* Feedback Form */}
                    {interview.status !== "Completed" &&
                      interview.status !== "Cancelled" && (
                        <div className="feedback-form">
                          <h4>Submit Interview Feedback</h4>

                          <label>Technical Knowledge</label>
                          <select
                            value={
                              feedbackData[interview._id]
                                ?.technicalKnowledge || ""
                            }
                            onChange={(e) =>
                              handleFeedbackChange(
                                interview._id,
                                "technicalKnowledge",
                                e.target.value
                              )
                            }
                          >
                            <option value="">Select Rating</option>
                            {renderRatingOptions()}
                          </select>

                          <label>Problem Solving</label>
                          <select
                            value={
                              feedbackData[interview._id]?.problemSolving || ""
                            }
                            onChange={(e) =>
                              handleFeedbackChange(
                                interview._id,
                                "problemSolving",
                                e.target.value
                              )
                            }
                          >
                            <option value="">Select Rating</option>
                            {renderRatingOptions()}
                          </select>

                          <label>Communication</label>
                          <select
                            value={
                              feedbackData[interview._id]?.communication || ""
                            }
                            onChange={(e) =>
                              handleFeedbackChange(
                                interview._id,
                                "communication",
                                e.target.value
                              )
                            }
                          >
                            <option value="">Select Rating</option>
                            {renderRatingOptions()}
                          </select>

                          <label>Role Fit</label>
                          <select
                            value={feedbackData[interview._id]?.roleFit || ""}
                            onChange={(e) =>
                              handleFeedbackChange(
                                interview._id,
                                "roleFit",
                                e.target.value
                              )
                            }
                          >
                            <option value="">Select Rating</option>
                            {renderRatingOptions()}
                          </select>

                          <label>Overall Rating</label>
                          <select
                            value={feedbackData[interview._id]?.rating || ""}
                            onChange={(e) =>
                              handleFeedbackChange(
                                interview._id,
                                "rating",
                                e.target.value
                              )
                            }
                          >
                            <option value="">Select Rating</option>
                            {[1, 2, 3, 4, 5].map((rating) => (
                              <option key={rating} value={rating}>
                                {rating} Star{rating > 1 ? "s" : ""}
                              </option>
                            ))}
                          </select>

                          <label>Recommendation</label>
                          <select
                            value={
                              feedbackData[interview._id]?.recommendation || ""
                            }
                            onChange={(e) =>
                              handleFeedbackChange(
                                interview._id,
                                "recommendation",
                                e.target.value
                              )
                            }
                          >
                            <option value="">Select Recommendation</option>
                            <option value="Proceed">Proceed</option>
                            <option value="Hold">Hold</option>
                            <option value="Reject">Reject</option>
                          </select>

                          <label>Written Feedback</label>
                          <textarea
                            placeholder="Write candidate feedback..."
                            value={
                              feedbackData[interview._id]?.feedback || ""
                            }
                            onChange={(e) =>
                              handleFeedbackChange(
                                interview._id,
                                "feedback",
                                e.target.value
                              )
                            }
                          />

                          <button
                            onClick={() => submitFeedback(interview._id)}
                          >
                            <Star size={16} />
                            Submit Feedback
                          </button>
                        </div>
                      )}

                    {/* Submitted Feedback */}
                    {interview.status === "Completed" && (
                      <div className="submitted-feedback">
                        <h4>Submitted Feedback</h4>

                        <p>
                          <strong>Overall Rating:</strong>{" "}
                          {interview.rating || "N/A"} / 5
                        </p>

                        <p>
                          <strong>Technical Knowledge:</strong>{" "}
                          {interview.ratings?.technicalKnowledge || "N/A"} / 5
                        </p>

                        <p>
                          <strong>Problem Solving:</strong>{" "}
                          {interview.ratings?.problemSolving || "N/A"} / 5
                        </p>

                        <p>
                          <strong>Communication:</strong>{" "}
                          {interview.ratings?.communication || "N/A"} / 5
                        </p>

                        <p>
                          <strong>Role Fit:</strong>{" "}
                          {interview.ratings?.roleFit || "N/A"} / 5
                        </p>

                        <p>
                          <strong>Recommendation:</strong>{" "}
                          {interview.recommendation || "N/A"}
                        </p>

                        <p>
                          <strong>Feedback:</strong>{" "}
                          {interview.feedback || "No feedback available."}
                        </p>

                        {interview.feedbackHistory?.length > 0 && (
                          <p>
                            <strong>Last Submitted:</strong>{" "}
                            {new Date(
                              interview.feedbackHistory[
                                interview.feedbackHistory.length - 1
                              ].submittedAt
                            ).toLocaleString()}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default InterviewerDashboard;