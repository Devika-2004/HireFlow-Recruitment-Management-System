import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {
  BriefcaseBusiness,
  FileText,
  Clock,
  CheckCircle,
  UserCircle,
  LogOut,
  CalendarDays,
  IndianRupee,
  Handshake,
} from "lucide-react";
import "./CandidateDashboard.css";
import "./CandidateOffers.css";

function CandidateOffers() {
  const navigate = useNavigate();

  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [respondingId, setRespondingId] = useState(null);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const fetchOffers = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "http://localhost:5000/api/offers/candidate",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setOffers(response.data.offers || []);
    } catch (error) {
      console.error("Error fetching offers:", error);
      toast.error(
        error.response?.data?.message || "Unable to load offers"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  const handleResponse = async (offerId, status) => {
    const action = status === "Accepted" ? "accept" : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this offer?`
    );

    if (!confirmed) return;

    try {
      setRespondingId(offerId);

      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/offers/${offerId}/respond`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success(`Offer ${action}ed successfully!`);
      await fetchOffers();
    } catch (error) {
      console.error("Error responding to offer:", error);
      toast.error(
        error.response?.data?.message || "Unable to update offer"
      );
    } finally {
      setRespondingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const acceptedOffers = offers.filter(
    (offer) => offer.status === "Accepted"
  ).length;

  const pendingOffers = offers.filter(
    (offer) => offer.status === "Pending"
  ).length;

  const rejectedOffers = offers.filter(
    (offer) => offer.status === "Rejected"
  ).length;

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2>
          <BriefcaseBusiness /> HireFlow
        </h2>

        <p className="menu-title">MENU</p>

        <div
          className="menu-item"
          onClick={() => navigate("/candidate-dashboard")}
        >
          <BriefcaseBusiness size={19} />
          Dashboard
        </div>

        <div
          className="menu-item"
          onClick={() => navigate("/browse-jobs")}
        >
          <BriefcaseBusiness size={19} />
          Browse Jobs
        </div>

        <div
          className="menu-item"
          onClick={() => navigate("/my-applications")}
        >
          <FileText size={19} />
          My Applications
        </div>

        <div
          className="menu-item active"
          onClick={() => navigate("/candidate-offers")}
        >
          <Handshake size={19} />
          My Offers
        </div>

        <div
          className="menu-item"
          onClick={() => navigate("/candidate-profile")}
        >
          <UserCircle size={19} />
          My Profile
        </div>

        <div className="sidebar-footer">
          <button onClick={handleLogout}>
            <LogOut size={17} /> Logout
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h2>My Offers</h2>
            <p>View and manage your job offers.</p>
          </div>

          <UserCircle
            size={32}
            onClick={() => navigate("/candidate-profile")}
            style={{ cursor: "pointer" }}
          />
        </header>

        <section className="candidate-offer-welcome">
          <div>
            <h1>Hello, {user.name || "Candidate"}! 👋</h1>
            <p>
              Your career journey is moving forward. Check your job offers
              below.
            </p>
          </div>
          <Handshake size={75} />
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon purple">
              <FileText />
            </div>
            <p>Total Offers</p>
            <h2>{loading ? "..." : offers.length}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <Clock />
            </div>
            <p>Pending Offers</p>
            <h2>{loading ? "..." : pendingOffers}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <CheckCircle />
            </div>
            <p>Accepted Offers</p>
            <h2>{loading ? "..." : acceptedOffers}</h2>
          </div>
        </section>

        <section className="candidate-offers-section">
          <div className="section-heading">
            <div>
              <h2>Received Offers</h2>
              <p>Review your offers and submit your response.</p>
            </div>
          </div>

          {loading ? (
            <div className="empty-state">
              <p>Loading offers...</p>
            </div>
          ) : offers.length === 0 ? (
            <div className="empty-state">
              <Handshake size={45} />
              <h3>No offers received yet</h3>
              <p>
                When a recruiter sends you an offer, it will appear here.
              </p>
            </div>
          ) : (
            <div className="candidate-offers-grid">
              {offers.map((offer) => (
                <div className="candidate-offer-card" key={offer._id}>
                  <div className="candidate-offer-card-header">
                    <div className="application-job-icon">
                      <BriefcaseBusiness size={24} />
                    </div>

                    <span
                      className={`application-status ${offer.status?.toLowerCase()}`}
                    >
                      {offer.status}
                    </span>
                  </div>

                  <div className="candidate-offer-details">
                    <h3>{offer.job?.title || "Job Title"}</h3>

                    <p>
                      {offer.job?.department || "Department not specified"}
                    </p>

                    <div>
                      <IndianRupee size={16} />
                      Salary: ₹{Number(offer.salary).toLocaleString("en-IN")}
                    </div>

                    <div>
                      <CalendarDays size={16} />
                      Joining Date:{" "}
                      {new Date(offer.joiningDate).toLocaleDateString("en-IN")}
                    </div>

                    <div>
                      <UserCircle size={16} />
                      Recruiter: {offer.recruiter?.name || "Recruiter"}
                    </div>

                    {offer.notes && (
                      <div className="candidate-offer-notes">
                        <strong>Additional Notes:</strong>
                        <p>{offer.notes}</p>
                      </div>
                    )}

                    {offer.offerLetter && (
                      <a
                        href={offer.offerLetter}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="offer-letter-link"
                      >
                        <FileText size={17} />
                        View Offer Letter
                      </a>
                    )}

                    {offer.responseDate && (
                      <p className="candidate-response-date">
                        Response Date:{" "}
                        {new Date(offer.responseDate).toLocaleDateString(
                          "en-IN"
                        )}
                      </p>
                    )}
                  </div>

                  {offer.status === "Pending" && (
                    <div className="candidate-offer-actions">
                      <button
                        className="accept-offer-btn"
                        disabled={respondingId === offer._id}
                        onClick={() =>
                          handleResponse(offer._id, "Accepted")
                        }
                      >
                        {respondingId === offer._id
                          ? "Please wait..."
                          : "Accept Offer"}
                      </button>

                      <button
                        className="reject-offer-btn"
                        disabled={respondingId === offer._id}
                        onClick={() =>
                          handleResponse(offer._id, "Rejected")
                        }
                      >
                        Reject Offer
                      </button>
                    </div>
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

export default CandidateOffers;