import { useState, useEffect, useRef, useMemo } from "react";
import { Search, Send, Paperclip, X } from "lucide-react";
import { io } from "socket.io-client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import Navbar from "@/components/ui/Navbar.jsx";
import Pagination from "@/components/ui/pagination";
import { FileAttachmentDisplay, FileIcon } from "@/components/FileAttachmentDisplay";
import { api } from "@/interceptors/axios";

const SOCKET_URL = import.meta.env.VITE_G2_SOCKET_API_URL;
const TICKETS_PER_PAGE = 5;
const MAX_ATTACHMENTS = 5;
const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB

const FILTER_BUTTONS = [
  { id: "all", label: "All" },
  { id: "unread", label: "Unread" },
  { id: "resolved", label: "Resolved" },
];

const ALLOWED_FILE_TYPES = {
  "image/jpeg": true,
  "image/png": true,
  "application/pdf": true,
  "application/msword": true,
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": true,
  "text/plain": true,
};

const SearchBar = ({ value, onChange }) => (
  <div className="p-4 border-b border-gray-200">
    <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-2 border border-gray-200">
      <Search className="text-gray-400" size={20} />
      <input
        type="text"
        placeholder="Search tickets..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent outline-none w-full text-gray-700 placeholder:text-gray-400"
      />
    </div>
  </div>
);

const FilterButton = ({ id, label, activeFilter, onClick }) => (
  <button
    className={`px-4 py-1.5 rounded-md text-sm transition-colors ${
      activeFilter === id
        ? "bg-blue-50 text-blue-600 border border-blue-100"
        : "text-gray-600 hover:bg-gray-50 border border-transparent"
    }`}
    onClick={() => onClick(id)}
  >
    {label}
  </button>
);

const Message = ({ message }) => (
  <div className={`mb-4 flex ${message.senderType !== "support" ? "justify-end" : "justify-start"}`}>
    <div
      className={`max-w-[70%] p-3 rounded-lg shadow-sm ${
        message.senderType === "system"
          ? "bg-gray-100 text-gray-700"
          : message.senderType !== "support"
          ? "bg-blue-500 text-white"
          : "bg-white border border-gray-200 text-gray-700"
      }`}
    >
      <p className="whitespace-pre-wrap">{message.content}</p>
      {message.file && <FileAttachmentDisplay attachment={message.file} isSupport={message.senderType === "support"} />}
      <span className={`text-xs ${message.senderType !== "support" ? "text-blue-100" : "text-gray-500"} mt-1 block`}>
        {new Date(message.timestamp).toLocaleTimeString()}
      </span>
    </div>
  </div>
);

const FileAttachment = ({ file, onRemove, index }) => (
  <div className="bg-gray-100 rounded-lg px-2 py-1 text-xs flex items-center border border-gray-200">
    <FileIcon fileType={file.type} />
    <span className="truncate max-w-[150px]">{file.name}</span>
    <span className="text-gray-500">({Math.round(file.size / (1024 * 1024))}MB)</span>
    <button className="ml-2 text-gray-500 hover:text-gray-700" onClick={() => onRemove(index)}>
      <X className="h-4 w-4" />
    </button>
  </div>
);

