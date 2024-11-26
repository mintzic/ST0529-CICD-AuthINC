import { useState, useRef, useEffect } from "react";
import { Search, Send } from "lucide-react";
import Pagination from "../Common/Components/Pagination";
import TicketFormModal from "../Common/Components/TicketFormModal";
import { Button } from "../components/ui/button";
import { io } from "socket.io-client";
import { api } from "../interceptors/axios";

const SOCKET_URL = "http://localhost:3000";
const CHATS_PER_PAGE = 5;

const SearchBar = ({ value, onChange }) => (
  <div className="p-4 border-b border-gray-200">
    <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-2 border border-gray-200">
      <Search className="text-gray-400" size={20} />
      <input
        type="text"
        placeholder="Search conversations..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent outline-none w-full text-gray-700 placeholder:text-gray-400"
      />
    </div>
  </div>
);

const FilterButton = ({ active, filter, onClick, children }) => (
  <button
    className={`px-4 py-1.5 rounded-md text-sm transition-colors ${
      active 
        ? "bg-blue-50 text-blue-600 border border-blue-100" 
        : "text-gray-600 hover:bg-gray-50 border border-transparent"
    }`}
    onClick={() => onClick(filter)}
  >
    {children}
  </button>
);

const ChatListItem = ({ chat, isSelected, onSelect }) => (
  <div
    className={`flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer transition-colors
                ${isSelected ? "bg-gray-50" : ""}`}
    onClick={() => onSelect(chat)}
  >
    <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
      {chat.name[0].toUpperCase()}
    </div>
    <div className="flex-1">
      <div className="flex justify-between">
        <h3 className="font-medium text-gray-800">{chat.name}</h3>
        <span className="text-sm text-gray-500">{chat.time}</span>
      </div>
      <p className="text-sm text-gray-500 truncate">{chat.lastMessage}</p>
    </div>
    {chat.unread && (
      <div className="w-2 h-2 bg-blue-500 rounded-full" />
    )}
  </div>
);

const ChatMessage = ({ message }) => {
  const isSupport = message.senderType === "support";
  const isSystem = message.senderType === "system";

  const getMessageStyles = () => {
    if (isSupport) {
      return "bg-blue-50 text-gray-700 border border-blue-100";
    }
    if (isSystem) {
      return "bg-gray-100 text-gray-700 border border-gray-200";
    }
    return "bg-white text-gray-700 border border-gray-200";
  };

  return (
    <div className={`flex mb-4 ${isSupport ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[70%] p-3 rounded-lg shadow-sm ${getMessageStyles()}`}>
        <p>{message.content}</p>
        <span className="text-xs text-gray-500 mt-1 block">
          {message.timestamp}
        </span>
      </div>
    </div>
  );
};

const MessageInput = ({ value, onChange, onSend }) => (
  <div className="p-4 bg-white border-t border-gray-200">
    <div className="flex items-center gap-2">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyPress={(e) => e.key === "Enter" && onSend()}
        placeholder="Type a message..."
        className="flex-1 p-2.5 rounded-lg border border-gray-200 outline-none focus:border-blue-200
                  focus:ring-2 focus:ring-blue-50 transition-all"
      />
      <button 
        onClick={onSend}
        className="p-2.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 
                   transition-colors border border-blue-100"
      >
        <Send size={20} />
      </button>
    </div>
  </div>
);

const ChatDashboard = ({ token }) => {
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedChat, setSelectedChat] = useState(null);
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const socketRef = useRef(null);

  useEffect(() => {
    socketRef.current = io(SOCKET_URL, {
      auth: { token }
    });

    socketRef.current.on("connect", () => {
      console.log("Connected to chatDashboard Socket.IO server");
    });

    socketRef.current.on("active_chats", (chats) => {
      console.log("Received chats", chats);
      setChats(chats.map((c) => ({
        ...c,
        name: `${c.userId || c.socketId}`,
        unread: c.status === "Pending"
      })));
    });

    socketRef.current.on("chat_message", (message) => {
      console.log("Received message:", message);
      setMessages((prev) => [...prev, message]);
    });

    socketRef.current.on("chat_history", (messages) => {
      console.log("Received message history", messages);
      setMessages(messages);
    });

    return () => {
      if (socketRef.current) {
        console.log("Disconnecting from ChatDashBoard Socket.IO server");
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [token]);

  const handleModalSubmit = async (formData) => {
    try {
      await api.post("/tk/", formData);
      setSuccessMessage("Ticket created successfully!");
      setShowModal(false);
    } catch (error) {
      console.error("Error creating ticket:", error);
    }
  };

  const filteredChats = chats
    .filter((chat) => (activeFilter === "unread" ? chat.unread : true))
    .filter((chat) => chat.name.toLowerCase().includes(searchQuery.toLowerCase()));

  const currentChats = filteredChats.slice(
    (currentPage - 1) * CHATS_PER_PAGE,
    currentPage * CHATS_PER_PAGE
  );

  const handleChatSelect = (chat) => {
    setSelectedChat(chat);
    if (chat.unread) {
      socketRef.current.emit("pick_chat", chat.chatId);
    } else {
      socketRef.current.emit("chat_history", chat.chatId);
    }
  };

  const sendMessage = () => {
    if (input.trim() && selectedChat) {
      const newMessage = {
        chatId: selectedChat.chatId,
        senderType: "support",
        content: input,
        timestamp: new Date().toISOString(),
      };

      socketRef.current.emit("chat_message", newMessage);
      setMessages((prev) => [...prev, newMessage]);
      setInput("");
    }
  };

  return (
    <div className="flex h-[80vh] bg-gray-50">
      {/* chat list panel */}
      <div className="w-96 bg-white border-r border-gray-200 flex flex-col h-[80vh]">
        <SearchBar value={searchQuery} onChange={setSearchQuery} />
        
        <div className="flex gap-2 p-2 border-b border-gray-200">
          <FilterButton 
            active={activeFilter === "all"} 
            filter="all" 
            onClick={setActiveFilter}
          >
            All
          </FilterButton>
          <FilterButton 
            active={activeFilter === "unread"} 
            filter="unread" 
            onClick={setActiveFilter}
          >
            Unread
          </FilterButton>
        </div>

        <div className="flex-1 overflow-y-auto">
          {currentChats.map((chat) => (
            <ChatListItem
              key={chat.chatId}
              chat={chat}
              isSelected={selectedChat?.id === chat.id}
              onSelect={handleChatSelect}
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

      {/* chat window */}
      <div className="flex-1 flex flex-col h-[80vh]">
        {selectedChat ? (
          <>
            <div className="p-4 bg-white border-b border-gray-200 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                  {selectedChat.name[0].toUpperCase()}
                </div>
                <h2 className="font-medium text-gray-800">{selectedChat.name}</h2>
              </div>
              <Button 
                onClick={() => setShowModal(true)}
                className="bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-100"
              >
                Create Ticket
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
              {messages
                .filter((f) => f.chatId === selectedChat.chatId)
                .map((message) => (
                  <ChatMessage key={message.contentId} message={message} />
                ))}
            </div>

            <MessageInput
              value={input}
              onChange={setInput}
              onSend={sendMessage}
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            Select a chat to start messaging
          </div>
        )}
      </div>

      {successMessage && (
        <div className="fixed top-4 right-4 bg-blue-50 text-blue-600 p-4 rounded-lg border border-blue-100">
          {successMessage}
        </div>
      )}

      <TicketFormModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        ticket={selectedChat ? { chatId: selectedChat.chatId } : {}}
        onSubmit={handleModalSubmit}
      />
    </div>
  );
};

export default ChatDashboard;