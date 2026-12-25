import { useEffect, useState } from "react";
import axios from "axios";

function CandidateInterviews() {
    const [interviews, setInterviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchInterviews();
    }, []);

    const fetchInterviews = async () => {
        try {
            const token = localStorage.getItem("token");

            const res = await axios.get(
                "http://localhost:5000/api/interviews/candidate-interviews",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setInterviews(res.data.interviews || []);
        } catch (error) {
            console.error("Error fetching interviews:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <h3>Loading Interviews...</h3>;
    }

    return (
        <div className="candidate-interviews-page">
            <h2>My Interviews</h2>
            <p>View your scheduled interviews and details.</p>

            {interviews.length === 0 ? (
                <div className="alert alert-info">
                    No interviews scheduled yet.
                </div>
            ) : (
                <div className="interviews-grid">
                    {interviews.map((interview) => (
                        <div className="interview-card" key={interview._id}>
                            <div className="card-content">
                                <h5>
                                    {interview.application?.job?.title}
                                </h5>

                                <p>
                                    <strong>Date:</strong>{" "}
                                    {new Date(interview.scheduledDate).toLocaleDateString()}
                                </p>

                                <p>
                                    <strong>Time:</strong> {interview.scheduledTime}
                                </p>

                                <p>
                                    <strong>Duration:</strong> {interview.duration} min
                                </p>

                                <p>
                                    <strong>Type:</strong> {interview.interviewType}
                                </p>

                                <p>
                                    <strong>Interviewer:</strong>{" "}
                                    {interview.interviewer?.name || "Not assigned"}
                                </p>

                                <p>
                                    <strong>Status:</strong> {interview.status}
                                </p>

                                {interview.interviewType === "Online" &&
                                    interview.meetingLink && (
                                        <a
                                            href={interview.meetingLink}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="btn btn-primary"
                                        >
                                            Join Meeting
                                        </a>
                                    )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default CandidateInterviews;