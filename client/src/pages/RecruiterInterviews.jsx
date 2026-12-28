import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  FileText,
  CalendarDays,
  LogOut,
  PlusCircle,
} from "lucide-react";
import "./RecruiterInterviews.css";

const RecruiterInterviews = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);
  const [interviewers, setInterviewers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showEditForm, setShowEditForm] = useState(false);

  const [formData, setFormData] = useState({
    applicationId: "",
    interviewerId: "",
    scheduledDate: "",
    scheduledTime: "",
    duration: 30,
    interviewType: "Online",
    meetingLink: "",
  });

  const fetchData = async () => {
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      const [interviewRes, applicationRes, interviewerRes] =
        await Promise.all([
          axios.get("http://localhost:5000/api/interviews", config),
          axios.get("http://localhost:5000/api/applications", config),
          axios.get("http://localhost:5000/api/auth/interviewers", config),
        ]);

      setInterviews(interviewRes.data.interviews || []);
      setApplications(applicationRes.data.applications || []);
      setInterviewers(interviewerRes.data.interviewers || []);
    } catch (error) {
      console.error(error);
      toast.error("Unable to fetch interview data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Schedule Interview
  const scheduleInterview = async (e) => {
    e.preventDefault();

    try {
      await axios.post(
        "http://localhost:5000/api/interviews",
        {
          ...formData,
          duration: Number(formData.duration),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      toast.success("Interview scheduled successfully!");
      setShowForm(false);

      setFormData({
        applicationId: "",
        interviewerId: "",
        scheduledDate: "",
        scheduledTime: "",
        duration: 30,
        interviewType: "Online",
        meetingLink: "",
      });

      fetchData();
    } catch (error) {
      console.error("Schedule Interview Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to schedule interview"
      );
    }
  };

  // Open Edit Form
  const handleEdit = (interview) => {
    setFormData({
      applicationId: interview.application?._id || "",
      interviewerId: interview.interviewer?._id || "",
      scheduledDate: interview.scheduledDate
        ? new Date(interview.scheduledDate).toISOString().split("T")[0]
        : "",
      scheduledTime: interview.scheduledTime || "",
      duration: interview.duration || 30,
      interviewType: interview.interviewType || "Online",
      meetingLink: interview.meetingLink || "",
    });

    setEditingId(interview._id);
    setShowEditForm(true);
    setShowForm(false);
  };

  // Update Interview
  const updateInterview = async (e) => {
    e.preventDefault();

    try {
      await axios.put(
        `http://localhost:5000/api/interviews/${editingId}`,
        {
          scheduledDate: formData.scheduledDate,
          scheduledTime: formData.scheduledTime,
          duration: Number(formData.duration),
          interviewType: formData.interviewType,
          meetingLink: formData.meetingLink,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      toast.success("Interview updated successfully!");
      setShowEditForm(false);
      setEditingId(null);
      fetchData();
    } catch (error) {
      console.error("Update Interview Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to update interview"
      );
    }
  };

  // Cancel Interview
  const handleCancelInterview = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this interview?"
    );

    if (!confirmed) return;

    try {
      await axios.put(
        `http://localhost:5000/api/interviews/${id}/cancel`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      toast.success("Interview cancelled successfully!");
      fetchData();
    } catch (error) {
      console.error("Cancel Interview Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to cancel interview"
      );
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="recruiter-interviews">

      {/* Toast Messages */}
      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="colored"
      />

      <aside className="ri-sidebar">
        <h2>
          Hire<span>Flow</span>
        </h2>

        <nav>
          <button onClick={() => navigate("/recruiter-dashboard")}>
            <LayoutDashboard size={19} /> Dashboard
          </button>

          <button onClick={() => navigate("/recruiter-dashboard")}>
            <BriefcaseBusiness size={19} /> Manage Jobs
          </button>

          <button onClick={() => navigate("/recruiter-applications")}>
            <FileText size={19} /> Applications
          </button>

          <button className="active">
            <CalendarDays size={19} /> Interviews
          </button>
        </nav>

        <button className="ri-logout" onClick={handleLogout}>
          <LogOut size={19} /> Logout
        </button>
      </aside>

      <main className="ri-main">
        <header className="ri-header">
          <div>
            <h1>Interview Management</h1>
            <p>Schedule and manage candidate interviews.</p>
          </div>

          <button
            className="ri-add-btn"
            onClick={() => {
              setShowForm(!showForm);
              setShowEditForm(false);
            }}
          >
            <PlusCircle size={18} />
            Schedule Interview
          </button>
        </header>

        {/* Edit Interview Form */}
        {showEditForm && (
          <form className="ri-form" onSubmit={updateInterview}>
            <h2>Edit Interview</h2>

            <label>Interview Date</label>
            <input
              type="date"
              name="scheduledDate"
              value={formData.scheduledDate}
              onChange={handleChange}
              required
            />

            <label>Interview Time</label>
            <input
              type="time"
              name="scheduledTime"
              value={formData.scheduledTime}
              onChange={handleChange}
              required
            />

            <label>Duration (minutes)</label>
            <input
              type="number"
              name="duration"
              min="15"
              value={formData.duration}
              onChange={handleChange}
              required
            />

            <label>Interview Type</label>
            <select
              name="interviewType"
              value={formData.interviewType}
              onChange={handleChange}
              required
            >
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
            </select>

            {formData.interviewType === "Online" && (
              <>
                <label>Meeting Link</label>
                <input
                  type="url"
                  name="meetingLink"
                  value={formData.meetingLink}
                  onChange={handleChange}
                  required
                />
              </>
            )}

            <div className="ri-form-actions">
              <button type="submit">Update Interview</button>

              <button
                type="button"
                onClick={() => {
                  setShowEditForm(false);
                  setEditingId(null);
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Schedule Interview Form */}
        {showForm && (
          <form className="ri-form" onSubmit={scheduleInterview}>
            <h2>Schedule New Interview</h2>

            <label>Candidate Application</label>
            <select
              name="applicationId"
              value={formData.applicationId}
              onChange={handleChange}
              required
            >
              <option value="">Select Application</option>

              {applications
                .filter((app) => app.status === "Shortlisted")
                .map((app) => (
                  <option key={app._id} value={app._id}>
                    {app.candidate?.name} - {app.job?.title}
                  </option>
                ))}
            </select>

            <label>Select Interviewer</label>
            <select
              name="interviewerId"
              value={formData.interviewerId}
              onChange={handleChange}
              required
            >
              <option value="">Select Interviewer</option>

              {interviewers.map((interviewer) => (
                <option key={interviewer._id} value={interviewer._id}>
                  {interviewer.name} ({interviewer.email})
                </option>
              ))}
            </select>

            <label>Interview Date</label>
            <input
              type="date"
              name="scheduledDate"
              value={formData.scheduledDate}
              onChange={handleChange}
              required
            />

            <label>Interview Time</label>
            <input
              type="time"
              name="scheduledTime"
              value={formData.scheduledTime}
              onChange={handleChange}
              required
            />

            <label>Duration (minutes)</label>
            <input
              type="number"
              name="duration"
              min="15"
              value={formData.duration}
              onChange={handleChange}
              required
            />

            <label>Interview Type</label>
            <select
              name="interviewType"
              value={formData.interviewType}
              onChange={handleChange}
              required
            >
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
            </select>

            {formData.interviewType === "Online" && (
              <>
                <label>Meeting Link</label>
                <input
                  type="url"
                  name="meetingLink"
                  placeholder="https://meet.google.com/..."
                  value={formData.meetingLink}
                  onChange={handleChange}
                  required
                />
              </>
            )}

            <div className="ri-form-actions">
              <button type="submit">Schedule Interview</button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Interview List */}
        <section className="ri-content">
          <div className="ri-summary">
            <h3>Total Interviews</h3>
            <h1>{interviews.length}</h1>
          </div>

          {loading ? (
            <p className="ri-message">Loading interviews...</p>
          ) : interviews.length === 0 ? (
            <p className="ri-message">
              No interviews scheduled yet.
            </p>
          ) : (
            <div className="ri-cards">
              {interviews.map((interview) => (
                <div className="ri-card" key={interview._id}>
                  <div className="ri-card-top">
                    <CalendarDays size={22} />
                    <span>{interview.status || "Scheduled"}</span>
                  </div>

                  <h3>
                    {interview.application?.candidate?.name || "Candidate"}
                  </h3>

                  <p>
                    {interview.application?.job?.title || "Job Interview"}
                  </p>

                  <div className="ri-details">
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
                  </div>

                  {interview.meetingLink && (
                    <a
                      href={interview.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Join Meeting
                    </a>
                  )}

                  {interview.status !== "Completed" &&
                    interview.status !== "Cancelled" && (
                      <div className="ri-form-actions">
                        <button
                          type="button"
                          onClick={() => handleEdit(interview)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleCancelInterview(interview._id)
                          }
                        >
                          Cancel Interview
                        </button>
                      </div>
                    )}

                  {interview.status === "Completed" && (
                    <div className="ri-feedback">
                      <h4>Interview Feedback</h4>

                      <p>
                        <strong>Rating:</strong> ⭐{" "}
                        {interview.rating || "N/A"} / 5
                      </p>

                      <p>
                        <strong>Feedback:</strong>{" "}
                        {interview.feedback ||
                          "No feedback available."}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default RecruiterInterviews;