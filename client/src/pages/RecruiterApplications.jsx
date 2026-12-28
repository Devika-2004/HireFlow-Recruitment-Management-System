import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  FileText,
  LogOut,
  ArrowLeft,
  Eye,
  Download,
  CheckCircle,
  AlertCircle,
  GraduationCap,
  Briefcase,
  Search,
  RotateCcw,
} from "lucide-react";
import "./RecruiterApplications.css";

const RecruiterApplications = () => {
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [matchFilter, setMatchFilter] = useState("all");
  const [matchSort, setMatchSort] = useState("none");

  const [updatingId, setUpdatingId] = useState(null);

  const token = localStorage.getItem("token");

  const fetchApplications = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/applications",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setApplications(response.data.applications || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to fetch applications"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const updateStatus = async (applicationId, status) => {
    try {
      setUpdatingId(applicationId);

      await axios.put(
        `http://localhost:5000/api/applications/${applicationId}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success(`Application ${status} successfully`);
      await fetchApplications();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update status"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // View Candidate Resume
  const viewResume = async (applicationId) => {
    // Open a blank tab immediately to avoid popup blocking.
    const newWindow = window.open("", "_blank");

    try {
      const response = await axios.get(
        `http://localhost:5000/api/applications/${applicationId}/resume/view`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: "blob",
        }
      );

      const fileURL = window.URL.createObjectURL(
        new Blob([response.data], { type: "application/pdf" })
      );

      if (newWindow) {
        newWindow.location.href = fileURL;
      } else {
        const link = document.createElement("a");
        link.href = fileURL;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.click();
      }

      setTimeout(() => {
        window.URL.revokeObjectURL(fileURL);
      }, 60000);
    } catch (error) {
      if (newWindow) newWindow.close();

      toast.error(
        error.response?.data?.message || "Failed to view candidate resume."
      );
    }
  };

  // Download Candidate Resume
  const downloadResume = async (applicationId, candidateName) => {
    try {
      const response = await axios.get(
        `http://localhost:5000/api/applications/${applicationId}/resume/download`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: "blob",
        }
      );

      const fileURL = window.URL.createObjectURL(
        new Blob([response.data], { type: "application/pdf" })
      );

      const link = document.createElement("a");
      link.href = fileURL;
      link.download = `${(candidateName || "Candidate").replace(
        /[^a-z0-9_-]/gi,
        "_"
      )}_Resume.pdf`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => {
        window.URL.revokeObjectURL(fileURL);
      }, 1000);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to download candidate resume."
      );
    }
  };

  const getMatchLevel = (percentage) => {
    if (percentage >= 75) return "high";
    if (percentage >= 40) return "medium";
    return "low";
  };

  const resetFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setMatchFilter("all");
    setMatchSort("none");
  };

  const exportToCSV = () => {
  if (filteredApplications.length === 0) {
    toast.warning("No applications available to export");
    return;
  }

  const headers = [
    "Candidate Name",
    "Email",
    "Job Title",
    "Applied Date",
    "Skill Match",
    "Status",
  ];

  const rows = filteredApplications.map((application) => [
    application.candidate?.name || "N/A",
    application.candidate?.email || "N/A",
    application.job?.title || "N/A",
    application.createdAt
      ? new Date(application.createdAt).toLocaleDateString("en-IN")
      : "N/A",
    application.screening?.skillMatchPercentage ?? "N/A",
    application.status || "Applied",
  ]);

  const csvContent = [
    headers,
    ...rows,
  ]
    .map((row) =>
      row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "HireFlow_Applications.csv";
  link.click();

  window.URL.revokeObjectURL(url);

  toast.success("Applications exported successfully!");
};

  // Search, Filter and Sort
  const filteredApplications = applications
    .filter((application) => {
      const candidateName = application.candidate?.name || "";
      const candidateEmail = application.candidate?.email || "";

      const searchValue = searchTerm.trim().toLowerCase();

      const matchesSearch =
        candidateName.toLowerCase().includes(searchValue) ||
        candidateEmail.toLowerCase().includes(searchValue);

      const status = application.status || "Applied";

      const matchesStatus =
        statusFilter === "all" || status === statusFilter;

      const screening = application.screening || {};
      const hasRequirements =
        screening.hasRequiredSkills ??
        (screening.requiredSkills?.length > 0);

      const percentage = screening.skillMatchPercentage;

      let matchesSkill = true;

      if (matchFilter === "high") {
        matchesSkill =
          hasRequirements && percentage >= 75;
      } else if (matchFilter === "medium") {
        matchesSkill =
          hasRequirements && percentage >= 40 && percentage < 75;
      } else if (matchFilter === "low") {
        matchesSkill =
          hasRequirements && percentage < 40;
      } else if (matchFilter === "no-requirements") {
        matchesSkill = !hasRequirements;
      }

      return matchesSearch && matchesStatus && matchesSkill;
    })
    .sort((a, b) => {
      const percentageA =
        a.screening?.skillMatchPercentage ?? -1;

      const percentageB =
        b.screening?.skillMatchPercentage ?? -1;

      if (matchSort === "high-to-low") {
        return percentageB - percentageA;
      }

      if (matchSort === "low-to-high") {
        return percentageA - percentageB;
      }

      return 0;
    });

  return (
    <div className="recruiter-applications">
      {/* Sidebar */}
      <aside className="ra-sidebar">
        <h2>
          Hire<span>Flow</span>
        </h2>

        <nav>
          <button onClick={() => navigate("/recruiter-dashboard")}>
            <LayoutDashboard size={19} />
            Dashboard
          </button>

          <button onClick={() => navigate("/recruiter-dashboard")}>
            <BriefcaseBusiness size={19} />
            Manage Jobs
          </button>

          <button className="active">
            <FileText size={19} />
            Applications
          </button>
        </nav>

        <button className="ra-logout" onClick={handleLogout}>
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="ra-main">
        <header className="ra-header">
          <button
            className="ra-back"
            onClick={() => navigate("/recruiter-dashboard")}
          >
            <ArrowLeft size={18} />
            Dashboard
          </button>

          <h2>Job Applications</h2>
          <p>Manage and review candidate applications.</p>
        </header>

        <section className="ra-content">
          {/* Summary */}
          <div className="ra-summary">
            <h3>Total Applications</h3>
            <h1>{applications.length}</h1>
          </div>

          {loading ? (
            <p className="ra-message">Loading applications...</p>
          ) : applications.length === 0 ? (
            <p className="ra-message">
              No applications received yet.
            </p>
          ) : (
            <>
              {/* Filters */}
              <div className="ra-filters">
                <div className="ra-search-box">
                  <label htmlFor="candidateSearch">
                    Search Candidate
                  </label>

                  <div className="ra-search-input">
                    <Search size={18} />

                    <input
                      id="candidateSearch"
                      type="text"
                      placeholder="Search by name or email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="statusFilter">
                    Filter by Status
                  </label>

                  <select
                    id="statusFilter"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
<option value="all">All Statuses</option>
<option value="Submitted">Submitted</option>
<option value="Screening">Screening</option>
<option value="Shortlisted">Shortlisted</option>
<option value="Aptitude">Aptitude</option>
<option value="Technical Interview">Technical Interview</option>
<option value="HR Interview">HR Interview</option>
<option value="Selected">Selected</option>
<option value="Rejected">Rejected</option>
<option value="Withdrawn">Withdrawn</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="matchFilter">
                    Filter by Skill Match
                  </label>

                  <select
                    id="matchFilter"
                    value={matchFilter}
                    onChange={(e) => setMatchFilter(e.target.value)}
                  >
                    <option value="all">All Candidates</option>
                    <option value="high">High Match (75%+)</option>
                    <option value="medium">Medium Match (40–74%)</option>
                    <option value="low">Low Match (Below 40%)</option>
                    <option value="no-requirements">
                      No Required Skills
                    </option>
                  </select>
                </div>

                <div>
                  <label htmlFor="matchSort">
                    Sort by Skill Match
                  </label>

                  <select
                    id="matchSort"
                    value={matchSort}
                    onChange={(e) => setMatchSort(e.target.value)}
                  >
                    <option value="none">Default Order</option>
                    <option value="high-to-low">
                      Highest to Lowest
                    </option>
                    <option value="low-to-high">
                      Lowest to Highest
                    </option>
                  </select>
                </div>

                <button
                  type="button"
                  className="ra-reset-button"
                  onClick={resetFilters}
                >
                  <RotateCcw size={16} />
                  Reset Filters
                </button>
                <button
  type="button"
  className="ra-export-button"
  onClick={exportToCSV}
>
  <Download size={16} />
  Export CSV
</button>

                <p className="ra-results-count">
                  Showing {filteredApplications.length} of{" "}
                  {applications.length} applications
                </p>
              </div>

              {filteredApplications.length === 0 ? (
                <p className="ra-message">
                  No applications found. Try changing your filters.
                </p>
              ) : (
                <div className="ra-table-wrapper">
                  <table className="ra-table">
                    <thead>
                      <tr>
                        <th>Candidate</th>
                        <th>Job Title</th>
                        <th>Applied Date</th>
                        <th>Skill Match</th>
                        <th>Status</th>
                        <th>Screening Details</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredApplications.map((application) => {
                        const screening = application.screening || {};

                        const hasRequirements =
                          screening.hasRequiredSkills ??
                          (screening.requiredSkills?.length > 0);

                        const percentage = hasRequirements
                          ? Math.min(
                              100,
                              Math.max(
                                0,
                                screening.skillMatchPercentage ?? 0
                              )
                            )
                          : null;

                        const matchLevel =
                          percentage === null
                            ? "unavailable"
                            : getMatchLevel(percentage);

                        return (
                          <tr key={application._id}>
                            {/* Candidate */}
                            <td>
                              <div className="ra-candidate-info">
                                <strong>
                                  {application.candidate?.name || "N/A"}
                                </strong>

                                <small>
                                  {application.candidate?.email || ""}
                                </small>
                              </div>
                            </td>

                            {/* Job */}
                            <td>
                              {application.job?.title || "N/A"}
                            </td>

                            {/* Applied Date */}
                            <td>
                              {application.createdAt
                                ? new Date(
                                    application.createdAt
                                  ).toLocaleDateString("en-IN")
                                : "N/A"}
                            </td>

                            {/* Skill Match */}
                            <td>
                              {percentage === null ? (
                                <div className="ra-no-match">
                                  <strong>N/A</strong>
                                  <small>No Requirements</small>
                                </div>
                              ) : (
                                <div
                                  className={`ra-skill-match ${matchLevel}`}
                                >
                                  <div className="ra-match-percentage">
                                    {percentage}%
                                  </div>

                                  <div className="ra-match-progress">
                                    <div
                                      className="ra-match-progress-fill"
                                      style={{
                                        width: `${percentage}%`,
                                      }}
                                    />
                                  </div>

                                  <small>Skills Matched</small>
                                </div>
                              )}
                            </td>

                            {/* Status */}
                            <td>
                              <span
                                className={`ra-status ${
                                  application.status?.toLowerCase() ||
                                  "applied"
                                }`}
                              >
                                {application.status || "Applied"}
                              </span>
                            </td>

                            {/* Screening Details */}
                            <td className="ra-screening-cell">
                              <details className="ra-screening-details">
                                <summary>
                                  <FileText size={16} />
                                  Screening Details
                                </summary>

                                <div className="ra-screening-panel">
                                  <div className="ra-screening-heading">
                                    <h4>Candidate Screening</h4>

                                    <span
                                      className={`ra-screening-score ${matchLevel}`}
                                    >
                                      {percentage === null
                                        ? "N/A"
                                        : `${percentage}% Match`}
                                    </span>
                                  </div>

                                  <div className="ra-screening-group">
                                    <h5>
                                      <GraduationCap size={17} />
                                      Education
                                    </h5>

                                    <p>
                                      {application.candidate?.education ||
                                        "Not provided"}
                                    </p>
                                  </div>

                                  <div className="ra-screening-group">
                                    <h5>
                                      <Briefcase size={17} />
                                      Experience
                                    </h5>

                                    <p>
                                      {application.candidate?.experience ||
                                        "Not provided"}
                                    </p>
                                  </div>

                                  <div className="ra-screening-group">
                                    <h5>
                                      <CheckCircle size={17} />
                                      Matched Skills
                                    </h5>

                                    {screening.matchedSkills?.length > 0 ? (
                                      <div className="ra-skill-tags matched">
                                        {screening.matchedSkills.map(
                                          (skill, index) => (
                                            <span key={index}>{skill}</span>
                                          )
                                        )}
                                      </div>
                                    ) : (
                                      <p>No matching skills found.</p>
                                    )}
                                  </div>

                                  <div className="ra-screening-group">
                                    <h5>
                                      <AlertCircle size={17} />
                                      Missing Skills
                                    </h5>

                                    {screening.missingSkills?.length > 0 ? (
                                      <div className="ra-skill-tags missing">
                                        {screening.missingSkills.map(
                                          (skill, index) => (
                                            <span key={index}>{skill}</span>
                                          )
                                        )}
                                      </div>
                                    ) : (
                                      <p>
                                        {hasRequirements
                                          ? "No missing skills."
                                          : "No required skills defined for this job."}
                                      </p>
                                    )}
                                  </div>

                                  <div className="ra-screening-group">
                                    <h5>Candidate Skills</h5>

                                    {screening.candidateSkills?.length > 0 ? (
                                      <div className="ra-skill-tags">
                                        {screening.candidateSkills.map(
                                          (skill, index) => (
                                            <span key={index}>{skill}</span>
                                          )
                                        )}
                                      </div>
                                    ) : (
                                      <p>No skills added to profile.</p>
                                    )}
                                  </div>
                                </div>
                              </details>
                            </td>

                            {/* Actions */}
                            <td>
                              <div className="ra-action-buttons">
                                <select
                                  aria-label={`Update status for ${
                                    application.candidate?.name || "candidate"
                                  }`}
                                  value={application.status || "Applied"}
                                  disabled={updatingId === application._id}
                                  onChange={(e) =>
                                    updateStatus(
                                      application._id,
                                      e.target.value
                                    )
                                  }
                                >
                                 <option value="all">All Statuses</option>
<option value="Submitted">Submitted</option>
<option value="Screening">Screening</option>
<option value="Shortlisted">Shortlisted</option>
<option value="Aptitude">Aptitude</option>
<option value="Technical Interview">Technical Interview</option>
<option value="HR Interview">HR Interview</option>
<option value="Selected">Selected</option>
<option value="Rejected">Rejected</option>
<option value="Withdrawn">Withdrawn</option>
                                </select>

                                <button
                                  type="button"
                                  title="View Resume"
                                  onClick={() =>
                                    viewResume(application._id)
                                  }
                                >
                                  <Eye size={17} />
                                  View
                                </button>

                                <button
                                  type="button"
                                  title="Download Resume"
                                  onClick={() =>
                                    downloadResume(
                                      application._id,
                                      application.candidate?.name
                                    )
                                  }
                                >
                                  <Download size={17} />
                                  Download
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
};

export default RecruiterApplications;