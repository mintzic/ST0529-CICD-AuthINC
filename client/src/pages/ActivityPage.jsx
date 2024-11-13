import React from 'react';
import ActivityChart from '../components/ui/activityChart';  // Changed this line

const ActivityPage = () => {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6 text-foreground">Activity Dashboard</h1>
      <ActivityChart />  
    </div>
  );
};

export default ActivityPage;