import { useState, useEffect, useRef } from "react";
import {
  Filter,
  CheckCircle2,
  AlertCircle,
  Clock4,
  Inbox,
  Search,
  X,
} from "lucide-react";
import { io } from "socket.io-client";
import Pagination from "../Common/Components/Pagination";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import TicketDetails from "./TicketDetails";

const SOCKET_URL = "http://localhost:3000";
const TICKETS_PER_PAGE = 5;

const TICKET_STATUS = {
  OPEN: "ticket_open",
  IN_PROGRESS: "ticket_in_progress",
  RESOLVED: "ticket_resolved",
};

const STATUS_COLORS = {
  [TICKET_STATUS.OPEN]: "bg-amber-50 text-amber-600 border border-amber-100",
  [TICKET_STATUS.IN_PROGRESS]:
    "bg-blue-50 text-blue-600 border border-blue-100",
  [TICKET_STATUS.RESOLVED]:
    "bg-emerald-50 text-emerald-600 border border-emerald-100",
};

const PRIORITY_COLORS = {
  HIGH: "bg-rose-50 text-rose-600 border border-rose-100",
  MEDIUM: "bg-orange-50 text-orange-600 border border-orange-100",
  LOW: "bg-teal-50 text-teal-600 border border-teal-100",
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
    {filter.replace("-", " ")}
  </button>
);

const TicketCard = ({ ticket, onViewDetails }) => (
  <div className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
    <div className="flex justify-between items-center">
      <div className="flex items-center gap-2">
        <h3 className="font-medium text-gray-800">{ticket.title}</h3>
        <span
          className={`px-2 py-1 rounded-md text-xs ${
            STATUS_COLORS[ticket.status] || "bg-gray-100"
          }`}
        >
          {ticket.status?.replace("ticket_", "").replace("_", " ")}
        </span>
        <span
          className={`px-2 py-1 rounded-md text-xs ${
            PRIORITY_COLORS[ticket.priority] || "bg-gray-100"
          }`}
        >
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
      <p className="text-sm text-gray-500">Ticket UUID: {ticket.ticket_uuid}</p>
      <p className="text-sm text-gray-500">
        Customer: {ticket.email || "Anonymous"}
      </p>
      <p className="text-sm text-gray-500">
        Created: {new Date(ticket.created_at).toLocaleString()}
      </p>
    </div>
  </div>
);

const TicketingSupport = ({ token }) => {
  const [tickets, setTickets] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = io(`${SOCKET_URL}/tk`, {
      auth: { token },
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      withCredentials: true,
      transports: ["websocket", "polling"],
    });

    socket.on("connect", () => {
      console.log("Connected to ticket server");
      setIsLoading(false);
    });

    socket.on("connect_error", (error) => {
      console.error("Connection error:", error);
      setIsLoading(false);
    });

    socket.on("ticket_list", (newTickets) => {
      const formattedTickets = newTickets.map((ticket) => ({
        ...ticket,
        status: ticket.status_name || ticket.status,
        priority: ticket.priority?.toUpperCase() || "MEDIUM",
      }));

      console.log(formattedTickets);

      setTickets(formattedTickets);
      setIsLoading(false);
    });

    socket.on("ticket_updated", (updatedTicket) => {
      setTickets((prevTickets) =>
        prevTickets.map((ticket) =>
          ticket.ticket_id === updatedTicket.ticket_id
            ? {
                ...updatedTicket,
                status: updatedTicket.status_name || updatedTicket.status,
                priority: updatedTicket.priority?.toUpperCase() || "MEDIUM",
              }
            : ticket
        )
      );
    });

    socket.on("new_ticket", (newTicket) => {
      setTickets((prevTickets) => [
        {
          ...newTicket,
          status: newTicket.status_name || newTicket.status,
          priority: newTicket.priority?.toUpperCase() || "MEDIUM",
        },
        ...prevTickets,
      ]);
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token]);

  const filteredAndSearchedTickets = tickets.filter((ticket) => {
    const matchesFilter =
      selectedFilter === "all" ||
      ticket.status ===
        TICKET_STATUS[selectedFilter.toUpperCase().replace("-", "_")];

    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      ticket.title?.toLowerCase().includes(searchLower) ||
      ticket.description?.toLowerCase().includes(searchLower) ||
      ticket.ticket_uuid?.toLowerCase().includes(searchLower) ||
      ticket.email?.toLowerCase().includes(searchLower);

    return matchesFilter && matchesSearch;
  });

  const currentTickets = filteredAndSearchedTickets.slice(
    (currentPage - 1) * TICKETS_PER_PAGE,
    currentPage * TICKETS_PER_PAGE
  );

  const stats = {
    total: tickets.length,
    open: tickets.filter((t) => t.status === TICKET_STATUS.OPEN).length,
    inProgress: tickets.filter((t) => t.status === TICKET_STATUS.IN_PROGRESS)
      .length,
    resolved: tickets.filter((t) => t.status === TICKET_STATUS.RESOLVED).length,
  };

  const handleViewDetails = (ticket) => {
    setSelectedTicket(ticket);
    setShowTicketModal(true);
  };

  const handleCloseModal = () => {
    setShowTicketModal(false);
    setSelectedTicket(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Stats Cards */}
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

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-gray-500" />
          <div className="space-x-2">
            {["all", "open", "in-progress", "resolved"].map((filter) => (
              <FilterButton
                key={filter}
                filter={filter}
                selectedFilter={selectedFilter}
                onClick={setSelectedFilter}
              />
            ))}
          </div>
        </div>

        <div className="relative w-full sm:w-64">
          <Input
            type="text"
            placeholder="Search tickets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
          <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
        </div>
      </div>

      {/* Tickets List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">
            Support Tickets
          </h2>
        </div>
        <div className="p-4">
          {currentTickets.length > 0 ? (
            <div className="space-y-4">
              {currentTickets.map((ticket) => (
                <TicketCard
                  key={ticket.ticket_id || ticket.ticketId}
                  ticket={ticket}
                  onViewDetails={handleViewDetails}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No tickets found
            </div>
          )}
        </div>
      </div>

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalItems={filteredAndSearchedTickets.length}
        itemsPerPage={TICKETS_PER_PAGE}
        onPageChange={setCurrentPage}
      />

      {/* Replace the existing Dialog in TicketingSupport.jsx */}
      <Dialog open={showTicketModal} onOpenChange={setShowTicketModal}>
        <DialogContent className="max-w-6xl h-[90vh] p-0">
          <DialogHeader className="sr-only">
            <DialogTitle>Ticket Details</DialogTitle>
            <DialogDescription>
              View and manage support ticket details
            </DialogDescription>
          </DialogHeader>
          {selectedTicket && (
            <TicketDetails
              ticket={selectedTicket}
              token={token}
              onClose={handleCloseModal}
              socket={socketRef.current}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TicketingSupport;
