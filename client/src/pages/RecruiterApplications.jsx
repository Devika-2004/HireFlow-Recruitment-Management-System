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
} from "lucide-react";
import "./RecruiterApplications.css";

const RecruiterApplications = () => {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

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
      fetchApplications();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update status"
      );
    }
  };

  return (
    <div className="recruiter-applications">
      <aside className="ra-sidebar">
        <h2>Hire<span>Flow</span></h2>

        <nav>
          <button onClick={() => navigate("/recruiter-dashboard")}>
            <LayoutDashboard size={19} /> Dashboard
          </button>

          <button onClick={() => navigate("/recruiter-dashboard")}>
            <BriefcaseBusiness size={19} /> Manage Jobs
          </button>

          <button className="active">
            <FileText size={19} /> Applications
          </button>
        </nav>

        <button className="ra-logout" onClick={handleLogout}>
          <LogOut size={19} /> Logout
        </button>
      </aside>

      <main className="ra-main">
        <header className="ra-header">
          <button
            className="ra-back"
            onClick={() => navigate("/recruiter-dashboard")}
          >
            <ArrowLeft size={18} /> Dashboard
          </button>

          <h2>Job Applications</h2>
          <p>Manage and review candidate applications.</p>
        </header>

        <section className="ra-content">
          <div className="ra-summary">
            <h3>Total Applications</h3>
            <h1>{applications.length}</h1>
          </div>

          {loading ? (
            <p className="ra-message">Loading applications...</p>
          ) : applications.length === 0 ? (
            <p className="ra-message">No applications received yet.</p>
          ) : (
            <div className="ra-table-wrapper">
              <table className="ra-table">
                <thead>
                  <tr>
                    <th>Candidate</th>
                    <th>Job Title</th>
                    <th>Applied Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {applications.map((application) => (
                    <tr key={application._id}>
                      <td>
                        {application.candidate?.name || "N/A"}
                      </td>

                      <td>
                        {application.job?.title || "N/A"}
                      </td>

                      <td>
                        {application.createdAt
                          ? new Date(application.createdAt).toLocaleDateString()
                          : "N/A"}
                      </td>

                      <td>
                        <span className={`ra-status ${application.status?.toLowerCase()}`}>
                          {application.status || "Pending"}
                        </span>
                      </td>

                      <td>
                        <select
                          value={application.status || "Pending"}
                          onChange={(e) =>
                            updateStatus(application._id, e.target.value)
                          }
                        >
                          <option value="Pending">Pending</option>
                          <option value="Shortlisted">Shortlisted</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default RecruiterApplications;