import React, { useState } from "react";
import axios from "axios";
import "./AdminAddService.css";
import AdminHeader from "./AdminHeader";

function AdminAddService() {
  const [form, setForm] = useState({
    name: "",
    description: "",
    icon: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.description) {
      alert("Please enter all required fields.");
      return;
    }

    try {
      await axios.post("http://localhost:5000/api/services/add", form);
      alert("Service added successfully!");
      setForm({ name: "", description: "", icon: "" });
    } catch (err) {
      alert("Error adding service.");
    }
  };

  return (
    <div>
      <AdminHeader/>
      <div className="main-content">
        <div className="admin-add-service">
          <h2>Add Service</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="name"
              placeholder="Service Name"
              value={form.name}
              onChange={handleChange}
            />
            <textarea
              name="description"
              placeholder="Service Description"
              value={form.description}
              onChange={handleChange}
            />
            <input
              type="text"
              name="icon"
              placeholder="Icon class or image URL (optional)"
              value={form.icon}
              onChange={handleChange}
            />
            <button type="submit">Add Service</button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AdminAddService;
