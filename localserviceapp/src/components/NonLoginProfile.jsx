import React from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "./Header";
import { FaUsers } from "react-icons/fa";
import "./NonLoginProfile.css";

function NonLoginProfile() {
  const navigate = useNavigate();

  return (
    <div>
      <Header />
      <div className="profile-container">
        {/* Guest Card */}
        <div className="profile-card">
          <h1>Welcome Guest</h1>
          <p>Please login to access your profile.</p>
          <div className="auth-buttons">
            <Link to="/loginpage"><button>Login</button></Link>
            <Link to="/signuppage"><button>Sign Up</button></Link>
          </div>
        </div>

        {/* Team Partner Login Card */}
        <div className="profile-card" style={{ marginTop: "20px" }}>
          <h3>Are you our partner? Please log in</h3>
          <button
            className="btn-employee"
            style={{ marginTop: "10px", display: "flex", alignItems: "center", gap: "8px", justifyContent: "center", width: "100%", padding: "12px", border: "none", borderRadius: "6px", backgroundColor: "#007bff", color: "#fff", cursor: "pointer" }}
            onClick={() => navigate("/emp-login")}
          >
            <FaUsers /> Team Member Login
          </button>
        </div>
      </div>
    </div>
  );
}

export default NonLoginProfile;
