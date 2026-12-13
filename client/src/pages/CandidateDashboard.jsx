import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import "./CandidateDashboard.css";
import { toast } from "react-toastify";
import {
  BriefcaseBusiness,
  FileText,
  Clock,
  CheckCircle,
  Search,
  Bell,
  UserCircle,
  ArrowUpRight,
  CalendarDays,
} from "lucide-react";
function CandidateDashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch Candidate Applications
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

        setApplications(response.data.applications || []);
      } catch (error) {
        console.error("Error fetching applications:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  // Calculate Application Statistics
  const totalApplications = applications.length;

  const shortlistedApplications = applications.filter(
    (app) => app.status === "Shortlisted"
  ).length;

  const pendingApplications = applications.filter(
    (app) => app.status === "Pending"
  ).length;

  // Logout
  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2>
          <BriefcaseBusiness /> HireFlow
        </h2>

        <p className="menu-title">MENU</p>

        <div
          className="menu-item active"
          onClick={() => navigate("/candidate-dashboard")}
        >
          <BriefcaseBusiness size={19} />
          Dashboard
        </div>

        <div
          className="menu-item"
          onClick={() => navigate("/browse-jobs")}
        >
          <Search size={19} />
          Browse Jobs
        </div>

        <div
          className="menu-item"
          onClick={() => navigate("/my-applications")}
        >
          <FileText size={19} />
          My Applications
        </div>

       <div
    className="menu-item"
    onClick={() => navigate("/candidate-profile")}
>
    <UserCircle size={19} />
    My Profile
</div>

        <div className="sidebar-footer">
          <button onClick={handleLogout}>Logout</button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h2>Dashboard</h2>
            <p>Welcome back! Here's your career overview.</p>
          </div>

        <div className="header-actions">
  <Bell size={21} onClick={() => toast.info("No new notifications")} />
  <UserCircle
    size={32}
    onClick={() => navigate("/candidate-profile")}
    style={{ cursor: "pointer" }}
  />
</div>
        </header>

        <section className="welcome-banner">
          <div>
            <h1>Hello, {user.name || "Candidate"}! 👋</h1>

            <p>
              Discover opportunities and take the next step in your career.
            </p>

            <button onClick={() => navigate("/browse-jobs")}>
              Explore Jobs <ArrowUpRight size={17} />
            </button>
          </div>

          <BriefcaseBusiness size={95} />
        </section>

        {/* Application Statistics */}
        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon purple">
              <FileText />
            </div>
            <p>Total Applications</p>
            <h2>{loading ? "..." : totalApplications}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <Clock />
            </div>
            <p>Pending Applications</p>
            <h2>{loading ? "..." : pendingApplications}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <CheckCircle />
            </div>
            <p>Shortlisted</p>
            <h2>{loading ? "..." : shortlistedApplications}</h2>
          </div>
        </section>

        {/* Recent Applications */}
        <section className="applications-section">
          <div className="section-heading">
            <div>
              <h2>Recent Applications</h2>
              <p>Track your latest job applications.</p>
            </div>

            <button onClick={() => navigate("/my-applications")}>
              View All
            </button>
          </div>

          {loading ? (
            <div className="empty-state">
              <p>Loading applications...</p>
            </div>
          ) : applications.length === 0 ? (
            <div className="empty-state">
              <FileText size={45} />
              <h3>No applications yet</h3>
              <p>
                Start exploring jobs and apply for your dream role.
              </p>
            </div>
          ) : (
            applications.slice(0, 3).map((application) => (
              <div className="application-card" key={application._id}>
                <div className="application-job-icon">
                  <BriefcaseBusiness size={24} />
                </div>

                <div className="application-details">
                  <h3>{application.job?.title || "Job Title"}</h3>

                  <p>
                    {application.job?.company || "Company not specified"}
                  </p>

                  <div className="application-date">
                    <CalendarDays size={15} />
                    Applied on{" "}
                    {new Date(application.createdAt).toLocaleDateString(
                      "en-IN"
                    )}
                  </div>
                </div>

                <span
                  className={`application-status ${
                    application.status?.toLowerCase() || "pending"
                  }`}
                >
                  {application.status || "Pending"}
                </span>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}

export default CandidateDashboard;
