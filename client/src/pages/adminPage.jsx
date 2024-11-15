import React from 'react';
import TaskQueueComponent from '../components/ui/TaskQueueComponent';
import TaskUseChart from '../components/ui/TaskUseChart';
// import DailyTaskChart from "../components/ui/DailyTaskChart";

const AdminPage = () => {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6 text-foreground">
        Admin Dashboard
      </h1>
      <div className="space-y-6">
        <TaskQueueComponent />
        <TaskUseChart/>
        {/* <DailyTaskChart /> */}
      </div>
    </div>
  );
};

export default AdminPage;
