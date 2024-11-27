import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Clock, Paperclip, Send, ArrowLeft, UserCircle2, MessageSquare, Clock4, X } from "lucide-react";
import { io } from "socket.io-client";
import { format } from "date-fns";

const STATUS_COLORS = {
  TICKET_OPEN: "bg-orange-500",
  TICKET_IN_PROGRESS: "bg-blue-600",
  TICKET_RESOLVED: "bg-teal-500",
  TICKET_CLOSED: "bg-gray-600",
  TICKET_PENDING_USER: "bg-yellow-500"
};

const PRIORITY_COLORS = {
  URGENT: "bg-red-600",
  HIGH: "bg-red-500",
  MEDIUM: "bg-amber-500",
  LOW: "bg-lime-500"
};

const MAX_ATTACHMENTS = 5;
const SOCKET_URL = "http://localhost:3000";

const TicketMetadataItem = ({ label, icon: Icon, value }) => (
  <div>
    <p className="text-gray-500">{label}</p>
    <div className="flex items-center gap-2">
      <Icon className="h-6 w-6" />
      <span>{value}</span>
    </div>
  </div>
);

const Badge = ({ type, value, colorMap }) => (
  <span className={`px-2 py-1 rounded-full text-xs text-white ${colorMap[value] || "bg-gray-600"}`}>
    {value}
  </span>
);

