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

  const handleFeedbackChange = (id, field, value) => {
    setFeedbackData((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }));
  };

  const submitFeedback = async (id) => {
    const data = feedbackData[id];

    if (!data?.rating || !data?.feedback?.trim()) {
      toast.warning("Please provide rating and feedback");
      return;
    }

    try {
      await axios.put(
        `${API}/interviews/${id}/feedback`,
        {
          status: "Completed",
          rating: Number(data.rating),
          feedback: data.feedback,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      toast.success("Feedback submitted successfully!");
      fetchInterviews();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to submit feedback"
      );
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="interviewer-layout">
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

      <main className="interviewer-main">
        <header className="interviewer-header">
          <div>
            <h1>Interviewer Dashboard</h1>
            <p>View your interviews and submit candidate feedback.</p>
          </div>

          <UserCircle size={35} color="#7654e8" />
        </header>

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
                          ? new Date(interview.scheduledDate).toLocaleDateString()
                          : "Not available"}
                      </p>

                      <p>
                        <strong>Time:</strong>{" "}
                        {interview.scheduledTime || "Not available"}
                      </p>

                      <p>
                        <strong>Duration:</strong> {interview.duration || 30} min
                      </p>

                      <p>
                        <strong>Type:</strong> {interview.interviewType || "Online"}
                      </p>
                    </div>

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

                    {interview.status !== "Completed" &&
                      interview.status !== "Cancelled" && (
                        <div className="feedback-form">
                          <h4>Submit Interview Feedback</h4>

                          <label>Rating</label>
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

                          <label>Feedback</label>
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

                    {interview.status === "Completed" && (
                      <div className="submitted-feedback">
                        <strong>Rating:</strong> {interview.rating || "N/A"} / 5
                        <p>{interview.feedback || "No feedback available."}</p>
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