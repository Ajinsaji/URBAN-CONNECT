import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import AdminHeader from "./AdminHeader";
import "./ViewEmployee.css";

function ViewEmployee() {
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [jobFilter, setJobFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const navigate = useNavigate();

  const fetchEmployees = async () => {
    const token = localStorage.getItem("token");

    try {
      const res = await axios.get("http://localhost:5000/api/employees", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const employeesWithJob = res.data.map(emp => {
        let imageUrl = "/default-avatar.png"; // fallback

        if (emp.image) {
          imageUrl = emp.image.startsWith("http")
            ? emp.image
            : `http://localhost:5000/uploads/${emp.image}`;
        }

        return {
          ...emp,
          job: emp.job || (emp.jobs && emp.jobs.length > 0 ? emp.jobs[0] : "Not Assigned"),
          imageUrl,
        };
      });

      setEmployees(employeesWithJob);
      setFilteredEmployees(employeesWithJob);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch employees.");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    let filtered = [...employees];

    if (search.trim() !== "") {
      filtered = filtered.filter(
        emp =>
          (emp.employeeId || "").toLowerCase().includes(search.toLowerCase()) ||
          (emp.phone || "").toLowerCase().includes(search.toLowerCase())
      );
    }

    if (jobFilter) {
      filtered = filtered.filter(emp => emp.job === jobFilter);
    }

    if (statusFilter) {
      filtered = filtered.filter(
        emp => (emp.status || "inactive").toLowerCase() === statusFilter
      );
    }

    setFilteredEmployees(filtered);
  }, [search, jobFilter, statusFilter, employees]);

  const handleStatusChange = async (id, newStatus) => {
    const token = localStorage.getItem("token");
    try {
      await axios.put(
        `http://localhost:5000/api/employees/id/${id}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchEmployees();
    } catch (err) {
      console.error("Error updating status:", err);
      alert(err.response?.data?.message || "Failed to update status");
    }
  };

  const jobOptions = [...new Set(employees.map(emp => emp.job || "Not Assigned"))];

  if (loading) return <div className="loading">Loading employees...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div>
      <AdminHeader />
      <div className="main-content sidebar-padding">
        <div className="employee-container">
          <h2>All Employees</h2>

          {/* Filters */}
          <div className="filters">
            <input
              type="text"
              placeholder="Search by ID or Phone"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <select value={jobFilter} onChange={e => setJobFilter(e.target.value)}>
              <option value="">All Jobs</option>
              {jobOptions.map((job, idx) => (
                <option key={idx} value={job}>{job}</option>
              ))}
            </select>
            <button onClick={() => setStatusFilter("active")}>Active</button>
            <button onClick={() => setStatusFilter("inactive")}>Inactive</button>
            <button onClick={() => setStatusFilter("banned")}>Banned</button>
            <button onClick={() => setStatusFilter("")}>All</button>
          </div>

          {filteredEmployees.length === 0 ? (
            <p>No employees found.</p>
          ) : (
            <div className="employee-grid">
              {filteredEmployees.map(emp => (
                <div className="employee-card" key={emp._id}>
                  <img src={emp.imageUrl} alt={emp.name} className="employee-image" />
                  <div className="employee-info">
                    <h3>{emp.name}</h3>
                    <p><strong>Employee Id:</strong> {emp.employeeId}</p>
                    <p><strong>Job:</strong> {emp.job}</p>
                    <p><strong>Experience:</strong> {emp.experience || 0} years</p>

                    <div className="status-section">
                      <span className={`status-badge ${emp.status}`}>
                        {emp.status ? emp.status.toUpperCase() : "INACTIVE"}
                      </span>

                      <select
                        value={emp.status ? emp.status.toLowerCase() : "inactive"}
                        onChange={e => handleStatusChange(emp._id, e.target.value)}
                        className="status-dropdown"
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="banned">Banned</option>
                      </select>
                    </div>

                    {/* Updated: Two Buttons */}
                    <div className="employee-action-buttons">
                      <button
                        className="view-details-btn"
                        onClick={() => navigate(`/employee/${emp._id}`)}
                      >
                        View Employee Details
                      </button>
                      <button
                        className="view-history-btn"
                        onClick={() => navigate(`/employee-work-history/${emp._id}`)}
                      >
                        View Work History
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ViewEmployee;
