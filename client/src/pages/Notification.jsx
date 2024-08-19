// import { useState } from "react";
// import SiteNavbar from "./SiteNavbar";
// import Notifications from "../components/Notifications";
// import Tasks from "../components/Tasks";
// import { Container } from "react-bootstrap";
// import "bootstrap/dist/css/bootstrap.min.css";

// const Notification = () => {
//   const [activeTab, setActiveTab] = useState("tasks");

//   const renderContent = () => {
//     switch (activeTab) {
//       case "notifications":
//         return <Notifications />;
//       case "tasks":
//       default:
//         return <Tasks />;
//     }
//   };

//   return (
//     <div>
//       <SiteNavbar setActiveTab={setActiveTab} activeTab={activeTab} />
//       <Container className='mt-5'>{renderContent()}</Container>
//     </div>
//   );
// };

// export default Notification;