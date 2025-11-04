import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./HomePage.css";
import Header from "./Header";

function HomePage() {
  const [search, setSearch] = useState("");

  const services = [
    { name: "Mechanic", icon: "🔧" },
    { name: "Electrician", icon: "💡" },
    { name: "Plumber", icon: "🚿" },
    { name: "Driver", icon: "🚖" },
    { name: "Cook", icon: "👨‍🍳" },
    { name: "Gardener", icon: "🌱" },
  ];

  const filteredServices = services.filter((service) =>
    service.name.toLowerCase().includes(search.toLowerCase())
  );

  const highlightText = (text) => {
    if (!search) return text;
    const regex = new RegExp(`(${search})`, "gi");
    return text.split(regex).map((part, index) =>
      regex.test(part) ? (
        <span key={index} style={{ backgroundColor: "lightblue" }}>
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  return (
    <div className="home">
      <Header />
      <div className="intro">
        <div className="intro-content">
          <h1>Welcome to UrbanConnect</h1>
          <p>Find and book trusted local professionals in your area.</p>

          {/* Search Box */}
          <div className="service-search">
            <input
              type="text"
              placeholder="Search services..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {/* Show results just below search */}
            {search && (
              <div className="search-results">
                {filteredServices.length > 0 ? (
                  filteredServices.map((service) => (
                    <Link
                      key={service.name}
                      to={`/employees/${service.name}`}
                      className="search-item"
                    >
                      {service.icon} {highlightText(service.name)}
                    </Link>
                  ))
                ) : (
                  <p className="no-result">No services found.</p>
                )}
              </div>
            )}
          </div>

          <button className="btn">
            <Link to="/service" style={{ textDecoration: "none" }}>
              For more Explore our Services ➟
            </Link>
          </button>
        </div>

        <div className="intro-image">
          <img
            src="https://img.freepik.com/premium-vector/surprised-excited-beautiful-woman-using-laptop-computer-sitting-lotus-pose-with-crossed-legs-isolated-vector-illustration_126609-826.jpg?semt=ais_hybrid&w=740&q=80"
            alt="Intro"
          />
        </div>
      </div>

      {/* Popular Services */}
      <div className="services">
        <h2>Popular Services</h2>
        <div className="service-grid">
          {services.map((service) => (
            <div className="card" key={service.name}>
              <Link
                to={`/employees/${service.name}`}
                style={{ textDecoration: "none" }}
              >
                {service.icon}{" "}
                <span style={{ color: "white", fontWeight: "bold" }}>
                  {service.name}
                </span>
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* How it Works */}
      <div className="how-it-works">
        <h2>How It Works</h2>
        <div className="steps">
          <div className="step">🔍 Browse services</div>
          <div className="step">📅 Book a provider</div>
          <div className="step">✅ Get your task done</div>
        </div>
      </div>

      {/* Why Choose */}
      <div className="why-choose">
        <h2>Why Choose UrbanConnect</h2>
        <ul>
          <li>✔️ Verified professionals</li>
          <li>💰 Affordable pricing</li>
          <li>⚡ Quick response</li>
          <li>🧾 Easy booking</li>
        </ul>
      </div>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-container">
          <div className="footer-section">
            <h3>UrbanConnect</h3>
            <p>Connecting you with trusted local professionals.</p>
          </div>

          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/service">Services</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>Contact</h4>
            <p>📍 Kochin, Kerala</p>
            <p>📞 +91 9876543210</p>
            <p>📧 support@urbanconnect.com</p>
          </div>

          <div className="footer-section">
            <h4>Follow Us</h4>
            <div className="social-icons">
              <a href="#">🌐</a>
              <a href="#">📘</a>
              <a href="#">🐦</a>
              <a href="#">📸</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          © {new Date().getFullYear()} UrbanConnect. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

export default HomePage;
