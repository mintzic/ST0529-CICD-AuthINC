import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <nav>
      <ul>
        <li>
          <Link to='/home'>Home</Link>
        </li>
        <li>
          <Link to='/notification'>Notification</Link>
        </li>
        <li>
          <Link to='/task'>Task</Link>
        </li>
        <li>
          <Link to='/taskDashboard'>TaskDashboard</Link>
        </li>
        <li>
          <Link to='/create'>Create</Link>
          </li>
      </ul>
    </nav>
  );
};

export default Navbar;
