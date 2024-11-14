import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Pagination from "../Common/Components/Pagination";
import TicketFormModal from "../Common/Components/TicketFormModal";
import { io } from "socket.io-client";
import { Filter, CheckCircle2, AlertCircle, Clock4, Inbox, PlusCircle } from "lucide-react";

const TicketingSupport = ({ token }) => {
  // dummy data
  const [tickets, setTickets] = useState([
    // {
    //   id: 1,
    //   title: "Cannot access chats",
    //   status: "open",
    //   priority: "high",
    //   customer: "John Doe",
    //   created: "2024-11-05",
    //   lastUpdate: "2024-11-05",
    //   category: "chats Access",
    //   description: "User reported inability to log in despite correct credentials",
    //   conversation: [
    //     {
    //       sender: "user",
    //       message: "Hello, I can't log in to my chats.",
    //       timestamp: "2024-11-05 10:00",
    //     },
    //     {
    //       sender: "support",
    //       message: "Could you try resetting your password?",
    //       timestamp: "2024-11-05 10:05",
    //     },
    //     {
    //       sender: "user",
    //       message: "I tried, but it didn’t work.",
    //       timestamp: "2024-11-05 10:10",
    //     },
    //   ],
    // },
    // {
    //   ticketId: 1,
    //   chatId: 1,
    //   title: "dfasfda",
    //   description: "sdfasfd",
    //   email: "fdasfads",
    //   priority: "fdadsf",
    //   status: "sfdasdf",
    //   assignedTo: 1,
    //   createdAt: "dsaf",
    //   updatedAt: "dsfasdf",
    //   resolvedAt: "ffsda",
    // },
  ]);
  const [messages, setMessages] = useState([
    {
      // chatId: 1,
      // ticketId: 2,
      // contentId: 1,
      // content: "dfas",
      // senderType: "bot",
      // senderId: 2,
      // timestamp: "dfsafsa"
    },
  ]);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [newTicket, setNewTicket] = useState({
    // title: "",
    // status: "open",
    // priority: "low",
    // customer: "",
    // created: new Date().toISOString().split("T")[0],
    // category: "",
    // description: "",
  });
  const socketRef = useRef(null);
  const navigate = useNavigate();

  const ticket = location.state;
  const currentTicket = ticket || {};

  const [currentPage, setCurrentPage] = useState(1);
  const ticketsPerPage = 5;

  useEffect(() => {
    // initialize Socket.IO with authentication
    socketRef.current = io("http://localhost:3000", {
      auth: {
        token,
      },
    });

    // handle connection
    socketRef.current.on("connect", () => {
      console.log("Connected to TicketSupport Socket.IO server");
    });

    // handle chat updates
    socketRef.current.on("active_tickets", (updatedTickets) => {
      // update the tickets state with the new chat data
      setTickets((prevTickets) => {
        const Tickets = prevTickets.map((ticket) => {
          if (ticket.id === updatedTickets.id) {
            return updatedTickets;
          }
          return ticket;
        });
        return Tickets;
      });
    });

    // // handle chat deletion
    // socketRef.current.on("chat_deleted", (chatId) => {
    //   // remove the deleted chat from the tickets state
    //   setTickets((prevTickets) => prevTickets.filter((ticket) => ticket.id !== chatId));
    // });

    // cleanup on unmount
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [token]);

  // ticket creation
  // const handleCreateTicket = () => {
  //   const { title, description, customer, category } = newTicket;
  //   if (title && description && customer && category) {
  //     // add the new ticket and reset the form
  //     setTickets([...tickets, { ...newTicket, id: tickets.length + 1 }]);
  //     setNewTicket({
  //       title: "",
  //       status: "open",
  //       priority: "low",
  //       customer: "",
  //       created: new Date().toISOString().split("T")[0],
  //       category: "",
  //       description: "",
  //     });
  //     setSuccessMessage("Ticket created successfully!");
  //     setErrorMessage("");
  //     setShowModal(false);

  //     // remove the success message after 30 seconds
  //     setTimeout(() => setSuccessMessage(""), 30000);
  //   } else {
  //     setErrorMessage("Please fill in all required fields.");
  //   }
  // };

  // used for color
  const getStatusColor = (status) => {
    const colors = {
      open: "bg-orange-500",
      "in-progress": "bg-blue-600",
      resolved: "bg-teal-500",
      closed: "bg-gray-600",
    };
    return colors[status] || "bg-gray-600";
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: "bg-red-600",
      medium: "bg-amber-500",
      low: "bg-lime-500",
    };
    return colors[priority] || "bg-gray-600";
  };

  const filteredTickets = tickets.filter((ticket) => {
    if (selectedFilter === "all") return true;
    return ticket.status === selectedFilter;
  });

  const indexOfLastTicket = currentPage * ticketsPerPage;
  const indexOfFirstTicket = indexOfLastTicket - ticketsPerPage;
  const currentTickets = filteredTickets.slice(indexOfFirstTicket, indexOfLastTicket);

  const stats = {
    total: tickets.length,
    open: tickets.filter((t) => t.status === "open").length,
    inProgress: tickets.filter((t) => t.status === "in-progress").length,
    resolved: tickets.filter((t) => t.status === "resolved").length,
  };

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleModalSubmit = (formData) => {
    console.log("Form submitted:", formData);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* success Message */}
      {successMessage && <div className="bg-green-100 text-green-700 p-4 rounded-lg">{successMessage}</div>}

      <div className="fixed bottom-8 right-8">
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-500 hover:bg-blue-600 text-white rounded-full p-4 shadow-lg"
          aria-label="Create or Edit ticket"
        >
          <PlusCircle className="h-6 w-6" />
        </button>
      </div>

      {/* ticket form modal */}
      <TicketFormModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        ticket={currentTicket} // Pass the ticket data for editing (or empty data for new)
        onSubmit={handleModalSubmit}
      />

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
              <div key={ticket.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium">{ticket.title}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs text-white ${getStatusColor(ticket.status)}`}>
                      {ticket.status}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs text-white ${getPriorityColor(ticket.priority)}`}>
                      {ticket.priority}
                    </span>
                  </div>

                  <button
                    onClick={() => navigate(`/td/${ticket.id}`, { state: ticket })}
                    className="bg-blue-500 hover:bg-blue-600 text-white rounded-full px-3 py-1"
                  >
                    View Details
                  </button>
                </div>
                <p className="text-gray-600">{ticket.description}</p>
                <p className="text-sm text-gray-500">Customer: {ticket.customer}</p>
                <p className="text-sm text-gray-500">Last Updated: {ticket.lastUpdate}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* pagination */}
      {/* <Pagination
        currentPage={currentPage}
        totalItems={filteredTickets.length}
        itemsPerPage={ticketsPerPage}
        onPageChange={handlePageChange}
      /> */}
    </div>
  );
};

export default TicketingSupport;
