import { useEffect, useState } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";

import {
  MapPin,
  BriefcaseBusiness,
  IndianRupee,
  Search,
  LoaderCircle
} from "lucide-react";

import "react-toastify/dist/ReactToastify.css";

function BrowseJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [location, setLocation] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [experience, setExperience] = useState("");
  const [error, setError] = useState("");
  const [applyingJob, setApplyingJob] = useState(null);
  const [appliedJobs, setAppliedJobs] = useState([]);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);

      const response = await axios.get(
        "http://localhost:5000/api/jobs"
      );

      setJobs(response.data.jobs || response.data);
    } catch (err) {
      setError("Unable to load jobs. Please try again.");
      console.error("Fetch Jobs Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (jobId) => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        toast.error("Please login to apply for jobs.");
        return;
      }

      setApplyingJob(jobId);

      await axios.post(
        `http://localhost:5000/api/applications/${jobId}/apply`,
        {
          job: jobId,
          coverLetter: ""
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setAppliedJobs((prev) => [...prev, jobId]);

      toast.success("Application submitted successfully!");

    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        "Unable to submit application. Please try again."
      );
    } finally {
      setApplyingJob(null);
    }
  };

  const departments = [...new Set(jobs.map((job) => job.department).filter(Boolean))];
  const locations = [...new Set(jobs.map((job) => job.location).filter(Boolean))];
  const experiences = [...new Set(jobs.map((job) => job.experience).filter(Boolean))];

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      `${job.title} ${job.department} ${job.location}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesDepartment =
      !department || job.department === department;

    const matchesLocation =
      !location || job.location === location;

    const matchesEmploymentType =
      !employmentType || job.employmentType === employmentType;

    const matchesExperience =
      !experience || job.experience === experience;

    return (
      matchesSearch &&
      matchesDepartment &&
      matchesLocation &&
      matchesEmploymentType &&
      matchesExperience
    );
  });

  const resetFilters = () => {
    setSearch("");
    setDepartment("");
    setLocation("");
    setEmploymentType("");
    setExperience("");
  };

  return (
    <div style={{ padding: "35px" }}>
      <ToastContainer position="top-right" />

      <h2>Browse Jobs</h2>

      <p>Discover opportunities that match your skills.</p>

      {/* Search */}
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: "10px",
        background: "white",
        padding: "12px",
        borderRadius: "10px",
        margin: "25px 0"
      }}>
        <Search size={20} />

        <input
          type="text"
          placeholder="Search by job title, department or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            border: "none",
            outline: "none",
            width: "100%",
            fontSize: "15px"
          }}
        />
      </div>

      {/* Filters */}
      <div style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "12px",
        marginBottom: "25px"
      }}>

        <select value={department} onChange={(e) => setDepartment(e.target.value)}>
          <option value="">All Departments</option>
          {departments.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>

        <select value={location} onChange={(e) => setLocation(e.target.value)}>
          <option value="">All Locations</option>
          {locations.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>

        <select value={employmentType} onChange={(e) => setEmploymentType(e.target.value)}>
          <option value="">All Employment Types</option>
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
          <option value="Internship">Internship</option>
          <option value="Contract">Contract</option>
        </select>

        <select value={experience} onChange={(e) => setExperience(e.target.value)}>
          <option value="">All Experience Levels</option>
          {experiences.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>

        <button
          onClick={resetFilters}
          style={{
            padding: "8px 15px",
            border: "none",
            borderRadius: "6px",
            background: "#e9e9e9",
            cursor: "pointer"
          }}
        >
          Clear Filters
        </button>
      </div>

      <p>Showing {filteredJobs.length} jobs</p>

      {loading ? (
        <p>
          <LoaderCircle size={18} /> Loading jobs...
        </p>
      ) : error ? (
        <p>{error}</p>
      ) : filteredJobs.length === 0 ? (
        <p>No jobs found.</p>
      ) : (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "20px"
        }}>
          {filteredJobs.map((job) => (
            <div
              key={job._id}
              style={{
                background: "white",
                padding: "25px",
                borderRadius: "15px",
                boxShadow: "0 4px 15px rgba(0,0,0,0.05)"
              }}
            >
              <h3>{job.title}</h3>

              <p>{job.department}</p>

              <p>
                <MapPin size={16} /> {job.location}
              </p>

              <p>
                <BriefcaseBusiness size={16} /> {job.employmentType}
              </p>

              <p>
                <IndianRupee size={16} /> {job.salary || "Not disclosed"}
              </p>

              <p>Experience: {job.experience}</p>

              <p>{job.description}</p>

              <button
                style={{
                  background: appliedJobs.includes(job._id)
                    ? "#32a77a"
                    : "#6046d2",
                  color: "white",
                  border: "none",
                  padding: "10px 20px",
                  borderRadius: "8px",
                  cursor: "pointer"
                }}
                disabled={
                  applyingJob === job._id ||
                  appliedJobs.includes(job._id)
                }
                onClick={() => handleApply(job._id)}
              >
                {applyingJob === job._id
                  ? "Applying..."
                  : appliedJobs.includes(job._id)
                  ? "Applied"
                  : "Apply Now"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default BrowseJobs;