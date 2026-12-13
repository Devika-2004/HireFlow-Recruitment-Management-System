import { useEffect, useState } from "react";
import axios from "axios";
import "./AdminInterviews.css";

function AdminInterviews() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInterviews();
  }, []);

  const fetchInterviews = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "http://localhost:5000/api/interviews",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setInterviews(response.data.interviews || []);
    } catch (error) {
      console.error("Error fetching interviews:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-interviews">
      <div className="interviews-header">
        <h1>Manage Interviews</h1>
        <p>View all scheduled and completed interviews.</p>
      </div>

      <div className="interviews-count">
        <h3>Total Interviews: {interviews.length}</h3>
      </div>

      {loading ? (
        <p>Loading interviews...</p>
      ) : interviews.length === 0 ? (
        <p className="no-interviews">No interviews found.</p>
      ) : (
        <div className="interviews-table-container">
          <table>
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Job Title</th>
                <th>Interviewer</th>
                <th>Date</th>
                <th>Time</th>
                <th>Type</th>
                <th>Status</th>
                <th>Rating</th>
              </tr>
            </thead>

            <tbody>
              {interviews.map((interview) => (
                <tr key={interview._id}>
                  <td>
                    <strong>
                      {interview.application?.candidate?.name || "N/A"}
                    </strong>
                    <br />
                    {interview.application?.candidate?.email || ""}
                  </td>

                  <td>
                    {interview.application?.job?.title || "N/A"}
                  </td>

                  <td>
                    {interview.interviewer?.name || "N/A"}
                  </td>

                  <td>
                    {interview.scheduledDate
                      ? new Date(interview.scheduledDate).toLocaleDateString("en-IN")
                      : "N/A"}
                  </td>

                  <td>{interview.scheduledTime || "N/A"}</td>

                  <td>{interview.interviewType || "N/A"}</td>

                  <td>
                    <span className="interview-status">
                      {interview.status || "Scheduled"}
                    </span>
                  </td>

                  <td>{interview.rating ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminInterviews;