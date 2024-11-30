import { useState, useRef, useEffect } from "react";
import { Search, Send, X, Plus, ChevronDown } from "lucide-react";
import { io } from "socket.io-client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "/src/components/ui/textarea.jsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const SOCKET_URL = "http://localhost:3000";
const CHATS_PER_PAGE = 5;

const SearchBar = ({ value, onChange }) => (
  <div className="px-4 py-2">
    <div className="flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2">
      <Search className="text-gray-400 h-4 w-4" />
      <input
        type="text"
        placeholder="Search conversations..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent outline-none w-full text-sm text-gray-700 placeholder-gray-400"
      />
    </div>
  </div>
);

const ChatListItem = ({ chat, isSelected, onClick }) => (
  <div
    onClick={onClick}
    className={`flex items-start p-3 cursor-pointer transition-colors
      ${isSelected ? "bg-blue-50" : "hover:bg-gray-50"}
      border-b border-gray-100`}
  >
    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-medium flex-shrink-0">
      {chat.name[0].toUpperCase()}
    </div>
    <div className="ml-3 flex-1 min-w-0">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-gray-900 text-sm">{chat.name}</h3>
        <span className="text-xs text-gray-500">
          {new Date(chat.updatedAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>
      <div className="flex items-center justify-between mt-1">
        <p className="text-sm text-gray-500 truncate pr-4">
          {chat.lastMessage || "No messages yet"}
        </p>
        {chat.unread && (
          <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
        )}
      </div>
    </div>
  </div>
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
            <Input
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          )}
          <Input
            placeholder="Ticket Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <Textarea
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

    // socket handlers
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

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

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
    setInput("");
  };

  const handleCreateTicket = async (ticketData) => {
    console.log(ticketData);
    socketRef.current.emit("create_ticket", ticketData);
  };

  const handleCloseChat = () => {
    if (selectedChat) {
      socketRef.current.emit("chat_closed", selectedChat.chatId);
      setChats((prevChats) =>
        prevChats.filter((chat) => chat.chatId !== selectedChat.chatId)
      );
      setSelectedChat(null);
      setMessages([]);
    }
  };

  const filteredChats = chats
    .filter((chat) => (activeFilter === "unread" ? chat.unread : true))
    .filter(
      (chat) =>
        chat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (chat.lastMessage &&
          chat.lastMessage.toLowerCase().includes(searchQuery.toLowerCase()))
    );

  const currentChats = filteredChats.slice(
    (currentPage - 1) * CHATS_PER_PAGE,
    currentPage * CHATS_PER_PAGE
  );
  const unreadCount = chats.filter((chat) => chat.unread).length;

  return (
    <Card className="flex h-[800px] max-h-[85vh] bg-gray-50 overflow-hidden">
      {/* chat list */}
      <div className="w-[350px] bg-white flex flex-col border-r border-gray-200">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <h1 className="text-lg font-semibold text-gray-900">Support Chat</h1>
        </div>

        <SearchBar value={searchQuery} onChange={setSearchQuery} />

        <div className="flex px-2 py-2 gap-2 border-b border-gray-200">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setActiveFilter("all")}
            className={`flex-1 rounded-lg ${
              activeFilter === "all"
                ? "bg-blue-200 text-gray-900 hover:bg-gray-100"
                : "hover:bg-gray-50"
            }`}
          >
            All ({chats.length})
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setActiveFilter("unread")}
            className={`flex-1 rounded-lg ${
              activeFilter === "unread"
                ? "bg-blue-200 text-gray-900 hover:bg-gray-100"
                : "hover:bg-gray-50"
            }`}
          >
            Unread ({unreadCount})
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {chats.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 p-4">
              <p className="text-sm text-center">No active chats</p>
            </div>
          ) : (
            currentChats.map((chat) => (
              <ChatListItem
                key={chat.chatId}
                chat={chat}
                isSelected={selectedChat?.chatId === chat.chatId}
                onClick={() => handleChatSelect(chat)}
              />
            ))
          )}
        </div>

        {chats.length > CHATS_PER_PAGE && (
          <div className="p-3 border-t border-gray-200 bg-gray-50">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">
                Page {currentPage} of {Math.ceil(chats.length / CHATS_PER_PAGE)}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="rounded-lg"
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => p + 1)}
                  disabled={currentPage * CHATS_PER_PAGE >= chats.length}
                  className="rounded-lg"
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* chat window */}
      <div className="flex-1 flex flex-col bg-gray-100">
        {selectedChat ? (
          <>
            <div className="px-6 py-4 bg-white border-b border-gray-200">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-medium">
                    {selectedChat.name[0].toUpperCase()}
                  </div>
                  <div>
                    <h2 className="font-medium text-gray-900">
                      {selectedChat.name}
                    </h2>
                    <span className="text-sm text-gray-500">
                      {selectedChat.status}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowTicketDialog(true)}
                    className="rounded-lg"
                  >
                    <Plus className="h-4 w-4 mr-1" /> Create Ticket
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCloseChat}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg"
                  >
                    <X className="h-4 w-4 mr-1" /> Close Chat
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {messages.map((message, index) => (
                <div
                  key={message.contentId || index}
                  className={`flex ${
                    message.senderType === "support"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[75%] rounded-lg px-4 py-2 ${
                      message.senderType === "system"
                        ? "bg-gray-100 text-gray-700 text-center text-sm mx-auto"
                        : message.senderType === "support"
                        ? "bg-blue-500 text-white"
                        : "bg-white border border-gray-200"
                    }`}
                  >
                    <p className="whitespace-pre-wrap text-sm">
                      {message.content}
                    </p>
                    <span className="text-[10px] opacity-70 mt-1 block">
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
                  onKeyPress={(e) =>
                    e.key === "Enter" && !e.shiftKey && sendMessage()
                  }
                  placeholder="Type a message..."
                  className="flex-1 rounded-lg"
                />
                <Button
                  onClick={sendMessage}
                  disabled={!input.trim()}
                  size="icon"
                  className="rounded-lg"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
            <ChevronDown className="h-12 w-12 mb-4" />
            <p>Select a chat to start messaging</p>
          </div>
        )}
      </div>

      {/* ticket dialog */}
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
