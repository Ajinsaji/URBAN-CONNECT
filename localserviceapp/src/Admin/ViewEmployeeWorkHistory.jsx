import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import AdminHeader from "./AdminHeader";
import "./EmployeeDetails.css";

function ViewEmployeeWorkHistory() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [works, setWorks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
  axios
  .get(`http://localhost:5000/api/bookings/employee/${id}/history`, {
    headers: { Authorization: `Bearer ${token}` },
  })

      .then((res) => {
        setWorks(res.data || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Failed to fetch employee work history.");
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="loading">Loading work history...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!works.length) return <div>No work history available.</div>;

  return (
    <div className="employee-details-page">
      <AdminHeader />
      <div className="main-content">
        <div className="employee-details-container">
          <button className="back-btn" onClick={() => navigate(-1)}>
            ← Back
          </button>
          <h2>Employee Work History</h2>
          <div className="work-history-list">
            {works.map((work) => (
              <div key={work._id} className="work-history-card">
                <p>
                  <strong>Service:</strong> {work.serviceName}
                </p>
                <p>
                  <strong>Date:</strong> {new Date(work.date).toLocaleDateString()}
                </p>
                <p>
                  <strong>Status:</strong> {work.status}
                </p>
                <p>
                  <strong>Fee:</strong> ₹{work.fee || "N/A"}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ViewEmployeeWorkHistory;
