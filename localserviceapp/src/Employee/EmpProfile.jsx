import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; 
import axios from "axios";
import EmpHeader from "./EmpHeader";
import "./EmpProfile.css";

export default function EmpProfile() {
  const navigate = useNavigate(); 
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusUpdating, setStatusUpdating] = useState(false);

  const employeeId = localStorage.getItem("employeeId");
  const token = localStorage.getItem("employeeToken");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        if (!employeeId || !token) {
          navigate("/emp-profile-public"); // redirect to public profile if not logged in
          return;
        }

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

    fetchProfile();
  }, [employeeId, token, navigate]);

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    try {
      setStatusUpdating(true);
      const res = await axios.put(
        `http://localhost:5000/api/employees/eid/${employeeId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setEmployee({ ...employee, status: res.data.employee.status });
    } catch (err) {
      console.error("Error updating status:", err);
      alert("Failed to update status.");
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("employeeId");
    localStorage.removeItem("employeeToken");
    navigate("/loginpage"); 
  };

  if (loading) return <p className="loading">Loading profile...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div className="employee-profile-container">
      <EmpHeader />

      {employee && (
        <>
          <div className="welcome-banner">
            <h2>👋 Hello, {employee.name}!</h2>
            <p>Welcome to your profile</p>
          </div>

          <div className="profile-card">
            <div className="status-top">
              <span
                className={
                  employee.status === "active"
                    ? "status-badge active"
                    : "status-badge inactive"
                }
              >
                {employee.status.toUpperCase()}
              </span>
              <select
                value={employee.status}
                onChange={handleStatusChange}
                disabled={statusUpdating}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div className="profile-header">
              <img
                src={employee.image || "/default-profile.png"}
                alt={employee.name}
                className="profile-img"
              />
              <div className="profile-basic-info">
                <h3>{employee.name}</h3>
                <p className="emp-id">Employee ID: {employee.employeeId}</p>
              </div>
            </div>

            <div className="profile-details">
              <p><strong>Email:</strong> {employee.email}</p>
              <p><strong>Phone:</strong> {employee.phone}</p>
              <p><strong>Job:</strong> {employee.jobs?.join(", ") || "N/A"}</p>
              <p><strong>Skills:</strong> {employee.skills}</p>
              <p><strong>Experience:</strong> {employee.experience} years</p>
              <p><strong>State:</strong> {employee.state}</p>
              <p><strong>District:</strong> {employee.district}</p>
              <p><strong>Place:</strong> {employee.place}</p>
              <p><strong>Address:</strong> {employee.address}</p>
              <p><strong>Locations Covered:</strong> {employee.locations?.join(", ")}</p>
              <p><strong>Fees:</strong> ₹{employee.fees}</p>
              <p><strong>Availability:</strong> {employee.availability}</p>
              <p><strong>Created At:</strong> {new Date(employee.createdAt).toLocaleString()}</p>
              <p><strong>Last Updated:</strong> {new Date(employee.updatedAt).toLocaleString()}</p>
            </div>

            <div className="profile-logout">
              <button onClick={handleLogout} className="btn logout-btn">
                🚪 Logout
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
