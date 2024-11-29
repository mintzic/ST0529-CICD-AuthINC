import { useState, useRef, useEffect } from "react";
import { Clock, Paperclip, Send, X, UserCircle2 } from "lucide-react";
import { format } from "date-fns";
import axios from "axios";

const STATUS_BADGES = {
  ticket_open: "bg-orange-500 text-white px-3 py-1 rounded-full text-xs uppercase",
  ticket_in_progress: "bg-blue-500 text-white px-3 py-1 rounded-full text-xs uppercase",
  ticket_resolved: "bg-green-500 text-white px-3 py-1 rounded-full text-xs uppercase",
  ticket_closed: "bg-gray-500 text-white px-3 py-1 rounded-full text-xs uppercase",
  ticket_pending_user: "bg-yellow-500 text-white px-3 py-1 rounded-full text-xs uppercase",
};

const PRIORITY_BADGES = {
  URGENT: "bg-red-500 text-white px-3 py-1 rounded-full text-xs uppercase",
  HIGH: "bg-pink-500 text-white px-3 py-1 rounded-full text-xs uppercase",
  MEDIUM: "bg-orange-500 text-white px-3 py-1 rounded-full text-xs uppercase",
  LOW: "bg-green-500 text-white px-3 py-1 rounded-full text-xs uppercase",
};

const Message = ({ message, formattedTimestamp }) => {
  const isSupport = message.senderType === "support";
  const isSystem = message.senderType === "system";

  if (isSystem) {
    return (
      <div className="flex justify-center my-2">
        <div className="bg-gray-100 text-gray-600 px-3 py-1.5 rounded-full text-xs">{message.content}</div>
      </div>
    );
  }

  return (
    <div className={`flex ${isSupport ? "justify-end" : "justify-start"} mb-6`}>
      <div className={`max-w-[70%] group relative`}>
        <div className={`px-4 py-2 rounded-2xl ${isSupport ? "bg-blue-500 text-white" : "bg-gray-100 text-gray-800"}`}>
          <p className="text-sm">{message.content}</p>
          {message.attachments?.map((attachment, index) => (
            <div key={index} className="mt-2 p-2 bg-black/10 rounded">
              <a
                href={attachment.url}
                className="text-xs flex items-center gap-2"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Paperclip className="h-3 w-3" />
                {attachment.name}
              </a>
            </div>
          ))}
        </div>
        <span className={`text-[11px] text-gray-500 mt-1 block ${isSupport ? "text-right" : "text-left"}`}>
          {formattedTimestamp}
        </span>
      </div>
    </div>
  );
};

const TicketDetails = ({ ticket, token, onClose, socket }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [ticketDetails, setTicketDetails] = useState(ticket);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);

  useEffect(() => {
    if (socket && ticket.ticketId) {
      socket.emit("assign_ticket", ticket.ticketId);

      const handleTicketMessage = (message) => {
        if (message.ticketId === ticket.ticketId) {
          setMessages((prev) => [...prev, message]);
          setTimeout(scrollToBottom, 100);
        }
      };

      const handleTicketHistory = (messageHistory) => {
        setMessages(messageHistory);
        setTimeout(scrollToBottom, 100);
      };

      const handleTicketUpdate = (updatedTicket) => {
        if (updatedTicket.ticketId === ticket.ticketId) {
          setTicketDetails(updatedTicket);
        }
      };

      socket.on("ticket_message", handleTicketMessage);
      socket.on("ticket_history", handleTicketHistory);
      socket.on("ticket_updated", handleTicketUpdate);

      return () => {
        socket.off("ticket_message", handleTicketMessage);
        socket.off("ticket_history", handleTicketHistory);
        socket.off("ticket_updated", handleTicketUpdate);
      };
    }
  }, [socket, ticket]);

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  };

  const handleSendMessage = () => {
    if (!input.trim() && attachments.length === 0) return;

    const messageData = {
      ticketId: ticket.ticketId,
      senderType: "support",
      content: input.trim(),
    };

    if (attachments.length > 0) {
      messageData.file = attachments.map((file) => ({
        name: file.name,
        senderType: "support",
        url: URL.createObjectURL(file),
      }));
    }

    socket.emit("ticket_message", messageData);
    setInput("");
    setMessages((prev) => [...prev, messageData]);
  };

  const handleFileUpload = async (files) => {
    const formData = new FormData();
    Array.from(files).forEach((file) => {
      formData.append("files", file);
    });

    // Upload files first
    const response = await axios.post("/api/tickets/upload", formData);
    const fileUrls = response.data;

    // Then send message with file references
    const messageData = {
      ticketId: ticket.ticketId,
      content: input.trim(),
      files: fileUrls,
      senderType: "support",
    };

    socket.emit("ticket_message", messageData);
  };

  const handleCloseTicket = () => {
    socket.emit("ticket_closed", ticket.ticketId);
  };

  const isTicketActive = ticketDetails.status !== "ticket_closed" && ticketDetails.status !== "ticket_resolved";

  return (
    <div className="flex flex-col h-screen max-h-[90vh]">
      <div className="flex justify-between items-center px-6 py-4 border-b">
        <h2 className="text-xl font-semibold">Ticket Details</h2>
      </div>

      <div className="flex flex-1 min-h-0">
        <div className="w-1/4 border-r p-6 space-y-6 overflow-y-auto">
          <div>
            <p className="text-sm text-gray-500 mb-2">Status</p>
            <span className={STATUS_BADGES[ticketDetails.status]}>
              {ticketDetails.status.replace("ticket_", "").replace("_", " ")}
            </span>
          </div>

          <div>
            <p className="text-sm text-gray-500 mb-2">Priority</p>
            <span className={PRIORITY_BADGES[ticketDetails.priority]}>{ticketDetails.priority}</span>
          </div>

          <div>
            <p className="text-sm text-gray-500 mb-2">Customer Email</p>
            <div className="flex items-center gap-2 text-sm">
              <UserCircle2 className="h-4 w-4 text-gray-400" />
              <span>{ticketDetails.email || "Anonymous"}</span>
            </div>
          </div>

          <div>
            <p className="text-sm text-gray-500 mb-2">Created</p>
            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-gray-400" />
              <span>{ticketDetails.created_at}</span>
            </div>
          </div>

          {ticketDetails.status !== "ticket_closed" && (
            <button
              onClick={handleCloseTicket}
              className="w-full px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 text-sm transition-colors"
            >
              Close Ticket
            </button>
          )}
        </div>

        <div className="flex-1 flex flex-col min-h-0">
          <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((message, index) => (
              <Message key={index} message={message} formattedTimestamp={message.timestamp} />
            ))}
            <div ref={messagesEndRef} />
          </div>

          {ticketDetails.status !== "ticket_closed" && (
            <div className="p-4 border-t bg-white">
              {attachments.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                  {attachments.map((file, index) => (
                    <div key={index} className="bg-gray-100 rounded px-2 py-1 text-xs flex items-center">
                      {file.name}
                      <button
                        onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== index))}
                        className="ml-2 text-gray-500 hover:text-gray-700"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2">
                <label className="cursor-pointer">
                  <input
                    type="file"
                    className="hidden"
                    onChange={handleFileUpload}
                    multiple
                    accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
                  />
                  <Paperclip className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                </label>

                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="flex-1 px-4 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Type your message..."
                  onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                />

                <button
                  onClick={handleSendMessage}
                  disabled={!input.trim() && attachments.length === 0}
                  className="p-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:hover:bg-blue-500"
                >
                  <Send className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TicketDetails;
