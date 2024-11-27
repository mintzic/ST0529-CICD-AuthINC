import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ChatDashboard from "./ChatDashboard";
import TicketSupport from "./TicketingSupport"; // Assuming you have this component

const SupportDashboard = () => {
  const [token] = useState("eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJPbmxpbmUgSldUIEJ1aWxkZXIiLCJpYXQiOjE3MzEzMjM0OTMsImV4cCI6MTc2Mjg1OTQ5MywiYXVkIjoid3d3LmV4YW1wbGUuY29tIiwic3ViIjoianJvY2tldEBleGFtcGxlLmNvbSIsInVzZXJfaWQiOiIxIiwic2l0ZV9pZCI6IjEifQ.rGUaU67qXzkWpWOukA4MAxCuNe-Xk-XJifJwZr1wbr0");

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Customer Support Dashboard</h1>
      </div>
      
      <Tabs defaultValue="chat" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="chat" className="text-lg">
            Chat Dashboard
          </TabsTrigger>
          <TabsTrigger value="tickets" className="text-lg">
            Ticket Dashboard
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="chat">
          <ChatDashboard token={token} />
        </TabsContent>
        
        <TabsContent value="tickets">
          <TicketSupport token={token} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SupportDashboard;