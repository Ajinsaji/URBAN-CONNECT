import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { FaUsers } from "react-icons/fa";
import "./LoginPage.css";

function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError("");
  };


  const getErrorMessage = (err) => {
    if (!err.response) return "Network error. Check your connection.";
    switch (err.response.status) {
      case 401:
        return "Invalid email or password. Please try again.";
      case 404:
        return "User not found. Please sign up.";
      default:
        return err.response.data?.message || "Login failed. Try again later.";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await axios.post("http://localhost:5000/api/users/login", form);

      if (res.data.user && res.data.token) {
        localStorage.setItem("user", JSON.stringify(res.data.user));
        localStorage.setItem("token", res.data.token);

        if (
          form.email.trim().toLowerCase() === "ucadmin@gmail.com" &&
          form.password === "ucadmin"
        ) {
          navigate("/admin", { state: { message: "Welcome Admin!" } });
          return;
        }

        const role = (res.data.user.role || "").trim().toLowerCase();

        if (role === "admin") {
          navigate("/admin", { state: { message: "Welcome Admin!" } });
        } else if (role === "user") {
          navigate("/profile");
        } else {
          navigate("/profile");
        }
      } else {
        setError("Invalid response from server.");
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-wrapper">
        <form onSubmit={handleSubmit} className="login-form" noValidate>
          <h2>Login</h2>

          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
            disabled={loading}
            autoComplete="username"
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
            disabled={loading}
            autoComplete="current-password"
          />

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>

          {error && <p className="error-message">{error}</p>}

          <p>
            Don't have an account?{" "}
            <Link
              to="/signuppage"
              style={{ color: "#007bff", textDecoration: "none" }}
            >
              Sign up
            </Link>
          </p>
        </form>

        <div className="partner-card">
          <h3 className="partner-title">Are you our team partner?</h3>
          <button
            className="btn-partner-login"
            onClick={() => navigate("/emp-login")}
          >
            <FaUsers className="partner-icon" />
            Team Member Login
          </button>
          <p style={{ marginTop: "8px", fontSize: "0.85rem", color: "#555" }}>
            <strong>Note:</strong> This login is only for registered employees/partners.
          </p>


          <p
            onClick={() => setShowInfo(true)}
            style={{
              marginTop: "8px",
              fontSize: "0.9rem",
              color: "#007bff",
              cursor: "pointer",
              textDecoration: "underline",
            }}
          >
            Read More
          </p>
        </div>
      </div>

     
      {showInfo && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-content">
            <h2>Become a Team Partner at UrbanConnect</h2>
            <p>
              At <strong>UrbanConnect</strong>, we connect skilled professionals
              like electricians, plumbers, painters, cleaners, and technicians
              with thousands of customers who need your services.
            </p>
            <ul style={{ paddingLeft: "18px", marginTop: "8px" }}>
              <li>Submit your details to join as a service provider.</li>
              <li>Get more work opportunities through our platform.</li>
              <li>Earn income by completing customer requests.</li>
              <li>Access exclusive booking tools and dashboards.</li>
            </ul>
            <p style={{ marginTop: "10px" }}>
              To join our team, simply click below and fill out the form with
              your personal and professional details.
            </p>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <button
                className="btn-join"
                onClick={() => {
                  setShowInfo(false);
                  navigate("/joinus");
                }}
              >
                Join Us Now
              </button>
              <button className="btn-close" onClick={() => setShowInfo(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LoginPage;
