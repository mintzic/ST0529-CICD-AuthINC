import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import TicketSupport from "./TicketingSupport";
import ChatDashboard from "./ChatDashboard";
import TicketFormModal from "../Common/Components/TicketFormModal";

const SupportDashboard = () => {
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Customer Support Dashboard</h1>
      </div>
      <Tabs defaultValue="tickets" className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-auto">
          <TabsTrigger value="chats" className="w-full text-lg">
            Chat Dashboard
          </TabsTrigger>
          <TabsTrigger value="tickets" className="w-full text-lg">
            Ticket Dashboard
          </TabsTrigger>
        </TabsList>
        <TabsContent value="chats">
          <ChatDashboard />
        </TabsContent>
        <TabsContent value="tickets">
          <TicketSupport />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SupportDashboard;
