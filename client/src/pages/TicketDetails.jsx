import { useState, useRef, useEffect } from "react";
import { Send, Paperclip, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { FileAttachmentDisplay, FileIcon } from "../components/FileAttachmentDisplay";

const MAX_ATTACHMENTS = 5;
const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB
const ALLOWED_FILE_TYPES = {
  "image/jpeg": true,
  "image/png": true,
  "application/pdf": true,
  "application/msword": true,
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": true,
  "text/plain": true,
};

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
          isSupport ? "bg-blue-500 text-white" : "bg-white border border-gray-200"
        }`}
      >
        <p className="whitespace-pre-wrap text-sm">{message.content}</p>
        {message.file && (
          <FileAttachmentDisplay attachment={message.file} isSupport={message.senderType === "support"} />
        )}
        <span
          className={`text-xs ${message.senderType !== "support" ? "text-blue-100" : "text-gray-500"} mt-1 block`}
        ></span>
        <span className="text-[10px] opacity-70 mt-1 block">{getFormattedTime(message.timestamp)}</span>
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
  const assignedRef = useRef(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!socket || !ticket.ticketId) return;

    // Set up event listeners first
    const handleTicketMessage = (message) => {
      console.log(message);

      if (message.ticketId === ticket.ticketId) {
        setMessages((prev) => [...prev, message]);
        setTimeout(scrollToBottom, 100);
      }
    };

    const handleTicketHistory = (messageHistory) => {
      console.log("Received ticket history:", messageHistory);
      setMessages(messageHistory);
      setTimeout(scrollToBottom, 100);
    };

    const handleTicketUpdate = (updatedTicket) => {
      if (updatedTicket.ticketId === ticket.ticketId) {
        setTicketDetails(updatedTicket);
      }
    };

    // Set up listeners
    socket.on("ticket_message", handleTicketMessage);
    socket.on("ticket_history", handleTicketHistory);
    socket.on("ticket_updated", handleTicketUpdate);

    // Then handle assignment if needed
    if (!assignedRef.current) {
      console.log("Assigning ticket:", ticket.ticketId);
      socket.emit("assign_ticket", ticket.ticketId);
      assignedRef.current = true;
    }

    // Cleanup function
    return () => {
      console.log("Cleaning up socket listeners");
      socket.off("ticket_message", handleTicketMessage);
      socket.off("ticket_history", handleTicketHistory);
      socket.off("ticket_updated", handleTicketUpdate);
    };
  }, [socket, ticket.ticketId]);

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim() && attachments.length === 0) return;

    if (attachments.length > 0) {
      for (const file of attachments) {
        const buffer = await file.arrayBuffer();
        const messageData = {
          ticketId: ticket.ticketId,
          senderType: "support",
          timestamp: new Date().toISOString(),
          file: {
            name: file.name,
            type: file.type,
            size: file.size,
            buffer: buffer,
          },
        };

        socket.emit("ticket_message", messageData);
        // setMessages((prev) => [...prev, messageData]);
      }

      setAttachments([]);
    } else {
      const messageData = {
        ticketId: ticket.ticketId,
        content: input.trim(),
        senderType: "support",
        timestamp: new Date().toISOString(),
      };

      socket.emit("ticket_message", messageData);
      // setMessages((prev) => [...prev, messageData]);
    }

    setInput("");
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

  const handleCloseTicket = () => {
    socket.emit("close_ticket", ticket.ticketId);
    onClose();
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
            <h2 className="text-xl font-medium text-gray-900">{ticketDetails.title}</h2>
          </div>
          <div className="space-y-6">
            <div>
              <p className="text-sm text-gray-600 mb-2">Ticket Status</p>
              <div
                className={`inline-block px-3 py-1 rounded-md text-sm uppercase ${STATUS_BADGES[ticketDetails.status]}`}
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
              <p className="text-sm text-gray-800 bg-gray-50 p-3 rounded-md">{ticketDetails.description}</p>
            </div>

            <div className="space-y-1">
              <p className="text-sm text-gray-600">Ticket ID: {ticketDetails.ticketNumber}</p>
              <p className="text-sm text-gray-600">Created: {new Date(ticketDetails.createdAt).toLocaleString()}</p>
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
              <h2 className="font-medium text-gray-900">{ticketDetails.email || "Anonymous"}</h2>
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
                formattedTimestamp={new Date(message.timestamp).toLocaleTimeString()}
              />
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="p-2 bg-white border-t border-gray-200">
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2 px-2">
              {attachments.map((file, index) => (
                <div key={index} className="flex items-center gap-2 bg-gray-50 px-2 py-1 rounded-md">
                  <span className="text-xs text-gray-600 truncate max-w-[150px]">{file.name}</span>
                  <button
                    onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== index))}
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
                disabled={ticket.status === "ticket_resolved"}
              />
              <Paperclip className="h-5 w-5 text-gray-400 hover:text-gray-600" />
            </label>

            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && !e.shiftKey && handleSendMessage()}
              placeholder="Type a message..."
              disabled={ticket.status === "ticket_resolved"}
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
