import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Pagination from "../Common/Components/Pagination";
import { io } from "socket.io-client";
import { 
  Filter, 
  CheckCircle2, 
  AlertCircle, 
  Clock4, 
  Inbox 
} from "lucide-react";

const SOCKET_URL = "http://localhost:3000";
const TICKETS_PER_PAGE = 5;

const TICKET_STATUS = {
  OPEN: "ticket_open",
  IN_PROGRESS: "ticket_in_progress", 
  RESOLVED: "ticket_resolved"
};

const StatusCard = ({ title, count, icon: Icon, iconColor }) => (
  <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-600">{title}</p>
        <p className="text-2xl font-semibold text-gray-800">{count}</p>
      </div>
      <Icon className={`h-8 w-8 ${iconColor}`} />
    </div>
  </div>
);

const FilterButton = ({ filter, selectedFilter, onClick }) => (
  <button
    onClick={() => onClick(filter)}
    className={`px-3 py-1.5 rounded-md capitalize transition-colors ${
      selectedFilter === filter
        ? "bg-blue-50 text-blue-600 border border-blue-100"
        : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
    }`}
  >
    {filter}
  </button>
);

const TicketCard = ({ ticket, onViewDetails }) => {
  const getStatusColor = (status) => {
    const colors = {
      [TICKET_STATUS.OPEN]: "bg-amber-50 text-amber-600 border border-amber-100",
      [TICKET_STATUS.IN_PROGRESS]: "bg-blue-50 text-blue-600 border border-blue-100",
      [TICKET_STATUS.RESOLVED]: "bg-emerald-50 text-emerald-600 border border-emerald-100"
    };
    return colors[status] || "bg-gray-50 text-gray-600 border border-gray-200";
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: "bg-rose-50 text-rose-600 border border-rose-100",
      medium: "bg-orange-50 text-orange-600 border border-orange-100",
      low: "bg-teal-50 text-teal-600 border border-teal-100"
    };
    return colors[priority] || "bg-gray-50 text-gray-600 border border-gray-200";
  };

  return (
    <div className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <h3 className="font-medium text-gray-800">{ticket.title}</h3>
          <span className={`px-2 py-1 rounded-md text-xs ${getStatusColor(ticket.status)}`}>
            {ticket.status}
          </span>
          <span className={`px-2 py-1 rounded-md text-xs ${getPriorityColor(ticket.priority)}`}>
            {ticket.priority}
          </span>
        </div>
        <button
          onClick={() => onViewDetails(ticket)}
          className="bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-md px-4 py-1.5 
                   border border-blue-100 transition-colors text-sm font-medium"
        >
          View Details
        </button>
      </div>
      <p className="text-gray-600 mt-2">{ticket.description}</p>
      <div className="mt-3 space-y-1">
        <p className="text-sm text-gray-500">CustomerId: {ticket.chatId}</p>
        <p className="text-sm text-gray-500">TicketId: {ticket.ticketId}</p>
        <p className="text-sm text-gray-500">Last Updated: {ticket.updatedAt}</p>
      </div>
    </div>
  );
};

const TicketingSupport = ({ token }) => {
  const [tickets, setTickets] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const socketRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    socketRef.current = io(`${SOCKET_URL}/tk`, {
      auth: { token },
      reconnection: true,
      transports: ['websocket']
    });

    socketRef.current.on("connect", () => {
      console.log("Connected to ticket server");
      socketRef.current.emit("ticket_connect");
    });

    socketRef.current.on("ticket_list", (newTickets) => {
      console.log("Received tickets:", newTickets);
      setTickets(newTickets);
    });

    socketRef.current.on("error", (error) => {
      console.error("Socket error:", error);
    });

    socketRef.current.on("disconnect", () => {
      console.log("Disconnected from ticket server");
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [token]);

  const stats = {
    total: tickets.length,
    open: tickets.filter(t => t.status === TICKET_STATUS.OPEN).length,
    inProgress: tickets.filter(t => t.status === TICKET_STATUS.IN_PROGRESS).length,
    resolved: tickets.filter(t => t.status === TICKET_STATUS.RESOLVED).length
  };

  const filteredTickets = tickets.filter(ticket => {
    if (selectedFilter === "all") return true;
    const statusMap = {
      "open": TICKET_STATUS.OPEN,
      "in-progress": TICKET_STATUS.IN_PROGRESS,
      "resolved": TICKET_STATUS.RESOLVED
    };
    return ticket.status === statusMap[selectedFilter];
  });

  const currentTickets = filteredTickets.slice(
    (currentPage - 1) * TICKETS_PER_PAGE,
    currentPage * TICKETS_PER_PAGE
  );

  const handleViewDetails = (ticket) => {
    navigate(`/td/${ticket.ticketId}`, { 
      state: ticket, 
      token: "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJPbmxpbmUgSldUIEJ1aWxkZXIiLCJpYXQiOjE3MzEzMjM0OTMsImV4cCI6MTc2Mjg1OTQ5MywiYXVkIjoid3d3LmV4YW1wbGUuY29tIiwic3ViIjoianJvY2tldEBleGFtcGxlLmNvbSIsInVzZXJfaWQiOiIxIiwic2l0ZV9pZCI6IjEifQ.rGUaU67qXzkWpWOukA4MAxCuNe-Xk-XJifJwZr1wbr0" 
    });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* stats overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatusCard 
          title="Total Tickets" 
          count={stats.total} 
          icon={Inbox} 
          iconColor="text-indigo-500" 
        />
        <StatusCard 
          title="Open" 
          count={stats.open} 
          icon={AlertCircle} 
          iconColor="text-amber-500" 
        />
        <StatusCard 
          title="In Progress" 
          count={stats.inProgress} 
          icon={Clock4} 
          iconColor="text-sky-500" 
        />
        <StatusCard 
          title="Resolved" 
          count={stats.resolved} 
          icon={CheckCircle2} 
          iconColor="text-emerald-500" 
        />
      </div>

      {/* filters */}
      <div className="flex items-center gap-2">
        <Filter className="h-5 w-5 text-gray-500" />
        <div className="space-x-2">
          {["all", "open", "in-progress", "resolved"].map(filter => (
            <FilterButton
              key={filter}
              filter={filter}
              selectedFilter={selectedFilter}
              onClick={setSelectedFilter}
            />
          ))}
        </div>
      </div>

      {/* ticket list */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Support Tickets</h2>
        </div>
        <div className="p-4">
          <div className="space-y-4">
            {currentTickets.map(ticket => (
              <TicketCard
                key={ticket.ticketId}
                ticket={ticket}
                onViewDetails={handleViewDetails}
              />
            ))}
          </div>
        </div>
      </div>

      {/* pagination - limited to 5 */}
      <Pagination
        currentPage={currentPage}
        totalItems={filteredTickets.length}
        itemsPerPage={TICKETS_PER_PAGE}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default TicketingSupport;