import React from 'react';
import ActivityChart from '../components/ui/activityChart';
import TicketDisplay from '../components/ui/TicketDisplay';  // Changed to capital T

const ActivityPage = () => {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6 text-foreground">
        Activity Dashboard
      </h1>
      <div className="space-y-6">  {/* Added wrapper div with spacing */}
        <ActivityChart />
        {/* <TicketDisplay />  Changed to capital T */}
      </div>
    </div>
  );
};

export default ActivityPage;