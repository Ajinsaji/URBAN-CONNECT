import React, { useEffect, useState } from "react";
import axios from "axios";
import Header from "./Header";
import { useNavigate } from "react-router-dom";
import "./UserNotifications.css";

export default function UserNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [amountInputs, setAmountInputs] = useState({});
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportNotif, setReportNotif] = useState(null);
  const [reportText, setReportText] = useState("");

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!user || !token) {
      alert("Please login to view your notifications.");
      navigate("/loginpage");
      return;
    }

    const fetchNotifications = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/notifications", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setNotifications(res.data.data);
      } catch (err) {
        console.error("Axios Error:", err.response?.data || err.message);
        setError("Failed to load notifications");
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [user, token, navigate]);

  const markRead = async (id) => {
    try {
      await axios.put(
        `http://localhost:5000/api/notifications/read/${id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
    } catch (err) {
      console.error("Mark Read Error:", err.message);
    }
  };

  const handleAmountChange = (id, value) => {
    // Convert value to number immediately for consistency
    setAmountInputs((prev) => ({ ...prev, [id]: value }));
  };

  const verifyAmount = async (notif) => {
    const enteredAmount = Number(amountInputs[notif._id]);
    if (!enteredAmount || isNaN(enteredAmount) || enteredAmount <= 0) {
      alert("Please enter a valid numeric amount.");
      return;
    }

    try {
      const res = await axios.post(
        `http://localhost:5000/api/notifications/verify-amount/${notif.link
          .split("/")
          .pop()}`,
        { amountPaid: enteredAmount },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.message.includes("mismatch")) {
        alert(res.data.message);
        setReportNotif(notif);
        setShowReportModal(true);
      } else {
        alert("Amount verified successfully!");
        markRead(notif._id);
      }
    } catch (err) {
      console.error("Verification Error:", err.response?.data || err.message);
      alert(err.response?.data?.message || "Error verifying amount.");
    }
  };

  const submitReport = async () => {
    if (!reportText.trim()) {
      alert("Please provide a reason for reporting.");
      return;
    }

    try {
      await axios.post(
        `http://localhost:5000/api/notifications/report/${reportNotif._id}`,
        { message: reportText },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Report submitted successfully!");
      setShowReportModal(false);
      setReportText("");
      setReportNotif(null);
    } catch (err) {
      console.error("Report Error:", err.response?.data || err.message);
      alert("Failed to submit report. Try again later.");
    }
  };

  if (loading) return <p className="loading-text">Loading notifications...</p>;
  if (error) return <p className="error-text">{error}</p>;

  return (
    <div>
      <Header />
      <div className="notifications-container">
        <h2>Your Notifications</h2>
        {notifications.length === 0 && <p>No notifications found.</p>}
        <ul>
          {notifications.map((notif) => (
            <li key={notif._id} className={notif.read ? "read" : "unread"}>
              <h4>{notif.title}</h4>
              <p>{notif.message}</p>

              {/* Show Employee ID if available */}
              {notif.employeeId && (
                <p>
                  <strong>Employee ID:</strong> {notif.employeeId}
                </p>
              )}

              {notif.link && notif.linkText && (
                <a href={notif.link} style={{ color: "#007bff" }}>
                  {notif.linkText}
                </a>
              )}

              {!notif.read && notif.amount && (
                <div style={{ marginTop: "10px" }}>
                  <input
                    type="number"
                    placeholder="Enter Amount Paid"
                    value={amountInputs[notif._id] || ""}
                    onChange={(e) =>
                      handleAmountChange(notif._id, e.target.value)
                    }
                    style={{ width: "140px", marginRight: "10px" }}
                  />
                  <button
                    onClick={() => verifyAmount(notif)}
                    className="verify-btn"
                  >
                    Verify Amount
                  </button>
                </div>
              )}

              {!notif.read && !notif.amount && (
                <button
                  onClick={() => markRead(notif._id)}
                  className="mark-read-btn"
                >
                  Mark as Read
                </button>
              )}

              <small style={{ display: "block", marginTop: "5px" }}>
                {new Date(notif.createdAt).toLocaleString()}
              </small>
            </li>
          ))}
        </ul>
      </div>

      {showReportModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Report Issue</h3>
            <p>
              You are reporting a mismatch for:{" "}
              <strong>{reportNotif?.title}</strong>
            </p>
            <textarea
              placeholder="Describe the issue..."
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
            />
            <div className="modal-buttons">
              <button className="submit-report" onClick={submitReport}>
                Submit Report
              </button>
              <button
                className="cancel-report"
                onClick={() => setShowReportModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
