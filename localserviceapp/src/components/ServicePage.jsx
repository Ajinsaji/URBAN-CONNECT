import React, { useEffect, useState } from "react";
import axios from "axios";
import Header from "./Header";
import { useNavigate } from "react-router-dom";
import "./ServicePage.css";

import {
  FaWrench,
  FaPlug,
  FaPaintRoller,
  FaUtensils,
  FaCar,
  FaBroom,
  FaTrash,
  FaHammer,
} from "react-icons/fa";
import { MdPlumbing } from "react-icons/md";

const iconMap = {
  Mechanic: <FaWrench />,
  Electrician: <FaPlug />,
  Painter: <FaPaintRoller />,
  Plumber: <MdPlumbing />,
  Cook: <FaUtensils />,
  Driver: <FaCar />,
  Cleaner: <FaBroom />,
  Waste: <FaTrash />,
  Carpenter: <FaHammer />,
};

export default function ServicePage() {
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/services")
      .then((res) => setServices(res.data))
      .catch((err) => console.error("Error fetching services:", err));
  }, []);

  // Filter services based on search input
  const filteredServices = services.filter((service) =>
    service.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Header />
      <div className="service-page">
        <h1>Our Services</h1>
        <p>Explore the wide range of services we offer.</p>

        <div className="service-search">
          <input
            type="text"
            placeholder="Search services..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="service-grid">
          {filteredServices.length > 0 ? (
            filteredServices.map((service, index) => (
              <div className="service-card" key={index}>
                <div
                  className="service-icon"
                  style={{ fontSize: "40px", color: "#007bff" }}
                >
                  {iconMap[service.name] || <FaWrench />}
                </div>
                <h2>{service.name}</h2>
                <p>
                  {service.description.length > 80
                    ? service.description.slice(0, 80) + "..."
                    : service.description}
                </p>
                <button
                  className="book-button"
                  onClick={() => navigate(`/employees/${service.name}`)}
                >
                  Book Now
                </button>
              </div>
            ))
          ) : (
            <p>No services found.</p>
          )}
        </div>
      </div>
    </>
  );
}
