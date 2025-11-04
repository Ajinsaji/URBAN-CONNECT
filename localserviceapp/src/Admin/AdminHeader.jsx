import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import axios from "axios";
import {
  FaHome,
  FaUserPlus,
  FaUsers,
  FaUserTie,
  FaClipboardList,
  FaTasks,
  FaUserCircle,
  FaSignOutAlt,
  FaTools,
  FaBell,
  FaRupeeSign,
} from "react-icons/fa";
import "./AdminHeader.css";

function AdminHeader() {
  const [newMemberCount, setNewMemberCount] = useState(0);
  const [pendingBookingsCount, setPendingBookingsCount] = useState(0);
  const [cancelledBookingsCount, setCancelledBookingsCount] = useState(0);
  const [notificationsCount, setNotificationsCount] = useState(0);
  const [earnings, setEarnings] = useState(0);

  useEffect(() => {
    fetchCounts();
    const interval = setInterval(fetchCounts, 2000); // refresh every 2 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchCounts = async () => {
    try {
      const token = localStorage.getItem("token"); 
      if (!token) {
        console.error("No token found. Please login again.");
        return;
      }

      const headers = { Authorization: `Bearer ${token}` }; 

      // Pending members
      const memberRes = await axios.get(
        "http://localhost:5000/api/join/pending/all", 
        { headers }
      );
      setNewMemberCount(memberRes.data.data?.length || 0);

      // Pending bookings
      const bookingRes = await axios.get(
        "http://localhost:5000/api/bookings/pending/count",
        { headers }
      );
      const pendingCount = bookingRes.data.count || 0;
      setPendingBookingsCount(pendingCount);

      // Cancelled bookings (new cancellations)
      const cancelledRes = await axios.get(
        "http://localhost:5000/api/bookings/cancelled/count", 
        { headers }
      );
      const cancelledCount = cancelledRes.data.count || 0;
      setCancelledBookingsCount(cancelledCount);

      // Total notifications = pending + new cancellations
      setNotificationsCount(pendingCount + cancelledCount);

      // Optional: Earnings placeholder
      setEarnings(0);

    } catch (error) {
      console.error("Error fetching counts:", error);
    }
  };

  return (
    <aside className="admin-header">
      <div className="logo">⚡ Admin Panel</div>

      <nav className="admin-nav">
        <ul>
          <li>
            <NavLink to="/admin" className={({ isActive }) => (isActive ? "active" : "")}>
              <FaHome className="icon" /> Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/AdminAddService" className={({ isActive }) => (isActive ? "active" : "")}>
              <FaTools className="icon" /> Add Services
            </NavLink>
          </li>
          <li>
            <NavLink to="/addemployee" className={({ isActive }) => (isActive ? "active" : "")}>
              <FaUserPlus className="icon" /> Add Employees
            </NavLink>
          </li>
          <li>
            <NavLink to="/viewuser" className={({ isActive }) => (isActive ? "active" : "")}>
              <FaUsers className="icon" /> View Users
            </NavLink>
          </li>
          <li>
            <NavLink to="/viewemployee" className={({ isActive }) => (isActive ? "active" : "")}>
              <FaUserTie className="icon" /> View Employees
            </NavLink>
          </li>
          <li>
            <NavLink to="/newmember" className={({ isActive }) => (isActive ? "active" : "")}>
              <FaClipboardList className="icon" /> New Member
              {newMemberCount > 0 && <span className="badge">{newMemberCount}</span>}
            </NavLink>
          </li>
          <li>
            <NavLink to="/allBookings" className={({ isActive }) => (isActive ? "active" : "")}>
              <FaTasks className="icon" /> All Bookings
              {pendingBookingsCount > 0 && <span className="badge">{pendingBookingsCount}</span>}
            </NavLink>
          </li>
          <li>
            <NavLink to="/monthly-earnings" className={({ isActive }) => (isActive ? "active" : "")}>
              <FaRupeeSign className="icon" /> Earnings
            </NavLink>
          </li>

          <li>
            <NavLink to="/notifications" className={({ isActive }) => (isActive ? "active" : "")}>
              <FaBell className="icon" /> Notifications
              {notificationsCount > 0 && <span className="badge">{notificationsCount}</span>}
            </NavLink>
          </li>
          <li>
            <NavLink to="/profile" className={({ isActive }) => (isActive ? "active" : "")}>
              <FaUserCircle className="icon" /> User Side View
            </NavLink>
          </li>
          <li className="logout">
            <NavLink to="/loginpage" className={({ isActive }) => (isActive ? "active" : "")}>
              <FaSignOutAlt className="icon" /> Log out
            </NavLink>
          </li>
        </ul>
      </nav>
    </aside>
  );
}

export default AdminHeader;
