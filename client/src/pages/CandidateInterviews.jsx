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
            <p>View your scheduled interviews and feedback.</p>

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
                                    interview.meetingLink &&
                                    interview.status === "Scheduled" && (
                                        <a
                                            href={interview.meetingLink}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="btn btn-primary"
                                        >
                                            Join Meeting
                                        </a>
                                    )}

                                {/* Interview Feedback */}

                                {interview.status === "Completed" && (
                                    <div className="interview-feedback">

                                        <hr />

                                        <h5>Interview Feedback</h5>

                                        <p>
                                            <strong>Overall Rating:</strong>{" "}
                                            {interview.rating}/5 ⭐
                                        </p>

                                        <p>
                                            <strong>Technical Knowledge:</strong>{" "}
                                            {interview.ratings?.technicalKnowledge}/5
                                        </p>

                                        <p>
                                            <strong>Problem Solving:</strong>{" "}
                                            {interview.ratings?.problemSolving}/5
                                        </p>

                                        <p>
                                            <strong>Communication:</strong>{" "}
                                            {interview.ratings?.communication}/5
                                        </p>

                                        <p>
                                            <strong>Role Fit:</strong>{" "}
                                            {interview.ratings?.roleFit}/5
                                        </p>

                                        <p>
                                            <strong>Recommendation:</strong>{" "}
                                            {interview.recommendation}
                                        </p>

                                        <p>
                                            <strong>Feedback:</strong>{" "}
                                            {interview.feedback}
                                        </p>

                                    </div>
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