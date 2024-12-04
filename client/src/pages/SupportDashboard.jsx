import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { MessagesSquare, Ticket } from "lucide-react";
import ChatDashboard from "@/components/ChatDashboard";
import TicketSupport from "@/components/TicketingSupport";

const SupportDashboard = ({ token }) => {
  return (
    <div className="flex-1 bg-gray-50 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-16 pt-16">
      <div className="sticky top-0 z-50 bg-white shadow-sm p-4">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Customer Support Dashboard</h1>
            <p className="text-sm text-gray-500">Manage customer interactions and support tickets</p>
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
