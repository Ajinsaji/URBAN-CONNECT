import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { jwtDecode } from "jwt-decode";

import "./EmpLogin.css";

export default function EmpLogin() {
  const [formData, setFormData] = useState({ employeeId: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const togglePassword = () => setShowPassword(!showPassword);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.employeeId || !formData.password) {
      setError("Please enter Employee ID and Password");
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post(
        "http://localhost:5000/api/employees/login",
        formData
      );

      if (res.data?.token) {
        // ✅ Save token
        localStorage.setItem("employeeToken", res.data.token);

        // ✅ Decode token to get employee details
        const decoded = jwtDecode(res.data.token);
        localStorage.setItem("employeeId", decoded.employeeId);
        localStorage.setItem("employeeName", decoded.name);
        localStorage.setItem("employeeEmail", decoded.email);
        localStorage.setItem("employeeJobs", JSON.stringify(decoded.jobs));
        localStorage.setItem("employeeStatus", decoded.status);
        localStorage.setItem("role", "employee");

        navigate("/home");
      } else {
        setError("Invalid response from server");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="emp-login-container">
      <h2>Employee Login</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="employeeId"
          placeholder="Employee ID"
          value={formData.employeeId}
          onChange={handleChange}
        />
        <div className="password-wrapper">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
          />
          <span className="toggle-password" onClick={togglePassword}>
            {showPassword ? "🙈" : "🔑"}
          </span>
        </div>
        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
      <p>
        Don't have an account?{" "}
        <span
          onClick={() => navigate("/empSignup")}
          style={{ cursor: "pointer", color: "blue" }}
        >
          Signup
        </span>
      </p>
    </div>
  );
}
