import React, { useEffect, useState } from "react";
import axios from "axios";
import "./BookingHistory.css";
import Header from "./Header";
import { useNavigate } from "react-router-dom";

export default function BookingHistory() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/loginpage"); 
  };

  const openCancelModal = (booking) => {
    setSelectedBooking(booking);
    setCancelReason("");
    setShowModal(true);
  };

  const closeCancelModal = () => {
    setShowModal(false);
    setSelectedBooking(null);
  };

  const handleCancelBooking = async () => {
    if (!cancelReason) return; 
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:5000/api/bookings/cancel/${selectedBooking._id}`,
        { reason: cancelReason, previousStatus: selectedBooking.status },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setBookings(prev =>
        prev.map(b =>
          b._id === selectedBooking._id
            ? { ...b, status: "cancelled", cancellationReason: cancelReason, previousStatus: selectedBooking.status }
            : b
        )
      );

      closeCancelModal();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to cancel booking");
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user"));

    if (!token || !user) {
      alert("Please login to view your booking history.");
      handleLogout();
      return;
    }

    const fetchBookings = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/bookings/user/${user.userId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const sortedBookings = res.data.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );

        setBookings(sortedBookings);
      } catch (err) {
        setError("Failed to fetch bookings.");
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [navigate]);

  if (loading) return <div className="loading">Loading your bookings...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div>
      <Header />
      <div className="booking-history-container">
        <h2>Your Booking History</h2>
        {bookings.length === 0 ? (
          <p className="no-data">No bookings found.</p>
        ) : (
          bookings.map((booking, index) => (
            <div
              key={booking._id}
              className={`booking-card ${index === 0 ? "latest-booking" : ""}`}
              style={{
                borderLeftColor:
                  booking.status === "completed"
                    ? "#5cb85c"
                    : booking.status === "pending"
                    ? "#f0ad4e"
                    : booking.status === "cancelled"
                      ? booking.previousStatus === "approved"
                        ? "#ff5733"
                        : "#d9534f"
                      : "#0275d8",
              }}
            >
              <div className="status-badge-container">
                <span className={`status ${booking.status}`}>
                  {booking.status === "cancelled" && booking.previousStatus === "approved"
                    ? "Cancelled (After Approval)"
                    : booking.status}
                </span>
              </div>
              <h3 className="booking-card-title">
                {booking.job || "Not Assigned"} - {booking.employeeName || "Not Assigned"}
              </h3>
              <p><strong>Employee Name:</strong> {booking.employeeName}</p>
              <p><strong>Job:</strong> {booking.job || "Not Assigned"}</p>
              <p><strong>Fees:</strong> ₹{booking.fees || 0}</p>
              <p><strong>Scheduled Date:</strong> {new Date(booking.date).toLocaleDateString()}</p>
              <p><strong>Scheduled Time:</strong> {booking.time || "Not Assigned"}</p>
              <p><strong>User Address:</strong> {booking.userAddress}</p>
              <p><strong>Issue/Task:</strong> {booking.issue}</p>
              <p><strong>Booked On:</strong> {new Date(booking.createdAt).toLocaleString()}</p>

              {(booking.status === "pending" || booking.status === "approved") && (
                <button
                  className="cancel-btn"
                  onClick={() => openCancelModal(booking)}
                >
                  Cancel Booking
                </button>
              )}
            </div>
          ))
        )}
      </div>

    
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Cancel Booking</h3>
            <textarea
              placeholder="Enter reason for cancellation"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
            />
            <div className="modal-buttons">
              <button onClick={handleCancelBooking}>Confirm Cancel</button>
              <button onClick={closeCancelModal}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
