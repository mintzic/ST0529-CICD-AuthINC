import { useState, useEffect, useRef, useMemo } from "react";
import { Search, Send, Paperclip, X } from "lucide-react";
import Pagination from "../Common/Components/Pagination";
import Navbar from "../Common/Navbar";
import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:3000";
const TICKETS_PER_PAGE = 5;
const MAX_ATTACHMENTS = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const FILTER_BUTTONS = [
  { id: "all", label: "All" },
  { id: "unread", label: "Unread" },
  { id: "resolved", label: "Resolved" },
];

const ChatListItem = ({ ticket, isSelected, onClick }) => (
  <div
    className={`flex items-center gap-3 p-3 hover:bg-gray-100 cursor-pointer
      ${isSelected ? "bg-gray-100" : ""}
      ${ticket.status === "ticket_resolved" ? "opacity-50" : ""}`}
    onClick={onClick}
  >
    <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
      {ticket.ticket_uuid?.charAt(0) || "T"}
    </div>
    <div className="flex-1">
      <div className="flex justify-between">
        <h3 className="font-medium">#{ticket.ticket_uuid || ticket.ticketNumber}</h3>
        <span className="text-sm text-gray-500">
          {new Date(ticket.created_at || ticket.createdAt).toLocaleDateString()}
        </span>
      </div>
      <p className="text-sm text-gray-500 truncate">{ticket.title || "No title"}</p>
    </div>
    {ticket.unread && <div className="w-2 h-2 bg-green-500 rounded-full" />}
  </div>
);

const FilterButton = ({ id, label, activeFilter, onClick }) => (
  <button
    className={`px-4 py-1 rounded-full text-sm ${
      activeFilter === id ? "bg-green-100 text-green-800" : "text-gray-600 hover:bg-gray-100"
    }`}
    onClick={() => onClick(id)}
  >
    {label}
  </button>
);

