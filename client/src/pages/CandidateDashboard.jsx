import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import "./CandidateDashboard.css";
import "./CandidateInterviews.css";
import { toast } from "react-toastify";
import NotificationBell from "../components/NotificationBell";
import {
  BriefcaseBusiness,
  FileText,
  Clock,
  CheckCircle,
  Search,
  UserCircle,
  ArrowUpRight,
  CalendarDays,
  GraduationCap,
   Handshake,
   ClipboardCheck,
} from "lucide-react";

function CandidateDashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [applications, setApplications] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assessmentLoading, setAssessmentLoading] = useState(true);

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

  // Fetch Candidate Assessments
  useEffect(() => {
    const fetchAssessments = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await axios.get(
          "http://localhost:5000/api/assessments/my-assessments",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setAssessments(response.data.assessments || []);
      } catch (error) {
        console.error("Error fetching assessments:", error);
        toast.error("Unable to load assessments");
      } finally {
        setAssessmentLoading(false);
      }
    };

    fetchAssessments();
  }, []);

  // Calculate Application Statistics
  const totalApplications = applications.length;

  const shortlistedApplications = applications.filter(
    (app) => app.status === "Shortlisted"
  ).length;

 const pendingApplications = applications.filter(
  (app) =>
    ["Submitted", "Screening", "Aptitude", "Technical Interview", "HR Interview"]
      .includes(app.status)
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
    onClick={() => navigate("/candidate-interviews")}
>
    <CalendarDays size={19} />
    My Interviews
</div>
        <div
  className="menu-item"
  onClick={() => navigate("/candidate-offers")}
>
  <Handshake size={19} />
  My Offers
</div>
<div
  className="menu-item"
  onClick={() => navigate("/candidate-onboarding")}
>
  <ClipboardCheck size={19} />
  Pre-Onboarding
</div>

        <div
          className="menu-item"
          onClick={() =>
            document.getElementById("my-assessments")?.scrollIntoView({
              behavior: "smooth",
            })
          }
        >
          <GraduationCap size={19} />
          My Assessments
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
            <NotificationBell />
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

        {/* My Assessments */}
        <section
          className="applications-section assessments-section"
          id="my-assessments"
        >
          <div className="section-heading">
            <div>
              <h2>
                <GraduationCap size={23} /> My Assessments
              </h2>
              <p>Track your assessment schedule and results.</p>
            </div>
          </div>

          {assessmentLoading ? (
            <div className="empty-state">
              <p>Loading assessments...</p>
            </div>
          ) : assessments.length === 0 ? (
            <div className="empty-state">
              <GraduationCap size={45} />
              <h3>No assessments available</h3>
              <p>
                Your assigned assessments and results will appear here.
              </p>
            </div>
          ) : (
            assessments.map((assessment) => {
              const latestAttempt =
                assessment.attempts?.[assessment.attempts.length - 1];

              return (
                <div className="application-card assessment-card" key={assessment._id}>
                  <div className="application-job-icon">
                    <GraduationCap size={24} />
                  </div>

                  <div className="application-details">
                    <h3>{assessment.assessmentName}</h3>

                    <p>
                      {assessment.job?.title || "Job Title"}
                    </p>

                    <div className="application-date">
                      <CalendarDays size={15} />
                      Scheduled:{" "}
                      {new Date(
                        assessment.scheduledDate
                      ).toLocaleDateString("en-IN")}
                    </div>

                    <p className="assessment-marks">
                      Duration: {assessment.duration} min
                    </p>

                    {latestAttempt && (
                      <>
                        <p className="assessment-marks">
                          Marks: {latestAttempt.score}/{assessment.totalMarks}
                        </p>

                        <p className="assessment-marks">
                          Percentage: {latestAttempt.percentage}%
                        </p>
                      </>
                    )}
                                        {!assessment.attempts?.some(
                      (attempt) => attempt.status === "Completed"
                    ) && (
                      <button
                        onClick={() =>
                          navigate(`/candidate-assessment/${assessment._id}`)
                        }
                        className="btn btn-primary mt-3"
                      >
                        Start Assessment →
                      </button>
                    )}
                  </div>

                  <span
                    className={`application-status ${
                      latestAttempt?.result?.toLowerCase() || "pending"
                    }`}
                  >
                    {latestAttempt?.result || "Pending"}
                  </span>
                </div>
              );
            })
          )}
        </section>
      </main>
    </div>
  );
}

export default CandidateDashboard;