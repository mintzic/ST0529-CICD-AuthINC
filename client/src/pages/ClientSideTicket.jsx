import { useState, useEffect, useRef, useMemo } from "react";
import { Search, Send, Paperclip, X } from "lucide-react";
import Pagination from "../Common/Components/Pagination";
import Navbar from "../Common/Navbar";
import { io } from "socket.io-client";

// constants
const SOCKET_URL = "http://localhost:3000";
const CHATS_PER_PAGE = 5;
const MAX_ATTACHMENTS = 5;

const FILTER_BUTTONS = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'resolved', label: 'Resolved' }
];

// chat list component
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
        <h3 className="font-medium">{chat.socketId || chat.userId}</h3>
        <span className="text-sm text-gray-500">{chat.timestamp}</span>
      </div>
      <p className="text-sm text-gray-500 truncate">{chat.lastMessage}</p>
    </div>
    {chat.unread && <div className="w-2 h-2 bg-green-500 rounded-full" />}
  </div>
);

// filter button component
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

// message component
const Message = ({ message }) => (
  <div className={`flex mb-4 ${message.senderType !== "support" ? "justify-end" : "justify-start"}`}>
    <div
      className={`max-w-[70%] p-3 rounded-lg ${
        message.senderType !== "support"
          ? "bg-blue-500 text-white"
          : message.sender === "system"
          ? "bg-gray-300 text-black"
          : "bg-white text-black"
      }`}
      style={{
        borderTopLeftRadius: "1.5rem",
        borderTopRightRadius: "1.5rem",
        borderBottomLeftRadius: message.senderType === "you" ? "1.5rem" : "0",
        borderBottomRightRadius: message.senderType === "system" ? "1.5rem" : "0",
      }}
    >
      <p>{message.text || message.content}</p>
      <span className={`text-xs ${
        message.senderType === "you" ? "text-blue-100" : "text-gray-500"
      } mt-1 block`}>
        {message.time || new Date(message.timestamp).toLocaleTimeString()}
      </span>
    </div>
  </div>
);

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

const ClientSupportDashboard = ({ token }) => {
  const [activeFilter, setActiveFilter] = useState("unresolved");
  const [selectedChat, setSelectedChat] = useState(null);
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [attachments, setAttachments] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  
  const socketRef = useRef(null);

  // memoized filtered chats
  const filteredChats = useMemo(() => {
    return chats
      .filter(chat => {
        if (activeFilter === "resolved") return chat.status === "resolved";
        if (activeFilter === "unresolved") return chat.status === "unresolved";
        if (activeFilter === "unread") return chat.unread;
        return true;
      })
      .filter(chat => 
        chat.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        chat.socketId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        chat.userId?.toString().includes(searchQuery)
      );
  }, [chats, activeFilter, searchQuery]);

  // socket connection setup
  useEffect(() => {
    const setupSocket = () => {
      socketRef.current = io(SOCKET_URL, { auth: { token } });
      
      const handleConnect = () => {
        console.log("Connected to ClientSideTicket Socket.IO server");
      };

      const handleMessage = (message) => {
        if (message.ticketId === selectedChat?.ticketId) {
          setMessages(prev => [...prev, message]);
        }
      };

      const handleHistory = (messageArray) => {
        if (selectedChat?.ticketId) {
          const filteredMessages = messageArray.filter(
            message => message.ticketId === selectedChat.ticketId
          );
          setMessages(filteredMessages);
        }
      };

      socketRef.current.on("connect", handleConnect);
      socketRef.current.on("chat_message", handleMessage);
      socketRef.current.on("chat_history", handleHistory);

      return () => {
        socketRef.current.off("connect", handleConnect);
        socketRef.current.off("chat_message", handleMessage);
        socketRef.current.off("chat_history", handleHistory);
        socketRef.current.disconnect();
      };
    };

    return setupSocket();
  }, [token, selectedChat?.ticketId]);

  // pagination calculations
  const paginatedChats = useMemo(() => {
    const startIndex = (currentPage - 1) * CHATS_PER_PAGE;
    return filteredChats.slice(startIndex, startIndex + CHATS_PER_PAGE);
  }, [filteredChats, currentPage]);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  // send message handler
  const handleSendMessage = () => {
    if (!input.trim() || !selectedChat || selectedChat.status === "resolved") {
      return;
    }

    const newMessage = {
      chatId: selectedChat.chatId,
      ticketId: selectedChat.ticketId,
      content: input,
      timestamp: new Date().toISOString(),
    };

    socketRef.current?.emit("chat_message", newMessage);
    setMessages(prev => [...prev, newMessage]);
    setInput("");
  };

  const handleChatSelect = (chat) => {
    setSelectedChat(chat);
    if (chat.unread) {
      setChats(prev => 
        prev.map(c => c.chatId === chat.chatId ? { ...c, unread: false } : c)
      );
    }
    socketRef.current?.emit("chat_history", chat.chatId);
  };

  // file upload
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
    <div className="bg-gray-100 py-8 px-4 md:px-2">
      {/* header */}
      <div className="flex items-center justify-between bg-white border-b p-3 mb-2">
        <Navbar />
        <h1 className="text-2xl font-bold">Ticket Support Dashboard</h1>
      </div>

      <div className="flex h-[75vh] justify-center">
        {/* sidebar */}
        <div className="w-96 bg-white border-r flex flex-col h-[75vh] overflow-y-auto">
          {/* search */}
          <div className="p-4 border-b">
            <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-2">
              <Search className="text-gray-500" size={20} />
              <input
                type="text"
                placeholder="Search chats..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent outline-none w-full"
              />
            </div>
          </div>

          {/* filters */}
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

          {/* chat list */}
          <div className="flex-1 overflow-y-auto">
            {paginatedChats.map(chat => (
              <ChatListItem
                key={chat.chatId}
                chat={chat}
                isSelected={selectedChat?.chatId === chat.chatId}
                onClick={() => handleChatSelect(chat)}
              />
            ))}
          </div>

          {/* pagination */}
          <Pagination
            currentPage={currentPage}
            totalItems={filteredChats.length}
            itemsPerPage={CHATS_PER_PAGE}
            onPageChange={handlePageChange}
          />
        </div>

        {/* chat area */}
        <div className="flex-1 flex flex-col h-[75vh] ml-4">
          {selectedChat ? (
            <>
              {/* chat header */}
              <div className="p-4 bg-white border-b flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-200 rounded-full" />
                  <h2 className="font-medium">{selectedChat.socketId || selectedChat.userId}</h2>
                </div>
              </div>

              {/* messages */}
              <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
                {messages
                  .filter(msg => msg.chatId === selectedChat.chatId)
                  .map((message, index) => (
                    <Message key={message.contentId || index} message={message} />
                  ))}
              </div>

              {/* message input */}
              <div className="border-t border-gray-200 p-2 flex flex-col gap-2">
                <div className="flex items-center space-x-2">
                  <label className="flex items-center cursor-pointer">
                    <Paperclip className="h-4 w-10 text-gray-500 hover:text-blue-500" />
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
                      <div className="text-gray-500">No files attached</div>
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
                    onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                  />
                  <button
                    onClick={handleSendMessage}
                    className="px-4 py-2 bg-blue-400 text-white rounded-lg hover:bg-blue-500 transition-colors duration-200"
                  >
                    <Send className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              Select a chat to start messaging
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClientSupportDashboard;