import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Pagination from "../Common/Components/Pagination";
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
  PlusCircle,
} from "lucide-react";

const TicketingSupport = () => {
  // dummy data
  const [tickets, setTickets] = useState([
    {
      id: 1,
      title: "Cannot access chats",
      status: "open",
      priority: "high",
      customer: "John Doe",
      created: "2024-11-05",
      lastUpdate: "2024-11-05",
      category: "chats Access",
      description:
        "User reported inability to log in despite correct credentials",
      conversation: [
        {
          sender: "user",
          message: "Hello, I can't log in to my chats.",
          timestamp: "2024-11-05 10:00",
        },
        {
          sender: "support",
          message: "Could you try resetting your password?",
          timestamp: "2024-11-05 10:05",
        },
        {
          sender: "user",
          message: "I tried, but it didn’t work.",
          timestamp: "2024-11-05 10:10",
        },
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
        {
          sender: "user",
          message: "Could you add a dark mode option?",
          timestamp: "2024-11-04 15:30",
        },
        {
          sender: "support",
          message: "We’ll consider it for the next update.",
          timestamp: "2024-11-04 15:35",
        },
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
        {
          sender: "user",
          message: "My payment isn’t going through.",
          timestamp: "2024-11-03 09:00",
        },
        {
          sender: "support",
          message: "Can you provide the error message?",
          timestamp: "2024-11-03 09:05",
        },
        {
          sender: "user",
          message: "It says ‘transaction failed.’",
          timestamp: "2024-11-03 09:10",
        },
        {
          sender: "support",
          message: "We’ll look into this issue.",
          timestamp: "2024-11-03 09:15",
        },
      ],
    },
    {
      id: 4,
      title: "Feature request: Dark mode",
      status: "in-progress",
      priority: "medium",
      customer: "Jane Smith",
      created: "2024-11-04",
      lastUpdate: "2024-11-05",
      category: "Feature Request",
      description: "Customer requesting dark mode implementation",
      conversation: [
        {
          sender: "user",
          message: "Could you add a dark mode option?",
          timestamp: "2024-11-04 15:30",
        },
        {
          sender: "support",
          message: "We’ll consider it for the next update.",
          timestamp: "2024-11-04 15:35",
        },
      ],
    },
    {
      id: 5,
      title: "Feature request: Dark mode",
      status: "in-progress",
      priority: "medium",
      customer: "Jane Smith",
      created: "2024-11-04",
      lastUpdate: "2024-11-05",
      category: "Feature Request",
      description: "Customer requesting dark mode implementation",
      conversation: [
        {
          sender: "user",
          message: "Could you add a dark mode option?",
          timestamp: "2024-11-04 15:30",
        },
        {
          sender: "support",
          message: "We’ll consider it for the next update.",
          timestamp: "2024-11-04 15:35",
        },
      ],
    },
    {
      id: 6,
      title: "Feature request: Dark mode",
      status: "in-progress",
      priority: "medium",
      customer: "Jane Smith",
      created: "2024-11-04",
      lastUpdate: "2024-11-05",
      category: "Feature Request",
      description: "Customer requesting dark mode implementation",
      conversation: [
        {
          sender: "user",
          message: "Could you add a dark mode option?",
          timestamp: "2024-11-04 15:30",
        },
        {
          sender: "support",
          message: "We’ll consider it for the next update.",
          timestamp: "2024-11-04 15:35",
        },
      ],
    },
    {
      id: 7,
      title: "Feature request: Dark mode",
      status: "in-progress",
      priority: "medium",
      customer: "Jane Smith",
      created: "2024-11-04",
      lastUpdate: "2024-11-05",
      category: "Feature Request",
      description: "Customer requesting dark mode implementation",
      conversation: [
        {
          sender: "user",
          message: "Could you add a dark mode option?",
          timestamp: "2024-11-04 15:30",
        },
        {
          sender: "support",
          message: "We’ll consider it for the next update.",
          timestamp: "2024-11-04 15:35",
        },
      ],
    },
    {
      id: 8,
      title: "Feature request: Dark mode",
      status: "in-progress",
      priority: "medium",
      customer: "Jane Smith",
      created: "2024-11-04",
      lastUpdate: "2024-11-05",
      category: "Feature Request",
      description: "Customer requesting dark mode implementation",
      conversation: [
        {
          sender: "user",
          message: "Could you add a dark mode option?",
          timestamp: "2024-11-04 15:30",
        },
        {
          sender: "support",
          message: "We’ll consider it for the next update.",
          timestamp: "2024-11-04 15:35",
        },
      ],
    },
    {
      id: 9,
      title: "Feature request: Dark mode",
      status: "in-progress",
      priority: "medium",
      customer: "Jane Smith",
      created: "2024-11-04",
      lastUpdate: "2024-11-05",
      category: "Feature Request",
      description: "Customer requesting dark mode implementation",
      conversation: [
        {
          sender: "user",
          message: "Could you add a dark mode option?",
          timestamp: "2024-11-04 15:30",
        },
        {
          sender: "support",
          message: "We’ll consider it for the next update.",
          timestamp: "2024-11-04 15:35",
        },
      ],
    },
    {
      id: 10,
      title: "Feature request: Dark mode",
      status: "in-progress",
      priority: "medium",
      customer: "Jane Smith",
      created: "2024-11-04",
      lastUpdate: "2024-11-05",
      category: "Feature Request",
      description: "Customer requesting dark mode implementation",
      conversation: [
        {
          sender: "user",
          message: "Could you add a dark mode option?",
          timestamp: "2024-11-04 15:30",
        },
        {
          sender: "support",
          message: "We’ll consider it for the next update.",
          timestamp: "2024-11-04 15:35",
        },
      ],
    },
  ]);

  const [selectedFilter, setSelectedFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [newTicket, setNewTicket] = useState({
    title: "",
    status: "open",
    priority: "low",
    customer: "",
    created: new Date().toISOString().split("T")[0],
    category: "",
    description: "",
  });
  const socketRef = useRef(null);
  const navigate = useNavigate();

  const [currentPage, setCurrentPage] = useState(1);
  const ticketsPerPage = 5;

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

  // ticket creation
  const handleCreateTicket = () => {
    const { title, description, customer, category } = newTicket;
    if (title && description && customer && category) {
      // add the new ticket and reset the form
      setTickets([...tickets, { ...newTicket, id: tickets.length + 1 }]);
      setNewTicket({
        title: "",
        status: "open",
        priority: "low",
        customer: "",
        created: new Date().toISOString().split("T")[0],
        category: "",
        description: "",
      });
      setSuccessMessage("Ticket created successfully!");
      setErrorMessage("");
      setShowModal(false);

      // remove the success message after 30 seconds
      setTimeout(() => setSuccessMessage(""), 30000);
    } else {
      setErrorMessage("Please fill in all required fields.");
    }
  };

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

  const indexOfLastTicket = currentPage * ticketsPerPage;
  const indexOfFirstTicket = indexOfLastTicket - ticketsPerPage;
  const currentTickets = filteredTickets.slice(
    indexOfFirstTicket,
    indexOfLastTicket
  );

  const stats = {
    total: tickets.length,
    open: tickets.filter((t) => t.status === "open").length,
    inProgress: tickets.filter((t) => t.status === "in-progress").length,
    resolved: tickets.filter((t) => t.status === "resolved").length,
  };

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* success Message */}
      {successMessage && (
        <div className="bg-green-100 text-green-700 p-4 rounded-lg">
          {successMessage}
        </div>
      )}

      <div className="fixed bottom-8 right-8">
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-500 hover:bg-blue-600 text-white rounded-full p-4 shadow-lg"
          aria-label="Create new ticket"
        >
          <PlusCircle className="h-6 w-6" />
        </button>
      </div>

      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="relative bg-white rounded-lg shadow-lg p-6 max-w-md w-full space-y-4">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-5 right-5 text-gray-600 hover:text-gray-800 text-2xl p-2"
              aria-label="Close modal"
            >
              &times;
            </button>

            <h2 className="text-xl font-semibold">Create New Ticket</h2>

            {/* error message inside the modal */}
            {errorMessage && (
              <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-4">
                {errorMessage}
              </div>
            )}

            <div>
              <label
                htmlFor="title"
                className="block text-sm font-medium text-gray-700"
              >
                Title
              </label>
              <input
                id="title"
                type="text"
                placeholder="Title"
                value={newTicket.title}
                onChange={(e) =>
                  setNewTicket({ ...newTicket, title: e.target.value })
                }
                className="w-full p-2 border rounded"
              />
            </div>

            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-gray-700"
              >
                Description
              </label>
              <textarea
                id="description"
                placeholder="Description"
                value={newTicket.description}
                onChange={(e) =>
                  setNewTicket({ ...newTicket, description: e.target.value })
                }
                className="w-full p-2 border rounded"
              />
            </div>

            <div>
              <label
                htmlFor="customer"
                className="block text-sm font-medium text-gray-700"
              >
                Customer
              </label>
              <input
                id="customer"
                type="text"
                placeholder="Customer"
                value={newTicket.customer}
                onChange={(e) =>
                  setNewTicket({ ...newTicket, customer: e.target.value })
                }
                className="w-full p-2 border rounded"
              />
            </div>

            <div>
              <label
                htmlFor="category"
                className="block text-sm font-medium text-gray-700"
              >
                Category
              </label>
              <input
                id="category"
                type="text"
                placeholder="Category"
                value={newTicket.category}
                onChange={(e) =>
                  setNewTicket({ ...newTicket, category: e.target.value })
                }
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label
                htmlFor="priority"
                className="block  text-sm font-medium text-gray-700"
              />
              <label
                htmlFor="priority"
                className="block text-sm font-medium text-gray-700"
              >
                Priority
              </label>
              <select
                value={newTicket.priority}
                onChange={(e) =>
                  setNewTicket({ ...newTicket, priority: e.target.value })
                }
                className="w-full p-2 border rounded"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <button
              onClick={handleCreateTicket}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white rounded p-2"
            >
              Submit
            </button>
          </div>
        </div>
      )}

      {/* stats overview */}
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

      {/* filters */}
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

      {/* tickets List */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b">
          <h2 className="text-xl font-semibold">Support Tickets</h2>
        </div>
        <div className="p-4">
          <div className="space-y-4">
            {currentTickets.map((ticket) => (
              <div
                key={ticket.id}
                className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
              >
                {/* Render ticket details */}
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
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pagination Controls */}
      <Pagination
        currentPage={currentPage}
        totalItems={filteredTickets.length}
        itemsPerPage={ticketsPerPage}
        onPageChange={handlePageChange}
      />
    </div>
  );
};

export default TicketingSupport;
