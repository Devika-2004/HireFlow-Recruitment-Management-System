import { useEffect, useState } from "react";
import "./UsersManagement.css";
function UsersManagement() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedUser, setSelectedUser] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
const [selectedRole, setSelectedRole] = useState("All");
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem("token");

            const response = await fetch(
                "http://localhost:5000/api/admin/users",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Failed to fetch users");
            }

            setUsers(data.users);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);
    const filteredUsers = users.filter((user) => {
    const matchesSearch =
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole =
        selectedRole === "All" || user.role === selectedRole;

    return matchesSearch && matchesRole;
});

    const handleStatusChange = async (user) => {
        const newStatus = !user.isActive;

        const confirmed = window.confirm(
            `Are you sure you want to ${newStatus ? "activate" : "deactivate"} ${user.name}?`
        );

        if (!confirmed) return;

        try {
            setUpdatingId(user._id);
            setError("");

            const token = localStorage.getItem("token");

            const response = await fetch(
                `http://localhost:5000/api/admin/users/${user._id}/status`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        isActive: newStatus
                    })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Failed to update user status");
            }

            setUsers((prevUsers) =>
                prevUsers.map((item) =>
                    item._id === user._id
                        ? { ...item, isActive: newStatus }
                        : item
                )
            );

            alert(data.message);

        } catch (err) {
            setError(err.message);
        } finally {
            setUpdatingId(null);
        }
    };

    if (loading) return <h2>Loading Users...</h2>;

    return (
        <div className="users-management">
            <h1>Users Management</h1>
            <div>
    <input
        type="text"
        placeholder="Search by name or email..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
    />

    <select
        value={selectedRole}
        onChange={(e) => setSelectedRole(e.target.value)}
    >
        <option value="All">All Roles</option>
        <option value="candidate">Candidate</option>
        <option value="recruiter">Recruiter</option>
        <option value="interviewer">Interviewer</option>
        <option value="admin">Admin</option>
    </select>
</div>

            {error && <p style={{ color: "red" }}>{error}</p>}

            <table border="1" cellPadding="12">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>
                    {filteredUsers.length === 0 && (
    <tr>
        <td colSpan="5">No users found.</td>
    </tr>
)}
                    {filteredUsers.map((user) => (
                        <tr key={user._id}>
                            <td>{user.name}</td>
                            <td>{user.email}</td>
                            <td>{user.role}</td>
                            <button
    onClick={() => setSelectedUser(user)}
    className="view-btn"
>
    View Details
</button>
                            <td>
                                {user.isActive ? "Active" : "Inactive"}
                            </td>

                            <td>
                                <button
                                    onClick={() => handleStatusChange(user)}
                                    disabled={
                                        user.role === "admin" ||
                                        updatingId === user._id
                                    }
                                >
                                   {user.role === "admin"
    ? "Protected"
    : updatingId === user._id
        ? "Updating..."
        : user.isActive
            ? "Deactivate"
            : "Activate"}
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
          {selectedUser && (
    <div className="user-modal-overlay">
        <div className="user-modal">
            <h2>User Details</h2>

            <p><strong>Name:</strong> {selectedUser.name}</p>
            <p><strong>Email:</strong> {selectedUser.email}</p>
            <p><strong>Role:</strong> {selectedUser.role}</p>
            <p>
                <strong>Status:</strong>{" "}
                {selectedUser.isActive ? "Active" : "Inactive"}
            </p>
            <p>
                <strong>Registration Date:</strong>{" "}
                {selectedUser.createdAt
                    ? new Date(selectedUser.createdAt).toLocaleDateString()
                    : "Not available"}
            </p>

            <button onClick={() => setSelectedUser(null)}>
                Close
            </button>
        </div>
    </div>
)}  
        </div>
    );
}

export default UsersManagement;