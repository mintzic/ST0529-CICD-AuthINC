import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import TicketFormModal from "../Common/Components/TicketFormModal";
import {
  Clock,
  Paperclip,
  Send,
  ArrowLeft,
  UserCircle2,
  MessageSquare,
  Clock4,
  X,
  PlusCircle,
} from "lucide-react";
import { io } from "socket.io-client";
import {
  format,
  isToday,
  isYesterday,
  isThisWeek,
  isWithinInterval,
} from "date-fns";

const TicketDetails = ({ onSendMessage }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState([]);
  const socketRef = useRef(null);
  const ticketId = useRef(null);
  const messagesEndRef = useRef(null);
  const [showModal, setShowModal] = useState(false);

  const location = useLocation();
  const ticket = location.state;
  const navigate = useNavigate();

  // used to scroll to the bottom
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  useEffect(() => {
    if (ticket.conversation) {
      setMessages(ticket.conversation);
    }

    socketRef.current = io("http://localhost:3000");

    socketRef.current.on("connect", () => {
      console.log("Connected to server");
    });

    socketRef.current.on("ticket message", (message) => {
      setMessages((prev) => [
        ...prev,
        {
          content: message.content,
          sender: message.sender,
          timestamp: message.timestamp,
        },
      ]);
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, [ticket]);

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

  const sendMessage = () => {
    if (input.trim() && socketRef.current?.connected) {
      const message = {
        content: input,
        sender: "support",
        timestamp: new Date().toISOString(),
      };

      socketRef.current.emit("ticket message", {
        content: input,
        ticketId,
        timestamp: message.timestamp,
      });
      setMessages((prev) => [...prev, message]);
      setInput("");
    } else {
      console.error("Socket not connected or message is empty");
    }
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + attachments.length <= 5) {
      setAttachments((prev) => [...prev, ...files]);
    } else {
      console.error("Maximum of 5 attachments allowed");
    }
  };

  const handleFileRemove = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleModalSubmit = (formData) => {
    // Handle form submission, for example, creating a new ticket or updating an existing one.
    console.log("Form submitted:", formData);
    // If the ticket is new, save it to the backend; if editing, update the backend.
  };

  const renderMessage = (msg) => {
    const isUser = msg.sender === "support";
    const timestamp = new Date(msg.timestamp);
    const formattedTimestamp = format(timestamp, "h:mm a");
    let dateLabel = null;

    if (isToday(timestamp)) {
      dateLabel = "Today";
    } else if (isYesterday(timestamp)) {
      dateLabel = "Yesterday";
    } else if (isThisWeek(timestamp)) {
      dateLabel = format(timestamp, "EEEE");
    } else {
      dateLabel = format(timestamp, "MMM d, yyyy");
    }

    return (
      <div>
        {dateLabel && (
          <div className="text-center text-gray-500 mb-4">{dateLabel}</div>
        )}
        <div
          className={`p-3 rounded-3xl max-w-[75%] ${
            isUser
              ? "bg-blue-400 text-white ml-auto"
              : "bg-gray-200 text-black mr-auto"
          } shadow-sm`}
          style={{
            borderBottomRightRadius: isUser ? "0" : "1.5rem",
            borderBottomLeftRadius: isUser ? "1.5rem" : "0",
          }}
        >
          {msg.content} {msg.message}
          <div className="text-gray-600 text-xs mt-1">{formattedTimestamp}</div>
        </div>
      </div>
    );
  };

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
        <h1 className="text-2xl font-bold">{ticket.title}</h1>
      </div>

      {/* Show modal button */}
      <div className="fixed bottom-8 right-8">
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-500 hover:bg-blue-600 text-white rounded-full p-4 shadow-lg"
          aria-label="Create or Edit ticket"
        >
          <PlusCircle className="h-6 w-6" />
        </button>
      </div>

      <div className="flex gap-6">
        {/* ticket details */}
        <div className="bg-white rounded-lg shadow p-4 w-1/3 h-full">
          <h2 className="text-lg font-semibold">
            Ticket Details: {ticket.title}{" "}
          </h2>
          <br />
          <div className="grid grid-cols-1 gap-4">
            <div>
              <p className="text-gray-500">Status</p>
              <span
                className={`px-2 py-1 rounded-full text-xs text-white ${getStatusColor(
                  ticket.status
                )}`}
              >
                {ticket.status}
              </span>
            </div>
            <div>
              <p className="text-gray-500">Priority</p>
              <span
                className={`px-2 py-1 rounded-full text-xs text-white ${getPriorityColor(
                  ticket.priority
                )}`}
              >
                {ticket.priority}
              </span>
            </div>
            <div>
              <p className="text-gray-500">Customer</p>
              <div className="flex items-center gap-2">
                <UserCircle2 className="h-6 w-6" />
                <span>{ticket.customer}</span>
              </div>
            </div>
            <div>
              <p className="text-gray-500">Category</p>
              <div className="flex items-center gap-2">
                <MessageSquare className="h-6 w-6" />
                <span>{ticket.category}</span>
              </div>
            </div>
            <div>
              <p className="text-gray-500">Created</p>
              <div className="flex items-center gap-2">
                <Clock className="h-6 w-6" />
                <span>{ticket.created}</span>
              </div>
            </div>
            <div>
              <p className="text-gray-500">Last Updated</p>
              <div className="flex items-center gap-2">
                <Clock4 className="h-6 w-6" />
                <span>{ticket.lastUpdate}</span>
              </div>
            </div>

            <button
              onClick={() => setShowModal(true)}
              className="mt-4 bg-blue-500 text-white py-2 px-4 rounded"
            >
              Edit Ticket
            </button>
          </div>
        </div>

        {/* conversation */}
        <div className="bg-white rounded-lg shadow-lg w-2/3 flex flex-col h-[85vh] mb-4 p-3">
          <h2 className="text-xl font-semibold mb-4 p-4">
            Conversation with {ticket.customer}
          </h2>

          {/* message container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${
                  message.sender === "support" ? "justify-end" : "justify-start"
                }`}
              >
                {renderMessage(message)}
              </div>
            ))}
            {/* used to scroll to latest message */}
            <div ref={messagesEndRef} />
          </div>

          {/* input fields */}
          <div>
            {(ticket?.status === "open" && (
              <div className="border-t border-gray-200 p-4 flex flex-col gap-4">
                <div className="flex items-center space-x-2">
                  <label className="flex items-center cursor-pointer">
                    <Paperclip className="h-5 w-10 text-gray-500 hover:text-blue-500" />
                    <input
                      type="file"
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                  </label>
                  <div className="flex items-center space-x-2">
                    {attachments.length > 0 ? (
                      attachments.map((file, index) => (
                        <div
                          key={index}
                          className="bg-gray-200 rounded-lg px-2 py-1 text-xs flex items-center"
                        >
                          {file.name}
                          <button
                            className="ml-2 text-gray-500 hover:text-gray-700"
                            onClick={() => handleFileRemove(index)}
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))
                    ) : (
                      <div className="text-gray-500">
                        No files currently attached
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="Type your message..."
                    onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                  />
                  <button
                    onClick={sendMessage}
                    className="px-4 py-2 bg-blue-400 text-white rounded-lg hover:bg-blue-500 transition-colors duration-200"
                  >
                    <Send className="h-5 w-5" />
                  </button>
                </div>
              </div>
            )) ||
              "Ticket has been resolved"}
          </div>
        </div>
      </div>

      {/* ticket form modal */}
      <TicketFormModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        ticket={ticket} 
        onSubmit={handleModalSubmit}
      />
    </div>
  );
};

export default TicketDetails;
