import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaWhatsapp } from "react-icons/fa";
import EmpHeader from "./EmpHeader";
import "./EmpBookings.css";

export default function EmpBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [view, setView] = useState("pending");
  const [role, setRole] = useState("");

  // ✅ Use correct token key
  const token = localStorage.getItem("employeeToken");
  const storedRole = localStorage.getItem("role");

  // First effect: set role and check login
  useEffect(() => {
    if (!token) {
      setError("User not logged in");
      setLoading(false);
      return;
    }
    setRole(storedRole);
  }, [token, storedRole]);

  // Second effect: fetch bookings after role is set
  useEffect(() => {
    if (role) {
      fetchBookings();
    }
  }, [role]);

  const fetchBookings = async () => {
    try {
      let url =
        role === "admin"
          ? "http://localhost:5000/api/bookings"
          : "http://localhost:5000/api/bookings/employee";

      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBookings(res.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to fetch bookings");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (bookingId, status) => {
    const confirm = window.confirm(`Are you sure to ${status} this booking?`);
    if (!confirm) return;

    try {
      await axios.put(
        `http://localhost:5000/api/bookings/${bookingId}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchBookings();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to update booking status");
    }
  };

  const deleteBooking = async (bookingId) => {
    const confirm = window.confirm("Are you sure to delete this booking?");
    if (!confirm) return;

    try {
      await axios.delete(`http://localhost:5000/api/bookings/${bookingId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchBookings();
      alert("Booking deleted successfully!");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to delete booking");
    }
  };

  const submitCompletion = async (bookingId) => {
    const amount = prompt("Enter the amount received from user:");
    if (!amount || isNaN(amount) || amount <= 0) return alert("Invalid amount");

    try {
      await axios.put(
        `http://localhost:5000/api/bookings/${bookingId}/submit-completion`,
        { amount },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchBookings();
      alert("Completion submitted. OTP sent to user.");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to submit completion");
    }
  };

  const completeBooking = async (bookingId) => {
    const otp = prompt("Enter the OTP given by user:");
    if (!otp) return;

    try {
      await axios.put(
        `http://localhost:5000/api/bookings/${bookingId}/complete`,
        { otp },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchBookings();
      alert("Booking completed successfully!");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to complete booking");
    }
  };

  const filteredBookings =
    view === "all" ? bookings : bookings.filter((b) => b.status === view);

  if (loading) return <p>Loading bookings...</p>;
  if (error) return <p className="error-message">{error}</p>;

  return (
    <div>
      <EmpHeader />
      <div className="bookings-container">
        <h2>Bookings</h2>

        <div className="filter-buttons">
          <button onClick={() => setView("pending")}>Pending</button>
          <button onClick={() => setView("approved")}>Approved</button>
          <button onClick={() => setView("completed")}>Completed</button>
          <button onClick={() => setView("rejected")}>Rejected</button>
          <button onClick={() => setView("all")}>All</button>
        </div>

        {filteredBookings.length === 0 ? (
          <p>No {view} bookings found.</p>
        ) : (
          filteredBookings.map((b) => (
            <div key={b._id} className="booking-card">
              <span className={`status-badge ${b.status}`}>
                {b.status.toUpperCase()}
              </span>
              <p>
                <strong>Client:</strong> {b.userName}
              </p>
              <p>
                <strong>Date:</strong>{" "}
                {new Date(b.date).toLocaleDateString()} {b.time}
              </p>
              <p>
                <strong>Issue:</strong> {b.issue}
              </p>
              <p>
                <strong>Contact:</strong>{" "}
                <a
                  href={`https://wa.me/${b.userContact}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FaWhatsapp /> {b.userContact}
                </a>
              </p>
              <p>
                <strong>Address:</strong> {b.userAddress}
              </p>

              {(role === "admin" || role === "employee") &&
                b.status === "pending" && (
                  <div className="booking-buttons">
                    <button onClick={() => updateStatus(b._id, "approved")}>
                      Approve
                    </button>
                    <button onClick={() => updateStatus(b._id, "rejected")}>
                      Reject
                    </button>
                    <button onClick={() => deleteBooking(b._id)}>Delete</button>
                  </div>
                )}

              {role === "employee" &&
                b.status === "approved" &&
                !b.completionStatus && (
                  <button onClick={() => submitCompletion(b._id)}>
                    Submit Completion
                  </button>
                )}

              {role === "employee" && b.status === "pending-user-confirm" && (
                <button onClick={() => completeBooking(b._id)}>
                  Mark Completed (OTP)
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
