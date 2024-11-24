import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Clock, Paperclip, Send, ArrowLeft, UserCircle2, MessageSquare, Clock4, X } from "lucide-react";
import { io } from "socket.io-client";
import { format } from "date-fns";

// constants
const STATUS_COLORS = {
  open: "bg-orange-500",
  "in-progress": "bg-blue-600",
  resolved: "bg-teal-500",
  closed: "bg-gray-600",
};

const PRIORITY_COLORS = {
  high: "bg-red-600",
  medium: "bg-amber-500",
  low: "bg-lime-500",
};

const MAX_ATTACHMENTS = 5;
const SOCKET_URL = "http://localhost:3000";

// component to display ticket metadata
const TicketMetadataItem = ({ label, icon: Icon, value }) => (
  <div>
    <p className="text-gray-500">{label}</p>
    <div className="flex items-center gap-2">
      <Icon className="h-6 w-6" />
      <span>{value}</span>
    </div>
  </div>
);

// component to display status/priority badges
const Badge = ({ type, value, colorMap }) => (
  <span className={`px-2 py-1 rounded-full text-xs text-white ${colorMap[value] || "bg-gray-600"}`}>
    {value}
  </span>
);

// message component
const Message = ({ message, formattedTimestamp }) => {
  const isUser = message.senderType === "support";
  
  return (
    <div>
      <div
        className={`p-3 rounded-3xl max-w-[90%] ${
          isUser ? "bg-blue-500 text-white" : "bg-gray-300 text-black-600"
        } shadow-sm`}
        style={{
          borderBottomRightRadius: isUser ? "0" : "1.5rem",
          borderBottomLeftRadius: isUser ? "1.5rem" : "0",
        }}
      >
        <p>{message.content || message.message}</p>
        <span className={`text-xs ${isUser ? "text-blue-100" : "text-gray-500"} mt-1 block`}>
          {formattedTimestamp}
        </span>
      </div>
    </div>
  );
};

// file attachment component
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

const TicketDetails = ({ token }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState([]);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  
  const location = useLocation();
  const ticket = location.state;
  const navigate = useNavigate();

  // socket connection setup
  useEffect(() => {
    socketRef.current = io(SOCKET_URL, {
      auth: { token: location.token },
    });

    const handleConnect = () => {
      console.log("Connected to TicketDetails Socket.IO server");
    };

    const handleMessage = (message) => {
      if (message.ticketId === ticket?.ticketId) {
        setMessages(prev => [...prev, message]);
      }
    };

    const handleHistory = (messageArray) => {
      const filteredMessages = messageArray.filter(
        message => message.ticketId === ticket?.ticketId
      );
      setMessages(filteredMessages);
    };

    socketRef.current.on("connect", handleConnect);
    socketRef.current.on("chat_message", handleMessage);
    socketRef.current.on("chat_history", handleHistory);

    return () => {
      socketRef.current.disconnect();
    };
  }, [ticket, location.token]);

  // scroll to bottom effect
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // send message handler
  const handleSendMessage = () => {
    if (!input.trim() || !socketRef.current?.connected) {
      console.error("Socket not connected or message is empty");
      return;
    }

    const message = {
      chatId: ticket.chatId,
      ticketId: ticket.ticketId,
      content: input,
      senderType: "support",
      timestamp: new Date().toISOString(),
    };

    socketRef.current.emit("chat_message", message);
    setMessages(prev => [...prev, message]);
    setInput("");
  };

  // handling file upload
  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length + attachments.length <= MAX_ATTACHMENTS) {
      setAttachments(prev => [...prev, ...files]);
    } else {
      console.error(`Maximum of ${MAX_ATTACHMENTS} attachments allowed`);
    }
  };

  const handleFileRemove = (index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* header */}
      <div className="flex justify-between items-center mb-6">
        <button 
          onClick={() => navigate("/sp")} 
          className="flex items-center gap-2 text-blue-500 hover:text-blue-700"
        >
          <ArrowLeft className="h-5 w-5" />
          Back to Dashboard
        </button>
        <h1 className="text-2xl font-bold">{ticket.title}</h1>
      </div>

      <div className="flex gap-6">
        {/* ticket details side bar */}
        <div className="bg-white rounded-lg shadow p-4 w-1/3 h-full">
          <h2 className="text-lg font-semibold mb-4">Ticket Details: {ticket.title}</h2>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <p className="text-gray-500">Status</p>
              <Badge type="status" value={ticket.status} colorMap={STATUS_COLORS} />
            </div>
            <div>
              <p className="text-gray-500">Priority</p>
              <Badge type="priority" value={ticket.priority} colorMap={PRIORITY_COLORS} />
            </div>
            <TicketMetadataItem label="Customer" icon={UserCircle2} value={ticket.customer} />
            <TicketMetadataItem label="Category" icon={MessageSquare} value={ticket.category} />
            <TicketMetadataItem label="Created" icon={Clock} value={ticket.created} />
            <TicketMetadataItem label="Last Updated" icon={Clock4} value={ticket.lastUpdate} />
          </div>
        </div>

        {/* chat section */}
        <div className="bg-white rounded-lg shadow-lg w-2/3 flex flex-col h-[85vh] mb-4 p-3">
          <h2 className="text-xl font-semibold mb-4 p-4">
            Conversation with {ticket.email}
          </h2>

          {/* messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message, index) => (
              <div 
                key={index}
                className={`flex ${message.senderType === "support" ? "justify-end" : "justify-start"}`}
              >
                <Message 
                  message={message} 
                  formattedTimestamp={format(new Date(message.timestamp), "h:mm a")} 
                />
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* input section */}
          {ticket?.status === "TICKET_OPEN" ? (
            <div className="border-t border-gray-200 p-4 flex flex-col gap-4">
              {/* file attachments */}
              <div className="flex items-center space-x-2">
                <label className="flex items-center cursor-pointer">
                  <Paperclip className="h-5 w-10 text-gray-500 hover:text-blue-500" />
                  <input type="file" className="hidden" onChange={handleFileUpload} />
                </label>
                <div className="flex items-center space-x-2">
                  {attachments.length > 0 ? (
                    attachments.map((file, index) => (
                      <FileAttachment
                        key={index}
                        file={file}
                        index={index}
                        onRemove={handleFileRemove}
                      />
                    ))
                  ) : (
                    <div className="text-gray-500">No files currently attached</div>
                  )}
                </div>
              </div>

              {/* message Input */}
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
                  className="px-4 py-2 bg-blue-400 text-white rounded-lg hover:bg-blue-500 transition-colors duration-200"
                >
                  <Send className="h-5 w-5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="p-4 text-center text-gray-500">
              Ticket has been resolved
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TicketDetails;