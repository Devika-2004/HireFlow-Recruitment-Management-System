import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    Users,
    BriefcaseBusiness,
    FileText,
    CalendarCheck,
    Activity,
    LogOut
} from "lucide-react";

import "./AdminLayout.css";

function AdminLayout() {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
    };

    const menuItems = [
        {
            title: "Dashboard",
            path: "/admin/dashboard",
            icon: LayoutDashboard
        },
        {
            title: "Manage Users",
            path: "/admin/users",
            icon: Users
        },
        {
            title: "Manage Jobs",
            path: "/admin/jobs",
            icon: BriefcaseBusiness
        },
        {
            title: "Applications",
            path: "/admin/applications",
            icon: FileText
        },
        {
            title: "Interviews",
            path: "/admin/interviews",
            icon: CalendarCheck
        },
        {
            title: "Recent Activity",
            path: "/admin/activity",
            icon: Activity
        }
    ];

    return (
        <div className="admin-layout">

            <aside className="admin-sidebar">

                <div className="admin-brand">
                    <BriefcaseBusiness size={27} />
                    <span>HireFlow</span>
                </div>

                <div className="admin-profile">
                    <div className="admin-avatar">A</div>
                    <div>
                        <h3>Administrator</h3>
                        <p>System Admin</p>
                    </div>
                </div>

                <p className="sidebar-heading">MAIN MENU</p>

                <nav className="admin-nav">
                    {menuItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                className={({ isActive }) =>
                                    `admin-nav-link ${isActive ? "active" : ""}`
                                }
                            >
                                <Icon size={19} />
                                <span>{item.title}</span>
                            </NavLink>
                        );
                    })}
                </nav>

                <button
                    className="admin-logout"
                    onClick={handleLogout}
                >
                    <LogOut size={19} />
                    <span>Logout</span>
                </button>

            </aside>

            <main className="admin-main">
                <Outlet />
            </main>

        </div>
    );
}

export default AdminLayout;