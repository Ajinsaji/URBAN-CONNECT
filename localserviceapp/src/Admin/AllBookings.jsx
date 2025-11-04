import React, { useEffect, useState } from "react";
import { FaWhatsapp } from "react-icons/fa";
import axios from "axios";
import AdminHeader from "./AdminHeader";
import "./AllBookings.css";

export default function AllBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [view, setView] = useState("pending");

  const [counts, setCounts] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
    completed: 0,
    cancelled: 0,
  });

  const token = localStorage.getItem("token");

  const fetchBookings = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/bookings", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const sortedBookings = res.data.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
      setBookings(sortedBookings);

      setCounts({
        pending: sortedBookings.filter((b) => b.status === "pending").length,
        approved: sortedBookings.filter((b) => b.status === "approved").length,
        rejected: sortedBookings.filter((b) => b.status === "rejected").length,
        completed: sortedBookings.filter((b) => b.status === "completed").length,
        cancelled: sortedBookings.filter((b) => b.status === "cancelled").length,
      });
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to fetch bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      setError("Admin not logged in");
      setLoading(false);
      return;
    }

    fetchBookings();
    const interval = setInterval(fetchBookings, 2000);
    return () => clearInterval(interval);
  }, [token]);

  const updateStatus = async (bookingId, status) => {
    if (!window.confirm(`Are you sure to ${status} this booking?`)) return;
    try {
      await axios.put(
        `http://localhost:5000/api/bookings/${bookingId}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchBookings();
    } catch (err) {
      console.error(err);
      alert("Failed to update booking status");
    }
  };

  const deleteBooking = async (bookingId) => {
    if (!window.confirm("Are you sure to delete this booking?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/bookings/${bookingId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchBookings();
      alert("Booking deleted successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to delete booking");
    }
  };

  const filteredBookings =
    view === "all" ? bookings : bookings.filter((b) => b.status === view);

  if (loading) return <p className="loading-text">Loading bookings...</p>;
  if (error) return <p className="error-message">{error}</p>;

  const renderButtonWithCount = (status, label) => (
    <div className="filter-button-wrapper">
      <button onClick={() => setView(status)}>{label}</button>
      {counts[status] > 0 && <div className="status-count">{counts[status]} New</div>}
    </div>
  );

  return (
    <div>
      <AdminHeader />
      <div className="main-content">
        <div className="bookings-container">
          <h2>All Bookings</h2>

          <div className="filter-buttons">
            {renderButtonWithCount("pending", "Pending")}
            {renderButtonWithCount("approved", "Approved")}
            {renderButtonWithCount("completed", "Completed")}
            {renderButtonWithCount("rejected", "Rejected")}
            {renderButtonWithCount("cancelled", "Cancelled")}
            <button onClick={() => setView("all")}>All</button>
          </div>

          {filteredBookings.length === 0 ? (
            <p className="no-bookings">No {view} bookings found.</p>
          ) : (
            filteredBookings.map((b) => (
              <div key={b._id} className={`booking-card ${b.status}`}>
                <span className={`status-badge ${b.status}`}>
                  {b.status === "cancelled" && b.previousStatus === "approved"
                    ? "CANCELLED (After Approval)"
                    : b.status.toUpperCase()}
                </span>

                <p><strong>User Name:</strong> {b.userName}</p>
                <p><strong>User ID:</strong> {b.userId}</p>
                <p>
                  <strong>User Phone:</strong>{" "}
                  <a href={`https://wa.me/${b.userContact}`} target="_blank" rel="noopener noreferrer">
                    <FaWhatsapp /> {b.userContact}
                  </a>
                </p>

                <p><strong>Employee Name:</strong> {b.employeeName}</p>
                <p><strong>Employee ID:</strong> {b.employeeId}</p>
                <p><strong>Employee Phone:</strong> {b.employeeContact || "N/A"}</p>

                <p><strong>Date:</strong> {new Date(b.date).toLocaleDateString()} {b.time}</p>
                <p><strong>Issue:</strong> {b.issue}</p>
                <p><strong>Address:</strong> {b.userAddress}</p>

                {b.status === "cancelled" && b.cancellationReason && (
                  <div className="cancellation-alert">
                    ⚠️ <strong>Cancelled:</strong> {b.cancellationReason}
                  </div>
                )}

                <div className="booking-buttons">
                  {b.status !== "approved" && b.status !== "cancelled" && (
                    <button className="approve-btn" onClick={() => updateStatus(b._id, "approved")}>Approve</button>
                  )}
                  {b.status !== "rejected" && b.status !== "cancelled" && (
                    <button className="reject-btn" onClick={() => updateStatus(b._id, "rejected")}>Reject</button>
                  )}
                  <button className="delete-btn" onClick={() => deleteBooking(b._id)}>Delete</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
