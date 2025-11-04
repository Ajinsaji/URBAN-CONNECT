import React, { useEffect, useState } from "react";
import axios from "axios";
import EmpHeader from "./EmpHeader";
import "./EmpPayments.css";

export default function EmpPayments() {
  const [payments, setPayments] = useState([]);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const employeeId = localStorage.getItem("employeeId");
  const token = localStorage.getItem("employeeToken");

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/bookings/employee", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const completedWorks = res.data.filter(
          (b) =>
            b.employeeId === employeeId &&
            b.completionStatus === "completed"
        );

        setPayments(completedWorks);

        const total = completedWorks.reduce(
          (sum, b) => sum + (b.amountReceivedByEmployee || 0),
          0
        );
        setTotalEarnings(total);
      } catch (err) {
        console.error("Error fetching payments:", err);
        setError("Failed to fetch payment details.");
      } finally {
        setLoading(false);
      }
    };

    if (employeeId && token) {
      fetchPayments();
    } else {
      setError("Employee not logged in");
      setLoading(false);
    }
  }, [employeeId, token]);

  if (loading) return <p className="loading">Loading payments...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div className="emp-payments-container">
      <EmpHeader />
      <div className="payments-header">
        <h1>💰 Payment Details</h1>
        <h2>
          Total Earnings:{" "}
          <span className="total-earnings">₹{totalEarnings}</span>
        </h2>
      </div>

      {payments.length === 0 ? (
        <p className="no-payments">No completed works yet.</p>
      ) : (
        <table className="payments-table">
          <thead>
            <tr>
              <th>Booking ID</th>
              <th>Customer</th>
              <th>Amount</th>
              <th>Date Completed</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p._id}>
                <td>{p._id}</td>
                <td>{p.userName || "Unknown"}</td>
                <td>₹{p.amountReceivedByEmployee || 0}</td>
                <td>{new Date(p.updatedAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
