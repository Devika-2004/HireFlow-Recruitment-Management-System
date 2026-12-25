import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

import {
  BriefcaseBusiness,
  LayoutDashboard,
  FileText,
  CalendarDays,
  Handshake,
  ClipboardCheck,
  LogOut,
  UserCircle,
  IndianRupee,
  ExternalLink,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";

import "../RecruiterDashboard.css";
import "./RecruiterOnboarding.css";

function RecruiterOnboarding() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [offers, setOffers] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creatingId, setCreatingId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const fetchData = async () => {
    try {
      const [offersResponse, onboardingResponse] = await Promise.all([
        axios.get("http://localhost:5000/api/offers/recruiter", {
          headers,
        }),
        axios.get("http://localhost:5000/api/pre-onboarding/recruiter", {
          headers,
        }),
      ]);

      setOffers(offersResponse.data.offers || []);
      setRecords(onboardingResponse.data.records || []);
    } catch (error) {
      console.error("Error fetching onboarding data:", error);
      toast.error(
        error.response?.data?.message ||
          "Unable to load onboarding data"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateOnboarding = async (offerId) => {
    const confirmed = window.confirm(
      "Start pre-onboarding for this candidate?"
    );

    if (!confirmed) return;

    try {
      setCreatingId(offerId);

      await axios.post(
        "http://localhost:5000/api/pre-onboarding",
        { offerId },
        { headers }
      );

      toast.success("Pre-onboarding started successfully!");
      await fetchData();
    } catch (error) {
      console.error("Error creating onboarding:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to start pre-onboarding"
      );
    } finally {
      setCreatingId(null);
    }
  };

  const handleDocumentStatus = async (
    recordId,
    documentId,
    status
  ) => {
    const confirmed = window.confirm(
      `Are you sure you want to mark this document as ${status}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(documentId);

      await axios.put(
        `http://localhost:5000/api/pre-onboarding/${recordId}/document`,
        {
          documentId,
          status,
        },
        { headers }
      );

      toast.success(`Document marked as ${status}!`);

      await fetchData();
    } catch (error) {
      console.error("Error updating document:", error);
      toast.error(
        error.response?.data?.message ||
          "Unable to update document status"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const acceptedOffers = offers.filter(
    (offer) => offer.status === "Accepted"
  );

  const getOnboardingRecord = (offerId) =>
    records.find(
      (record) =>
        record.offer?._id === offerId ||
        record.offer === offerId
    );

  const completedCount = records.filter(
    (record) => record.onboardingStatus === "Completed"
  ).length;

  const inProgressCount = records.filter(
    (record) => record.onboardingStatus === "In Progress"
  ).length;

  const totalDocuments = records.reduce(
    (total, record) => total + (record.documents?.length || 0),
    0
  );

  const verifiedDocuments = records.reduce(
    (total, record) =>
      total +
      (record.documents?.filter(
        (doc) => doc.status === "Verified"
      ).length || 0),
    0
  );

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

        <div
          className="recruiter-menu-item"
          onClick={() => navigate("/recruiter-offers")}
        >
          <Handshake size={19} /> Offers
        </div>

        <div className="recruiter-menu-item active">
          <ClipboardCheck size={19} /> Pre-Onboarding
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
            <h1>Pre-Onboarding Management</h1>
            <p>Manage candidate joining and document verification.</p>
          </div>

          <div className="recruiter-user">
            <UserCircle size={25} />
            <span>{user.name || "Recruiter"}</span>
          </div>
        </header>

        <section className="recruiter-welcome onboarding-welcome">
          <div>
            <h2>Pre-Onboarding Dashboard 👋</h2>
            <p>
              Prepare selected candidates for a smooth joining process.
            </p>
          </div>

          <ClipboardCheck size={85} />
        </section>

        <section className="recruiter-stats">
          <div className="recruiter-stat-card">
            <Handshake />
            <p>Accepted Offers</p>
            <h2>{loading ? "..." : acceptedOffers.length}</h2>
          </div>

          <div className="recruiter-stat-card">
            <CalendarDays />
            <p>Onboarding In Progress</p>
            <h2>{loading ? "..." : inProgressCount}</h2>
          </div>

          <div className="recruiter-stat-card">
            <ClipboardCheck />
            <p>Completed Onboarding</p>
            <h2>{loading ? "..." : completedCount}</h2>
          </div>

          <div className="recruiter-stat-card">
            <CheckCircle />
            <p>Verified Documents</p>
            <h2>
              {loading
                ? "..."
                : `${verifiedDocuments}/${totalDocuments}`}
            </h2>
          </div>
        </section>

        <section className="recruiter-jobs-section onboarding-section">
          <div className="recruiter-section-heading">
            <div>
              <h2>Accepted Offers</h2>
              <p>
                Start and track pre-onboarding for selected candidates.
              </p>
            </div>
          </div>

          {loading ? (
            <p className="recruiter-empty">
              Loading onboarding data...
            </p>
          ) : acceptedOffers.length === 0 ? (
            <div className="recruiter-empty">
              No accepted offers available for onboarding.
            </div>
          ) : (
            <div className="onboarding-grid">
              {acceptedOffers.map((offer) => {
                const record = getOnboardingRecord(offer._id);

                return (
                  <div className="onboarding-card" key={offer._id}>
                    <div className="onboarding-card-top">
                      <div className="onboarding-icon">
                        <UserCircle size={27} />
                      </div>

                      <span
                        className={`onboarding-status ${
                          record
                            ? record.onboardingStatus
                                ?.toLowerCase()
                                .replaceAll(" ", "-")
                            : "not-started"
                        }`}
                      >
                        {record?.onboardingStatus || "Not Started"}
                      </span>
                    </div>

                    <h3>{offer.candidate?.name || "Candidate"}</h3>

                    <p className="onboarding-email">
                      {offer.candidate?.email || "Email not available"}
                    </p>

                    <div className="onboarding-info">
                      <p>
                        <BriefcaseBusiness size={16} />
                        {offer.job?.title || "Job Title"}
                      </p>

                      <p>
                        <IndianRupee size={16} />
                        ₹{Number(offer.salary).toLocaleString("en-IN")}
                      </p>

                      <p>
                        <CalendarDays size={16} />
                        Joining:{" "}
                        {new Date(offer.joiningDate).toLocaleDateString(
                          "en-IN"
                        )}
                      </p>
                    </div>

                    {record ? (
                      <div className="onboarding-existing">
                        <p>
                          <ClipboardCheck size={17} />
                          Onboarding record created
                        </p>

                        <p>
                          Documents:{" "}
                          {record.documents?.filter(
                            (doc) => doc.status === "Verified"
                          ).length || 0}
                          /{record.documents?.length || 0} verified
                        </p>
                      </div>
                    ) : (
                      <button
                        className="start-onboarding-btn"
                        disabled={creatingId === offer._id}
                        onClick={() =>
                          handleCreateOnboarding(offer._id)
                        }
                      >
                        {creatingId === offer._id
                          ? "Creating..."
                          : "Start Pre-Onboarding"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {records.length > 0 && (
          <section className="recruiter-jobs-section onboarding-section">
            <div className="recruiter-section-heading">
              <div>
                <h2>Candidate Document Verification</h2>
                <p>
                  Review submitted documents and update their verification
                  status.
                </p>
              </div>
            </div>

            <div className="onboarding-verification-list">
              {records.map((record) => (
                <div
                  className="onboarding-verification-card"
                  key={record._id}
                >
                  <div className="verification-candidate-header">
                    <div>
                      <h3>
                        {record.candidate?.name || "Candidate"}
                      </h3>

                      <p>
                        {record.candidate?.email ||
                          "Email not available"}
                      </p>

                      <p>
                        {record.job?.title || "Job Position"}
                      </p>
                    </div>

                    <span
                      className={`onboarding-status ${
                        record.onboardingStatus
                          ?.toLowerCase()
                          .replaceAll(" ", "-")
                      }`}
                    >
                      {record.onboardingStatus}
                    </span>
                  </div>

                  <div className="verification-document-list">
                    {record.documents?.map((doc) => (
                      <div
                        className="verification-document-item"
                        key={doc._id}
                      >
                        <div className="verification-document-details">
                          <h4>
                            <FileText size={18} />
                            {doc.documentName}
                          </h4>

                          <span
                            className={`document-status ${
                              doc.status?.toLowerCase()
                            }`}
                          >
                            {doc.status}
                          </span>

                          {doc.documentUrl ? (
                            <a
                              href={doc.documentUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="verification-view-link"
                            >
                              <ExternalLink size={15} />
                              View Document
                            </a>
                          ) : (
                            <p className="verification-not-submitted">
                              <Clock size={15} />
                              Not submitted yet
                            </p>
                          )}
                        </div>

                        {doc.status === "Submitted" && (
                          <div className="verification-actions">
                            <button
                              className="verify-document-btn"
                              disabled={updatingId === doc._id}
                              onClick={() =>
                                handleDocumentStatus(
                                  record._id,
                                  doc._id,
                                  "Verified"
                                )
                              }
                            >
                              <CheckCircle size={16} />
                              {updatingId === doc._id
                                ? "Updating..."
                                : "Verify"}
                            </button>

                            <button
                              className="reject-document-btn"
                              disabled={updatingId === doc._id}
                              onClick={() =>
                                handleDocumentStatus(
                                  record._id,
                                  doc._id,
                                  "Rejected"
                                )
                              }
                            >
                              <XCircle size={16} />
                              Reject
                            </button>
                          </div>
                        )}

                        {(doc.status === "Verified" ||
                          doc.status === "Rejected") && (
                          <div className="verification-result">
                            {doc.status === "Verified" ? (
                              <span className="verified-result">
                                <CheckCircle size={16} />
                                Verified
                              </span>
                            ) : (
                              <span className="rejected-result">
                                <XCircle size={16} />
                                Rejected
                              </span>
                            )}

                            <button
                              className="reset-document-btn"
                              disabled={updatingId === doc._id}
                              onClick={() =>
                                handleDocumentStatus(
                                  record._id,
                                  doc._id,
                                  "Pending"
                                )
                              }
                            >
                              Reset to Pending
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default RecruiterOnboarding;