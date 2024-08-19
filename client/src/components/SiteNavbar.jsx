import React from "react";
import Container from "react-bootstrap/Container";
import Navbar from "react-bootstrap/Navbar";
import Nav from "react-bootstrap/Nav";

function SiteNavbar({ setActiveTab, activeTab }) {
  return (
    <Navbar className="bg-body-tertiary">
      <Container>
        <Navbar.Brand href="#home" className="fw-bold fs-large">INC AUTH</Navbar.Brand>
        <Navbar.Toggle />
        <Navbar.Collapse className="justify-content-end">
          <Nav>
            <Nav.Link
              href="#tasks"
              onClick={() => setActiveTab('tasks')}
              active={activeTab === 'tasks'}
            >
              Tasks
            </Nav.Link>
            <Nav.Link
              href="#create"
              onClick={() => setActiveTab('create')}
              active={activeTab === 'create'}
            >
              Create Notification
            </Nav.Link>
            <Nav.Link
              href="#notifications"
              onClick={() => setActiveTab('notifications')}
              active={activeTab === 'notifications'}
            >
              Notifications
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default SiteNavbar;
