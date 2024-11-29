import { useState, useRef, useEffect } from "react";
import { Search, Send } from "lucide-react";
import { io } from "socket.io-client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { TextArea } from '/src/components/ui/textArea.jsx';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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

const TicketDialog = ({ isOpen, onClose, onSubmit, seletedChat, userType }) => {
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [type, setType] = useState("");

  useEffect(() => {
    if (seletedChat && userType) {
      const matchedUser = userType.find((u) => u.chatId === seletedChat.chatId);
      setType(matchedUser?.userType || "");
    }
  }, [seletedChat, userType]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...(type === "guest" && { email }),
      title,
      description,
      priority,
      status: "OPEN",
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Support Ticket</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {type === "guest" && (
            <Input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          )}
          <Input placeholder="Ticket Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <TextArea
            placeholder="Describe the issue..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
          <Select value={priority} onValueChange={setPriority}>
            <SelectTrigger>
              <SelectValue placeholder="Select Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="LOW">Low</SelectItem>
              <SelectItem value="MEDIUM">Medium</SelectItem>
              <SelectItem value="HIGH">High</SelectItem>
              <SelectItem value="URGENT">Urgent</SelectItem>
            </SelectContent>
          </Select>
          <Button type="submit" className="w-full">
            Create Ticket
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const ChatDashboard = ({ token }) => {
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedChat, setSelectedChat] = useState(null);
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [userType, setUserType] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showTicketDialog, setShowTicketDialog] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    socketRef.current = io(`${SOCKET_URL}/chat`, {
      auth: { token },
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      withCredentials: true,
      transports: ["websocket", "polling"],
    });

    // Socket event handlers
    socketRef.current.on("connect", () => {
      console.log("Connected to chat server");
    });

    socketRef.current.on("active_chats", (activeChats) => {
      console.log("Received active chats:", activeChats);
      setChats(
        activeChats.map((chat) => ({
          ...chat,
          name: chat.userId
            ? `User: ${chat.userId}`
            : chat.socketId
            ? `Guest: ${chat.socketId.slice(0, 5)}`
            : "Unknown User",
          unread: chat.status === "Pending",
        }))
      );
      setUserType(
        activeChats.map((chat) => ({
          chatId: chat.chatId,
          userType: chat.userId ? "user" : "guest",
        }))
      );
    });

    socketRef.current.on("chat_message", (message) => {
      console.log("Received message:", message);
      if (selectedChat?.chatId === message.chatId) {
        setMessages((prev) => [...prev, message]);
        scrollToBottom();
      }
    });

    socketRef.current.on("chat_history", (history) => {
      console.log("Received chat history:", history);
      setMessages(history);
      scrollToBottom();
    });

    socketRef.current.on("error", (error) => {
      console.error("Socket error:", error);
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [token]);

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleChatSelect = (chat) => {
    setSelectedChat(chat);
    if (chat.unread) {
      socketRef.current.emit("pick_chat", chat.chatId);
    }
    socketRef.current.emit("chat_history", chat.chatId);
  };

  const sendMessage = () => {
    if (!input.trim() || !selectedChat) return;

    const messagePayload = {
      chatId: selectedChat.chatId,
      content: input.trim(),
      senderType: "support",
      timestamp: Date.now(),
    };

    socketRef.current.emit("chat_message", messagePayload);

    setMessages((prev) => [...prev, messagePayload]);
    scrollToBottom();
    setInput("");
  };

  const handleCreateTicket = async (ticketData) => {
    console.log(ticketData);
    socketRef.current.emit("create_ticket", ticketData);
  };

  const handleCloseChat = () => {
    if (selectedChat) {
      socketRef.current.emit("chat_closed", selectedChat.chatId);
      setSelectedChat(null);
      setMessages([]);
    }
  };

  const filteredChats = chats
    .filter((chat) => (activeFilter === "unread" ? chat.unread : true))
    .filter(
      (chat) =>
        chat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (chat.lastMessage && chat.lastMessage.toLowerCase().includes(searchQuery.toLowerCase()))
    );

  const currentChats = filteredChats.slice((currentPage - 1) * CHATS_PER_PAGE, currentPage * CHATS_PER_PAGE);

  return (
    <Card className="flex h-[80vh] bg-gray-50">
      {/* Chat List Panel */}
      <div className="w-96 bg-white border-r border-gray-200 flex flex-col">
        <SearchBar value={searchQuery} onChange={setSearchQuery} />

        <div className="flex gap-2 p-2 border-b border-gray-200">
          <FilterButton active={activeFilter === "all"} filter="all" onClick={setActiveFilter}>
            All Chats
          </FilterButton>
          <FilterButton active={activeFilter === "unread"} filter="unread" onClick={setActiveFilter}>
            Unread
          </FilterButton>
        </div>

        <div className="flex-1 overflow-y-auto">
          {currentChats.map((chat) => (
            <div
              key={chat.chatId}
              onClick={() => handleChatSelect(chat)}
              className={`flex items-center gap-3 p-3 cursor-pointer hover:bg-gray-50 
                        ${selectedChat?.chatId === chat.chatId ? "bg-gray-50" : ""}`}
            >
              <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                {chat.name[0].toUpperCase()}
              </div>
              <div className="flex-1">
                <div className="flex justify-between">
                  <h3 className="font-medium text-gray-800">{chat.name}</h3>
                  <span className="text-sm text-gray-500">{new Date(chat.updatedAt).toLocaleTimeString()}</span>
                </div>
                <p className="text-sm text-gray-500 truncate">{chat.lastMessage}</p>
              </div>
              {chat.unread && <div className="w-2 h-2 bg-blue-500 rounded-full" />}
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-gray-200">
          <div className="flex justify-between text-sm text-gray-500">
            <span>Page {currentPage}</span>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() => setCurrentPage((p) => p + 1)}
                disabled={currentChats.length < CHATS_PER_PAGE}
                className="disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Window */}
      <div className="flex-1 flex flex-col">
        {selectedChat ? (
          <>
            <div className="p-4 bg-white border-b border-gray-200 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                  {selectedChat.name[0].toUpperCase()}
                </div>
                <h2 className="font-medium text-gray-800">{selectedChat.name}</h2>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setShowTicketDialog(true)}>
                  Create Ticket
                </Button>
                <Button variant="outline" onClick={handleCloseChat}>
                  Close Chat
                </Button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
              {messages.map((message) => (
                <div
                  key={message.contentId}
                  className={`mb-4 flex ${message.senderType === "support" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[70%] p-3 rounded-lg shadow-sm ${
                      message.senderType === "system"
                        ? "bg-gray-100 text-gray-700"
                        : message.senderType === "support"
                        ? "bg-blue-500 text-white"
                        : "bg-white text-gray-700"
                    }`}
                  >
                    <p>{message.content}</p>
                    <span className="text-xs opacity-70 mt-1 block">
                      {new Date(message.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-white border-t border-gray-200">
              <div className="flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                  placeholder="Type your message..."
                  className="flex-1"
                />
                <Button onClick={sendMessage} disabled={!input.trim()}>
                  <Send className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">Select a chat to start messaging</div>
        )}
      </div>

      <TicketDialog
        isOpen={showTicketDialog}
        onClose={() => setShowTicketDialog(false)}
        onSubmit={handleCreateTicket}
        seletedChat={selectedChat}
        userType={userType}
      />
    </Card>
  );
};

export default ChatDashboard;
