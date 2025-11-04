import React from "react";
import Header from "./Header";
import "./ContactPage.css"

function ContactPage() {
  return (
    <div>
      <Header />
      <div className="contact-container">
        <h1>Contact Us</h1>
        <p>Need help or have questions? Reach out to the UrbanConnect team.</p>

        <div className="contact-details">
          <p>
            <strong>Email:</strong>{" "}
            <a href="mailto:support@urbanconnect.com">
              support@urbanconnect.com
            </a>
          </p>
          <p>
            <strong>Phone:</strong>{" "}
            <a href="tel:+919207866050">+91 9207866050</a>
          </p>
          <p>
            <strong>WhatsApp:</strong>{" "}
            <a
              href="https://wa.me/919207866050"
              target="_blank"
              rel="noopener noreferrer"
            >
              Chat on WhatsApp
            </a>
          </p>
          <p>
            <strong>Address:</strong> UrbanConnect HQ, Kochi, Kerala, India
          </p>
        </div>

        <form className="contact-form">
          <h2>Send us a message</h2>
          <input type="text" placeholder="Your Name" required />
          <input type="email" placeholder="Your Email" required />
          <textarea placeholder="Your Message" rows="5" required></textarea>
          <button type="submit">Submit</button>
        </form>
      </div>
    </div>
  );
}

export default ContactPage;
