import React, { useEffect, useState } from "react";
import axios from "axios";
import AdminHeader from "./AdminHeader";
import "./NewMembersRequest.css";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function NewMemberRequest() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const token = localStorage.getItem("token");

  const fetchMembers = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/join/pending/all", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const requests = res.data.data || [];

      const requestsWithUser = await Promise.all(
        requests.map(async (req) => {
          try {
            const userRes = await axios.get(
              `http://localhost:5000/api/users/${req.userId}`,
              { headers: { Authorization: `Bearer ${token}` } }
            );
            return { ...req, userDetails: userRes.data };
          } catch (userErr) {
            console.error("Error fetching user details:", userErr.response?.data || userErr.message);
            return { ...req, userDetails: null };
          }
        })
      );

      setMembers(requestsWithUser);
    } catch (err) {
      console.error("Error fetching pending join requests:", err.response?.data || err.message);
      setError(err.response?.data?.message || "Failed to fetch pending members");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, [token]);

  const handleStatusChange = async (id, status) => {
    try {
      await axios.put(
        `http://localhost:5000/api/join/status/${id}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(`Request ${status}!`);
      fetchMembers();
    } catch (err) {
      console.error("Error updating status:", err.response?.data || err.message);
      toast.error(err.response?.data?.message || "Error updating status");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this request permanently?")) {
      try {
        await axios.delete(`http://localhost:5000/api/join/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.info("Request deleted successfully!");
        fetchMembers();
      } catch (err) {
        console.error("Error deleting request:", err.response?.data || err.message);
        toast.error("Error deleting request");
      }
    }
  };

  if (loading) return <p className="loading">⏳ Loading requests...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div className="dashboard-container">
      <AdminHeader />
      <div className="main-content">
        <h2>📌 Pending Join Requests</h2>
        {members.length === 0 ? (
          <p className="no-requests">No pending requests found.</p>
        ) : (
          <div className="member-grid">
            {members.map((m) => (
              <div className="member-card" key={m._id}>
                <div className="member-header">
                  <span className="request-date">
                    📅 {new Date(m.createdAt).toLocaleDateString()}
                  </span>
                  <span className={`status-badge ${m.status}`}>{m.status}</span>
                </div>

                <img
                  src={
                    m.image
                      ? `http://localhost:5000/uploads/${m.image}`
                      : "https://via.placeholder.com/150"
                  }
                  alt={m.name}
                  className="member-image"
                />

                <div className="member-info">
                  <h4>User Details</h4>
                  <p>
                    <strong>User ID:</strong> {m.userDetails?.userId || "-"}
                  </p>
                  <p>
                    <strong>Name:</strong> {m.userDetails?.name || "-"}
                  </p>
                </div>

                <div className="member-info">
                  <h4>Employee Details</h4>
                  <p>
                    <strong>Name:</strong> {m.name || "-"}
                  </p>
                  <p>
                    <strong>Email:</strong> {m.email || "-"}
                  </p>
                  <p>
                    <strong>Phone:</strong> {m.contactNumber || "-"}
                  </p>
                  <p>
                    <strong>Job Title:</strong> {m.jobTitle || m.job || "-"}
                  </p>
                  <p>
                    <strong>Category:</strong> {m.job || "-"}
                  </p>
                  <p>
                    <strong>Experience:</strong> {m.experience || "-"}
                  </p>
                  <p>
                    <strong>Skills:</strong>{" "}
                    {Array.isArray(m.skills) ? m.skills.join(", ") : m.skills || "-"}
                  </p>
                  <p>
                    <strong>Locations:</strong>{" "}
                    {m.locations && m.locations.length > 0
                      ? m.locations.map((loc) => loc.name || loc).join(", ")
                      : "-"}
                  </p>
                  <p>
                    <strong>Fee:</strong> ₹{m.fee || 0}
                  </p>
                  <p>
                    <strong>Address:</strong> {m.address || "-"}
                  </p>
                  <p>
                    <strong>Place:</strong> {m.place || "-"}
                  </p>
                  <p>
                    <strong>District:</strong> {m.district || "-"}
                  </p>
                  <p>
                    <strong>State:</strong> {m.state || "-"}
                  </p>
                  <p>
                    <strong>Created At:</strong> {new Date(m.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="action-buttons">
                  <button
                    className="accept-btn"
                    onClick={() => handleStatusChange(m._id, "approved")}
                  >
                    ✅ Accept
                  </button>
                  <button
                    className="reject-btn"
                    onClick={() => handleStatusChange(m._id, "rejected")}
                  >
                    ❌ Reject
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(m._id)}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ToastContainer position="top-right" autoClose={2000} />
    </div>
  );
}
