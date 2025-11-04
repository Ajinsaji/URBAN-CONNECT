import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Header from "./Header";
import { FaUsers } from "react-icons/fa";
import "./ProfilePage.css";

function ProfilePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleLogoutConfirm = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/nonloginprofile");
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      handleLogoutConfirm();
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/users/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(res.data);
      } catch (error) {
        console.error("User fetch error:", error);
        handleLogoutConfirm();
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("profileImage", selectedFile);

    try {
      setUploading(true);
      const res = await axios.put(
        "http://localhost:5000/api/users/profile/upload",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      // Set the full URL returned by backend
      setUser({ ...user, profileImage: res.data.profileImage });
      setSelectedFile(null);
      alert("Profile picture updated successfully!");
    } catch (err) {
      console.error("Upload error:", err);
      alert("Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <p style={{ textAlign: "center" }}>Loading profile...</p>;
  if (!user) return <p style={{ textAlign: "center" }}>User not found. Please log in.</p>;

  return (
    <>
      <Header />
      <div className="profile-page-wrapper">
        <div className="profile-page-container">
          <div className="user-card">
            <div className="user-avatar-container">
              <img
                src={
                  user.profileImage
                    ? user.profileImage // Already full URL from backend
                    : "https://cdn-icons-png.flaticon.com/512/149/149071.png"
                }
                alt="avatar"
                className="user-avatar"
              />
            </div>

            {/* File Upload */}
            <div className="upload-container">
              <input type="file" onChange={handleFileChange} />
              <button
                className="btn-upload"
                onClick={handleUpload}
                disabled={uploading || !selectedFile}
              >
                {uploading ? "Uploading..." : "Update Picture"}
              </button>
            </div>

            <h2 className="user-name">{user.name}</h2>
            <p className="user-email">{user.email}</p>

            <div className="user-info">
              <div className="info-item">
                <span className="info-label">User ID:</span>
                <span className="info-value">{user.userId || "-"}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Name:</span>
                <span className="info-value">{user.name}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Phone:</span>
                <span className="info-value">{user.phone}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Email:</span>
                <span className="info-value">{user.email}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Nationality:</span>
                <span className="info-value">{user.nationality || "Indian"}</span>
              </div>
            </div>

            <div className="user-actions">
              <button className="btn-logout" onClick={() => setShowLogoutConfirm(true)}>
                Logout
              </button>
            </div>
          </div>

          <div className="partner-card">
            <h3 className="partner-title">Are you our partner? Please log in</h3>
            <button className="btn-partner-login" onClick={() => navigate("/emp-login")}>
              <FaUsers className="partner-icon" />
              Team Member Login
            </button>
          </div>
        </div>
      </div>

      {showLogoutConfirm && (
        <div className="logout-modal-overlay">
          <div className="logout-modal">
            <h3>Confirm Logout</h3>
            <p>Are you sure you want to logout?</p>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setShowLogoutConfirm(false)}>
                Cancel
              </button>
              <button className="btn-confirm" onClick={handleLogoutConfirm}>
                Yes, Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ProfilePage;
