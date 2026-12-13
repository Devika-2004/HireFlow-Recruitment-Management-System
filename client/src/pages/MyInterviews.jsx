import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { LayoutDashboard, CalendarDays, LogOut, Star } from "lucide-react";
import "./MyInterviews.css";

function MyInterviews() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [interviews, setInterviews] = useState([]);
  const [feedbackData, setFeedbackData] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchInterviews = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/interviews/my-interviews",
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setInterviews(response.data.interviews || []);
    } catch (error) {
      toast.error("Unable to load interviews");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterviews();
  }, []);

  const handleChange = (id, field, value) => {
    setFeedbackData((prev) => ({
      ...prev,
      [id]: { ...prev[id], [field]: value },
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
        `http://localhost:5000/api/interviews/${id}/feedback`,
        {
          status: "Completed",
          rating: Number(data.rating),
          feedback: data.feedback,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Feedback submitted successfully!");
      fetchInterviews();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to submit feedback");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="my-interviews-layout">
      <aside className="my-interviews-sidebar">
        <h2>Hire<span>Flow</span></h2>

        <button onClick={() => navigate("/interviewer-dashboard")}>
          <LayoutDashboard size={19} /> Dashboard
        </button>

        <button className="active">
          <CalendarDays size={19} /> My Interviews
        </button>

        <button className="logout" onClick={handleLogout}>
          <LogOut size={19} /> Logout
        </button>
      </aside>

      <main className="my-interviews-main">
        <header>
          <div>
            <h1>My Interviews</h1>
            <p>View your assigned interviews and manage candidate feedback.</p>
          </div>
        </header>

        {loading ? (
          <p>Loading interviews...</p>
        ) : interviews.length === 0 ? (
          <div className="my-interviews-empty">
            No interviews assigned yet.
          </div>
        ) : (
          <div className="my-interviews-grid">
            {interviews.map((interview) => (
              <div className="my-interview-card" key={interview._id}>
                <div className="my-interview-top">
                  <CalendarDays size={22} />
                  <span className={interview.status?.toLowerCase()}>
                    {interview.status}
                  </span>
                </div>

                <h3>{interview.application?.candidate?.name || "Candidate"}</h3>

                <p className="my-interview-job">
                  {interview.application?.job?.title || "Job Interview"}
                </p>

                <div className="my-interview-details">
                  <p>
                    <strong>Date:</strong>{" "}
                    {interview.scheduledDate
                      ? new Date(interview.scheduledDate).toLocaleDateString()
                      : "Not available"}
                  </p>
                  <p>
                    <strong>Time:</strong> {interview.scheduledTime}
                  </p>
                  <p>
                    <strong>Duration:</strong> {interview.duration || 30} min
                  </p>
                  <p>
                    <strong>Type:</strong> {interview.interviewType}
                  </p>
                </div>

                {interview.meetingLink && (
                  <a href={interview.meetingLink} target="_blank" rel="noreferrer">
                    Join Meeting
                  </a>
                )}

                {interview.status !== "Completed" &&
                  interview.status !== "Cancelled" && (
                    <div className="my-interview-feedback">
                      <h4>Submit Feedback</h4>

                      <label>Rating</label>
                      <select
                        value={feedbackData[interview._id]?.rating || ""}
                        onChange={(e) =>
                          handleChange(interview._id, "rating", e.target.value)
                        }
                      >
                        <option value="">Select Rating</option>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <option key={n} value={n}>
                            {n} Star{n > 1 ? "s" : ""}
                          </option>
                        ))}
                      </select>

                      <label>Feedback</label>
                      <textarea
                        placeholder="Write candidate feedback..."
                        value={feedbackData[interview._id]?.feedback || ""}
                        onChange={(e) =>
                          handleChange(interview._id, "feedback", e.target.value)
                        }
                      />

                      <button onClick={() => submitFeedback(interview._id)}>
                        <Star size={16} /> Submit Feedback
                      </button>
                    </div>
                  )}

                {interview.status === "Completed" && (
                  <div className="my-interview-submitted">
                    <strong>Rating:</strong> ⭐ {interview.rating || "N/A"} / 5
                    <p>
                      <strong>Feedback:</strong>{" "}
                      {interview.feedback || "No feedback available."}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default MyInterviews;