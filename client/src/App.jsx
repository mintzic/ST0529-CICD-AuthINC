import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import Home from "./pages/Home.jsx";
// import TicketingSupport from "./pages/TicketingSupport.jsx";
import TicketDetails from "./pages/TicketDetails.jsx";
import SupportDashboard from "./pages/SupportDashboard.jsx";
import ActivityPage from "./pages/ActivityPage.jsx"; // Add this import
import AdminPage from "./pages/AdminPage.jsx";
import ClientSideTicket from "./pages/ClientSideTicket.jsx";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/home" />} />
        <Route path="/home" element={<Home />} />
        <Route path="/sp" element={<SupportDashboard />} />
        <Route path="/td/:ticket_id" element={<TicketDetails />} />
        <Route path="/activity" element={<ActivityPage />} /> 
        <Route path="/admin" element={<AdminPage />} /> 
        <Route path="t" element={<ClientSideTicket token ="eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJPbmxpbmUgSldUIEJ1aWxkZXIiLCJpYXQiOjE3MzEzMjM0OTMsImV4cCI6MTc2Mjg1OTQ5MywiYXVkIjoid3d3LmV4YW1wbGUuY29tIiwic3ViIjoianJvY2tldEBleGFtcGxlLmNvbSIsInVzZXJfaWQiOiIxIiwic2l0ZV9pZCI6IjEifQ.rGUaU67qXzkWpWOukA4MAxCuNe-Xk-XJifJwZr1wbr0"/>} />
      </Routes>
    </Router>
  );
}

export default App;
