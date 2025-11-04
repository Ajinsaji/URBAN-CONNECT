import React, { useEffect, useState } from "react";
import AdminHeader from "./AdminHeader";
import axios from "axios";
import {
  FaTools,
  FaUsers,
  FaUserTie,
  FaClipboardList,
  FaCheckCircle,
  FaClock,
  FaExclamationCircle,
} from "react-icons/fa";
import "./Admin.css";

function Admin() {
  const [stats, setStats] = useState({
    services: 0,
    employees: 0,
    bookings: 0,
    users: 0,
  });

  const [bookingStats, setBookingStats] = useState({
    pending: 0,
    inProgress: 0,
    completed: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token"); // ✅ get token fresh
        if (!token) {
          console.error("No token found. Please login again.");
          return;
        }

        const headers = { Authorization: `Bearer ${token}` }; // ✅ common headers

        const [servicesRes, employeesRes, bookingsRes, usersRes] =
          await Promise.all([
            axios.get("http://localhost:5000/api/services", { headers }),
            axios.get("http://localhost:5000/api/employees", { headers }),
            axios.get("http://localhost:5000/api/bookings", { headers }),
            axios.get("http://localhost:5000/api/users", { headers }),
          ]);

        const allBookings = bookingsRes.data;

        const pendingCount = allBookings.filter(
          (b) => b.status === "pending" || b.status === "approved"
        ).length;

        const inProgressCount = allBookings.filter(
          (b) => b.status === "approved" && b.completionStatus !== "completed"
        ).length;

        const completedCount = allBookings.filter(
          (b) => b.completionStatus === "completed"
        ).length;

        setStats({
          services: servicesRes.data.length,
          employees: employeesRes.data.length,
          bookings: allBookings.length,
          users: usersRes.data.length,
        });

        setBookingStats({
          pending: pendingCount,
          inProgress: inProgressCount,
          completed: completedCount,
        });
      } catch (err) {
        console.error("Error fetching stats:", err);
      }
    };

    fetchStats();
  }, []);

  return (
    <div>
      <AdminHeader />

      <div className="main-content">
        <div className="admin-container">
          <div className="admin-welcome">Welcome Admin to UrbanConnect </div>

          {/* Dashboard Cards */}
          <div className="dashboard-cards">
            <div
              className="card clickable"
              onClick={() => (window.location.href = "/AdminAddService")}
            >
              <FaTools className="card-icon" />
              <h3>{stats.services}</h3>
              <p>Services Available</p>
              <small>Click to manage services</small>
            </div>

            <div
              className="card clickable"
              onClick={() => (window.location.href = "/viewemployee")}
            >
              <FaUserTie className="card-icon" />
              <h3>{stats.employees}</h3>
              <p>Employees</p>
              <small>Click to view employee details</small>
            </div>

            <div
              className="card clickable"
              onClick={() => (window.location.href = "/allBookings")}
            >
              <FaClipboardList className="card-icon" />
              <h3>{stats.bookings}</h3>
              <p>Total Bookings</p>
              <small>Click to manage all bookings</small>
            </div>

            <div
              className="card clickable"
              onClick={() => (window.location.href = "/viewuser")}
            >
              <FaUsers className="card-icon" />
              <h3>{stats.users}</h3>
              <p>Registered Users</p>
              <small>Click to view users</small>
            </div>
          </div>

          {/* Booking Overview */}
          <div className="booking-overview">
            <h2>📊 Booking Status Overview</h2>
            <div className="booking-cards">
              <div className="booking-card pending">
                <FaExclamationCircle className="booking-icon" />
                <h3>{bookingStats.pending}</h3>
                <p>Pending / Awaiting Approval</p>
              </div>

              <div className="booking-card in-progress">
                <FaClock className="booking-icon" />
                <h3>{bookingStats.inProgress}</h3>
                <p>In Progress / Work Ongoing</p>
              </div>

              <div className="booking-card completed">
                <FaCheckCircle className="booking-icon" />
                <h3>{bookingStats.completed}</h3>
                <p>Completed / Payment Received</p>
              </div>
            </div>
            <small>Hover or click a card for more details.</small>
          </div>

          {/* Quick Actions */}
          <div className="quick-actions">
            <button
              className="action-button"
              onClick={() => (window.location.href = "/AdminAddService")}
            >
              Add Service
            </button>
            <button
              className="action-button"
              onClick={() => (window.location.href = "/viewemployee")}
            >
              View Employees
            </button>
            <button
              className="action-button"
              onClick={() => (window.location.href = "/allBookings")}
            >
              Manage Bookings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Admin;
