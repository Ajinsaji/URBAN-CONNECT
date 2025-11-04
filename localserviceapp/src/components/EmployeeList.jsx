import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Header from "./Header";
import "./EmployeeList.css";

function EmployeeList() {
  const { job } = useParams();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (!job) return;
    const token = localStorage.getItem("token");

    const fetchEmployees = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/employees/public/job/${job}`,
          { headers: { Authorization: `Bearer ${token || ""}` } }
        );

        const employeesArray = res.data.data || [];

        const formattedEmployees = employeesArray.map((emp) => {
          let imageUrl = "https://via.placeholder.com/300x200";

          if (emp.image) {
            if (emp.image.startsWith("http")) {
              // Case 1: Already full URL
              imageUrl = emp.image;
            } else if (
              emp.image.startsWith("uploads/") ||
              emp.image.startsWith("/uploads/")
            ) {
              // Case 2: Old data stored with /uploads/
              const cleanName = emp.image.replace(/^\/?uploads\//, "");
              imageUrl = `http://localhost:5000/uploads/${cleanName}`;
            } else {
              // Case 3: Only filename
              imageUrl = `http://localhost:5000/uploads/${emp.image}`;
            }
          }

          return {
            ...emp,
            imageUrl,
            jobTitle: emp.jobs && emp.jobs.length > 0 ? emp.jobs[0] : "N/A",
          };
        });

        setEmployees(formattedEmployees);
        setError(""); // clear previous errors
      } catch (err) {
        console.error("Error fetching employees:", err);

        if (err.response?.status === 403) {
          setError(
            "Access forbidden: You don’t have permission to view these employees."
          );
        } else if (err.response?.status === 401) {
          setError("Unauthorized: Please login again.");
        } else {
          setError(err.response?.data?.message || "Error fetching employees");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchEmployees();
  }, [job]);

  if (loading) return <p className="loading">Loading employees...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div>
      <Header />
      <div className="employee-list-page">
        <h1>
          {job ? job.charAt(0).toUpperCase() + job.slice(1) : "Employees"} List
        </h1>

        {employees.length === 0 ? (
          <p className="no-data">No employees available.</p>
        ) : (
          <div className="employee-grid">
            {employees.map((emp) => (
              <div className="employee-card" key={emp._id}>
                <div className="card-top-strip"></div>
                <div className="employee-image-wrapper">
                  <img
                    src={emp.imageUrl}
                    alt={emp.name || "Employee"}
                    className="employee-image"
                  />
                </div>

                <div className="employee-info">
                  <h3>{emp.name}</h3>
                  <p><strong>Job:</strong> {emp.jobTitle}</p>
                  <p><strong>Skills:</strong> {emp.skills || "N/A"}</p>
                  <p><strong>Experience:</strong> {emp.experience || 0} years</p>
                  <p><strong>District:</strong> {emp.district || "N/A"}</p>
                  <p><strong>Place:</strong> {emp.place || "N/A"}</p>
                  <p><strong>State:</strong> {emp.state || "N/A"}</p>
                  <p><strong>Locations:</strong> {emp.locations?.join(", ") || "N/A"}</p>
                  <p><strong>Min charge:</strong> ₹{emp.fees || 0}</p>
                </div>

                <button
                  className="book-now-btn"
                  onClick={() => navigate(`/bookemployee/${emp._id}`)}
                >
                  Book Now
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default EmployeeList;
