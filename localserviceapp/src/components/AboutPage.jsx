import React from "react";
import Header from "./Header";
import "./AboutPage.css"

function AboutPage() {
  return (
    <div>
      <Header/>
      <div className="about-container fade-in">
        <h1>About UrbanConnect</h1>
        <p>
          <strong>UrbanConnect</strong> is a modern platform that connects users
          with local service providers in their area. From electricians and
          plumbers to drivers and AC technicians, we bring verified
          professionals to your fingertips.
        </p>

        <h2>Our Vision</h2>
        <p>
          We aim to bridge the gap between customers and reliable service
          professionals in urban and semi-urban areas. Our platform simplifies
          the process of discovering, comparing, and booking skilled workers
          with just a few clicks.
        </p>

        <h2>Why Choose UrbanConnect?</h2>
        <ul>
          <li>
            Wide range of services: electrician, mechanic, painter, driver,
            cook, and more
          </li>
          <li>User-friendly booking and contact system</li>
          <li>Verified service providers with customer ratings</li>
          <li>Admin control for managing jobs and workers</li>
          <li>Employee panel to add work details and pricing</li>
        </ul>

        <h2>Contact Us</h2>
        <p>
          Email:{" "}
          <a href="mailto:support@urbanconnect.com">support@urbanconnect.com</a>
        </p>
        <p>
          Phone: <a href="tel:+919876543210">+91 9207866050</a>
        </p>
        <p>
          WhatsApp:{" "}
          <a
            href="https://wa.me/9192078660500"
            target="_blank"
            rel="noopener noreferrer"
          >
            Chat with us
          </a>
        </p>
      </div>
    </div>
  );
}

export default AboutPage;
