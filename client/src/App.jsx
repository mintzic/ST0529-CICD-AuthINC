import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import Home from "./pages/Home.jsx";
// import TicketingSupport from "./pages/TicketingSupport.jsx";
import TicketDetails from "./pages/TicketDetails.jsx";
import SupportDashboard from "./pages/SupportDashboard.jsx";
import Notifications from "./Common/Components/Notifications.jsx";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/home" />} />
        <Route path="/home" element={<Home />} />
        <Route path="/sp" element={<SupportDashboard />} />
        <Route path="/td/:ticket_id" element={<TicketDetails />} />
        <Route path="/notifications" element={<Notifications/>}/>
      </Routes>
    </Router>
  );
}

export default App;
