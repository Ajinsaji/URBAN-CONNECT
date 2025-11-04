import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import EmpHeader from "./EmpHeader";
import "./EmpHome.css";

export default function EmpHome() {
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingCount, setPendingCount] = useState(0);

  const employeeId = localStorage.getItem("employeeId");
  const token = localStorage.getItem("employeeToken");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/employees/profile/${employeeId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setEmployee(res.data);
      } catch (err) {
        console.error("Error fetching employee profile:", err);
        setError(err.response?.data?.message || "Error fetching profile");
      } finally {
        setLoading(false);
      }
    };

    const fetchPendingCount = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/bookings/employee",
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const pendingWorks = res.data.filter(
          (b) =>
            b.employeeId === employeeId &&
            (b.status === "approved" || b.status === "pending-user-confirm") &&
            b.completionStatus !== "completed"
        );

        setPendingCount(pendingWorks.length);
      } catch (err) {
        console.error("Error fetching pending works:", err);
      }
    };

    if (employeeId && token) {
      fetchProfile();
      fetchPendingCount();
    } else {
      setError("Employee not logged in");
      setLoading(false);
    }
  }, [employeeId, token]);

  const handleLogout = () => {
    localStorage.removeItem("employeeId");
    localStorage.removeItem("employeeToken");
    navigate("/emp-profile-public"); // logout shows public profile
  };

  if (loading) return <p className="loading">Loading...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div className="emp-home-container">
      <EmpHeader />

      <div className="welcome-banner">
        <h1>👋 Welcome Back, {employee?.name || "Employee"}!</h1>
        <p>“Your effort today builds your success tomorrow.”</p>
      </div>

      <div className="dashboard-card">
        <h2>📊 Quick Info</h2>
        <p>
          <strong>Status:</strong>{" "}
          <span className={employee.status === "active" ? "status-active" : "status-inactive"}>
            {employee.status.toUpperCase()}
          </span>
        </p>
        <p>
          <strong>Availability:</strong>{" "}
          {employee.availability === "available" ? "✅ Available" : "❌ Unavailable"}
        </p>
        <p><strong>Total Bookings:</strong> {employee.totalBookings || 0}</p>
        <p><strong>Total Earnings:</strong> ₹{employee.totalEarnings || 0}</p>

        <div className="pending-works-container" onClick={() => navigate("/emp-approved-works")}>
          <h3 className="pending-title">⚠ Pending Works</h3>
          <p className="pending-desc">Click here to view and complete your pending works</p>
          {pendingCount > 0 ? (
            <span className="pending-badge">{pendingCount}</span>
          ) : (
            <span className="pending-none">🎉 No Pending Works</span>
          )}
        </div>
      </div>

      <div className="emp-actions-dashboard">
        <button onClick={() => navigate("/emp-update-profile")} className="btn update">✏️ Update Profile</button>
        <button onClick={() => navigate("/emp-approved-works")} className="btn bookings">📅 View Bookings</button>
        <button onClick={() => navigate("/emp-notifications")} className="btn notify">🔔 Notifications</button>
        <button onClick={() => navigate("/emp-payments")} className="btn payment">💰 Payments</button>
        <button onClick={handleLogout} className="btn logout">🚪 Logout</button>
      </div>
    </div>
  );
}
