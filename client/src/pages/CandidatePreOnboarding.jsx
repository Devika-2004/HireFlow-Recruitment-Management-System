import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {
  BriefcaseBusiness,
  FileText,
  UserCircle,
  LogOut,
  CalendarDays,
  CheckCircle,
  Clock,
  Upload,
  ClipboardCheck,
  ExternalLink,
} from "lucide-react";

import "./CandidateDashboard.css";
import "./CandidatePreOnboarding.css";

function CandidatePreOnboarding() {
  const navigate = useNavigate();

  const [onboardingRecords, setOnboardingRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState(null);
  const [documentUrls, setDocumentUrls] = useState({});

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const fetchOnboarding = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "http://localhost:5000/api/pre-onboarding/candidate",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

     setOnboardingRecords(response.data.records || []);
    } catch (error) {
      console.error("Error fetching onboarding:", error);
      toast.error(
        error.response?.data?.message ||
          "Unable to load pre-onboarding details"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOnboarding();
  }, []);

  const handleUrlChange = (recordId, documentId, value) => {
    const key = `${recordId}-${documentId}`;

    setDocumentUrls((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleDocumentSubmit = async (
    recordId,
    documentId,
    currentUrl
  ) => {
    const key = `${recordId}-${documentId}`;
    const documentUrl = (documentUrls[key] || currentUrl || "").trim();

    if (!documentUrl) {
      toast.error("Please enter the document URL");
      return;
    }

    try {
      setSubmittingId(documentId);

      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/pre-onboarding/${recordId}/document`,
        {
          documentId,
          status: "Submitted",
          documentUrl,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Document submitted successfully!");

      setDocumentUrls((prev) => ({
        ...prev,
        [key]: "",
      }));

      await fetchOnboarding();
    } catch (error) {
      console.error("Error submitting document:", error);
      toast.error(
        error.response?.data?.message ||
          "Unable to submit document"
      );
    } finally {
      setSubmittingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const getStatusClass = (status) => {
    return status?.toLowerCase().replaceAll(" ", "-") || "pending";
  };

  const totalDocuments = onboardingRecords.reduce(
    (total, record) => total + (record.documents?.length || 0),
    0
  );

  const submittedDocuments = onboardingRecords.reduce(
    (total, record) =>
      total +
      (record.documents?.filter(
        (doc) =>
          doc.status === "Submitted" ||
          doc.status === "Verified"
      ).length || 0),
    0
  );

  const verifiedDocuments = onboardingRecords.reduce(
    (total, record) =>
      total +
      (record.documents?.filter(
        (doc) => doc.status === "Verified"
      ).length || 0),
    0
  );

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
          className="menu-item"
          onClick={() => navigate("/candidate-offers")}
        >
          <ClipboardCheck size={19} />
          My Offers
        </div>

        <div
          className="menu-item active"
          onClick={() => navigate("/candidate-onboarding")}
        >
          <Upload size={19} />
          Pre-Onboarding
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
            <h2>Pre-Onboarding</h2>
            <p>Submit your required documents before joining.</p>
          </div>

          <UserCircle
            size={32}
            onClick={() => navigate("/candidate-profile")}
            style={{ cursor: "pointer" }}
          />
        </header>

        <section className="candidate-onboarding-welcome">
          <div>
            <h1>Hello, {user.name || "Candidate"}! 👋</h1>
            <p>
              Congratulations! Complete your document submission
              process to get ready for your new journey.
            </p>
          </div>

          <ClipboardCheck size={75} />
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon purple">
              <FileText />
            </div>
            <p>Total Documents</p>
            <h2>{loading ? "..." : totalDocuments}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <Upload />
            </div>
            <p>Submitted Documents</p>
            <h2>{loading ? "..." : submittedDocuments}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <CheckCircle />
            </div>
            <p>Verified Documents</p>
            <h2>{loading ? "..." : verifiedDocuments}</h2>
          </div>
        </section>

        <section className="candidate-onboarding-section">
          <div className="section-heading">
            <div>
              <h2>Document Checklist</h2>
              <p>
                Upload the required documents using their accessible
                document URLs.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="empty-state">
              <p>Loading onboarding details...</p>
            </div>
          ) : onboardingRecords.length === 0 ? (
            <div className="empty-state">
              <ClipboardCheck size={45} />
              <h3>No Pre-Onboarding Process Yet</h3>
              <p>
                Your recruiter will start the pre-onboarding process
                after you accept a job offer.
              </p>
            </div>
          ) : (
            <div className="candidate-onboarding-list">
              {onboardingRecords.map((record) => (
                <div
                  className="candidate-onboarding-card"
                  key={record._id}
                >
                  <div className="candidate-onboarding-card-header">
                    <div>
                      <h3>
                        {record.offer?.job?.title ||
                          record.job?.title ||
                          "Job Position"}
                      </h3>

                      <p>
                        Recruiter:{" "}
                        {record.recruiter?.name || "Recruiter"}
                      </p>
                    </div>

                    <span
                      className={`onboarding-status ${getStatusClass(
                        record.onboardingStatus
                      )}`}
                    >
                      {record.onboardingStatus}
                    </span>
                  </div>

                  <div className="candidate-onboarding-info">
                    <div>
                      <CalendarDays size={17} />
                      Joining Date:{" "}
                      {record.joiningDate
                        ? new Date(
                            record.joiningDate
                          ).toLocaleDateString("en-IN")
                        : "Not specified"}
                    </div>
                  </div>

                  <div className="candidate-document-list">
                    <h4>Required Documents</h4>

                    {record.documents?.map((doc) => {
                      const key = `${record._id}-${doc._id}`;

                      return (
                        <div
                          className="candidate-document-item"
                          key={doc._id}
                        >
                          <div className="candidate-document-heading">
                            <div className="candidate-document-name">
                              <FileText size={20} />
                              <span>{doc.documentName}</span>
                            </div>

                            <span
                              className={`document-status ${getStatusClass(
                                doc.status
                              )}`}
                            >
                              {doc.status}
                            </span>
                          </div>

                          {doc.documentUrl && (
                            <a
                              href={doc.documentUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="submitted-document-link"
                            >
                              <ExternalLink size={15} />
                              View Submitted Document
                            </a>
                          )}

                          {doc.status !== "Verified" && (
                            <div className="candidate-document-submit">
                              <input
                                type="url"
                                placeholder="Enter document URL"
                                value={
                                  documentUrls[key] ??
                                  doc.documentUrl ??
                                  ""
                                }
                                onChange={(e) =>
                                  handleUrlChange(
                                    record._id,
                                    doc._id,
                                    e.target.value
                                  )
                                }
                              />

                              <button
                                disabled={
                                  submittingId === doc._id
                                }
                                onClick={() =>
                                  handleDocumentSubmit(
                                    record._id,
                                    doc._id,
                                    doc.documentUrl
                                  )
                                }
                              >
                                <Upload size={16} />
                                {submittingId === doc._id
                                  ? "Submitting..."
                                  : doc.status === "Submitted"
                                    ? "Update Document"
                                    : "Submit Document"}
                              </button>
                            </div>
                          )}

                          {doc.status === "Rejected" && (
                            <p className="document-rejected-message">
                              Your document was rejected. Please
                              submit a corrected document.
                            </p>
                          )}

                          {doc.status === "Verified" && (
                            <p className="document-verified-message">
                              <CheckCircle size={15} />
                              Document verified successfully.
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default CandidatePreOnboarding;