const Message = ({ message, formattedTimestamp }) => {
  const isSupport = message.senderType === "support";
  const isSystem = message.senderType === "system";
  
  if (isSystem) {
    return (
      <div className="flex justify-center">
        <div className="bg-gray-100 text-gray-600 px-4 py-2 rounded-full text-sm">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div
        className={`p-3 rounded-3xl max-w-[90%] ${
          isSupport ? "bg-blue-500 text-white" : "bg-gray-300 text-black-600"
        } shadow-sm`}
        style={{
          borderBottomRightRadius: isSupport ? "0" : "1.5rem",
          borderBottomLeftRadius: isSupport ? "1.5rem" : "0",
        }}
      >
        {message.content}
        {message.asset && (
          <div className="mt-2 p-2 bg-white bg-opacity-10 rounded">
            <a href="#" className="text-sm flex items-center gap-2">
              <Paperclip className="h-4 w-4" />
              {message.asset.fileName} ({Math.round(message.asset.fileSize / 1024)}KB)
            </a>
          </div>
        )}
        <span className={`text-xs ${isSupport ? "text-blue-100" : "text-gray-500"} mt-1 block`}>
          {formattedTimestamp}
        </span>
      </div>
    </div>
  );
};

const FileAttachment = ({ file, onRemove, index }) => (
  <div className="bg-gray-200 rounded-lg px-2 py-1 text-xs flex items-center">
    {file.name}
    <button
      className="ml-2 text-gray-500 hover:text-gray-700"
      onClick={() => onRemove(index)}
    >
      <X className="h-4 w-4" />
    </button>
  </div>
);

const TicketDetails = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [ticketDetails, setTicketDetails] = useState(null);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  
  const location = useLocation();
  const ticket = location.state;
  const navigate = useNavigate();

  useEffect(() => {
    socketRef.current = io(SOCKET_URL, {
      auth: { token: location.token },
    });

    socketRef.current.on("connect", () => {
      console.log("Connected to socket server");
      socketRef.current.emit("chat_history", ticket?.ticketId);
    });

    socketRef.current.on("chat_message", (message) => {
      if (message.ticketId === ticket?.ticketId) {
        setMessages(prev => [...prev, message]);
      }
    });

    socketRef.current.on("chat_history", (messageHistory) => {
      setMessages(messageHistory);
    });

    socketRef.current.on("ticket_details", (details) => {
      setTicketDetails(details);
    });

    socketRef.current.on("ticket_updated", (updatedTicket) => {
      if (updatedTicket.ticketId === ticket?.ticketId) {
        setTicketDetails(updatedTicket);
      }
    });

    socketRef.current.on("ticket_closed", (closedTicket) => {
      if (closedTicket.ticketId === ticket?.ticketId) {
        setTicketDetails(closedTicket);
      }
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [ticket, location.token]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim() && attachments.length === 0) return;

    const messageData = {
      ticketId: ticket.ticketId,
      content: input.trim(),
      senderType: "support"
    };

    if (attachments.length > 0) {
      messageData.file = attachments[0];
    }

    socketRef.current.emit("chat_message", messageData);
    setInput("");
    setAttachments([]);
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length + attachments.length <= MAX_ATTACHMENTS) {
      setAttachments(prev => [...prev, ...files]);
    }
  };

  const handleFileRemove = (index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleCloseTicket = () => {
    socketRef.current.emit("chat_closed", ticket.ticketId);
  };

  const isTicketActive = ticketDetails?.status !== "TICKET_CLOSED" && 
                        ticketDetails?.status !== "TICKET_RESOLVED";

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <button 
          onClick={() => navigate("/sp")} 
          className="flex items-center gap-2 text-blue-500 hover:text-blue-700"
        >
          <ArrowLeft className="h-5 w-5" />
          Back to Dashboard
        </button>
        <div className="flex gap-4">
          <h1 className="text-2xl font-bold">{ticketDetails?.title || ticket.title}</h1>
          {isTicketActive && (
            <button
              onClick={handleCloseTicket}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
            >
              Close Ticket
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-6">
        <div className="bg-white rounded-lg shadow p-4 w-1/3 h-full">
          <h2 className="text-lg font-semibold mb-4">Ticket Details</h2>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <p className="text-gray-500">Status</p>
              <Badge type="status" value={ticketDetails?.status || ticket.status} colorMap={STATUS_COLORS} />
            </div>
            <div>
              <p className="text-gray-500">Priority</p>
              <Badge type="priority" value={ticketDetails?.priority || ticket.priority} colorMap={PRIORITY_COLORS} />
            </div>
            <TicketMetadataItem 
              label="Customer Email" 
              icon={UserCircle2} 
              value={ticketDetails?.email || ticket.email} 
            />
            <TicketMetadataItem 
              label="Created" 
              icon={Clock} 
              value={format(new Date(ticketDetails?.createdAt || ticket.createdAt), "PPp")} 
            />
            {ticketDetails?.resolvedAt && (
              <TicketMetadataItem 
                label="Resolved" 
                icon={Clock4} 
                value={format(new Date(ticketDetails.resolvedAt), "PPp")} 
              />
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg w-2/3 flex flex-col h-[85vh] mb-4 p-3">
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message, index) => (
              <div 
                key={index}
                className={`flex ${message.senderType === "support" ? "justify-end" : 
                  message.senderType === "system" ? "justify-center" : "justify-start"}`}
              >
                <Message 
                  message={message} 
                  formattedTimestamp={format(new Date(message.timestamp), "h:mm a")} 
                />
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {isTicketActive && (
            <div className="border-t border-gray-200 p-4 flex flex-col gap-4">
              <div className="flex items-center space-x-2">
                <label className="flex items-center cursor-pointer">
                  <Paperclip className="h-5 w-10 text-gray-500 hover:text-blue-500" />
                  <input 
                    type="file" 
                    className="hidden" 
                    onChange={handleFileUpload}
                    accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
                  />
                </label>
                <div className="flex items-center space-x-2">
                  {attachments.map((file, index) => (
                    <FileAttachment
                      key={index}
                      file={file}
                      index={index}
                      onRemove={handleFileRemove}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                  placeholder="Type your message..."
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!input.trim() && attachments.length === 0}
                  className="px-4 py-2 bg-blue-400 text-white rounded-lg hover:bg-blue-500 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}
          
          {!isTicketActive && (
            <div className="p-4 text-center text-gray-500 border-t">
              This ticket has been {ticketDetails?.status.toLowerCase().replace('ticket_', '')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TicketDetails;