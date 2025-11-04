import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./AddEmployee.css";

import AdminHeader from "./AdminHeader";

export default function AddEmployee() {
  const navigate = useNavigate();

  const initialFormData = {
    name: "",
    email: "",
    contactNumber: "",
    pincode: "",
    place: "",
    district: "",
    state: "",
    nation: "",
    gender: "",
    address: "",
    jobTitle: "",
    customJobTitle: "",
    job: "",
    experience: "",
    skills: "",
    locations: "",
    fee: "",
    message: "",
    image: null,
  };

  const [formData, setFormData] = useState(initialFormData);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  useEffect(() => {
    
    if (!user || !token || user.role !== "admin") {
      alert("You must be logged in as admin!");
      navigate("/loginpage");
    }
  }, [user, token, navigate]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "image") {
      setFormData({ ...formData, image: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const validateForm = () => {
    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.contactNumber.trim() ||
      !formData.district.trim() ||
      !formData.place.trim() ||
      !formData.jobTitle ||
      formData.jobTitle === "" ||
      (formData.jobTitle === "Other" &&
        (!formData.customJobTitle || !formData.customJobTitle.trim()))
    ) {
      setError("Please fill all required fields.");
      return false;
    }
    if (!/^[0-9]{10}$/.test(formData.contactNumber)) {
      setError("Enter a valid 10-digit phone number.");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError("Enter a valid email.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      const data = new FormData();

      Object.keys(formData).forEach((key) => {
        if (formData[key] !== null) data.append(key, formData[key]);
      });

      const jobCategory =
        formData.jobTitle === "Other" && formData.customJobTitle
          ? formData.customJobTitle
          : formData.jobTitle;

      data.set("jobTitle", jobCategory);
      data.set("job", jobCategory);

      if (user) data.append("addedBy", user.userId);

      await axios.post("http://localhost:5000/api/employees/add", data, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setSuccess("Employee added successfully!");
      setError("");
      setFormData(initialFormData);
      alert("Employee added successfully!");
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Error adding employee");
      setSuccess("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <AdminHeader />
      <div className="admin-layout">
        <main className="main-content">
          <div className="add-employee-container">
            <form onSubmit={handleSubmit} className="add-employee-form">
              <h2>Add New Employee</h2>

              <input
                name="name"
                placeholder="Employee Full Name *"
                value={formData.name}
                onChange={handleChange}
              />
              <input
                type="email"
                name="email"
                placeholder="Employee Email *"
                value={formData.email}
                onChange={handleChange}
              />
              <input
                name="contactNumber"
                placeholder="Employee Phone Number *"
                value={formData.contactNumber}
                onChange={handleChange}
              />
              <input
                name="pincode"
                placeholder="Pincode"
                value={formData.pincode}
                onChange={handleChange}
              />
              <input
                name="place"
                placeholder="Place *"
                value={formData.place}
                onChange={handleChange}
              />
              <input
                name="district"
                placeholder="District *"
                value={formData.district}
                onChange={handleChange}
              />
              <input
                name="state"
                placeholder="State"
                value={formData.state}
                onChange={handleChange}
              />
              <input
                name="nation"
                placeholder="Nation"
                value={formData.nation}
                onChange={handleChange}
              />
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
              >
                <option value="">Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              <textarea
                name="address"
                placeholder="Address"
                value={formData.address}
                onChange={handleChange}
              ></textarea>

              <h3>Job Info</h3>
              <select
                name="jobTitle"
                value={formData.jobTitle}
                onChange={handleChange}
              >
                <option value="">Select Job Category *</option>
                <option value="Electrician">Electrician</option>
                <option value="Mechanic">Mechanic</option>
                <option value="Plumber">Plumber</option>
                <option value="Painter">Painter</option>
                <option value="Cleaner">Cleaner</option>
                <option value="Cook">Cook</option>
                <option value="Driver">Driver</option>
                <option value="Gardener">Gardener</option>
                <option value="Waste Management">Waste Management</option>
                <option value="Other">Other</option>
              </select>
              {formData.jobTitle === "Other" && (
                <input
                  type="text"
                  name="customJobTitle"
                  placeholder="Enter custom job title"
                  value={formData.customJobTitle || ""}
                  onChange={handleChange}
                />
              )}
              <input
                name="experience"
                placeholder="Experience"
                value={formData.experience}
                onChange={handleChange}
              />
              <input
                name="skills"
                placeholder="Skills"
                value={formData.skills}
                onChange={handleChange}
              />
              <input
                name="locations"
                placeholder="Preferred Locations"
                value={formData.locations}
                onChange={handleChange}
              />
              <input
                name="fee"
                placeholder="Enter Min Charge"
                value={formData.fee}
                onChange={handleChange}
              />

              <h3>Upload Image</h3>
              <input
                type="file"
                name="image"
                accept="image/*"
                onChange={handleChange}
              />

              <h3>Message</h3>
              <textarea
                name="message"
                placeholder="Message"
                value={formData.message}
                onChange={handleChange}
              ></textarea>

              {success && <div className="success-message">{success}</div>}
              {error && <div className="error-message">{error}</div>}

              <button type="submit" disabled={loading}>
                {loading ? "Submitting..." : "Add Employee"}
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
