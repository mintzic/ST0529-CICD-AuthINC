import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/Home";
// import Notification from "./pages/Notification";
import Tasks from "./pages/Task";
import NoPage from "./pages/NoPage";
import TaskBoard from "./pages/TaskBoard";
import Create from "./pages/create";

function App() {
  return (
    <Router>
      <Routes>
        <Route path='/' element={<Navigate to='/home' />} />
        <Route path='/home' element={<Home />} />
        {/* <Route path='/notification' element={<Notification />} /> */}
        <Route path='/task' element={<Tasks />} />
        <Route path='/taskDashboard' element={<TaskBoard />} />
        <Route path='/create' element={<Create />} />
        <Route path='*' element={<NoPage />} />
      </Routes>
    </Router>
  );
}

export default App;
