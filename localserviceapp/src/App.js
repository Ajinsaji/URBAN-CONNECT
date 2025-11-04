import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import SignupPage from "./components/SignupPage";
import LoginPage from "./components/LoginPage";
import HomePage from "./components/HomePage";
import Header from "./components/Header";
import AboutPage from "./components/AboutPage";
import ContactPage from "./components/ContactPage";
import JoinUs from "./components/JoinUs";
import ServicePage from "./components/ServicePage";
import ProfilePage from "./components/ProfilePage";
import NonLoginProfile from "./components/NonLoginProfile";
import BookEmployee from "./components/BookEmployee";
import EmployeeList from "./components/EmployeeList";

import Admin from "./Admin/Admin";
import AdminAddService from "./Admin/AdminAddService";
import ViewUser from "./Admin/ViewUser";
import ViewEmployee from "./Admin/ViewEmployee";
import AddEmployee from "./Admin/AddEmployee";
import BookingHistory from "./components/BookingHistory";
import NewMemberRequest from "./Admin/NewMembersRequest";
import EmployeeDetails from "./Admin/EmployeeDetails";
import EditEmployeeDetails from "./Admin/EditEmployeeDetails";
import UserNotifications from "./components/UserNotifications";
import AllBookings from "./Admin/AllBookings";
import ViewEmployeeWorkHistory from "./Admin/ViewEmployeeWorkHistory";
import Earnings from "./Admin/Earnings";
import MonthlyEarnings from "./Admin/MonthlyEarnings";

import EmpSignup from "./Employee/EmpSignup";
import EmpLogin from "./Employee/EmpLogin";
import EmpHome from "./Employee/EmpHome";
import EmpProfile  from"./Employee/EmpProfile"
import EmpNotifications from "./Employee/EmpNotifications";
import EmpBookings from "./Employee/EmpBookings"
import EmpHeader from "./Employee/EmpHeader";
import EmpApprovedWorks from "./Employee/EmpApprovedWorks";
import EmpPayments from "./Employee/EmpPayments";

function App() {
  const [user, setUser] = useState(null);

  return (
    <Router>
      <Routes>
        <Route path="/signuppage" element={<SignupPage />} />
        <Route path="/loginpage" element={<LoginPage onLogin={setUser} />} />
        <Route path="/header" element={<Header />} />
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/joinus" element={<JoinUs />} />
        <Route path="/service" element={<ServicePage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/nonloginprofile" element={<NonLoginProfile />} />
        <Route path="/bookemployee/:id" element={<BookEmployee />} />
        <Route path="/employees/:job" element={<EmployeeList />} />
        <Route path="/bookingHistory" element={<BookingHistory />} />
        <Route path="/notification" element={<UserNotifications />} />


        <Route path="/admin" element={<Admin />} />
        <Route path="/AdminAddService" element={<AdminAddService />} />
        <Route path="/viewuser" element={<ViewUser />} />
        <Route path="/addemployee" element={<AddEmployee />} />
        <Route path="/newmember" element={<NewMemberRequest />} />
        <Route path="/Viewemployee" element={<ViewEmployee />} />
        <Route path="/employee/:id" element={<EmployeeDetails />} />
        <Route path="/edit-employee/:id" element={<EditEmployeeDetails />} />
        <Route path="/allBookings" element={<AllBookings />} />
        <Route path="/employee-work-history/:id" element={<ViewEmployeeWorkHistory />} />
        <Route path="/earnings" element={<Earnings/>}/>
        <Route path="/monthly-earnings" element={<MonthlyEarnings/>}/>

        <Route path="/empSignup" element={<EmpSignup/>}/> 
        <Route path="/emp-login" element={<EmpLogin/>}/>
        <Route path="/empHeader" element={<EmpHeader/>}/>
        <Route path="/home" element={<EmpHome/>}/>
        <Route path="/emp-profile" element={<EmpProfile/>}/>
        <Route path="/emp-notification" element={<EmpNotifications/>}/>
        <Route path="/emp-bookings" element={<EmpBookings/>}/> 
        <Route path="/emp-approved-works" element={<EmpApprovedWorks/>}/>
        <Route path="/emp-payments" element={<EmpPayments/>}/>
      

      </Routes>
    </Router>
  );
}

export default App;
