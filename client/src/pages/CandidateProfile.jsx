import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import {
    UserCircle,
    Mail,
    Phone,
    MapPin,
    Save,
    ShieldCheck
} from "lucide-react";

import "./CandidateProfile.css";

function CandidateProfile() {
    const [profile, setProfile] = useState({
        name: "",
        email: "",
        phone: "",
        address: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const token = localStorage.getItem("token");

    // Fetch Profile
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await axios.get(
                    "http://localhost:5000/api/auth/profile",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const user = response.data.user;

                setProfile({
                    name: user.name || "",
                    email: user.email || "",
                    phone: user.phone || "",
                    address: user.address || ""
                });

            } catch (error) {
                toast.error("Failed to load profile");
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchProfile();
        } else {
            toast.error("Please login again");
            setLoading(false);
        }
    }, [token]);

    // Handle Changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setProfile((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Update Profile
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!profile.name.trim()) {
            toast.error("Name cannot be empty");
            return;
        }

        setSaving(true);

        try {
            const response = await axios.put(
                "http://localhost:5000/api/auth/profile",
                {
                    name: profile.name,
                    phone: profile.phone,
                    address: profile.address
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const updatedUser = response.data.user;

            setProfile({
                name: updatedUser.name || "",
                email: updatedUser.email || "",
                phone: updatedUser.phone || "",
                address: updatedUser.address || ""
            });

            const storedUser = JSON.parse(
                localStorage.getItem("user") || "{}"
            );

            localStorage.setItem(
                "user",
                JSON.stringify({
                    ...storedUser,
                    name: updatedUser.name
                })
            );

            toast.success("Profile updated successfully!");

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Profile update failed"
            );
        } finally {
            setSaving(false);
        }
    };

    const initials = profile.name
        ? profile.name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((word) => word[0])
            .join("")
            .toUpperCase()
        : "U";

    if (loading) {
        return (
            <div className="profile-loading">
                Loading your profile...
            </div>
        );
    }

    return (
        <div className="profile-page">

            {/* Page Heading */}
            <div className="profile-header">
                <h2>My Profile</h2>
                <p>Manage your personal information and account details.</p>
            </div>

            {/* Profile Banner */}
            <div className="profile-banner">

                <div className="profile-avatar">
                    {initials}
                </div>

                <div className="profile-banner-info">
                    <h2>{profile.name || "Your Name"}</h2>
                    <p>{profile.email}</p>

                    <span className="profile-role">
                        <ShieldCheck size={15} />
                        Candidate Account
                    </span>
                </div>

            </div>

            {/* Profile Card */}
            <div className="profile-card">

                <div className="profile-card-heading">
                    <div className="profile-icon">
                        <UserCircle size={25} />
                    </div>

                    <div>
                        <h3>Personal Information</h3>
                        <p>Keep your profile information up to date.</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>

                    <div className="profile-form-grid">

                        {/* Full Name */}
                        <div className="profile-form-group">
                            <label>
                                <UserCircle size={17} />
                                Full Name
                            </label>

                            <input
                                type="text"
                                name="name"
                                placeholder="Enter your full name"
                                value={profile.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* Email */}
                        <div className="profile-form-group">
                            <label>
                                <Mail size={17} />
                                Email Address
                            </label>

                            <input
                                type="email"
                                value={profile.email}
                                readOnly
                            />

                            <small>Email address cannot be changed.</small>
                        </div>

                        {/* Phone */}
                        <div className="profile-form-group">
                            <label>
                                <Phone size={17} />
                                Phone Number
                            </label>

                            <input
                                type="tel"
                                name="phone"
                                placeholder="Enter your phone number"
                                value={profile.phone}
                                onChange={handleChange}
                            />
                        </div>

                        {/* Address */}
                        <div className="profile-form-group">
                            <label>
                                <MapPin size={17} />
                                Address
                            </label>

                            <textarea
                                name="address"
                                placeholder="Enter your address"
                                value={profile.address}
                                onChange={handleChange}
                                maxLength={400}
                                rows={3}
                            />
                        </div>

                    </div>

                    {/* Save Button */}
                    <div className="profile-form-footer">

                        <button
                            type="submit"
                            className="profile-update-btn"
                            disabled={saving}
                        >
                            <Save size={18} />

                            {saving ? "Saving Changes..." : "Save Changes"}
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
}

export default CandidateProfile;