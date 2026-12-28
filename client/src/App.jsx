import { useState } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  Navigate,
  Link
} from "react-router-dom";

import BrowseJobs from "./pages/BrowseJobs";
import MyApplications from "./pages/MyApplications";
import CandidateInterviews from "./pages/CandidateInterviews";

import {
  BriefcaseBusiness,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Users,
  UserCheck,
  Building2
} from "lucide-react";

import CandidateDashboard from "./pages/CandidateDashboard";
import CandidateProfile from "./pages/CandidateProfile";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import RecruiterApplications from "./pages/RecruiterApplications";
import RecruiterInterviews from "./pages/RecruiterInterviews";
import InterviewerDashboard from "./pages/InterviewerDashboard";
import MyInterviews from "./pages/MyInterviews";

import AdminDashboard from "./pages/AdminDashboard";
import UsersManagement from "./pages/UsersManagement";
import AdminLayout from "./components/AdminLayout";
import AdminJobs from "./pages/AdminJobs";
import AdminApplications from "./pages/AdminApplications";
import AdminInterviews from "./pages/AdminInterviews";
import RecentActivity from "./pages/RecentActivity";
import AdminAssessments from "./pages/AdminAssessments";

import RecruiterOffers from "./pages/recruiter/RecruiterOffers";
import CandidateOffers from "./pages/CandidateOffers";
import RecruiterOnboarding from "./pages/recruiter/RecruiterOnboarding";
import CandidatePreOnboarding from "./pages/CandidatePreOnboarding";
import CandidateAssessmentTest from "./pages/CandidateAssessmentTest";

import "react-toastify/dist/ReactToastify.css";
import "./App.css";

// ================= PROTECTED ROUTE =================

function ProtectedRoute({ allowedRoles, children }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!token || !user) {
    return <Navigate to="/" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
// ================= LOGIN PAGE =================

function LoginPage() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("candidate");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const roles = [
    { value: "candidate", label: "Candidate", icon: Users },
    { value: "recruiter", label: "Recruiter", icon: Building2 },
    { value: "interviewer", label: "Interviewer", icon: UserCheck },
    { value: "admin", label: "Admin", icon: BriefcaseBusiness },
  ];

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const response = await axios.post(
        "http://localhost:5000/api/auth/login",
        { email, password }
      );

      const { token, user } = response.data;

      if (user.role !== role) {
        toast.error(`This account does not belong to the ${role} role.`);
        return;
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      toast.success("Login successful!");

      if (user.role === "candidate") {
        navigate("/candidate-dashboard");
      } else if (user.role === "recruiter") {
        navigate("/recruiter-dashboard");
      } else if (user.role === "interviewer") {
        navigate("/interviewer-dashboard");
      } else if (user.role === "admin") {
        navigate("/admin/dashboard");
      }

    } catch (error) {
      toast.error(
        error.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <ToastContainer position="top-right" />

      <div className="login-container">

        <div className="login-left">

          <div className="brand">
            <div className="brand-icon">
              <BriefcaseBusiness size={25} />
            </div>
            <span>HireFlow</span>
          </div>

          <div className="welcome-content">

            <span className="welcome-tag">
              RECRUITMENT MANAGEMENT SYSTEM
            </span>

            <h1>
              Find the right talent.<br />
              Build the future.
            </h1>

            <p>
              A smarter way to connect talented people with
              opportunities and simplify the recruitment process.
            </p>

            <div className="feature-list">
              <div>
                <Users size={20} />
                Smart Candidate Management
              </div>

              <div>
                <BriefcaseBusiness size={20} />
                Simplified Job Management
              </div>

              <div>
                <UserCheck size={20} />
                Seamless Interview Scheduling
              </div>
            </div>

          </div>

          <p className="left-footer">
            © 2026 HireFlow. All rights reserved.
          </p>

        </div>

        <div className="login-right">

          <div className="login-form">

            <div className="mobile-brand">
              <BriefcaseBusiness size={25} />
              HireFlow
            </div>

            <span className="form-tag">
              WELCOME BACK
            </span>

            <h2>Sign in to your account</h2>

            <p className="form-description">
              Enter your details to access your dashboard.
            </p>

            <form onSubmit={handleLogin}>

              <label>Select your role</label>

              <div className="role-options">

                {roles.map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      type="button"
                      key={item.value}
                      className={`role-option ${
                        role === item.value ? "active" : ""
                      }`}
                      onClick={() => setRole(item.value)}
                    >
                      <Icon size={18} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}

              </div>

              <label>Email Address</label>

              <div className="input-box">
                <Mail size={19} />

                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <label>Password</label>

              <div className="input-box">
                <Lock size={19} />

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />
                  }
                </button>
              </div>

              <div className="form-options">

                <label className="remember">
                  <input type="checkbox" />
                  Remember me
                </label>

                <a href="#">Forgot password?</a>

              </div>

              <button
                type="submit"
                className="login-button"
                disabled={loading}
              >
                {loading ? "Signing In..." : "Sign In"}
              </button>

            </form>

            <p className="register-text">
              Don't have an account?{" "}
              <Link to="/register">Create account</Link>
            </p>

          </div>

        </div>

      </div>
    </div>
  );
}


// ================= REGISTER PAGE =================

