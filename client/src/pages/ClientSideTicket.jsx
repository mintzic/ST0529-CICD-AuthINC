import { useState, useEffect, useRef, useMemo } from "react";
import { Search, Send, Paperclip, X } from "lucide-react";
import Pagination from "../Common/Components/Pagination";
import Navbar from "../Common/Navbar";
import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:3000";
const CHATS_PER_PAGE = 5;
const MAX_ATTACHMENTS = 5;

const FILTER_BUTTONS = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'resolved', label: 'Resolved' }
];

const ChatListItem = ({ chat, isSelected, onClick }) => (
  <div
    className={`flex items-center gap-3 p-3 hover:bg-gray-100 cursor-pointer
      ${isSelected ? "bg-gray-100" : ""}
      ${chat.status === "resolved" ? "opacity-50" : ""}`}
    onClick={onClick}
  >
    <div className="w-12 h-12 bg-gray-200 rounded-full" />
    <div className="flex-1">
      <div className="flex justify-between">
        <h3 className="font-medium">{chat.ticket_uuid || chat.ticketNumber || "Unknown"}</h3>
        <span className="text-sm text-gray-500">{new Date(chat.createdAt).toLocaleDateString()}</span>
      </div>
      <p className="text-sm text-gray-500 truncate">{chat.title || chat.lastMessage}</p>
    </div>
    {chat.unread && <div className="w-2 h-2 bg-green-500 rounded-full" />}
  </div>
);

const FilterButton = ({ id, label, activeFilter, onClick }) => (
  <button
    className={`px-4 py-1 rounded-full text-sm ${
      activeFilter === id 
        ? "bg-green-100 text-green-800" 
        : "text-gray-600 hover:bg-gray-100"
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
      {message.file && (
        <div className="mt-2 p-2 bg-gray-100 rounded text-sm">
          <a href={message.file.uri} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
            {message.file.name}
          </a>
        </div>
      )}
      <span className={`text-xs ${
        message.senderType === "user" ? "text-blue-100" : "text-gray-500"
      } mt-1 block`}>
        {new Date(message.timestamp).toLocaleTimeString()}
      </span>
    </div>
  </div>
);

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

const ClientSupportDashboard = ({ token }) => {
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedChat, setSelectedChat] = useState(null);
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [attachments, setAttachments] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const socketRef = useRef(null);

  const filteredChats = useMemo(() => {
    return chats
      .filter(chat => {
        if (activeFilter === "resolved") return chat.status === "ticket_resolved";
        if (activeFilter === "unread") return chat.unread;
        return true;
      })
      .filter(chat => 
        chat.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        chat.ticket_uuid?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        chat.ticketNumber?.toLowerCase().includes(searchQuery.toLowerCase())
      );
  }, [chats, activeFilter, searchQuery]);

  useEffect(() => {
    const setupSocket = () => {
      socketRef.current = io(`${SOCKET_URL}/tk`, {
        auth: { token },
        reconnection: true,
        transports: ['websocket']
      });
      
      socketRef.current.on("connect", () => {
        console.log("Connected to Ticket Socket.IO server");
      });

      socketRef.current.on("ticket_list", (tickets) => {
        console.log("Received tickets (ticket_list):", tickets);
        setChats(tickets);
      });

      socketRef.current.on("ticket_message", (message) => {
        if (message.ticketId === selectedChat?.ticketId) {
          console.log("Received message (ticket_message):", message);
          setMessages(prev => [...prev, message]);
        }
      });

      socketRef.current.on("ticket_history", (messageArray) => {
        console.log("Received ticket history (ticket_history):", messageArray);
        setMessages(messageArray);
      });

      socketRef.current.on("ticket_updated", (updatedTicket) => {
        setChats(prev => 
          prev.map(chat => 
            chat.ticketId === updatedTicket.ticketId ? updatedTicket : chat
          )
        );
      });

      return () => {
        socketRef.current?.disconnect();
      };
    };

    const connection = setupSocket();
    return () => connection();
  }, [token]);

  useEffect(() => {
    if (socketRef.current?.connected) {
      socketRef.current.emit("ticket_list");
    }
  }, [socketRef.current]);

  const paginatedChats = useMemo(() => {
    const startIndex = (currentPage - 1) * CHATS_PER_PAGE;
    return filteredChats.slice(startIndex, startIndex + CHATS_PER_PAGE);
  }, [filteredChats, currentPage]);

  const handleSendMessage = () => {
    if (!input.trim() || !selectedChat || selectedChat.status === "ticket_resolved") {
      return;
    }

    const newMessage = {
      ticketId: selectedChat.ticketId,
      content: input,
      timestamp: new Date().toISOString(),
      files: attachments
    };

    socketRef.current?.emit("ticket_message", newMessage);
    setInput("");
    setAttachments([]);
  };

  const handleChatSelect = (chat) => {
    setSelectedChat(chat);
    socketRef.current?.emit("ticket_history", chat.ticketId);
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

  return (
    <div className="bg-gray-100 py-8 px-4 md:px-2">
      <div className="flex items-center justify-between bg-white border-b p-3 mb-2">
        <Navbar />
        <h1 className="text-2xl font-bold">Ticket Support Dashboard</h1>
      </div>

      <div className="flex h-[75vh] justify-center">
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
            {FILTER_BUTTONS.map(button => (
              <FilterButton
                key={button.id}
                {...button}
                activeFilter={activeFilter}
                onClick={setActiveFilter}
              />
            ))}
          </div>

          <div className="flex-1 overflow-y-auto">
            {paginatedChats.map(chat => (
              <ChatListItem
                key={chat.ticketId}
                chat={chat}
                isSelected={selectedChat?.ticketId === chat.ticketId}
                onClick={() => handleChatSelect(chat)}
              />
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalItems={filteredChats.length}
            itemsPerPage={CHATS_PER_PAGE}
            onPageChange={setCurrentPage}
          />
        </div>

        <div className="flex-1 flex flex-col h-[75vh] ml-4 bg-white">
          {selectedChat ? (
            <>
              <div className="p-4 bg-white border-b flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-200 rounded-full" />
                  <div>
                    <h2 className="font-medium">Ticket #{selectedChat.ticket_id || selectedChat.ticketNumber}</h2>
                    <p className="text-sm text-gray-500">{selectedChat.title}</p>
                  </div>
                </div>
                <div className="text-sm">
                  Status: <span className="font-medium">{selectedChat.status}</span>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
                {messages.map((message, index) => (
                  <Message key={message.contentId || index} message={message} />
                ))}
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
                    />
                  </label>
                  <div className="flex flex-wrap gap-2">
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
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="Type your message..."
                    onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                    disabled={selectedChat.status === "ticket_resolved"}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={selectedChat.status === "ticket_resolved"}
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