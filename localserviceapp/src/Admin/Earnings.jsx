import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Earnings.css";
import AdminHeader from "./AdminHeader";

function Earnings() {
  const [earnings, setEarnings] = useState(0);

  useEffect(() => {
    fetchEarnings();
  }, []);

  const fetchEarnings = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/admin/earnings/total"
      );
      setEarnings(res.data.total || 0);
    } catch (error) {
      console.error("Error fetching earnings:", error);
    }
  };

  return (
    <div>
        <AdminHeader/>
          <div className="earnings-page">
      <h1>Earnings Details</h1>
      <div className="earnings-card">
        <h2>Total Earnings</h2>
        <p>₹{earnings}</p>
      </div>
    </div>

    </div>
  
  );
}

export default Earnings;
