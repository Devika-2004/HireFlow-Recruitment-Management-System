import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {
  BriefcaseBusiness,
  LayoutDashboard,
  FileText,
  PlusCircle,
  LogOut,
  Users,
  MapPin,
  CalendarDays,
  Handshake,
  ClipboardCheck,
} from "lucide-react";
import "./RecruiterDashboard.css";
import NotificationBell from "../components/NotificationBell";

function RecruiterDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [showEditForm, setShowEditForm] = useState(false);
  const [candidateCount, setCandidateCount] = useState(0);

  const initialJobData = {
    title: "",
    company: "HireFlow",
    department: "",
    location: "",
    employmentType: "Full-time",
    salary: "",
    experience: "",
    description: "",
  };

  const [jobData, setJobData] = useState(initialJobData);

  // Fetch recruiter jobs
  const fetchJobs = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/jobs/my-jobs",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setJobs(response.data.jobs || []);
    } catch (error) {
      console.error(error);
      toast.error("Unable to fetch jobs");
    } finally {
      setLoading(false);
    }
  };

  // Fetch applications and unique candidate count
  const fetchApplications = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/applications",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const applications = response.data.applications || [];

      const uniqueCandidates = new Set(
        applications
          .map((app) => app.candidate?._id)
          .filter(Boolean)
      );

      setCandidateCount(uniqueCandidates.size);
    } catch (error) {
      console.error(error);
      toast.error("Unable to fetch candidate count");
    }
  };

  useEffect(() => {
    fetchJobs();
    fetchApplications();
  }, []);

  // Handle new job form changes
  const handleChange = (e) => {
    setJobData({
      ...jobData,
      [e.target.name]: e.target.value,
    });
  };

  // Post a new job
  const handlePostJob = async (e) => {
    e.preventDefault();

    try {
      await axios.post(
        "http://localhost:5000/api/jobs",
        jobData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      toast.success("Job posted successfully!");

      setJobData(initialJobData);
      setShowForm(false);
      fetchJobs();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to post job"
      );
    }
  };

  // Delete job
  const handleDeleteJob = async (jobId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this job?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(
        `http://localhost:5000/api/jobs/${jobId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Job deleted successfully!");
      fetchJobs();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to delete job"
      );
    }
  };

  // Open edit form with selected job details
  const handleEditJob = (job) => {
    setEditingJob({
      ...job,
      requiredSkills: Array.isArray(job.requiredSkills)
        ? job.requiredSkills.join(", ")
        : job.requiredSkills || "",
    });

    setShowEditForm(true);
    setShowForm(false);
  };

  // Handle edit form changes
  const handleEditChange = (e) => {
    setEditingJob({
      ...editingJob,
      [e.target.name]: e.target.value,
    });
  };

  // Update job
  const handleUpdateJob = async (e) => {
    e.preventDefault();

    try {
      const updatedData = {
        title: editingJob.title,
        department: editingJob.department,
        description: editingJob.description,
        location: editingJob.location,
        employmentType: editingJob.employmentType,
        salary: editingJob.salary,
        experience: editingJob.experience,
        requiredSkills:
          typeof editingJob.requiredSkills === "string"
            ? editingJob.requiredSkills
                .split(",")
                .map((skill) => skill.trim())
                .filter(Boolean)
            : editingJob.requiredSkills,
        status: editingJob.status,
      };

      await axios.put(
        `http://localhost:5000/api/jobs/${editingJob._id}`,
        updatedData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Job updated successfully!");

      setShowEditForm(false);
      setEditingJob(null);
      fetchJobs();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update job"
      );
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="recruiter-dashboard">
      <aside className="recruiter-sidebar">
        <h2>
          <BriefcaseBusiness /> HireFlow
        </h2>

        <p className="recruiter-menu-title">MENU</p>

        <div className="recruiter-menu-item active">
          <LayoutDashboard size={19} /> Dashboard
        </div>

        <div
          className="recruiter-menu-item"
          onClick={() => {
            setShowForm(true);
            setShowEditForm(false);
          }}
        >
          <PlusCircle size={19} /> Post New Job
        </div>

        <div
          className="recruiter-menu-item"
          onClick={() => navigate("/recruiter-applications")}
        >
          <FileText size={19} /> Applications
        </div>

        <div
          className="recruiter-menu-item"
          onClick={() => navigate("/recruiter-interviews")}
        >
          <CalendarDays size={19} /> Interviews
        </div>
        <div
  className="recruiter-menu-item"
  onClick={() => navigate("/recruiter-offers")}
>
  <Handshake size={19} /> Offers
</div>
<div
  className="recruiter-menu-item"
  onClick={() => navigate("/recruiter-onboarding")}
>
  <ClipboardCheck size={19} /> Pre-Onboarding
</div>

        <div className="recruiter-sidebar-footer">
          <button onClick={handleLogout}>
            <LogOut size={17} /> Logout
          </button>
        </div>
      </aside>

      <main className="recruiter-main">
        <header className="recruiter-header">
          <div>
            <h1>Recruiter Dashboard</h1>
            <p>Manage your job postings and candidates.</p>
          </div>
          <NotificationBell />
          <div className="recruiter-user">
            <Users size={25} />
            <span>{user.name || "Recruiter"}</span>
          </div>
        </header>

        <section className="recruiter-welcome">
          <div>
            <h2>Welcome back, {user.name || "Recruiter"}! 👋</h2>
            <p>Find the right talent for your organization.</p>

            <button
              onClick={() => {
                setShowForm(true);
                setShowEditForm(false);
              }}
            >
              <PlusCircle size={18} /> Post a New Job
            </button>
          </div>

          <BriefcaseBusiness size={90} />
        </section>

        {/* Dashboard Statistics */}
        <section className="recruiter-stats">
          <div className="recruiter-stat-card">
            <BriefcaseBusiness />
            <p>Total Jobs</p>
            <h2>{loading ? "..." : jobs.length}</h2>
          </div>

          <div className="recruiter-stat-card">
            <FileText />
            <p>Active Listings</p>
            <h2>
              {loading
                ? "..."
                : jobs.filter((job) => job.status === "Open").length}
            </h2>
          </div>

          <div className="recruiter-stat-card">
            <Users />
            <p>Total Candidates</p>
            <h2>{candidateCount}</h2>
          </div>
        </section>

        {/* Post New Job Form */}
        {showForm && (
          <section className="recruiter-form-section">
            <div className="recruiter-section-heading">
              <h2>Post a New Job</h2>
              <button onClick={() => setShowForm(false)}>✕</button>
            </div>

            <form
              onSubmit={handlePostJob}
              className="recruiter-job-form"
            >
              <input
                name="title"
                placeholder="Job Title"
                value={jobData.title}
                onChange={handleChange}
                required
              />

              <input
                name="company"
                placeholder="Company"
                value={jobData.company}
                onChange={handleChange}
                required
              />

              <input
                name="department"
                placeholder="Department"
                value={jobData.department}
                onChange={handleChange}
                required
              />

              <input
                name="location"
                placeholder="Location"
                value={jobData.location}
                onChange={handleChange}
                required
              />

              <select
                name="employmentType"
                value={jobData.employmentType}
                onChange={handleChange}
              >
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Internship</option>
                <option>Contract</option>
              </select>

              <input
                name="salary"
                type="number"
                placeholder="Annual Salary"
                value={jobData.salary}
                onChange={handleChange}
                required
              />

              <input
                name="experience"
                placeholder="Experience (e.g. Fresher)"
                value={jobData.experience}
                onChange={handleChange}
                required
              />

              <textarea
                name="description"
                placeholder="Job Description"
                value={jobData.description}
                onChange={handleChange}
                rows="4"
                required
              />

              <button type="submit">Publish Job</button>
            </form>
          </section>
        )}

        {/* Edit Job Form */}
        {showEditForm && editingJob && (
          <section className="recruiter-form-section">
            <div className="recruiter-section-heading">
              <h2>Edit Job</h2>

              <button
                onClick={() => {
                  setShowEditForm(false);
                  setEditingJob(null);
                }}
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleUpdateJob}
              className="recruiter-job-form"
            >
              <input
                name="title"
                placeholder="Job Title"
                value={editingJob.title || ""}
                onChange={handleEditChange}
                required
              />

              <input
                name="department"
                placeholder="Department"
                value={editingJob.department || ""}
                onChange={handleEditChange}
                required
              />

              <input
                name="location"
                placeholder="Location"
                value={editingJob.location || ""}
                onChange={handleEditChange}
                required
              />

              <select
                name="employmentType"
                value={editingJob.employmentType || "Full-time"}
                onChange={handleEditChange}
              >
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Internship</option>
                <option>Contract</option>
              </select>

              <input
                name="salary"
                type="number"
                placeholder="Annual Salary"
                value={editingJob.salary ?? ""}
                onChange={handleEditChange}
                required
              />

              <input
                name="experience"
                placeholder="Experience"
                value={editingJob.experience || ""}
                onChange={handleEditChange}
                required
              />

              <input
                name="requiredSkills"
                placeholder="Required Skills (comma separated)"
                value={editingJob.requiredSkills || ""}
                onChange={handleEditChange}
              />

              <select
                name="status"
                value={editingJob.status || "Open"}
                onChange={handleEditChange}
              >
                <option value="Open">Open</option>
                <option value="Closed">Closed</option>
              </select>

              <textarea
                name="description"
                placeholder="Job Description"
                value={editingJob.description || ""}
                onChange={handleEditChange}
                rows="4"
                required
              />

              <button type="submit">Update Job</button>
            </form>
          </section>
        )}

        {/* My Job Listings */}
        <section className="recruiter-jobs-section">
          <div className="recruiter-section-heading">
            <div>
              <h2>My Job Listings</h2>
              <p>Manage the jobs you have posted.</p>
            </div>

            <button
              onClick={() => {
                setShowForm(true);
                setShowEditForm(false);
              }}
            >
              + Add Job
            </button>
          </div>

          {loading ? (
            <p className="recruiter-empty">Loading jobs...</p>
          ) : jobs.length === 0 ? (
            <p className="recruiter-empty">No jobs posted yet.</p>
          ) : (
            <div className="recruiter-jobs-grid">
              {jobs.map((job) => (
                <div
                  className="recruiter-job-card"
                  key={job._id}
                >
                  <div className="recruiter-job-icon">
                    <BriefcaseBusiness />
                  </div>

                  <h3>{job.title}</h3>
                  <p>{job.company || "HireFlow"}</p>

                  <div className="recruiter-job-info">
                    <span>
                      <MapPin size={15} /> {job.location}
                    </span>

                    <span>
                      <CalendarDays size={15} /> {job.employmentType}
                    </span>
                  </div>

                  <div className="recruiter-job-footer">
                    <span>₹ {job.salary}</span>
                    <span>{job.experience}</span>
                  </div>

                  <div className="job-actions">
                    <button
                      type="button"
                      className="edit-btn"
                      onClick={() => handleEditJob(job)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => handleDeleteJob(job._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default RecruiterDashboard;