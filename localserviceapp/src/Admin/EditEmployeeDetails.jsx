import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import AdminHeader from "./AdminHeader";
import "./EditEmployeeDetails.css";

function EditEmployeeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    job: "",
    jobTitle: "",
    experience: "",
    district: "",
    place: "",
    state: "",
    skills: "",
    rating: "",
    location: "",
    availability: true,
    fees: "",
    phone: "",
    address: "",
    message: "",
    image: null,
    locations: "",
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");

    axios
      .get(`http://localhost:5000/api/employees/id/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        const emp = res.data;

        setForm({
          name: emp.name || "",
          job: emp.job || (emp.jobs && emp.jobs.length > 0 ? emp.jobs[0] : ""),
          jobTitle:
            emp.jobTitle ||
            (emp.jobs && emp.jobs.length > 0 ? emp.jobs[0] : ""),
          experience: emp.experience || "",
          district: emp.district || "",
          place: emp.place || "",
          state: emp.state || "",
          skills: emp.skills || "",
          rating: emp.rating || "",
          location: emp.location || "",
          availability:
            emp.availability === "available" || emp.availability === true,
          fees: emp.fees || "",
          phone: emp.phone || "",
          address: emp.address || "",
          message: emp.message || "",
          image: emp.image ? emp.image : "",
          
          locations: emp.locations ? emp.locations.join(", ") : "",
        });

        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch employee", err);
        setLoading(false);
      });
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    if (type === "checkbox") {
      setForm({ ...form, [name]: checked });
    } else if (type === "file") {
      setForm({ ...form, [name]: files[0] });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = new FormData();
      Object.keys(form).forEach((key) => {
        if (form[key] !== null && form[key] !== undefined) {
          data.append(key, form[key]);
        }
      });


      data.set("availability", form.availability ? "available" : "unavailable");

      const token = localStorage.getItem("token");
      await axios.put(`http://localhost:5000/api/employees/id/${id}`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      alert("Employee updated successfully!");
      navigate(`/employee/${id}`);
    } catch (err) {
      console.error("Failed to update employee", err);
      alert("Failed to update employee.");
    }
  };

  if (loading) return <div>Loading employee details...</div>;

  return (
    <div>
      <AdminHeader />
      <div className="main-content">
        <div className="edit-employee-container">
          <button onClick={() => navigate(-1)}>← Back</button>
          <h2>Edit Employee Details</h2>
          <form onSubmit={handleSubmit}>
            <input
              name="name"
              placeholder="Name"
              value={form.name}
              onChange={handleChange}
              required
            />
            <input
              name="jobTitle"
              placeholder="Job Title"
              value={form.jobTitle}
              onChange={handleChange}
              required
            />
            <input
              name="job"
              placeholder="Job Category"
              value={form.job}
              onChange={handleChange}
              required
            />
            <input
              name="experience"
              placeholder="Experience"
              value={form.experience}
              onChange={handleChange}
            />
            <input
              name="skills"
              placeholder="Skills"
              value={form.skills}
              onChange={handleChange}
            />
            <input
              name="state"
              placeholder="State"
              value={form.state}
              onChange={handleChange}
            />
            <input
              name="district"
              placeholder="District"
              value={form.district}
              onChange={handleChange}
            />
            <input
              name="place"
              placeholder="Place"
              value={form.place}
              onChange={handleChange}
            />
            <input
              type="text"
              name="locations"
              placeholder="Locations (comma separated)"
              value={form.locations}
              onChange={handleChange}
            />

            <input
              name="rating"
              placeholder="Rating"
              value={form.rating}
              onChange={handleChange}
            />
            <input
              name="fees"
              placeholder="Fees"
              value={form.fees}
              onChange={handleChange}
            />
            <input
              name="phone"
              placeholder="Phone"
              value={form.phone}
              onChange={handleChange}
            />
            <textarea
              name="address"
              placeholder="Address"
              value={form.address}
              onChange={handleChange}
            />
            <textarea
              name="message"
              placeholder="Message"
              value={form.message}
              onChange={handleChange}
            />
            <input type="file" name="image" onChange={handleChange} />
            {form.image && typeof form.image === "string" && (
              <img
                src={form.image}
                alt="Employee"
                style={{ width: "120px", marginTop: "10px" }}
              />
            )}
          
            <label>
              <input
                type="checkbox"
                name="availability"
                checked={form.availability}
                onChange={handleChange}
              />
              Available
            </label>
            <button type="submit">Save Changes</button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EditEmployeeDetails;
