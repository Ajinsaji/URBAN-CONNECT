import React, { useEffect, useState } from "react";
import axios from "axios";
import "./ViewUser.css";
import AdminHeader from "./AdminHeader";

function ViewUser() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/users");
      setUsers(res.data);
      setError(null);
    } catch (err) {
      setError("Failed to fetch users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const toggleBan = async (user) => {
    try {
      if (user.banned) {
        await axios.put(`http://localhost:5000/api/users/unban/${user._id}`);
      } else {
        await axios.put(`http://localhost:5000/api/users/ban/${user._id}`);
      }
      fetchUsers();
    } catch (err) {
      alert("Failed to update user status.");
      console.error(err);
    }
  };

  if (loading) return <p>Loading users...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <div>
      <AdminHeader />
      <div className="main-content">
        <div className="view-user-container">
          <h2>All Registered Users</h2>
          {users.length === 0 ? (
            <p>No users found.</p>
          ) : (
            <table className="view-user-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Banned</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id} style={{ opacity: user.banned ? 0.6 : 1 }}>
                    <td>{user.name || "-"}</td>
                    <td>{user.email}</td>
                    <td>{user.role || "User"}</td>
                    <td>{user.banned ? "Yes" : "No"}</td>
                    <td>
                      <button
                        onClick={() => toggleBan(user)}
                        style={{
                          backgroundColor: user.banned ? "#4CAF50" : "#f44336",
                          color: "white",
                          border: "none",
                          padding: "6px 12px",
                          cursor: "pointer",
                          borderRadius: "4px",
                        }}
                      >
                        {user.banned ? "Unban" : "Ban"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export default ViewUser;
