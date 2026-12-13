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
} from "lucide-react";
import "./RecruiterDashboard.css";

function RecruiterDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [jobData, setJobData] = useState({
    title: "",
    company: "HireFlow",
    department: "",
    location: "",
    employmentType: "Full-time",
    salary: "",
    experience: "",
    description: "",
  });
  const [candidateCount, setCandidateCount] = useState(0);
  const token = localStorage.getItem("token");

  const fetchJobs = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/jobs", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setJobs(response.data.jobs || []);
    } catch (error) {
      console.error(error);
      toast.error("Unable to fetch jobs");
    } finally {
      setLoading(false);
    }
  };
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
      applications.map((app) => app.candidate?._id).filter(Boolean)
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

  const handleChange = (e) => {
    setJobData({ ...jobData, [e.target.name]: e.target.value });
  };

  const handlePostJob = async (e) => {
    e.preventDefault();

    try {
      await axios.post("http://localhost:5000/api/jobs", jobData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success("Job posted successfully!");
      setJobData({
        title: "",
        company: "HireFlow",
        department: "",
        location: "",
        employmentType: "Full-time",
        salary: "",
        experience: "",
        description: "",
      });

      setShowForm(false);
      fetchJobs();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to post job");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="recruiter-dashboard">
      <aside className="recruiter-sidebar">
        <h2><BriefcaseBusiness /> HireFlow</h2>

        <p className="recruiter-menu-title">MENU</p>

        <div className="recruiter-menu-item active">
          <LayoutDashboard size={19} /> Dashboard
        </div>

        <div className="recruiter-menu-item" onClick={() => setShowForm(true)}>
          <PlusCircle size={19} /> Post New Job
        </div>

        <div className="recruiter-menu-item" onClick={() => navigate("/recruiter-applications")}>
          <FileText size={19} /> Applications
        </div>
        <div
  className="recruiter-menu-item"
  onClick={() => navigate("/recruiter-interviews")}
>
  <CalendarDays size={19} /> Interviews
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
          <div className="recruiter-user">
            <Users size={25} />
            <span>{user.name || "Recruiter"}</span>
          </div>
        </header>

        <section className="recruiter-welcome">
          <div>
            <h2>Welcome back, {user.name || "Recruiter"}! 👋</h2>
            <p>Find the right talent for your organization.</p>
            <button onClick={() => setShowForm(true)}>
              <PlusCircle size={18} /> Post a New Job
            </button>
          </div>
          <BriefcaseBusiness size={90} />
        </section>

        <section className="recruiter-stats">
          <div className="recruiter-stat-card">
            <BriefcaseBusiness />
            <p>Total Jobs</p>
            <h2>{loading ? "..." : jobs.length}</h2>
          </div>

          <div className="recruiter-stat-card">
            <FileText />
            <p>Active Listings</p>
            <h2>{loading ? "..." : jobs.length}</h2>
          </div>

          <div className="recruiter-stat-card">
            <Users />
            <p>Total Candidates</p>
            <h2>{candidateCount}</h2>
          </div>
        </section>

        {showForm && (
          <section className="recruiter-form-section">
            <div className="recruiter-section-heading">
              <h2>Post a New Job</h2>
              <button onClick={() => setShowForm(false)}>✕</button>
            </div>

            <form onSubmit={handlePostJob} className="recruiter-job-form">
              <input name="title" placeholder="Job Title" value={jobData.title} onChange={handleChange} required />
              <input name="company" placeholder="Company" value={jobData.company} onChange={handleChange} required />
              <input name="department" placeholder="Department" value={jobData.department} onChange={handleChange} required />
              <input name="location" placeholder="Location" value={jobData.location} onChange={handleChange} required />

              <select name="employmentType" value={jobData.employmentType} onChange={handleChange}>
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Internship</option>
                <option>Contract</option>
              </select>

              <input name="salary" type="number" placeholder="Annual Salary" value={jobData.salary} onChange={handleChange} required />
              <input name="experience" placeholder="Experience (e.g. Fresher)" value={jobData.experience} onChange={handleChange} required />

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

        <section className="recruiter-jobs-section">
          <div className="recruiter-section-heading">
            <div>
              <h2>My Job Listings</h2>
              <p>Manage the jobs you have posted.</p>
            </div>
            <button onClick={() => setShowForm(true)}>+ Add Job</button>
          </div>

          {loading ? (
            <p className="recruiter-empty">Loading jobs...</p>
          ) : jobs.length === 0 ? (
            <p className="recruiter-empty">No jobs posted yet.</p>
          ) : (
            <div className="recruiter-jobs-grid">
              {jobs.map((job) => (
                <div className="recruiter-job-card" key={job._id}>
                  <div className="recruiter-job-icon">
                    <BriefcaseBusiness />
                  </div>
                  <h3>{job.title}</h3>
                  <p>{job.company}</p>

                  <div className="recruiter-job-info">
                    <span><MapPin size={15} /> {job.location}</span>
                    <span><CalendarDays size={15} /> {job.employmentType}</span>
                  </div>

                  <div className="recruiter-job-footer">
                    <span>₹ {job.salary}</span>
                    <span>{job.experience}</span>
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