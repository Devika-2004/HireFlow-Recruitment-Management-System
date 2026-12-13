import { useEffect, useState } from "react";
import axios from "axios";
import {
  Users,
  BriefcaseBusiness,
  FileText,
  CalendarCheck,
  Activity,
} from "lucide-react";
import "./RecentActivity.css";

function RecentActivity() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await axios.get(
          "http://localhost:5000/api/admin/recent-activities",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setActivities(response.data.activities || []);
      } catch (error) {
        console.error("Error fetching activities:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, []);

  const getIcon = (type) => {
    switch (type) {
      case "user":
        return <Users size={20} />;
      case "job":
        return <BriefcaseBusiness size={20} />;
      case "application":
        return <FileText size={20} />;
      case "interview":
        return <CalendarCheck size={20} />;
      default:
        return <Activity size={20} />;
    }
  };

  return (
    <div className="recent-activity-page">
      <h1>Recent Activity</h1>
      <p>Track the latest activities across HireFlow.</p>

      {loading ? (
        <p>Loading activities...</p>
      ) : activities.length === 0 ? (
        <p>No recent activities found.</p>
      ) : (
        <div className="activity-list">
          {activities.map((activity, index) => (
            <div className="activity-item" key={index}>
              <div className="activity-icon">
                {getIcon(activity.type)}
              </div>

              <div className="activity-details">
                <h4>{activity.description}</h4>
                <span>
                  {new Date(activity.date).toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default RecentActivity;