const ClientSideTicket = () => {
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [attachments, setAttachments] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isConnecting, setIsConnecting] = useState(true);
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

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

  const unreadCount = tickets.filter((ticket) => ticket.unread).length;
  const resolvedCount = tickets.filter((ticket) => ticket.status === "ticket_resolved").length;

  const getAccessToken = async () => {
    try {
      const response = await api.post("/user/refresh_token");
      return response.data.access_token;
    } catch (error) {
      console.error("Error getting access token:", error);
      return null;
    }
  };

  useEffect(() => {
    let isSubscribed = true;

    const connectSocket = async () => {
      // If socket already exists and is connected, don't reconnect
      if (socketRef.current?.connected) {
        setIsConnecting(false);
        return;
      }

      try {
        const accessToken = await getAccessToken();
        console.log("Access Token:", accessToken);

        if (!accessToken || !isSubscribed) {
          setIsConnecting(false);
          return;
        }

        // Clean up existing socket if any
        if (socketRef.current) {
          socketRef.current.disconnect();
          socketRef.current = null;
        }

        const socket = io(`${SOCKET_URL}/tk`, {
          auth: { token: accessToken },
          reconnection: true,
          reconnectionAttempts: 5,
          reconnectionDelay: 1000,
          withCredentials: true,
          transports: ["websocket", "polling"],
        });

        // Only set up event listeners if component is still mounted
        if (isSubscribed) {
          socket.on("connect", () => {
            console.log("Connected to Ticket Socket.IO server");
            setIsConnecting(false);
          });

          socket.on("ticket_list", (ticketList) => {
            if (isSubscribed) {
              setTickets(
                ticketList.map((ticket) => ({
                  ...ticket,
                  name: ticket.ticketNumber,
                  unread: ticket.status === "ticket_open",
                }))
              );
            }
          });

          socket.on("ticket_message", (message) => {
            if (isSubscribed) {
              console.log("Received message:", message);
              setMessages((prev) => [...prev, message]);
              requestAnimationFrame(() => {
                messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
              });
            }
          });

          socket.on("ticket_history", (messageHistory) => {
            if (isSubscribed) {
              console.log("Received history:", messageHistory);
              setMessages(messageHistory);
              requestAnimationFrame(() => {
                messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
              });
            }
          });

          socket.on("error", (error) => {
            console.error("Socket error:", error);
          });

          socketRef.current = socket;
        } else {
          socket.disconnect();
        }
      } catch (error) {
        console.error("Socket connection error:", error);
        if (isSubscribed) {
          setIsConnecting(false);
        }
      }
    };

    connectSocket();

    // Cleanup function
    return () => {
      isSubscribed = false;
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, []);

  // Handle token refresh on reconnection
  useEffect(() => {
    if (!socketRef.current) return;

    socketRef.current.on("connect_error", async (error) => {
      if (error.message === "Invalid token" || error.message === "Token expired") {
        const newToken = await getAccessToken();
        if (newToken) {
          socketRef.current.auth.token = newToken;
          socketRef.current.connect();
        }
      }
    });
  }, []);

  const handleSendMessage = async () => {
    if (!input.trim() && attachments.length === 0) return;
    if (!selectedTicket || selectedTicket.status === "ticket_closed") return;

    if (attachments.length > 0) {
      for (const file of attachments) {
        const buffer = await file.arrayBuffer();
        const messageData = {
          ticketId: selectedTicket.ticketId,
          senderType: "user",
          timestamp: new Date().toISOString(),
          file: {
            name: file.name,
            type: file.type,
            size: file.size,
            buffer: buffer,
          },
        };

        socketRef.current.emit("ticket_message", messageData);
        // setMessages((prev) => [...prev, messageData]);
      }

      setAttachments([]);
    } else {
      const messageData = {
        ticketId: selectedTicket.ticketId,
        content: input.trim(),
        senderType: "user",
        timestamp: new Date().toISOString(),
      };

      socketRef.current.emit("ticket_message", messageData);
      // setMessages((prev) => [...prev, messageData]);
    }

    setInput("");
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleTicketSelect = (ticket) => {
    if (selectedTicketId === ticket.ticketId) {
      return;
    }

    setSelectedTicket(ticket);
    setSelectedTicketId(ticket.ticketId);
    setMessages([]);

    console.log("Selecting ticket:", ticket.ticketId);
    socketRef.current.emit("select_ticket", ticket.ticketId);
    socketRef.current.emit("ticket_history", ticket.ticketId);

    if (ticket.unread) {
      setTickets((prevTickets) =>
        prevTickets.map((t) => (t.ticketId === ticket.ticketId ? { ...t, unread: false } : t))
      );
    }
    scrollToBottom();
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || [])
      .filter((file) => {
        if (file.size > MAX_FILE_SIZE) {
          console.warn(`File ${file.name} exceeds size limit of ${MAX_FILE_SIZE / 1024 / 1024}MB`);
          return false;
        }
        if (!ALLOWED_FILE_TYPES[file.type]) {
          console.warn(`File type ${file.type} not allowed for ${file.name}`);
          return false;
        }
        return true;
      })
      .slice(0, MAX_ATTACHMENTS - attachments.length);

    if (files.length > 0) {
      setAttachments((prev) => [...prev, ...files]);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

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
    <div className="p-6 max-w-7xl mx-auto">
      <Navbar />
      <Card className="flex h-[80vh] bg-gray-50">
        {/* ticket list panel */}
        <div className="w-96 bg-white border-r border-gray-200 flex flex-col">
          <SearchBar value={searchQuery} onChange={setSearchQuery} />

          <div className="flex gap-2 p-2 border-b border-gray-200">
            {FILTER_BUTTONS.map((button) => (
              <FilterButton
                key={button.id}
                id={button.id}
                label={`${button.label} (${
                  button.id === "unread" ? unreadCount : button.id === "resolved" ? resolvedCount : tickets.length
                })`}
                activeFilter={activeFilter}
                onClick={setActiveFilter}
              />
            ))}
          </div>

          <div className="flex-1 overflow-y-auto">
            {paginatedTickets.map((ticket) => (
              <div
                key={ticket.ticketId}
                onClick={() => handleTicketSelect(ticket)}
                className={`flex items-center gap-3 p-3 cursor-pointer hover:bg-gray-50 
                          ${selectedTicket?.ticketId === ticket.ticketId ? "bg-gray-50" : ""}
                          ${ticket.status === "ticket_resolved" ? "opacity-70" : ""}`}
              >
                <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                  {ticket.ticket_uuid?.charAt(0) || "T"}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between">
                    <h3 className="font-medium text-gray-800">#{ticket.ticket_uuid || ticket.ticketNumber}</h3>
                    <span className="text-sm text-gray-500">
                      {new Date(ticket.created_at || ticket.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 truncate">{ticket.title || "No title"}</p>
                </div>
                {ticket.unread && <div className="w-2 h-2 bg-blue-500 rounded-full" />}
              </div>
            ))}
          </div>

          <div className="p-3 border-t border-gray-200">
            <Pagination
              currentPage={currentPage}
              totalItems={filteredTickets.length}
              itemsPerPage={TICKETS_PER_PAGE}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>

        {/* message panel */}
        <div className="flex-1 flex flex-col">
          {selectedTicket ? (
            <>
              <div className="p-4 bg-white border-b border-gray-200 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                    {selectedTicket.ticket_uuid?.charAt(0) || "T"}
                  </div>
                  <div>
                    <h2 className="font-medium text-gray-800">
                      Ticket #{selectedTicket.ticket_uuid || selectedTicket.ticket_id}
                    </h2>
                    <p className="text-sm text-gray-500">{selectedTicket.title}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs ${
                      selectedTicket.status === "ticket_resolved"
                        ? "bg-green-100 text-green-800"
                        : "bg-blue-100 text-blue-800"
                    }`}
                  >
                    {selectedTicket.status}
                  </span>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
                {messages.map((message, index) => (
                  <Message key={message.messageId || index} message={message} />
                ))}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-4 bg-white border-t border-gray-200">
                {attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-2">
                    {attachments.map((file, index) => (
                      <FileAttachment
                        key={index}
                        file={file}
                        index={index}
                        onRemove={(index) => setAttachments((prev) => prev.filter((_, i) => i !== index))}
                      />
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  <label className="flex items-center">
                    <div className="p-2 hover:bg-gray-100 rounded-md cursor-pointer">
                      <Paperclip className="h-5 w-5 text-gray-500" />
                    </div>
                    <input
                      type="file"
                      className="hidden"
                      onChange={handleFileUpload}
                      multiple
                      accept="image/*,.pdf,.doc,.docx,.txt"
                      disabled={selectedTicket.status === "ticket_resolved"}
                    />
                  </label>
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                    placeholder="Type your message..."
                    disabled={selectedTicket.status === "ticket_resolved"}
                    className="flex-1"
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={selectedTicket.status === "ticket_resolved" || (!input.trim() && !attachments.length)}
                  >
                    <Send className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              Select a ticket to view messages
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default ClientSideTicket;
