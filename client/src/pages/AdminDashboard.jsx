import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Users,
    BriefcaseBusiness,
    FileText,
    CalendarCheck,
    LogOut,
    UserCog,
    CheckCircle,
    Clock
} from "lucide-react";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    LabelList
} from "recharts";

import "./AdminDashboard.css";

function AdminDashboard() {
    const navigate = useNavigate();

    const [stats, setStats] = useState({
        totalUsers: 0,
        totalCandidates: 0,
        totalRecruiters: 0,
        totalInterviewers: 0,
        totalJobs: 0,
        totalApplications: 0,
        totalInterviews: 0,
        totalAssessments: 0,
        passedAssessments: 0,
        failedAssessments: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Recent Activity States
    const [activities, setActivities] = useState([]);
    const [activityLoading, setActivityLoading] = useState(true);

    // Fetch Admin Statistics
    useEffect(() => {
        const fetchAdminStats = async () => {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    navigate("/");
                    return;
                }

                const response = await fetch(
                    "http://localhost:5000/api/admin/stats",
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(data.message || "Failed to fetch statistics");
                }

                setStats({
                    totalUsers: data.stats.totalUsers,
                    totalCandidates: data.stats.totalCandidates,
                    totalRecruiters: data.stats.totalRecruiters,
                    totalInterviewers: data.stats.totalInterviewers,
                    totalJobs: data.stats.totalJobs,
                    totalApplications: data.stats.totalApplications,
                    totalInterviews: data.stats.totalInterviews,
                    totalAssessments: data.stats.totalAssessments || 0,
                    passedAssessments: data.stats.passedAssessments || 0,
                    failedAssessments: data.stats.failedAssessments || 0
                });

            } catch (err) {
                console.error("Admin Stats Error:", err);
                setError(err.message || "Something went wrong.");
            } finally {
                setLoading(false);
            }
        };

        fetchAdminStats();
    }, [navigate]);

    // Fetch Recent Activities
    useEffect(() => {
        const fetchRecentActivities = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await fetch(
                    "http://localhost:5000/api/admin/recent-activities",
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(data.message || "Failed to fetch activities");
                }

                setActivities(data.activities || []);

            } catch (err) {
                console.error("Recent Activities Error:", err);
            } finally {
                setActivityLoading(false);
            }
        };

        fetchRecentActivities();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
    };

    const userChartData = [
        { name: "Candidates", value: stats.totalCandidates },
        { name: "Recruiters", value: stats.totalRecruiters },
        { name: "Interviewers", value: stats.totalInterviewers }
    ];

    const statCards = [
        {
            title: "Total Users",
            value: stats.totalUsers,
            icon: Users
        },
        {
            title: "Total Jobs",
            value: stats.totalJobs,
            icon: BriefcaseBusiness
        },
        {
            title: "Total Applications",
            value: stats.totalApplications,
            icon: FileText
        },
        {
            title: "Total Interviews",
            value: stats.totalInterviews,
            icon: CalendarCheck
        },
        {
            title: "Total Assessments",
            value: stats.totalAssessments,
            icon: FileText
        },
        {
            title: "Passed Assessments",
            value: stats.passedAssessments,
            icon: CheckCircle
        },
        {
            title: "Failed Assessments",
            value: stats.failedAssessments,
            icon: Clock
        }
    ];

    const quickOverviewCards = [
        {
            title: "Total Candidates",
            value: stats.totalCandidates,
            icon: Users,
            color: "#6366f1"
        },
        {
            title: "Total Recruiters",
            value: stats.totalRecruiters,
            icon: UserCog,
            color: "#10b981"
        },
        {
            title: "Total Interviewers",
            value: stats.totalInterviewers,
            icon: CalendarCheck,
            color: "#f59e0b"
        }
    ];

    return (
        <div className="admin-dashboard">

            <div className="admin-header">
                <div>
                    <h1>Admin Dashboard</h1>
                    <p>Welcome to HireFlow Administration Panel</p>
                </div>

                <button className="admin-logout" onClick={handleLogout}>
                    <LogOut size={17} />
                    Logout
                </button>
            </div>

            <div className="admin-actions">
                <button
                    className="manage-users-btn"
                    onClick={() => navigate("/admin/users")}
                >
                    <UserCog size={18} />
                    Manage Users
                </button>

                <button
                    className="manage-users-btn"
                    onClick={() => navigate("/admin/assessments")}
                >
                    <FileText size={18} />
                    Manage Assessments
                </button>
            </div>

            {error && (
                <p className="admin-error">{error}</p>
            )}

            {/* Main Statistics */}
            <div className="admin-stats">
                {statCards.map((item, index) => {
                    const Icon = item.icon;

                    return (
                        <div className="admin-stat-card" key={index}>
                            <div className="admin-icon">
                                <Icon size={23} />
                            </div>

                            <h3>{item.title}</h3>

                            <h2>
                                {loading ? "Loading..." : item.value}
                            </h2>
                        </div>
                    );
                })}
            </div>

            {/* Quick Overview */}
            <div className="quick-overview">
                <h2>Quick Overview</h2>

                <div className="quick-overview-grid">
                    {quickOverviewCards.map((item, index) => {
                        const Icon = item.icon;

                        return (
                            <div className="quick-card" key={index}>
                                <div
                                    className="quick-card-icon"
                                    style={{
                                        background: `${item.color}18`,
                                        color: item.color
                                    }}
                                >
                                    <Icon size={24} />
                                </div>

                                <div>
                                    <h3>{item.title}</h3>
                                    <h2>{loading ? "..." : item.value}</h2>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* User Distribution Chart */}
            <div className="admin-chart-section">
                <h2>User Distribution</h2>

                <div className="admin-chart">
                    <ResponsiveContainer width="100%" height={350}>
                        <BarChart
                            data={userChartData}
                            margin={{
                                top: 20,
                                right: 30,
                                left: 10,
                                bottom: 10
                            }}
                        >
                            <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                            />

                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                            />

                            <YAxis
                                allowDecimals={false}
                                axisLine={false}
                                tickLine={false}
                            />

                            <Tooltip
                                contentStyle={{
                                    backgroundColor: "#ffffff",
                                    border: "1px solid #e2e8f0",
                                    borderRadius: "10px",
                                    boxShadow: "0 4px 12px rgba(0,0,0,0.08)"
                                }}
                                cursor={{
                                    fill: "rgba(99, 102, 241, 0.08)"
                                }}
                            />

                            <Bar
                                dataKey="value"
                                name="Total Users"
                                fill="#6366f1"
                                radius={[8, 8, 0, 0]}
                                barSize={65}
                            >
                                <LabelList
                                    dataKey="value"
                                    position="top"
                                />
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Recent Activity */}
            <div className="recent-activity-section">
                <h2>Recent Activity</h2>

                {activityLoading ? (
                    <p>Loading activities...</p>
                ) : activities.length === 0 ? (
                    <p>No recent activities found.</p>
                ) : (
                    <div className="activity-list">
                        {activities.map((activity, index) => (
                            <div className="activity-item" key={index}>
                                <div className={`activity-icon ${activity.type}`}>
                                    {activity.type === "user" && <Users size={20} />}
                                    {activity.type === "job" && <BriefcaseBusiness size={20} />}
                                    {activity.type === "application" && <FileText size={20} />}
                                    {activity.type === "interview" && <CalendarCheck size={20} />}
                                </div>

                                <div className="activity-details">
                                    <p>{activity.description}</p>
                                    <span>
                                        {new Date(activity.date).toLocaleString("en-IN")}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

        </div>
    );
}

export default AdminDashboard;