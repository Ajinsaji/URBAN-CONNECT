import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import AdminHeader from "./AdminHeader";
import "./EmployeeDetails.css";

function EmployeeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    axios
      .get(`http://localhost:5000/api/employees/id/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        const emp = res.data;

        emp.imageUrl = emp.image
          ? emp.image.startsWith("http")
            ? emp.image
            : `http://localhost:5000/uploads/${emp.image}`
          : "/default-avatar.png";

        emp.jobTitle = emp.jobs && emp.jobs.length > 0 ? emp.jobs[0] : "Not Assigned";
        emp.job = emp.jobs && emp.jobs.length > 0 ? emp.jobs[0] : "Not Assigned";
        emp.message = emp.message || "No message";

        setEmployee(emp);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Failed to fetch employee details.");
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="loading">Loading employee details...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!employee) return <div>No employee found.</div>;

  return (
    <div className="employee-details-page">
      <AdminHeader />
      <div className="main-content">
        <div className="employee-details-container">
          <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>

          <div className="employee-details-card">
            <div className="employee-image-wrapper">
              <img
                src={employee.imageUrl}
                alt={employee.name}
                className="employee-detail-image"
              />
            </div>

            <div className="employee-detail-info">
              <h2>{employee.name}</h2>
              <p><strong>Employee ID:</strong> {employee.employeeId}</p>
              <p><strong>Job Title:</strong> {employee.jobTitle}</p>
              <p><strong>Job Category:</strong> {employee.job}</p>
              <p><strong>Experience:</strong> {employee.experience || 0} years</p>
              <p><strong>Skills:</strong> {employee.skills || "N/A"}</p>
              <p><strong>State:</strong> {employee.state || "N/A"}</p>
              <p><strong>District:</strong> {employee.district || "N/A"}</p>
              <p><strong>Place:</strong> {employee.place || "N/A"}</p>
              <p>
                <strong>Contact:</strong> {employee.phone || "N/A"}{" "}
                {employee.phone && (
                  <a href={`https://wa.me/${employee.phone}`} target="_blank" rel="noopener noreferrer">
                    WhatsApp
                  </a>
                )}
              </p>
              <p><strong>Availability:</strong> {employee.availability ? "Yes" : "No"}</p>
              <p><strong>Fees:</strong> ₹{employee.fees || "N/A"}</p>
              <p><strong>Address:</strong> {employee.address || "N/A"}</p>
              <p><strong>Message:</strong> {employee.message}</p>

              <button className="edit-btn" onClick={() => navigate(`/edit-employee/${employee._id}`)}>✎ Edit</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EmployeeDetails;
