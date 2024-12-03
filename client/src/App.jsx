import React, { useState } from "react";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import Home from "./pages/Home.jsx";
import SupportDashboard from "./pages/SupportDashboard.jsx";
import ActivityPage from "./pages/ActivityPage.jsx"; // Add this import
import AdminPage from "./pages/AdminPage.jsx";
import ClientSideTicket from "./pages/ClientSideTicket.jsx";
import EmailPage from "./pages/EmailPage.jsx";
import TemplateGalleryPage from "./pages/TemplateGalleryPage.jsx";

function App() {
  const [token] = useState(
    "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJPbmxpbmUgSldUIEJ1aWxkZXIiLCJpYXQiOjE3MzMwODQ3NjgsImV4cCI6MTc2NDYyMDc2OCwiYXVkIjoid3d3LmV4YW1wbGUuY29tIiwic3ViIjoianJvY2tldEBleGFtcGxlLmNvbSIsInVzZXJfaWQiOiI1Iiwic2l0ZV9pZCI6IjEifQ.8IyU2cXZn8cG8LH5iCnWZjj7ZYlBDlHwUkdF5Hq_EXI"
  );

  const [token1] = useState(
    "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJPbmxpbmUgSldUIEJ1aWxkZXIiLCJpYXQiOjE3MzMwODQ3NjgsImV4cCI6MTc2NDYyMDc2OCwiYXVkIjoid3d3LmV4YW1wbGUuY29tIiwic3ViIjoianJvY2tldEBleGFtcGxlLmNvbSIsInVzZXJfaWQiOiIxIiwic2l0ZV9pZCI6IjEifQ.C_tnDjB8ez9u6jWiVhCBE9uCi0pOLamo1F47ICbJdNQ"
  );

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/home" />} />
        <Route path="/home" element={<Home />} />
        <Route path="/sp" element={<SupportDashboard token={token1} />} />
        <Route path="/activity" element={<ActivityPage />} /> {/* Add this route */}
        <Route path="/admin" element={<AdminPage />} /> {/* Add this route */}
        <Route path="e" element={<EmailPage />} />
        <Route path="template" element={<TemplateGalleryPage />} />
        <Route path="t" element={<ClientSideTicket token={token} />} />
      </Routes>
    </Router>
  );
}

export default App;
