import React from 'react';
import TaskQueueChart from '../components/ui/TaskQueueChart';


const AdminPage = () => {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6 text-foreground">
        Admin Dashboard
      </h1>
      <div className="space-y-6">
        <TaskQueueChart />
      </div>
    </div>
  );
};

export default AdminPage;