import { useState, useEffect } from "react";
import { Search, Send, Paperclip, X } from "lucide-react";
import Pagination from "../Common/Components/Pagination";
import Navbar from "../Common/Navbar";

const ClientSupportDashboard = () => {
  const [activeFilter, setActiveFilter] = useState("unresolved");
  const [selectedChat, setSelectedChat] = useState(null);
  const [chats, setChats] = useState([
    {
      id: 1,
      name: "Alex Kim",
      status: "resolved",
      lastMessage: "Got it, see you soon!",
      time: "3:25 pm",
      unread: false,
    },
    {
      id: 2,
      name: "Project Team",
      status: "unresolved",
      lastMessage: "You: Please review the document",
      time: "2:15 pm",
      unread: true,
    },
    {
      id: 3,
      name: "Charlie",
      status: "unresolved",
      lastMessage: "Haha! No way!",
      time: "12:45 pm",
      unread: false,
    },
    {
      id: 4,
      name: "Mom",
      status: "resolved",
      lastMessage: "Call me when you're free",
      time: "11:20 am",
      unread: false,
    },
    {
      id: 5,
      name: "Book Club",
      status: "resolved",
      lastMessage: "You: Finished the first chapter",
      time: "9:35 am",
      unread: false,
    },
  ]);

  const [messages, setMessages] = useState({});
  const [input, setInput] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const chatsPerPage = 5;
  const [attachments, setAttachments] = useState([]);

  const [searchQuery, setSearchQuery] = useState("");

  const filteredChats = chats
    .filter((chat) =>
      activeFilter === "resolved"
        ? chat.status === "resolved"
        : chat.status === "unresolved"
    )
    .filter((chat) => (activeFilter === "unread" ? chat.unread : true))
    .filter((chat) =>
      chat.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

  // initialize messages for each chat
  useEffect(() => {
    const initialMessages = {};
    chats.forEach((chat) => {
      initialMessages[chat.id] = [
        {
          id: 1,
          text: `This is the beginning of your conversation with the ${chat.status} ticket.`,
          sender: "system",
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ];
    });
    setMessages(initialMessages);
  }, []);

  // calculate pagination
  const indexOfLastChat = currentPage * chatsPerPage;
  const indexOfFirstChat = indexOfLastChat - chatsPerPage;
  const currentChats = filteredChats.slice(indexOfFirstChat, indexOfLastChat);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const sendMessage = () => {
    if (input.trim() && selectedChat && selectedChat.status === "unresolved") {
      const newMessage = {
        id: messages[selectedChat.id].length + 1,
        text: input,
        sender: "you",
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setMessages((prev) => ({
        ...prev,
        [selectedChat.id]: [...prev[selectedChat.id], newMessage],
      }));
      setInput("");
    }
  };

  const handleChatSelect = (chat) => {
    setSelectedChat(chat);
    // mark chat as read when selected
    if (chat.unread) {
      const updatedChats = chats.map((c) =>
        c.id === chat.id ? { ...c, unread: false } : c
      );
      setChats(updatedChats);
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

  return (
    <div className="bg-gray-100 py-8 px-4 md:px-2">
      <div className="flex items-center justify-between bg-white border-b p-3 mb-2">
        <Navbar />
        <h1 className="text-2xl font-bold">Client Support Dashboard</h1>
      </div>
      
      <div className="flex h-[75vh] justify-center">
        {/* sidebar */}
        <div className="w-96 bg-white border-r flex flex-col h-[75vh] overflow-y-auto">
          <div className="p-4 border-b">
            <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-2">
              <Search className="text-gray-500" size={20} />
              <input
                type="text"
                placeholder="Search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent outline-none w-full"
              />
            </div>
          </div>

          <div className="flex gap-2 p-2 border-b">
            <button
              className={`px-4 py-1 rounded-full text-sm ${
                activeFilter === "all"
                  ? "bg-green-100 text-green-800"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
              onClick={() => setActiveFilter("all")}
            >
              All
            </button>
            <button
              className={`px-4 py-1 rounded-full text-sm ${
                activeFilter === "unread"
                  ? "bg-green-100 text-green-800"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
              onClick={() => setActiveFilter("unread")}
            >
              Unread
            </button>
            <button
              className={`px-4 py-1 rounded-full text-sm ${
                activeFilter === "resolved"
                  ? "bg-green-100 text-green-800"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
              onClick={() => setActiveFilter("resolved")}
            >
              Resolved
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {currentChats.map((chat) => (
              <div
                key={chat.id}
                className={`flex items-center gap-3 p-3 hover:bg-gray-100 cursor-pointer ${
                  selectedChat?.id === chat.id ? "bg-gray-100" : ""
                } ${chat.status === "resolved" ? "opacity-50" : ""}`}
                onClick={() => handleChatSelect(chat)}
              >
                <div className="w-12 h-12 bg-gray-200 rounded-full" />
                <div className="flex-1">
                  <div className="flex justify-between">
                    <h3 className="font-medium">{chat.name}</h3>
                    <span className="text-sm text-gray-500">{chat.time}</span>
                  </div>
                  <p className="text-sm text-gray-500 truncate">
                    {chat.lastMessage}
                  </p>
                </div>
                {chat.unread && (
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                )}
              </div>
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalItems={filteredChats.length}
            itemsPerPage={chatsPerPage}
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
                  <h2 className="font-medium">{selectedChat.name}</h2>
                </div>
              </div>

              {/* messages */}
              <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
                {messages[selectedChat.id]?.map((message) => (
                  <div
                    key={message.id}
                    className={`flex mb-4 ${
                      message.sender === "you" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[70%] p-3 rounded-lg ${
                        message.sender === "you"
                          ? "bg-blue-500 text-white"
                          : message.sender === "system"
                          ? "bg-gray-300 text-black"
                          : "bg-white text-black"
                      }`}
                      style={{
                        borderTopLeftRadius: "1.5rem",
                        borderTopRightRadius: "1.5rem",
                        borderBottomLeftRadius:
                          message.sender === "you" ? "1.5rem" : "0",
                        borderBottomRightRadius:
                          message.sender === "system" ? "1.5rem" : "0",
                      }}
                    >
                      <p>{message.text}</p>
                      <span
                        className={`text-xs ${
                          message.sender === "you"
                            ? "text-blue-100"
                            : "text-gray-500"
                        } mt-1 block`}
                      >
                        {message.time}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* message input */}
              <div className="border-t border-gray-200 p-2 flex flex-col gap-2">
                <div className="flex items-center space-x-2">
                  <label className="flex items-center cursor-pointer">
                    <Paperclip className="h-4 w-10 text-gray-500 hover:text-blue-500" />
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