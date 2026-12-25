import { useEffect, useState } from "react";
import axios from "axios";
import {
    BriefcaseBusiness,
    Trash2,
    MapPin,
    Search
} from "lucide-react";
import { toast } from "react-toastify";
import "./AdminJobs.css";

function AdminJobs() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [statusChanges, setStatusChanges] = useState({});
    const [updatingJobId, setUpdatingJobId] = useState(null);

    const jobsPerPage = 5;

    // Fetch All Jobs
    const fetchJobs = async () => {
        try {
            const token = localStorage.getItem("token");

            const response = await axios.get(
                "http://localhost:5000/api/jobs",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const fetchedJobs = response.data.jobs || response.data;

            setJobs(fetchedJobs);

            const initialStatuses = {};
            fetchedJobs.forEach((job) => {
                initialStatuses[job._id] = job.status || "Open";
            });

            setStatusChanges(initialStatuses);

        } catch (error) {
            toast.error("Unable to fetch jobs");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    // Handle Status Dropdown Change
    const handleStatusChange = (id, status) => {
        setStatusChanges((prev) => ({
            ...prev,
            [id]: status
        }));
    };

    // Update Job Status
    const handleStatusUpdate = async (job) => {
        const selectedStatus =
            statusChanges[job._id] ?? job.status ?? "Open";

        if (selectedStatus === (job.status || "Open")) {
            toast.info("No status changes to update");
            return;
        }

        try {
            setUpdatingJobId(job._id);

            const token = localStorage.getItem("token");

            const response = await axios.put(
                `http://localhost:5000/api/jobs/${job._id}`,
                {
                    status: selectedStatus
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const updatedJob = response.data.job;

            setJobs((prevJobs) =>
                prevJobs.map((item) =>
                    item._id === job._id
                        ? { ...item, ...updatedJob }
                        : item
                )
            );

            setStatusChanges((prev) => ({
                ...prev,
                [job._id]: updatedJob.status
            }));

            toast.success("Job status updated successfully!");

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to update job status"
            );
        } finally {
            setUpdatingJobId(null);
        }
    };

    // Delete Job
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this job?"
        );

        if (!confirmDelete) return;

        try {
            const token = localStorage.getItem("token");

            await axios.delete(
                `http://localhost:5000/api/jobs/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setJobs((prevJobs) =>
                prevJobs.filter((job) => job._id !== id)
            );

            toast.success("Job deleted successfully!");

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to delete job"
            );
        }
    };

    // Search Jobs
    const filteredJobs = jobs.filter((job) => {
        const search = searchTerm.toLowerCase();

        return (
            job.title?.toLowerCase().includes(search) ||
            job.company?.toLowerCase().includes(search) ||
            job.location?.toLowerCase().includes(search) ||
            job.employmentType?.toLowerCase().includes(search) ||
            job.jobType?.toLowerCase().includes(search)
        );
    });

    // Pagination
    const totalPages = Math.ceil(filteredJobs.length / jobsPerPage);

    const startIndex = (currentPage - 1) * jobsPerPage;

    const currentJobs = filteredJobs.slice(
        startIndex,
        startIndex + jobsPerPage
    );

    if (loading) {
        return <h3>Loading jobs...</h3>;
    }

    return (
        <div className="admin-jobs-page">

            <div className="admin-jobs-header">
                <div>
                    <h1>Manage Jobs</h1>
                    <p>View and manage all job postings.</p>
                </div>

                <div className="admin-job-count">
                    <BriefcaseBusiness size={20} />
                    Total Jobs: {jobs.length}
                </div>
            </div>

            {/* Search */}
            <div className="admin-jobs-search">
                <Search size={18} />

                <input
                    type="text"
                    placeholder="Search by job title, company or location..."
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setCurrentPage(1);
                    }}
                />
            </div>

            {/* Jobs Table */}
            <div className="admin-jobs-table-container">
                <table className="admin-jobs-table">

                    <thead>
                        <tr>
                            <th>Job Title</th>
                            <th>Company</th>
                            <th>Location</th>
                            <th>Job Type</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {currentJobs.length > 0 ? (
                            currentJobs.map((job) => (
                                <tr key={job._id}>

                                    <td>{job.title}</td>

                                    <td>{job.company || "HireFlow"}</td>

                                    <td>
                                        <MapPin size={14} />
                                        {job.location}
                                    </td>

                                    <td>
                                        {job.employmentType || job.jobType || "N/A"}
                                    </td>

                                    {/* Status Dropdown */}
                                    <td>
                                        <select
                                            className="admin-job-status-select"
                                            value={
                                                statusChanges[job._id] ??
                                                job.status ??
                                                "Open"
                                            }
                                            onChange={(e) =>
                                                handleStatusChange(
                                                    job._id,
                                                    e.target.value
                                                )
                                            }
                                        >
                                            <option value="Open">Open</option>
                                            <option value="Closed">Closed</option>
                                        </select>
                                    </td>

                                    {/* Actions */}
                                    <td>
                                        <button
                                            className="admin-job-update-btn"
                                            onClick={() =>
                                                handleStatusUpdate(job)
                                            }
                                            disabled={updatingJobId === job._id}
                                        >
                                            {updatingJobId === job._id
                                                ? "Updating..."
                                                : "Update Status"}
                                        </button>

                                        <button
                                            className="admin-job-delete"
                                            onClick={() =>
                                                handleDelete(job._id)
                                            }
                                        >
                                            <Trash2 size={16} />
                                            Delete
                                        </button>
                                    </td>

                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="admin-jobs-empty">
                                    No jobs available.
                                </td>
                            </tr>
                        )}
                    </tbody>

                </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="admin-jobs-pagination">

                    <button
                        disabled={currentPage === 1}
                        onClick={() =>
                            setCurrentPage((prev) => prev - 1)
                        }
                    >
                        Previous
                    </button>

                    <span>
                        Page {currentPage} of {totalPages}
                    </span>

                    <button
                        disabled={currentPage === totalPages}
                        onClick={() =>
                            setCurrentPage((prev) => prev + 1)
                        }
                    >
                        Next
                    </button>

                </div>
            )}

        </div>
    );
}

export default AdminJobs;