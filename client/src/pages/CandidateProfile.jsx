import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import {
    UserCircle,
    Mail,
    Phone,
    MapPin,
    Save,
    ShieldCheck,
    FileText,
    Upload,
    Eye,
    Download,
    Trash2,
    RefreshCw,
    GraduationCap,
    Briefcase,
    Link,
    Globe,
    Code
} from "lucide-react";

import "./CandidateProfile.css";

function CandidateProfile() {
    const [profile, setProfile] = useState({
        name: "",
        email: "",
        phone: "",
        address: "",
        skills: "",
        education: "",
        experience: "",
        linkedIn: "",
        portfolio: ""
    });

    const [resume, setResume] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [viewing, setViewing] = useState(false);
    const [downloading, setDownloading] = useState(false);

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
                    address: user.address || "",
                    skills: Array.isArray(user.skills)
                        ? user.skills.join(", ")
                        : "",
                    education: user.education || "",
                    experience: user.experience || "",
                    linkedIn: user.linkedIn || "",
                    portfolio: user.portfolio || ""
                });

                setResume(
                    user.resume?.fileName ? user.resume : null
                );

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

    // Handle Profile Changes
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

        const skillsArray = profile.skills
            .split(",")
            .map(skill => skill.trim())
            .filter(Boolean);

        setSaving(true);

        try {
            const response = await axios.put(
                "http://localhost:5000/api/auth/profile",
                {
                    name: profile.name.trim(),
                    phone: profile.phone,
                    address: profile.address,
                    skills: skillsArray,
                    education: profile.education,
                    experience: profile.experience,
                    linkedIn: profile.linkedIn,
                    portfolio: profile.portfolio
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
                address: updatedUser.address || "",
                skills: Array.isArray(updatedUser.skills)
                    ? updatedUser.skills.join(", ")
                    : "",
                education: updatedUser.education || "",
                experience: updatedUser.experience || "",
                linkedIn: updatedUser.linkedIn || "",
                portfolio: updatedUser.portfolio || ""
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

    // Select Resume
    const handleFileChange = (e) => {
        const file = e.target.files[0];

        if (!file) return;

        if (
            file.type !== "application/pdf" ||
            !file.name.toLowerCase().endsWith(".pdf")
        ) {
            toast.error("Only PDF files are allowed!");
            e.target.value = "";
            setSelectedFile(null);
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Resume size must be less than 5 MB!");
            e.target.value = "";
            setSelectedFile(null);
            return;
        }

        setSelectedFile(file);
    };

    // Upload / Replace Resume
    const handleResumeUpload = async () => {
        if (!selectedFile) {
            toast.error("Please select a PDF resume first");
            return;
        }

        const formData = new FormData();
        formData.append("resume", selectedFile);

        setUploading(true);

        try {
            const response = await axios.post(
                "http://localhost:5000/api/auth/resume",
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setResume(response.data.resume);
            setSelectedFile(null);

            const fileInput = document.getElementById("resume-upload");

            if (fileInput) {
                fileInput.value = "";
            }

            toast.success(
                response.data.message ||
                "Resume uploaded successfully!"
            );

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Resume upload failed"
            );
        } finally {
            setUploading(false);
        }
    };

    // View Resume
    const handleViewResume = async () => {
        setViewing(true);

        try {
            const response = await axios.get(
                "http://localhost:5000/api/auth/resume/view",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    responseType: "blob"
                }
            );

            const fileURL = window.URL.createObjectURL(
                response.data
            );

            const newWindow = window.open(fileURL, "_blank");

            if (!newWindow) {
                const link = document.createElement("a");
                link.href = fileURL;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.click();
            }

            setTimeout(() => {
                window.URL.revokeObjectURL(fileURL);
            }, 60000);

        } catch (error) {
            toast.error("Unable to view resume.");
        } finally {
            setViewing(false);
        }
    };

    // Download Resume
    const handleDownloadResume = async () => {
        setDownloading(true);

        try {
            const response = await axios.get(
                "http://localhost:5000/api/auth/resume/download",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    responseType: "blob"
                }
            );

            const fileURL = window.URL.createObjectURL(
                response.data
            );

            const link = document.createElement("a");

            link.href = fileURL;
            link.download = resume.fileName;

            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(() => {
                window.URL.revokeObjectURL(fileURL);
            }, 1000);

            toast.success("Resume downloaded successfully!");

        } catch (error) {
            toast.error("Unable to download resume.");
        } finally {
            setDownloading(false);
        }
    };

    // Delete Resume
    const handleResumeDelete = async () => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete your resume?"
        );

        if (!confirmDelete) return;

        setDeleting(true);

        try {
            const response = await axios.delete(
                "http://localhost:5000/api/auth/resume",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setResume(null);
            setSelectedFile(null);

            toast.success(
                response.data.message ||
                "Resume deleted successfully!"
            );

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Resume deletion failed"
            );
        } finally {
            setDeleting(false);
        }
    };

    // Generate Initials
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
                <p>
                    Manage your personal information and professional details.
                </p>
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
                        <p>
                            Keep your personal information up to date.
                        </p>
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

                            <small>
                                Email address cannot be changed.
                            </small>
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

                    {/* Professional Information */}
                    <div className="professional-profile-section">

                        <div className="profile-card-heading">
                            <div className="profile-icon">
                                <Briefcase size={25} />
                            </div>

                            <div>
                                <h3>Professional Information</h3>
                                <p>
                                    Add your skills and career-related information.
                                </p>
                            </div>
                        </div>

                        <div className="profile-form-grid">

                            {/* Skills */}
                            <div className="profile-form-group full-width">
                                <label>
                                    <Code size={17} />
                                    Technical Skills
                                </label>

                                <input
                                    type="text"
                                    name="skills"
                                    placeholder="JavaScript, React.js, Node.js, MongoDB"
                                    value={profile.skills}
                                    onChange={handleChange}
                                />

                                <small>
                                    Enter skills separated by commas.
                                </small>
                            </div>

                            {/* Education */}
                            <div className="profile-form-group">
                                <label>
                                    <GraduationCap size={17} />
                                    Education
                                </label>

                                <textarea
                                    name="education"
                                    placeholder="Enter your qualification and college details"
                                    value={profile.education}
                                    onChange={handleChange}
                                    rows={3}
                                />
                            </div>

                            {/* Experience */}
                            <div className="profile-form-group">
                                <label>
                                    <Briefcase size={17} />
                                    Experience
                                </label>

                                <textarea
                                    name="experience"
                                    placeholder="Enter your work experience or internship details"
                                    value={profile.experience}
                                    onChange={handleChange}
                                    rows={3}
                                />
                            </div>

                            {/* LinkedIn */}
                            <div className="profile-form-group">
                                <label>
                                    <Link size={17} />
                                    LinkedIn Profile
                                </label>

                                <input
                                    type="url"
                                    name="linkedIn"
                                    placeholder="https://www.linkedin.com/in/your-profile"
                                    value={profile.linkedIn}
                                    onChange={handleChange}
                                />
                            </div>

                            {/* Portfolio */}
                            <div className="profile-form-group">
                                <label>
                                    <Globe size={17} />
                                    Portfolio Website
                                </label>

                                <input
                                    type="url"
                                    name="portfolio"
                                    placeholder="https://yourportfolio.com"
                                    value={profile.portfolio}
                                    onChange={handleChange}
                                />
                            </div>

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

                            {saving
                                ? "Saving Changes..."
                                : "Save Changes"}
                        </button>

                    </div>

                </form>

            </div>

            {/* Resume Management Section */}
            <div className="resume-section">

                <div className="resume-section-heading">

                    <div className="profile-icon">
                        <FileText size={25} />
                    </div>

                    <div>
                        <h3>Resume Management</h3>
                        <p>
                            Upload and manage your professional resume.
                        </p>
                    </div>

                </div>

                {/* Existing Resume */}
                {resume ? (

                    <div className="resume-info">

                        <div className="resume-file-details">

                            <FileText
                                size={35}
                                color="#7050d9"
                            />

                            <div>
                                <h4>{resume.fileName}</h4>

                                <p>
                                    Resume uploaded successfully
                                </p>
                            </div>

                        </div>

                        <div className="resume-actions">

                            <button
                                type="button"
                                onClick={handleViewResume}
                                className="resume-action-btn resume-view-btn"
                                disabled={viewing}
                            >
                                <Eye size={15} />
                                {viewing ? "Opening..." : "View"}
                            </button>

                            <button
                                type="button"
                                onClick={handleDownloadResume}
                                className="resume-action-btn resume-download-btn"
                                disabled={downloading}
                            >
                                <Download size={15} />
                                {downloading ? "Downloading..." : "Download"}
                            </button>

                            <button
                                type="button"
                                onClick={handleResumeDelete}
                                className="resume-action-btn resume-delete-btn"
                                disabled={deleting}
                            >
                                <Trash2 size={15} />
                                {deleting ? "Deleting..." : "Delete"}
                            </button>

                        </div>

                    </div>

                ) : (

                    <div className="resume-empty">
                        <FileText
                            size={35}
                            color="#a78bfa"
                        />

                        <p>
                            No resume uploaded yet.
                        </p>

                        <small>
                            Upload your resume in PDF format (Maximum 5 MB).
                        </small>
                    </div>

                )}

                {/* Upload / Replace Resume */}
                <div className="resume-upload-box">

                    <h4>
                        {resume
                            ? "Replace Your Resume"
                            : "Upload Your Resume"}
                    </h4>

                    <p>
                        Select a PDF file. Maximum file size: 5 MB.
                    </p>

                    <input
                        id="resume-upload"
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={handleFileChange}
                    />

                    {selectedFile && (
                        <p className="resume-file-selected">
                            Selected: {selectedFile.name}
                        </p>
                    )}

                    <button
                        type="button"
                        className="resume-upload-btn"
                        onClick={handleResumeUpload}
                        disabled={!selectedFile || uploading}
                    >
                        {uploading ? (
                            <>
                                <RefreshCw size={16} />
                                Uploading...
                            </>
                        ) : resume ? (
                            <>
                                <RefreshCw size={16} />
                                Replace Resume
                            </>
                        ) : (
                            <>
                                <Upload size={16} />
                                Upload Resume
                            </>
                        )}
                    </button>

                </div>

            </div>

        </div>
    );
}

export default CandidateProfile;