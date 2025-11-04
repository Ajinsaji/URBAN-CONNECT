import React, { useEffect, useState } from "react";
import axios from "axios";
import "./MonthlyEarnings.css";
import AdminHeader from "./AdminHeader";

function MonthlyEarnings() {
  const [earnings, setEarnings] = useState([]);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [showHistory, setShowHistory] = useState(null); // employee ID for modal
  const [historyData, setHistoryData] = useState([]);

  const fetchEarnings = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/admin/earnings/monthly", {
        params: { month, year },
      });
      setEarnings(res.data.data || []);

      // Calculate total earnings
      const total = res.data.data?.reduce((sum, emp) => sum + emp.totalEarnings, 0);
      setTotalEarnings(total || 0);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchEmployeeHistory = async (employeeId) => {
    try {
      const res = await axios.get("http://localhost:5000/api/admin/earnings/employee-history", {
        params: { employeeId, month, year },
      });
      setHistoryData(res.data.data || []);
      setShowHistory(employeeId);
    } catch (error) {
      console.error(error);
    }
  };

  const closeHistory = () => {
    setShowHistory(null);
    setHistoryData([]);
  };

  useEffect(() => {
    fetchEarnings();
  }, []);

  return (
    <div>
      <AdminHeader />
      <div className="monthly-earnings-page">
        {/* Top total earnings card */}
        <div className="total-earnings-card">
          <h3>Total Completed Earnings</h3>
          <p>₹{totalEarnings}</p>
        </div>

        {/* Month-Year filters */}
        <div className="filter-section">
          <input
            type="number"
            placeholder="Month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            min="1"
            max="12"
          />
          <input
            type="number"
            placeholder="Year"
            value={year}
            onChange={(e) => setYear(e.target.value)}
          />
          <button onClick={fetchEarnings}>Filter</button>
        </div>

        {/* Employee earnings cards */}
        <div className="cards-container">
          {earnings.length === 0 && <p>No earnings found.</p>}
          {earnings.map((emp) => (
            <div className="earnings-card" key={emp.employeeId}>
              <h3>{emp.employeeName}</h3>
              <p><strong>Employee ID:</strong> {emp.employeeId}</p>
              <p><strong>Total Earnings:</strong> ₹{emp.totalEarnings}</p>
              <button
                className="history-btn"
                onClick={() => fetchEmployeeHistory(emp.employeeId)}
              >
                See History
              </button>
            </div>
          ))}
        </div>

        {/* Employee history modal */}
        {showHistory && (
          <div className="history-modal">
            <div className="history-content">
              <h3>Employee {showHistory} - Jobs for {month}/{year}</h3>
              <button className="close-btn" onClick={closeHistory}>X</button>
              <table>
                <thead>
                  <tr>
                    <th>Job ID</th>
                    <th>User Name</th>
                    <th>User ID</th>
                    <th>Phone</th>
                    <th>Amount</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {historyData.length === 0 && (
                    <tr><td colSpan="6">No records found.</td></tr>
                  )}
                  {historyData.map((job) => (
                    <tr key={job._id}>
                      <td>{job._id}</td>
                      <td>{job.userName}</td>
                      <td>{job.userId}</td>
                      <td>{job.userContact}</td>
                      <td>₹{job.fees}</td>
                      <td>{new Date(job.date).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default MonthlyEarnings;
