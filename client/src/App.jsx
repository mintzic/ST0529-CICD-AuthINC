import styles from './styles/App.module.css';
import { BrowserRouter as Router, Route, Link, Routes } from 'react-router-dom';
import Notification from "./pages/Notification"; // Make sure this import path is correct

function App() {
  return (
    <Router>
      <>
        <p className={styles["read-the-docs"]}>
          Hello World
        </p>
        
        <Link to='/notification'>Noti</Link>

        <Routes>
          <Route path="/notification" element={<Notification />} />
        </Routes>
      </>
    </Router>
  );
}

export default App;
