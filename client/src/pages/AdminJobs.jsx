import { useEffect, useState } from "react";
import axios from "axios";
import { BriefcaseBusiness, Trash2, MapPin } from "lucide-react";
import { toast } from "react-toastify";
import "./AdminJobs.css";

function AdminJobs() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);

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

            setJobs(response.data.jobs || response.data);
        } catch (error) {
            toast.error("Unable to fetch jobs");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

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
                error.response?.data?.message || "Unable to delete job"
            );
        }
    };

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

            <div className="admin-jobs-table-container">
                <table className="admin-jobs-table">
                    <thead>
                        <tr>
                            <th>Job Title</th>
                            <th>Company</th>
                            <th>Location</th>
                            <th>Job Type</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {jobs.length > 0 ? (
                            jobs.map((job) => (
                                <tr key={job._id}>
                                    <td>{job.title}</td>
                                    <td>{job.company}</td>
                                    <td>
                                        <MapPin size={14} />
                                        {job.location}
                                    </td>
                                    <td>{job.jobType}</td>
                                    <td>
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
                                <td colSpan="5">
                                    No jobs available.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

        </div>
    );
}

export default AdminJobs;