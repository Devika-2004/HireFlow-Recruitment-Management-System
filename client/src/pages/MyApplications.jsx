import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  BriefcaseBusiness,
  CalendarDays,
  ArrowLeft,
  FileText,
  Clock,
} from "lucide-react";
import "./MyApplications.css";

function MyApplications() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await axios.get(
          "http://localhost:5000/api/applications/my-applications",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setApplications(response.data.applications || response.data);
      } catch (error) {
        console.error("Error fetching applications:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  const getStatusClass = (status) => {
    return status?.toLowerCase().replace(/\s+/g, "-") || "pending";
  };

  return (
    <div className="my-applications-page">
      <header className="applications-header">
        <div>
          <h1>My Applications</h1>
          <p>Track and manage your job applications.</p>
        </div>

        <button
          className="back-dashboard-btn"
          onClick={() => navigate("/candidate-dashboard")}
        >
          <ArrowLeft size={17} />
          Dashboard
        </button>
      </header>

      <div className="applications-summary">
        <div className="summary-icon">
          <FileText size={25} />
        </div>

        <div>
          <h2>{applications.length}</h2>
          <p>Total Applications</p>
        </div>
      </div>

      <section className="applications-list">
        <h2>Application History</h2>

        {loading ? (
          <p className="applications-message">Loading applications...</p>
        ) : applications.length === 0 ? (
          <div className="empty-applications">
            <BriefcaseBusiness size={40} />
            <h3>No Applications Yet</h3>
            <p>Start exploring jobs and apply for your dream role.</p>

            <button onClick={() => navigate("/browse-jobs")}>
              Browse Jobs
            </button>
          </div>
        ) : (
          applications.map((application) => (
            <div className="application-card" key={application._id}>
              <div className="application-job-icon">
                <BriefcaseBusiness size={25} />
              </div>

              <div className="application-details">
                <h3>{application.job?.title || "Job Title"}</h3>

                <p>
                  {application.job?.company || "Company not specified"}
                </p>

                <div className="application-date">
                  <CalendarDays size={15} />
                  Applied on{" "}
                  {new Date(application.createdAt).toLocaleDateString("en-IN")}
                </div>

                {/* Application Status Timeline */}
                <div className="status-timeline">
                  <h4>
                    <Clock size={17} /> Application Progress
                  </h4>

                  {application.statusHistory?.length > 0 ? (
                    application.statusHistory.map((history, index) => (
                      <div className="timeline-item" key={history._id || index}>
                        <div className="timeline-dot"></div>

                        <div className="timeline-content">
                          <strong>{history.status}</strong>

                          <p>
                            {new Date(history.changedAt).toLocaleString(
                              "en-IN"
                            )}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p>No status history available.</p>
                  )}
                </div>
              </div>

              <span
                className={`application-status ${getStatusClass(
                  application.status
                )}`}
              >
                {application.status || "Pending"}
              </span>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default MyApplications;