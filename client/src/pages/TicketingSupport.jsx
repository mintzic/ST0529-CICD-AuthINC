import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import {
  Clock,
  Filter,
  CheckCircle2,
  AlertCircle,
  Clock4,
  UserCircle2,
  Inbox,
  MessageSquare,
} from "lucide-react";

const TicketingSupport = () => {
  // dummy data
  const [tickets, setTickets] = useState([
    {
      id: 1,
      title: "Cannot access account",
      status: "open",
      priority: "high",
      customer: "John Doe",
      created: "2024-11-05",
      lastUpdate: "2024-11-05",
      category: "Account Access",
      description: "User reported inability to log in despite correct credentials",
      conversation: [
        { sender: "user", message: "Hello, I can't log in to my account.", timestamp: "2024-11-05 10:00" },
        { sender: "support", message: "Could you try resetting your password?", timestamp: "2024-11-05 10:05" },
        { sender: "user", message: "I tried, but it didn’t work.", timestamp: "2024-11-05 10:10" },
      ],
    },
    {
      id: 2,
      title: "Feature request: Dark mode",
      status: "in-progress",
      priority: "medium",
      customer: "Jane Smith",
      created: "2024-11-04",
      lastUpdate: "2024-11-05",
      category: "Feature Request",
      description: "Customer requesting dark mode implementation",
      conversation: [
        { sender: "user", message: "Could you add a dark mode option?", timestamp: "2024-11-04 15:30" },
        { sender: "support", message: "We’ll consider it for the next update.", timestamp: "2024-11-04 15:35" },
      ],
    },
    {
      id: 3,
      title: "Payment failed",
      status: "resolved",
      priority: "high",
      customer: "Bob Wilson",
      created: "2024-11-03",
      lastUpdate: "2024-11-05",
      category: "Billing",
      description: "Payment transaction failed multiple times",
      conversation: [
        { sender: "user", message: "My payment isn’t going through.", timestamp: "2024-11-03 09:00" },
        { sender: "support", message: "Can you provide the error message?", timestamp: "2024-11-03 09:05" },
        { sender: "user", message: "It says ‘transaction failed.’", timestamp: "2024-11-03 09:10" },
        { sender: "support", message: "We’ll look into this issue.", timestamp: "2024-11-03 09:15" },
      ],
    },
  ]);
  

  const [selectedFilter, setSelectedFilter] = useState("all");
  const socketRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    // initialize Socket.IO with authentication
    socketRef.current = io("http://localhost:3000", {
      auth: {
        token: "your_admin_token",
        sessionId: localStorage.getItem("admin_sessionId"),
      },
    });

    // handle connection
    socketRef.current.on("connect", () => {
      console.log("Connected to Socket.IO server");
    });

    // handle chat updates
    socketRef.current.on("chat_updated", (updatedChat) => {
      // update the tickets state with the new chat data
      setTickets((prevTickets) => {
        const updatedTickets = prevTickets.map((ticket) => {
          if (ticket.id === updatedChat.id) {
            return updatedChat;
          }
          return ticket;
        });
        return updatedTickets;
      });
    });

    // handle chat deletion
    socketRef.current.on("chat_deleted", (chatId) => {
      // remove the deleted chat from the tickets state
      setTickets((prevTickets) =>
        prevTickets.filter((ticket) => ticket.id !== chatId)
      );
    });

    // cleanup on unmount
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);


  // used for color
  const getStatusColor = (status) => {
    const colors = {
      open: "bg-yellow-500",
      "in-progress": "bg-blue-500",
      resolved: "bg-green-500",
      closed: "bg-gray-500",
    };
    return colors[status] || "bg-gray-500";
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: "bg-red-500",
      medium: "bg-yellow-500",
      low: "bg-green-500",
    };
    return colors[priority] || "bg-gray-500";
  };

  const filteredTickets = tickets.filter((ticket) => {
    if (selectedFilter === "all") return true;
    return ticket.status === selectedFilter;
  });

  const stats = {
    total: tickets.length,
    open: tickets.filter((t) => t.status === "open").length,
    inProgress: tickets.filter((t) => t.status === "in-progress").length,
    resolved: tickets.filter((t) => t.status === "resolved").length,
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Support Ticket Dashboard</h1>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Tickets</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </div>
            <Inbox className="h-8 w-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Open</p>
              <p className="text-2xl font-bold">{stats.open}</p>
            </div>
            <AlertCircle className="h-8 w-8 text-yellow-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">In Progress</p>
              <p className="text-2xl font-bold">{stats.inProgress}</p>
            </div>
            <Clock4 className="h-8 w-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Resolved</p>
              <p className="text-2xl font-bold">{stats.resolved}</p>
            </div>
            <CheckCircle2 className="h-8 w-8 text-green-500" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        <Filter className="h-5 w-5" />
        <div className="space-x-2">
          {["all", "open", "in-progress", "resolved"].map((filter) => (
            <button
              key={filter}
              onClick={() => setSelectedFilter(filter)}
              className={`px-3 py-1 rounded-md capitalize transition-colors ${
                selectedFilter === filter
                  ? "bg-blue-500 text-white"
                  : "bg-white border border-gray-300 hover:bg-gray-50"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Tickets List */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b">
          <h2 className="text-xl font-semibold">Support Tickets</h2>
        </div>
        <div className="p-4">
          <div className="space-y-4">
            {filteredTickets.map((ticket) => (
              <div
                key={ticket.id}
                className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{ticket.title}</h3>
                      <span
                        className={`px-2 py-1 rounded-full text-xs text-white ${getStatusColor(
                          ticket.status
                        )}`}
                      >
                        {ticket.status}
                      </span>
                      <span
                        className={`px-2 py-1 rounded-full text-xs text-white ${getPriorityColor(
                          ticket.priority
                        )}`}
                      >
                        {ticket.priority}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">
                      {ticket.description}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <UserCircle2 className="h-4 w-4" />
                        {ticket.customer}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="h-4 w-4" />
                        {ticket.category}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {ticket.created}
                      </span>
                    </div>
                  </div>
                  <button
                    className="px-3 py-1 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                    onClick={() =>
                      navigate(`/td/${ticket.id}`, { state: ticket })
                    }
                  >
                    View Ticket Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketingSupport;
