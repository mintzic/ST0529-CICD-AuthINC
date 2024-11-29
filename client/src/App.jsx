import React, { useState } from "react";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import Home from "./pages/Home.jsx";
// import TicketingSupport from "./pages/TicketingSupport.jsx";
import TicketDetails from "./pages/TicketDetails.jsx";
import SupportDashboard from "./pages/SupportDashboard.jsx";
import ActivityPage from "./pages/ActivityPage.jsx"; // Add this import
import AdminPage from "./pages/AdminPage.jsx";
import ClientSideTicket from "./pages/ClientSideTicket.jsx";
import EmailPage from "./pages/EmailPage.jsx";
import TemplateGalleryPage from "./pages/TemplateGalleryPage.jsx";

function App() {
  const [token] = useState(
    "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJPbmxpbmUgSldUIEJ1aWxkZXIiLCJpYXQiOjE3MzE0MzQ2MjcsImV4cCI6MTc2Mjk3MDYyNywiYXVkIjoid3d3LmV4YW1wbGUuY29tIiwic3ViIjoianJvY2tldEBleGFtcGxlLmNvbSIsInVzZXJfaWQiOiI1In0.RXMN5VuoWE_vxNq8IoqIJBDPRWrHMrPWFd7FP7RTKIU"
  );

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/home" />} />
        <Route path="/home" element={<Home />} />
        <Route path="/sp" element={<SupportDashboard />} />
        <Route path="/td/:ticket_id" element={<TicketDetails />} />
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
