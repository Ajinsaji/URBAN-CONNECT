import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./EmpHeader.css";
import { FaHome, FaUser, FaBell, FaClipboardList, FaCog } from "react-icons/fa";
import axios from "axios";

export default function EmpHeader() {
  const navigate = useNavigate();
  const [notifCount, setNotifCount] = useState(0);
  const token = localStorage.getItem("employeeToken");

  const fetchNewBookings = async () => {
    if (!token) return;

    try {
      const res = await axios.get("http://localhost:5000/api/bookings/employee", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const bookings = res.data || [];
      const pendingCount = bookings.filter((b) => b.status === "pending").length;
      setNotifCount(pendingCount);
    } catch (err) {
      console.error("Failed to fetch bookings", err);
    }
  };

  useEffect(() => {
    fetchNewBookings();
    const interval = setInterval(fetchNewBookings, 5000);
    return () => clearInterval(interval);
  }, [token]);

  return (
    <header className="emp-header">
      <div className="emp-logo" onClick={() => navigate("/emp-home")}>
        <span>Urban Connect</span>
      </div>

      <nav className="emp-nav">
        <ul>
          <li>
            <Link to="/home">
              <FaHome className="icon" /> Home
            </Link>
          </li>
          <li className="notif-wrapper">
            <Link to="/emp-bookings">
              <FaBell className="icon" /> New Bookings
              {notifCount > 0 && <span className="notif-count">{notifCount}</span>}
            </Link>
          </li>
          <li>
            <Link to="/emp-profile">
              <FaUser className="icon" /> Profile
            </Link>
          </li>
          <li>
            <Link to="/emp-settings">
              <FaCog className="icon" /> Settings
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
