import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import "./Header.css"

function Header() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const token = localStorage.getItem("token");
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch unread notifications
  const fetchUnread = async () => {
    if (user && token) {
      try {
        const res = await axios.get("http://localhost:5000/api/notifications", {
          headers: { Authorization: `Bearer ${token}` }
        });
        const unread = res.data.data.filter(n => !n.read).length;
        setUnreadCount(unread);
      } catch (err) {
        console.error("Failed to fetch notifications", err);
      }
    }
  };

  useEffect(() => {
    fetchUnread();
    // Optional: poll every 10s to update count
    const interval = setInterval(fetchUnread, 10000);
    return () => clearInterval(interval);
  }, [user, token]);

  return (
    <div className='Header_main'>
      <div className='Header_options_all'>
        <Link to="/" className="Header_option">Home</Link>
        <Link to="/service" className="Header_option">Service</Link>
        <Link to="/bookingHistory" className="Header_option">Booking</Link>
        <Link to="/about" className="Header_option">About</Link>
        <Link to="/contact" className="Header_option">Contact</Link>
        <Link to="/joinus" className="Header_option">Join us</Link>

        <Link to="/notification" className="Header_option notification-link" onClick={fetchUnread}>
          <img 
            src="https://cdn-icons-png.flaticon.com/128/2645/2645897.png" 
            width={25} 
            alt="Notification" 
          />
          {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
        </Link>

        <Link to={user ? "/profile" : "/nonloginprofile"} className="Header_option">
          <img src="https://cdn-icons-png.flaticon.com/128/1144/1144760.png" width={25} alt="Profile" />
        </Link>
      </div>
    </div>
  );
}

export default Header;
