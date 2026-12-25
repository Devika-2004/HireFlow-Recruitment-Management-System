import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {
  BriefcaseBusiness,
  LayoutDashboard,
  FileText,
  CalendarDays,
  LogOut,
  Users,
  PlusCircle,
  IndianRupee,
  CheckCircle,
  Clock,
  XCircle,
} from "lucide-react";
import "../RecruiterDashboard.css";
import "./RecruiterOffers.css";

function RecruiterOffers() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");

  const [offers, setOffers] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const initialFormData = {
    applicationId: "",
    salary: "",
    joiningDate: "",
    offerLetter: "",
    notes: "",
  };

  const [formData, setFormData] = useState(initialFormData);

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  // Fetch offers and shortlisted applications
  const fetchData = async () => {
    try {
      const [offersResponse, applicationsResponse] = await Promise.all([
        axios.get("http://localhost:5000/api/offers/recruiter", {
          headers,
        }),
        axios.get("http://localhost:5000/api/applications", {
          headers,
        }),
      ]);

      setOffers(offersResponse.data.offers || []);

      const shortlisted = (
        applicationsResponse.data.applications || []
      ).filter((application) => application.status === "Shortlisted");

      setApplications(shortlisted);
    } catch (error) {
      console.error("Fetch Offers Error:", error);
      toast.error("Unable to fetch offer details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle form changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Create offer
  const handleCreateOffer = async (e) => {
    e.preventDefault();

    if (!formData.applicationId) {
      toast.error("Please select a candidate");
      return;
    }

    if (Number(formData.salary) <= 0) {
      toast.error("Please enter a valid salary");
      return;
    }

    if (new Date(formData.joiningDate) <= new Date()) {
      toast.error("Joining date must be in the future");
      return;
    }

    try {
      setSubmitting(true);

      await axios.post(
        "http://localhost:5000/api/offers",
        {
          ...formData,
          salary: Number(formData.salary),
        },
        { headers }
      );

      toast.success("Offer created successfully!");

      setFormData(initialFormData);
      setShowForm(false);
      fetchData();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to create offer"
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  // Status badge
  const getStatusClass = (status) => {
    switch (status) {
      case "Accepted":
        return "offer-status accepted";
      case "Rejected":
        return "offer-status rejected";
      case "Withdrawn":
        return "offer-status withdrawn";
      default:
        return "offer-status pending";
    }
  };

  return (
    <div className="recruiter-dashboard">
      <aside className="recruiter-sidebar">
        <h2>
          <BriefcaseBusiness /> HireFlow
        </h2>

        <p className="recruiter-menu-title">MENU</p>

        <div
          className="recruiter-menu-item"
          onClick={() => navigate("/recruiter-dashboard")}
        >
          <LayoutDashboard size={19} /> Dashboard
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

        <div className="recruiter-menu-item active">
          <Users size={19} /> Offers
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
            <h1>Offer Management</h1>
            <p>Create and manage candidate job offers.</p>
          </div>

          <div className="recruiter-user">
            <Users size={25} />
            <span>{user.name || "Recruiter"}</span>
          </div>
        </header>

        {/* Welcome Section */}
        <section className="recruiter-welcome">
          <div>
            <h2>Manage Job Offers 👋</h2>
            <p>Send offers to shortlisted candidates.</p>

            <button
  type="button"
  onClick={() => {
    setShowForm(true);
  }}
>
  <PlusCircle size={18} /> Create New Offer
</button>
          </div>

          <BriefcaseBusiness size={90} />
        </section>

        {/* Offer Statistics */}
        <section className="recruiter-stats">
          <div className="recruiter-stat-card">
            <FileText />
            <p>Total Offers</p>
            <h2>{offers.length}</h2>
          </div>

          <div className="recruiter-stat-card">
            <Clock />
            <p>Pending</p>
            <h2>
              {offers.filter((offer) => offer.status === "Pending").length}
            </h2>
          </div>

          <div className="recruiter-stat-card">
            <CheckCircle />
            <p>Accepted</p>
            <h2>
              {offers.filter((offer) => offer.status === "Accepted").length}
            </h2>
          </div>

          <div className="recruiter-stat-card">
            <XCircle />
            <p>Rejected</p>
            <h2>
              {offers.filter((offer) => offer.status === "Rejected").length}
            </h2>
          </div>
        </section>

        {/* Create Offer Form */}
        {showForm && (
          <section className="recruiter-form-section offer-form-section">
            <div className="recruiter-section-heading">
              <h2>Create Job Offer</h2>

              <button
                type="button"
                onClick={() => setShowForm(false)}
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleCreateOffer}
              className="recruiter-job-form"
            >
              <label>Select Shortlisted Candidate</label>

              <select
                name="applicationId"
                value={formData.applicationId}
                onChange={handleChange}
                required
              >
                <option value="">Select Candidate</option>

                {applications.map((application) => (
                  <option
                    key={application._id}
                    value={application._id}
                  >
                    {application.candidate?.name || "Candidate"} -{" "}
                    {application.job?.title || "Job"}
                  </option>
                ))}
              </select>

              {applications.length === 0 && (
                <p className="offer-helper-text">
                  No shortlisted applications available.
                </p>
              )}

              <label>Annual Salary (₹)</label>

              <input
                type="number"
                name="salary"
                placeholder="Enter annual salary"
                min="1"
                value={formData.salary}
                onChange={handleChange}
                required
              />

              <label>Joining Date</label>

              <input
                type="date"
                name="joiningDate"
                min={new Date().toISOString().split("T")[0]}
                value={formData.joiningDate}
                onChange={handleChange}
                required
              />

              <label>Offer Letter URL</label>

              <input
                type="url"
                name="offerLetter"
                placeholder="Enter offer letter URL (optional)"
                value={formData.offerLetter}
                onChange={handleChange}
              />

              <label>Additional Notes</label>

              <textarea
                name="notes"
                placeholder="Enter additional offer details"
                rows="4"
                value={formData.notes}
                onChange={handleChange}
              />

              <button
                type="submit"
                disabled={submitting || applications.length === 0}
              >
                {submitting ? "Creating Offer..." : "Create Offer"}
              </button>
            </form>
          </section>
        )}

        {/* Offers List */}
        <section className="recruiter-jobs-section">
          <div className="recruiter-section-heading">
            <div>
              <h2>All Job Offers</h2>
              <p>Track the status of your candidate offers.</p>
            </div>

            <button onClick={fetchData}>Refresh</button>
          </div>

          {loading ? (
            <p className="recruiter-empty">Loading offers...</p>
          ) : offers.length === 0 ? (
            <p className="recruiter-empty">
              No offers created yet.
            </p>
          ) : (
            <div className="recruiter-jobs-grid">
              {offers.map((offer) => (
                <div className="recruiter-job-card offer-card" key={offer._id}>
                  <div className="recruiter-job-icon">
                    <BriefcaseBusiness />
                  </div>

                  <h3>{offer.job?.title || "Job Position"}</h3>

                  <p>
                    Candidate: {offer.candidate?.name || "N/A"}
                  </p>

                  <div className="recruiter-job-info">
                    <span>
                      <IndianRupee size={15} />
                      {Number(offer.salary).toLocaleString("en-IN")}
                    </span>

                    <span>
                      <CalendarDays size={15} />
                      {new Date(offer.joiningDate).toLocaleDateString("en-IN")}
                    </span>
                  </div>

                  <div className="offer-card-footer">
                    <span className={getStatusClass(offer.status)}>
                      {offer.status}
                    </span>
                  </div>

                  {offer.notes && (
                    <p className="offer-notes">{offer.notes}</p>
                  )}

                  {offer.responseDate && (
                    <p className="offer-response-date">
                      Responded on:{" "}
                      {new Date(offer.responseDate).toLocaleDateString("en-IN")}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default RecruiterOffers;