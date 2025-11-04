import React, { useEffect, useState } from "react";

export default function EmpNotifications() {
  const [notifications, setNotifications] = useState([]);
  const token = localStorage.getItem("employeeToken");

  useEffect(() => {
    fetch("http://localhost:5000/api/notifications", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => setNotifications(data))
      .catch(err => console.error(err));
  }, [token]);

  return (
    <div style={{ padding: "20px" }}>
      <h2>Notifications</h2>
      {notifications.length === 0 ? (
        <p>No notifications</p>
      ) : (
        notifications.map(n => (
          <div key={n._id} style={{ border: "1px solid #ccc", margin: "10px 0", padding: "10px", borderRadius: "6px" }}>
            <p>{n.message}</p>
            <p style={{ fontSize: "0.85rem", color: "#666" }}>{new Date(n.createdAt).toLocaleString()}</p>
          </div>
        ))
      )}
    </div>
  );
}
