import { useState, useRef, useEffect } from "react";
import { Send, Paperclip, X } from "lucide-react";
import { Input } from "@/components/ui/input";

const STATUS_BADGES = {
  ticket_open: "text-orange-500 bg-white border border-orange-200",
  ticket_in_progress: "text-blue-500 bg-white border border-blue-200",
  ticket_resolved: "text-emerald-500 bg-white border border-emerald-200",
  ticket_closed: "text-gray-500 bg-white border border-gray-200",
  ticket_pending_user: "text-yellow-500 bg-white border border-yellow-200",
};

const PRIORITY_BADGES = {
  URGENT: "text-red-500 bg-white border border-red-200",
  HIGH: "text-rose-500 bg-white border border-rose-200",
  MEDIUM: "text-orange-500 bg-white border border-orange-200",
  LOW: "text-emerald-500 bg-white border border-emerald-200",
};

const Message = ({ message, formattedTimestamp }) => {
  const isSupport = message.senderType === "support";
  const isSystem = message.senderType === "system";

  const getFormattedTime = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return !isNaN(date) ? date.toLocaleTimeString() : "";
  };

  if (isSystem) {
    return (
      <div className="flex justify-center my-2">
        <div className="bg-gray-100 text-gray-700 text-center text-sm mx-auto px-3 py-1.5 rounded-md">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex ${isSupport ? "justify-end" : "justify-start"} mb-3`}>
      <div
        className={`max-w-[75%] rounded-lg px-4 py-2 ${
          isSupport
            ? "bg-blue-500 text-white"
            : "bg-white border border-gray-200"
        }`}
      >
        <p className="whitespace-pre-wrap text-sm">{message.content}</p>
        {message.attachments?.map((attachment, index) => (
          <div
            key={index}
            className={`mt-2 p-2 ${
              isSupport ? "bg-blue-400" : "bg-gray-50"
            } rounded`}
          >
            <a
              href={attachment.url}
              className={`text-xs flex items-center gap-2 ${
                isSupport ? "text-white" : "text-gray-700"
              }`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Paperclip className="h-3 w-3" />
              {attachment.name}
            </a>
          </div>
        ))}
        <span className="text-[10px] opacity-70 mt-1 block">
          {getFormattedTime(message.timestamp)}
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
      messagesEndRef.current.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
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
    setAttachments([]);
    setMessages((prev) => [...prev, messageData]);
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []).filter(
      (file) => file.size <= 5 * 1024 * 1024
    );
    setAttachments((prev) => [...prev, ...files]);
  };

  const handleCloseTicket = () => {
    socket.emit("ticket_closed", ticket.ticketId);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="grid grid-cols-[350px_1fr] h-[85vh]">
      {/* ticket details */}
      <div className="bg-white overflow-y-auto">
        <div className="p-6 space-y-6">
          <div>
            <h2 className="text-xl font-medium text-gray-900">
              {ticketDetails.title}
            </h2>
          </div>
          <div className="space-y-6">
            <div>
              <p className="text-sm text-gray-600 mb-2">Ticket Status</p>
              <div
                className={`inline-block px-3 py-1 rounded-md text-sm uppercase ${
                  STATUS_BADGES[ticketDetails.status]
                }`}
              >
                {ticketDetails.status.replace("ticket_", "").replace("_", " ")}
              </div>
            </div>

            <div>
              <p className="text-sm text-gray-600 mb-2">Priority</p>
              <div
                className={`inline-block px-3 py-1 rounded-md text-sm uppercase ${
                  PRIORITY_BADGES[ticketDetails.priority]
                }`}
              >
                {ticketDetails.priority}
              </div>
            </div>

            <div>
              <p className="text-sm text-gray-600 mb-2">Description</p>
              <p className="text-sm text-gray-800 bg-gray-50 p-3 rounded-md">
                {ticketDetails.description}
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-sm text-gray-600">
                Ticket ID: {ticketDetails.ticketId}
              </p>
              <p className="text-sm text-gray-600">
                Created: {new Date(ticketDetails.created_at).toLocaleString()}
              </p>
            </div>

            {ticketDetails.status !== "ticket_resolved" && (
              <button
                onClick={handleCloseTicket}
                className="w-full mt-4 px-4 py-2 bg-emerald-50 text-emerald-600 
                         hover:bg-emerald-100 rounded-md transition-colors text-sm"
              >
                Resolve Ticket
              </button>
            )}
          </div>
        </div>
      </div>

      {/* chating window */}
      <div className="flex flex-col bg-gray-100 h-full overflow-hidden">
        <div className="px-6 py-4 bg-white border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 
                          flex items-center justify-center text-white font-medium"
            >
              {ticketDetails.email ? ticketDetails.email[0].toUpperCase() : "A"}
            </div>
            <div>
              <h2 className="font-medium text-gray-900">
                {ticketDetails.email || "Anonymous"}
              </h2>
              <span className="text-sm text-gray-500 uppercase">
                {ticketDetails.status.replace("ticket_", "").replace("_", " ")}
              </span>
            </div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <div className="flex flex-col space-y-3">
            {messages.map((message, index) => (
              <Message
                key={index}
                message={message}
                formattedTimestamp={new Date(
                  message.timestamp
                ).toLocaleTimeString()}
              />
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="p-2 bg-white border-t border-gray-200"> 
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2 px-2">
              {attachments.map((file, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 bg-gray-50 px-2 py-1 rounded-md"
                >
                  <span className="text-xs text-gray-600 truncate max-w-[150px]">
                    {file.name}
                  </span>
                  <button
                    onClick={() => setAttachments(prev => prev.filter((_, i) => i !== index))}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-2">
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

            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && !e.shiftKey && handleSendMessage()}
              placeholder="Type a message..."
              className="flex-1 rounded-lg"
            />
            <button
              onClick={handleSendMessage}
              disabled={!input.trim() && attachments.length === 0}
              className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 
                       disabled:opacity-50 disabled:hover:bg-blue-500"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketDetails;
