import { useState } from "react";
import SiteNavbar from "../components/SiteNavbar";
import Notifications from "../components/Notifications";
import Tasks from "../components/Tasks";
import { Container } from "react-bootstrap";

const App = () => {
  const [activeTab, setActiveTab] = useState('tasks');

  const renderContent = () => {
    switch (activeTab) {
      case 'notifications':
        return <Notifications />;
      case 'tasks':
      default:
        return <Tasks />;
    }
  };

  return (
    <div>
      <SiteNavbar setActiveTab={setActiveTab} activeTab={activeTab} />
      <Container className="mt-5">
        {renderContent()}
      </Container>
    </div>
  );
};

export default App;
