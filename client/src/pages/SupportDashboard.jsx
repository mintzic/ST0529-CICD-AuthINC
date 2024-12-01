import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { MessagesSquare, Ticket } from "lucide-react";
import ChatDashboard from "./ChatDashboard";
import TicketSupport from "./TicketingSupport";
import Navbar from "../Common/Navbar";

const SupportDashboard = () => {
  const [token] = useState(
    "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJPbmxpbmUgSldUIEJ1aWxkZXIiLCJpYXQiOjE3MzEzMjM0OTMsImV4cCI6MTc2Mjg1OTQ5MywiYXVkIjoid3d3LmV4YW1wbGUuY29tIiwic3ViIjoianJvY2tldEBleGFtcGxlLmNvbSIsInVzZXJfaWQiOiIxIiwic2l0ZV9pZCI6IjEifQ.rGUaU67qXzkWpWOukA4MAxCuNe-Xk-XJifJwZr1wbr0"
  );

  return (
    <div className="min-h-screen bg-gray-50">
    <div className="sticky top-0 z-50 bg-white shadow-sm">
      <div className="flex items-center gap-4">
        <Navbar />
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Customer Support Dashboard
          </h1>
          <p className="text-sm text-gray-500">
            Manage customer interactions and support tickets
          </p>
        </div>
      </div>
    </div>

    <div className="p-4">
        <Card className="bg-white shadow-sm">
          <CardContent className="p-6">
            <Tabs defaultValue="chat" className="w-full">
              <TabsList className="w-full grid grid-cols-2 h-14 bg-blue-50 p-1">
                <TabsTrigger
                  value="chat"
                  className="h-12 data-[state=active]:bg-blue-500 data-[state=active]:text-white rounded-none flex items-center justify-center gap-2"
                >
                  <MessagesSquare className="w-5 h-5" />
                  <span>Chat Dashboard</span>
                </TabsTrigger>
                <TabsTrigger
                  value="tickets"
                  className="h-12 data-[state=active]:bg-blue-500 data-[state=active]:text-white rounded-none flex items-center justify-center gap-2"
                >
                  <Ticket className="w-5 h-5" />
                  <span>Ticket Dashboard</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="chat" className="m-0">
                <div className="p-4">
                  <ChatDashboard token={token} />
                </div>
              </TabsContent>

              <TabsContent value="tickets" className="m-0">
                <div className="p-4">
                  <TicketSupport token={token} />
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SupportDashboard;
