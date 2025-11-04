import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import EmpHeader from "./EmpHeader";
import "./EmpApprovedWorks.css";

export default function EmpApprovedWorks() {
  const employeeToken = localStorage.getItem("employeeToken");
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [amountInputs, setAmountInputs] = useState({});
  const [otpInputs, setOtpInputs] = useState({});
  const [submitting, setSubmitting] = useState({});

  // Fetch approved works
  const fetchBookings = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/bookings/employee", {
        headers: { Authorization: `Bearer ${employeeToken}` },
      });

      const pendingBookings = res.data.filter((b) => b.status !== "completed");
      setBookings(pendingBookings);
    } catch (err) {
      console.error("Error fetching bookings:", err);
      toast.error("Failed to fetch approved works!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
    const interval = setInterval(fetchBookings, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleAmountChange = (bookingId, value) => {
    setAmountInputs((prev) => ({ ...prev, [bookingId]: value }));
  };

  const handleOtpChange = (bookingId, value) => {
    setOtpInputs((prev) => ({ ...prev, [bookingId]: value }));
  };

  // Submit amount first
  const handleSubmitAmount = async (booking) => {
    const bookingId = booking._id;
    const amount = amountInputs[bookingId];

    if (!amount || isNaN(amount) || amount <= 0) {
      toast.error("Please enter a valid amount!");
      return;
    }

    try {
      setSubmitting((prev) => ({ ...prev, [bookingId]: true }));

      const res = await axios.put(
        `http://localhost:5000/api/bookings/${bookingId}/submit-completion`,
        { amount },
        { headers: { Authorization: `Bearer ${employeeToken}` } }
      );

      toast.success(res.data.message || "Amount submitted successfully!");
      fetchBookings();
    } catch (err) {
      console.error("Error submitting amount:", err);
      toast.error(err.response?.data?.message || "Failed to submit amount!");
    } finally {
      setSubmitting((prev) => ({ ...prev, [bookingId]: false }));
    }
  };

  // Complete booking using OTP
  const handleCompleteBooking = async (booking) => {
    const bookingId = booking._id;
    const otp = otpInputs[bookingId];

    if (!otp || otp.length < 4) {
      toast.error("Please enter the OTP shared by user!");
      return;
    }

    try {
      setSubmitting((prev) => ({ ...prev, [bookingId]: true }));

      const res = await axios.put(
        `http://localhost:5000/api/bookings/${bookingId}/complete`,
        { otp },
        { headers: { Authorization: `Bearer ${employeeToken}` } }
      );

      toast.success(res.data.message || "Booking completed successfully!");
      setOtpInputs((prev) => ({ ...prev, [bookingId]: "" }));
      setBookings((prev) => prev.filter((b) => b._id !== bookingId));
    } catch (err) {
      console.error("Error completing booking:", err.response?.data || err.message);
      toast.error(err.response?.data?.message || "Failed to complete booking!");
    } finally {
      setSubmitting((prev) => ({ ...prev, [bookingId]: false }));
    }
  };

  if (loading) return <p className="loading-text">Loading approved works...</p>;

  return (
    <div>
      <EmpHeader />
      <div className="emp-approved-container">
        <h2 className="page-title">Pending Works</h2>

        {bookings.length === 0 ? (
          <p className="no-bookings">🎉 Great! You have no pending works.</p>
        ) : (
          <div className="bookings-list">
            {bookings.map((booking) => (
              <div key={booking._id} className="booking-card">
                <h3>{booking.userName}</h3>
                <p><b>Issue:</b> {booking.issue}</p>
                <p><b>Date:</b> {new Date(booking.date).toLocaleDateString()}</p>
                <p>
                  <b>Status:</b>{" "}
                  <span className={`status ${booking.status}`}>{booking.status}</span>
                </p>

                {booking.status === "approved" && (
                  <div className="amount-section">
                    <input
                      type="number"
                      placeholder="Enter Amount"
                      value={amountInputs[booking._id] || ""}
                      onChange={(e) => handleAmountChange(booking._id, e.target.value)}
                    />
                    <button
                      onClick={() => handleSubmitAmount(booking)}
                      disabled={submitting[booking._id]}
                    >
                      {submitting[booking._id] ? "Submitting..." : "Submit Amount"}
                    </button>
                  </div>
                )}

               
                {booking.status === "pending-user-confirm" && booking.amountReceivedByEmployee && (
                  <div className="otp-section">
                    <p>
                      ℹ️ Amount submitted: ₹{booking.amountReceivedByEmployee}.  
                      Enter OTP shared by user to complete booking.
                    </p>
                    <input
                      type="text"
                      placeholder="Enter OTP from user"
                      value={otpInputs[booking._id] || ""}
                      onChange={(e) => handleOtpChange(booking._id, e.target.value)}
                    />
                    <button
                      onClick={() => handleCompleteBooking(booking)}
                      disabled={submitting[booking._id]}
                    >
                      {submitting[booking._id] ? "Completing..." : "Mark as Completed"}
                    </button>
                    {!booking.userAmountVerified && (
                      <p className="pending-user-verification">
                        ⚠ Waiting for user to verify the amount before completing.
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
