import { useEffect, useState } from "react";
import axios from "axios";
import { FileText, RefreshCw, Download } from "lucide-react";
import { toast } from "react-toastify";
import "./AdminApplications.css";

function AdminApplications() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);
    const [selectedStatuses, setSelectedStatuses] = useState({});

    const statuses = [
        "Submitted",
        "Screening",
        "Shortlisted",
        "Aptitude",
        "Technical Interview",
        "HR Interview",
        "Selected",
        "Rejected",
        "Withdrawn"
    ];

    const fetchApplications = async () => {
        try {
            const token = localStorage.getItem("token");

            const response = await axios.get(
                "http://localhost:5000/api/applications",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = response.data.applications || [];
            setApplications(data);

            const initialStatuses = {};
            data.forEach((app) => {
                initialStatuses[app._id] = app.status;
            });

            setSelectedStatuses(initialStatuses);

        } catch (error) {
            toast.error("Unable to fetch applications");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplications();
    }, []);

    const handleStatusUpdate = async (id) => {
        try {
            setUpdatingId(id);

            const token = localStorage.getItem("token");

            const response = await axios.put(
                `http://localhost:5000/api/applications/${id}/status`,
                { status: selectedStatuses[id] },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setApplications((prev) =>
                prev.map((app) =>
                    app._id === id
                        ? { ...app, status: response.data.application.status }
                        : app
                )
            );

            toast.success("Application status updated!");

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to update status"
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const exportCSV = () => {
        if (applications.length === 0) {
            toast.warning("No applications available to export");
            return;
        }

        const headers = [
            "Candidate Name",
            "Candidate Email",
            "Job Title",
            "Department",
            "Location",
            "Applied Date",
            "Status"
        ];

        const rows = applications.map((app) => [
            app.candidate?.name || "N/A",
            app.candidate?.email || "N/A",
            app.job?.title || "N/A",
            app.job?.department || "N/A",
            app.job?.location || "N/A",
            app.createdAt
                ? new Date(app.createdAt).toLocaleDateString("en-IN")
                : "N/A",
            app.status || "N/A"
        ]);

        const csvContent = [
            headers,
            ...rows
        ]
            .map((row) =>
                row
                    .map((value) =>
                        `"${String(value).replace(/"/g, '""')}"`
                    )
                    .join(",")
            )
            .join("\n");

        const blob = new Blob(
            ["\uFEFF" + csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "Applications_Report.csv";

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);

        toast.success("Applications exported successfully!");
    };

    if (loading) {
        return <h3>Loading applications...</h3>;
    }

    return (
        <div className="admin-applications-page">

            <div className="admin-applications-header">
                <div>
                    <h1>Manage Applications</h1>
                    <p>View and manage all candidate applications.</p>
                </div>

                <div className="admin-application-count">
                    <FileText size={20} />
                    Total Applications: {applications.length}
                </div>
            </div>

            <div className="admin-applications-actions">
                <button
                    className="admin-application-export"
                    onClick={exportCSV}
                >
                    <Download size={17} />
                    Export CSV
                </button>
            </div>

            <div className="admin-applications-table-container">
                <table className="admin-applications-table">
                    <thead>
                        <tr>
                            <th>Candidate</th>
                            <th>Job Title</th>
                            <th>Department</th>
                            <th>Location</th>
                            <th>Applied Date</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {applications.length > 0 ? (
                            applications.map((app) => (
                                <tr key={app._id}>
                                    <td>
                                        <strong>
                                            {app.candidate?.name || "N/A"}
                                        </strong>
                                        <br />
                                        <small>
                                            {app.candidate?.email || ""}
                                        </small>
                                    </td>

                                    <td>{app.job?.title || "N/A"}</td>
                                    <td>{app.job?.department || "N/A"}</td>
                                    <td>{app.job?.location || "N/A"}</td>

                                    <td>
                                        {app.createdAt
                                            ? new Date(app.createdAt).toLocaleDateString("en-IN")
                                            : "N/A"}
                                    </td>

                                    <td>
                                        <select
                                            value={
                                                selectedStatuses[app._id] ||
                                                app.status
                                            }
                                            onChange={(e) =>
                                                setSelectedStatuses((prev) => ({
                                                    ...prev,
                                                    [app._id]: e.target.value
                                                }))
                                            }
                                        >
                                            {statuses.map((status) => (
                                                <option
                                                    key={status}
                                                    value={status}
                                                >
                                                    {status}
                                                </option>
                                            ))}
                                        </select>
                                    </td>

                                    <td>
                                        <button
                                            className="admin-application-update"
                                            onClick={() =>
                                                handleStatusUpdate(app._id)
                                            }
                                            disabled={
                                                updatingId === app._id ||
                                                selectedStatuses[app._id] === app.status
                                            }
                                        >
                                            <RefreshCw size={15} />
                                            {updatingId === app._id
                                                ? "Updating..."
                                                : "Update"}
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="7">
                                    No applications available.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

        </div>
    );
}

export default AdminApplications;