function RegisterPage() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    try {
      setLoading(true);

      await axios.post(
        "http://localhost:5000/api/auth/register",
        {
          name,
          email,
          password
        }
      );

      toast.success("Account created successfully!");

      setTimeout(() => {
        navigate("/");
      }, 1500);

    } catch (error) {
      toast.error(
        error.response?.data?.message || "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <ToastContainer position="top-right" />

      <div className="login-container">

        <div className="login-left">

          <div className="brand">
            <div className="brand-icon">
              <BriefcaseBusiness size={25} />
            </div>
            <span>HireFlow</span>
          </div>

          <div className="welcome-content">

            <span className="welcome-tag">
              JOIN HIRE FLOW
            </span>

            <h1>
              Start your career.<br />
              Find your opportunity.
            </h1>

            <p>
              Create your candidate account and explore
              exciting career opportunities.
            </p>

          </div>

          <p className="left-footer">
            © 2026 HireFlow. All rights reserved.
          </p>

        </div>

        <div className="login-right">

          <div className="login-form">

            <div className="mobile-brand">
              <BriefcaseBusiness size={25} />
              HireFlow
            </div>

            <span className="form-tag">
              CREATE ACCOUNT
            </span>

            <h2>Join HireFlow</h2>

            <p className="form-description">
              Enter your details to create your candidate account.
            </p>

            <form onSubmit={handleRegister}>

              <label>Full Name</label>

              <div className="input-box">
                <Users size={19} />

                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <label>Email Address</label>

              <div className="input-box">
                <Mail size={19} />

                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <label>Password</label>

              <div className="input-box">
                <Lock size={19} />

                <input
                  type="password"
                  placeholder="Minimum 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  required
                />
              </div>

              <label>Confirm Password</label>

              <div className="input-box">
                <Lock size={19} />

                <input
                  type="password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) =>
                    setConfirmPassword(e.target.value)
                  }
                  required
                />
              </div>

              <button
                type="submit"
                className="login-button"
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Create Account"}
              </button>

            </form>

            <p className="register-text">
              Already have an account?{" "}
              <Link to="/">Sign In</Link>
            </p>

          </div>

        </div>

      </div>
    </div>
  );
}


// ================= MAIN APP =================

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Candidate Routes */}
        <Route
          path="/candidate-dashboard"
          element={
            <ProtectedRoute allowedRoles={["candidate"]}>
              <CandidateDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/browse-jobs"
          element={
            <ProtectedRoute allowedRoles={["candidate"]}>
              <BrowseJobs />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-applications"
          element={
            <ProtectedRoute allowedRoles={["candidate"]}>
              <MyApplications />
            </ProtectedRoute>
          }
        />

        <Route
          path="/candidate-interviews"
          element={
            <ProtectedRoute allowedRoles={["candidate"]}>
              <CandidateInterviews />
            </ProtectedRoute>
          }
        />

        <Route
          path="/candidate-profile"
          element={
            <ProtectedRoute allowedRoles={["candidate"]}>
              <CandidateProfile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/candidate-offers"
          element={
            <ProtectedRoute allowedRoles={["candidate"]}>
              <CandidateOffers />
            </ProtectedRoute>
          }
        />

        <Route
          path="/candidate-onboarding"
          element={
            <ProtectedRoute allowedRoles={["candidate"]}>
              <CandidatePreOnboarding />
            </ProtectedRoute>
          }
        />

        <Route
          path="/candidate-assessment/:id"
          element={
            <ProtectedRoute allowedRoles={["candidate"]}>
              <CandidateAssessmentTest />
            </ProtectedRoute>
          }
        />

        {/* Recruiter Routes */}
        <Route
          path="/recruiter-dashboard"
          element={
            <ProtectedRoute allowedRoles={["recruiter"]}>
              <RecruiterDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/recruiter-applications"
          element={
            <ProtectedRoute allowedRoles={["recruiter"]}>
              <RecruiterApplications />
            </ProtectedRoute>
          }
        />

        <Route
          path="/recruiter-interviews"
          element={
            <ProtectedRoute allowedRoles={["recruiter"]}>
              <RecruiterInterviews />
            </ProtectedRoute>
          }
        />

        <Route
          path="/recruiter-offers"
          element={
            <ProtectedRoute allowedRoles={["recruiter"]}>
              <RecruiterOffers />
            </ProtectedRoute>
          }
        />

        <Route
          path="/recruiter-onboarding"
          element={
            <ProtectedRoute allowedRoles={["recruiter"]}>
              <RecruiterOnboarding />
            </ProtectedRoute>
          }
        />

        {/* Interviewer Routes */}
        <Route
          path="/interviewer-dashboard"
          element={
            <ProtectedRoute allowedRoles={["interviewer"]}>
              <InterviewerDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-interviews"
          element={
            <ProtectedRoute allowedRoles={["interviewer"]}>
              <MyInterviews />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

          <Route
            path="dashboard"
            element={<AdminDashboard />}
          />

          <Route
            path="users"
            element={<UsersManagement />}
          />

          <Route
            path="jobs"
            element={<AdminJobs />}
          />

          <Route
            path="applications"
            element={<AdminApplications />}
          />

          <Route
            path="interviews"
            element={<AdminInterviews />}
          />

          <Route
            path="activity"
            element={<RecentActivity />}
          />

          <Route
            path="assessments"
            element={<AdminAssessments />}
          />

          <Route
            path="recruiter-offers"
            element={<RecruiterOffers />}
          />

          <Route
            path="candidate-offers"
            element={<CandidateOffers />}
          />

          <Route
            path="recruiter-onboarding"
            element={<RecruiterOnboarding />}
          />

          <Route
            path="candidate-onboarding"
            element={<CandidatePreOnboarding />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;