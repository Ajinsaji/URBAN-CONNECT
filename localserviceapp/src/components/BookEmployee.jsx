import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Header from "./Header";
import "./BookEmployee.css";

function BookEmployee() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [bookingInfo, setBookingInfo] = useState({
    userName: "",
    userContact: "",
    userAddress: "",
    date: "",
    time: "",
    issue: "",
  });

  const [user, setUser] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      alert("You must be logged in to book an employee.");
      navigate("/loginpage");
      return;
    }

    const parsedUser = JSON.parse(storedUser);
    setUser(parsedUser);
    setBookingInfo((prev) => ({
      ...prev,
      userName: parsedUser.name || "",
      userContact: parsedUser.phone || "",
      userAddress: parsedUser.address || "",
    }));

    axios
      .get(`http://localhost:5000/api/employees/id/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setEmployee(res.data);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load employee details.");
        setLoading(false);
      });
  }, [id, navigate, token]);

  const handleChange = (e) => {
    setBookingInfo({ ...bookingInfo, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");
    setSuccessMessage("");

    const { userName, userContact, userAddress, date, time, issue } = bookingInfo;

    if (!userName || !userContact || !userAddress || !date || !issue) {
      setError("Please fill all required fields");
      setIsSubmitting(false);
      return;
    }

    try {
      await axios.post(
        "http://localhost:5000/api/bookings",
        {
          employeeId: employee.employeeId,
          userId: user.userId,
          userName,
          userContact,
          userAddress,
          date,
          time,
          issue,
          job: employee.jobs && employee.jobs.length ? employee.jobs[0] : "Not Assigned",
          fees: employee.fees || 0,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Show popup
      setSuccessMessage("✅ Booking successful!");

      setBookingInfo({
        userName: user.name || "",
        userContact: user.phone || "",
        userAddress: user.address || "",
        date: "",
        time: "",
        issue: "",
      });

      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "❌ Booking failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <div className="loading">Loading employee details...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div>
      <Header />
      <div className="booking-container">
        <h2 className="booking-title">
          Book {employee.jobs && employee.jobs.length ? employee.jobs[0] : "Not Assigned"}: {employee.name}
        </h2>

        <div className="employee-info-box">
          <p><strong>Name:</strong> {employee.name}</p>
          <p><strong>Job:</strong> {employee.jobs && employee.jobs.length ? employee.jobs[0] : "Not Assigned"}</p>
          <p><strong>Skills:</strong> {employee.skills}</p>
          <p><strong>Experience:</strong> {employee.experience} years</p>
          <p><strong>District:</strong> {employee.district}</p>
          <p><strong>Place:</strong> {employee.place}</p>
          <p><strong>Locations:</strong> {employee.locations.join(", ") || "Not provided"}</p>
          <p><strong>Min Charge:</strong> ₹{employee.fees}</p>
        </div>

        {successMessage && (
          <div className="success-popup-box">
            <p>{successMessage}</p>
          </div>
        )}
        {error && <div className="error">{error}</div>}

        <form onSubmit={handleSubmit} className="booking-form">
          <input
            type="text"
            name="userAddress"
            placeholder="Address, Place, city, building number, pin code"
            value={bookingInfo.userAddress}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="userName"
            placeholder="Your Name"
            value={bookingInfo.userName}
            onChange={handleChange}
            required
          />
          <input
            type="tel"
            name="userContact"
            placeholder="Contact Number"
            value={bookingInfo.userContact}
            onChange={handleChange}
            required
            pattern="[0-9]{10}"
            title="Enter a valid 10-digit phone number"
          />
          <input
            type="date"
            name="date"
            value={bookingInfo.date}
            onChange={handleChange}
            required
          />
          <input
            type="time"
            name="time"
            value={bookingInfo.time}
            onChange={handleChange}
          />
          <textarea
            name="issue"
            placeholder="Describe the issue / task"
            value={bookingInfo.issue}
            onChange={handleChange}
            required
          />
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Booking..." : "Confirm Booking"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default BookEmployee;