const Message = ({ message }) => (
  <div className={`flex mb-4 ${message.senderType !== "support" ? "justify-end" : "justify-start"}`}>
    <div
      className={`max-w-[70%] p-3 rounded-lg ${
        message.senderType !== "support"
          ? "bg-blue-500 text-white"
          : message.senderType === "system"
          ? "bg-gray-300 text-black"
          : "bg-white border border-gray-200 text-black"
      }`}
      style={{
        borderTopLeftRadius: "1.5rem",
        borderTopRightRadius: "1.5rem",
        borderBottomLeftRadius: message.senderType === "user" ? "1.5rem" : "0",
        borderBottomRightRadius: message.senderType === "support" ? "1.5rem" : "0",
      }}
    >
      <p>{message.content}</p>
      {message.attachments?.length > 0 &&
        message.attachments.map((attachment, index) => (
          <div key={index} className="mt-2 p-2 bg-gray-100 rounded">
            <a
              href={attachment.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:underline flex items-center gap-2"
            >
              <Paperclip className="h-4 w-4" />
              {attachment.name} ({Math.round(attachment.size / 1024)}KB)
            </a>
          </div>
        ))}
      <span className={`text-xs ${message.senderType === "user" ? "text-blue-100" : "text-gray-500"} mt-1 block`}>
        {new Date(message.timestamp).toLocaleTimeString()}
      </span>
    </div>
  </div>
);

const FileAttachment = ({ file, onRemove, index }) => (
  <div className="bg-gray-200 rounded-lg px-2 py-1 text-xs flex items-center">
    {file.name}
    <button className="ml-2 text-gray-500 hover:text-gray-700" onClick={() => onRemove(index)}>
      <X className="h-4 w-4" />
    </button>
  </div>
);

const ClientSupportDashboard = ({ token }) => {
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [attachments, setAttachments] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isConnecting, setIsConnecting] = useState(true);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  const filteredTickets = useMemo(() => {
    return tickets
      .filter((ticket) => {
        if (activeFilter === "resolved") return ticket.status === "ticket_resolved";
        if (activeFilter === "unread") return ticket.unread;
        return true;
      })
      .filter(
        (ticket) =>
          ticket.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          ticket.ticket_uuid?.toLowerCase().includes(searchQuery.toLowerCase())
      );
  }, [tickets, activeFilter, searchQuery]);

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
      console.log("Connected to Ticket Socket.IO server");
      setIsConnecting(false);
    });

    socket.on("disconnect", () => {
      setIsConnecting(true);
    });

    socket.on("ticket_list", (ticketList) => {
      console.log("Received tickets:", ticketList);
      setTickets(ticketList);
    });

    socket.on("ticket_message", (message) => {
      if (message.ticketId === selectedTicket?.ticketId) {
        setMessages((prev) => [...prev, message]);
        if (messagesEndRef.current) {
          messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
      }
    });

    socket.on("ticket_history", (messageArray) => {
      setMessages(messageArray);
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
      }
    });

    socket.on("ticket_updated", (updatedTicket) => {
      setTickets((prev) => prev.map((ticket) => (ticket.ticketId === updatedTicket.ticketId ? updatedTicket : ticket)));
      if (selectedTicket?.ticketId === updatedTicket.ticketId) {
        setSelectedTicket(updatedTicket);
      }
    });

    socket.on("error", (error) => {
      console.error("Socket error:", error);
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
    };
  }, [token]);

  const handleSendMessage = () => {
    if (!input.trim() && attachments.length === 0) return;
    if (!selectedTicket || selectedTicket.status === "ticket_resolved") return;

    const messageData = {
      ticketId: selectedTicket.ticketId,
      content: input.trim(),
      timestamp: new Date().toISOString(),
    };

    if (attachments.length > 0) {
      messageData.attachments = attachments.map((file) => ({
        name: file.name,
        size: file.size,
        type: file.type,
      }));
    }

    socketRef.current?.emit("ticket_message", messageData);
    setInput("");
    setAttachments([]);
  };

  const handleTicketSelect = (ticket) => {
    setSelectedTicket(ticket);
    socketRef.current?.emit("ticket_history", ticket.ticketId);
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || [])
      .filter((file) => file.size <= MAX_FILE_SIZE)
      .slice(0, MAX_ATTACHMENTS - attachments.length);

    if (files.length > 0) {
      setAttachments((prev) => [...prev, ...files]);
    }
  };

  const paginatedTickets = useMemo(() => {
    const startIndex = (currentPage - 1) * TICKETS_PER_PAGE;
    return filteredTickets.slice(startIndex, startIndex + TICKETS_PER_PAGE);
  }, [filteredTickets, currentPage]);

  if (isConnecting) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mb-4"></div>
          <p className="text-gray-600">Connecting to support system...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-100 py-8 px-4 md:px-2">
      <div className="flex items-center justify-between bg-white border-b p-3 mb-2">
        <Navbar />
        <h1 className="text-2xl font-bold">Ticket Support Dashboard</h1>
      </div>

      <div className="flex h-[75vh] justify-center">
        {/* Ticket List Panel */}
        <div className="w-96 bg-white border-r flex flex-col h-[75vh] overflow-hidden">
          <div className="p-4 border-b">
            <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-2">
              <Search className="text-gray-500" size={20} />
              <input
                type="text"
                placeholder="Search tickets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent outline-none w-full"
              />
            </div>
          </div>

          <div className="flex gap-2 p-2 border-b">
            {FILTER_BUTTONS.map((button) => (
              <FilterButton key={button.id} {...button} activeFilter={activeFilter} onClick={setActiveFilter} />
            ))}
          </div>

          <div className="flex-1 overflow-y-auto">
            {paginatedTickets.map((ticket) => (
              <ChatListItem
                key={ticket.ticketId}
                ticket={ticket}
                isSelected={selectedTicket?.ticketId === ticket.ticketId}
                onClick={() => handleTicketSelect(ticket)}
              />
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalItems={filteredTickets.length}
            itemsPerPage={TICKETS_PER_PAGE}
            onPageChange={setCurrentPage}
          />
        </div>

        {/* Message Panel */}
        <div className="flex-1 flex flex-col h-[75vh] ml-4 bg-white">
          {selectedTicket ? (
            <>
              <div className="p-4 bg-white border-b flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                    {selectedTicket.ticket_uuid?.charAt(0) || "T"}
                  </div>
                  <div>
                    <h2 className="font-medium">Ticket #{selectedTicket.ticket_uuid}</h2>
                    <p className="text-sm text-gray-500">{selectedTicket.title}</p>
                  </div>
                </div>
                <div className="text-sm">
                  Status: <span className="font-medium">{selectedTicket.status}</span>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
                {messages.map((message, index) => (
                  <Message key={message.messageId || index} message={message} />
                ))}
                <div ref={messagesEndRef} />
              </div>

              <div className="border-t border-gray-200 p-2 flex flex-col gap-2">
                <div className="flex items-center space-x-2">
                  <label className="flex items-center cursor-pointer">
                    <Paperclip className="h-4 w-10 text-gray-500 hover:text-blue-500" />
                    <input
                      type="file"
                      className="hidden"
                      onChange={handleFileUpload}
                      multiple
                      accept="image/*,.pdf,.doc,.docx,.txt"
                      disabled={selectedTicket.status === "ticket_resolved"}
                    />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {attachments.map((file, index) => (
                      <FileAttachment
                        key={index}
                        file={file}
                        index={index}
                        onRemove={(index) => setAttachments((prev) => prev.filter((_, i) => i !== index))}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="Type your message..."
                    onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                    disabled={selectedTicket.status === "ticket_resolved"}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={selectedTicket.status === "ticket_resolved" || (!input.trim() && !attachments.length)}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              Select a ticket to start messaging
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClientSupportDashboard;
