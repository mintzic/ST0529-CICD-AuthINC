import Container from "react-bootstrap/Container";
import Navbar from "react-bootstrap/Navbar";
import PropTypes from "prop-types";
import Nav from "react-bootstrap/Nav";

function SiteNavbar({ setActiveTab, activeTab }) {
  return (
    <Navbar className='bg-body-tertiary'>
      <Container>
        <Navbar.Brand href='#home' className='fw-bold fs-large'>
          INC AUTH
        </Navbar.Brand>
        <Navbar.Toggle />
        <Navbar.Collapse className='justify-content-end'>
          <Nav>
            <Nav.Link href='#tasks' onClick={() => setActiveTab("tasks")} active={activeTab === "tasks"}>
              Tasks
            </Nav.Link>
            <Nav.Link href='#notifications' onClick={() => setActiveTab("notifications")} active={activeTab === "notifications"}>
              Notifications
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

SiteNavbar.propTypes = {
  setActiveTab: PropTypes.func.isRequired,
  activeTab: PropTypes.string.isRequired,
};

export default SiteNavbar;
