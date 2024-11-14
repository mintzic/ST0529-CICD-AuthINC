import { useState, useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Search, Send, PlusCircle } from "lucide-react";
import Pagination from "../Common/Components/Pagination";
import TicketFormModal from "../Common/Components/TicketFormModal";
import { Button, buttonVariants } from "../components/ui/button";
import { io } from "socket.io-client";

const SupportChatDashboard = ({ token }) => {
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedChat, setSelectedChat] = useState(null);
  const [chats, setChats] = useState([
    // {
    //   id: 1,
    //   name: "Alex Kim",
    //   lastMessage: "Got it, see you soon!",
    //   time: "3:25 pm",
    //   unread: true,
    // },
    // {
    //   chatId: 1,
    //   name: "dsafafd",
    //   lastMessage: "dfasfd",
    //   timestamp: "dfasfda",
    //   unread: true,
    // },
  ]);

  const [messages, setMessages] = useState([
    // {
    //   chatId: 1,
    //   contentId: 1,
    //   content: "fdadsafd",
    //   senderType: "bot",
    //   senderId: 2,
    //   timestamp: "dfsasdfad",
    // },
  ]);
  const [input, setInput] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const chatsPerPage = 5;
  const socketRef = useRef(null);
  // const location = useLocation();
  const [successMessage, setSuccessMessage] = useState("");

  // Connect to the socket
  useEffect(() => {
    socketRef.current = io("http://localhost:3000", {
      auth: {
        token,
      },
    });

    // Handle connection
    socketRef.current.on("connect", () => {
      console.log("Connected to chatDashboard Socket.IO server");
    });

    socketRef.current.on("active_chats", (chats) => {
      console.log("Received chats", chats);
      setChats(chats.map((c) => ({ ...c, name: `${c.userId || c.socketId}`, unread: c.status === "Pending" })));
    });

    // Handle incoming private messages
    socketRef.current.on("chat_message", (message) => {
      console.log("Received message:", message);
      setMessages((prev) => [...prev, message]);
    });

    // Cleanup socket connection when chat is closed
    return () => {
      console.log("Disconnecting from Socket.IO server");
      socketRef.current.disconnect();
      socketRef.current = null;
    };
  }, [token]);

  // const ticket = location.state;
  // const currentTicket = ticket || {};

  // const handleModalSubmit = (formData) => {
  //   console.log("Form submitted:", formData);
  // };

  const [searchQuery, setSearchQuery] = useState("");

  const filteredChats = chats
    .filter((chat) => (activeFilter === "unread" ? chat.unread : true))
    .filter((chat) => chat.name.toLowerCase().includes(searchQuery.toLowerCase()));

  // initialize messages for each chat
  // useEffect(() => {
  //   const initialMessages = {};
  //   chats.forEach((chat) => {
  //     initialMessages[chat.id] = [
  //       {
  //         id: 1,
  //         text: `This is the beginning of your conversation with ${chat.name}`,
  //         sender: "system",
  //         time: new Date().toLocaleTimeString([], {
  //           hour: "2-digit",
  //           minute: "2-digit",
  //         }),
  //       },
  //     ];
  //   });
  //   setMessages(initialMessages);
  // }, []);

  // calculate pagination
  const indexOfLastChat = currentPage * chatsPerPage;
  const indexOfFirstChat = indexOfLastChat - chatsPerPage;
  const currentChats = filteredChats.slice(indexOfFirstChat, indexOfLastChat);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleChatSelect = (chat) => {
    setSelectedChat(chat);
    // mark chat as read when selected
    if (chat.unread) {
      socketRef.current.emit("pick_chat", chat.chatId);
      // const updatedChats = chats.map((c) => (c.chatId === chat.chatId ? { ...c, unread: false } : c));
      // // update chats state here if needed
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

      // const newMessage = {
      //   id: messages[selectedChat.id].length + 1,
      //   text: input,
      //   sender: "you",
      //   time: new Date().toLocaleTimeString([], {
      //     hour: "2-digit",
      //     minute: "2-digit",
      //   }),
      // };

      setMessages((prev) => [...prev, newMessage]);

      console.log(newMessage);

      setInput("");
    }
  };

  return (
    <div className="flex h-[80vh] bg-gray-100 justify-center">
      {/* sidebar */}
      <div className="w-96 bg-white border-r flex flex-col h-[80vh]">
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
              activeFilter === "all" ? "bg-green-100 text-green-800" : "text-gray-600 hover:bg-gray-100"
            }`}
            onClick={() => setActiveFilter("all")}
          >
            All
          </button>
          <button
            className={`px-4 py-1 rounded-full text-sm ${
              activeFilter === "unread" ? "bg-green-100 text-green-800" : "text-gray-600 hover:bg-gray-100"
            }`}
            onClick={() => setActiveFilter("unread")}
          >
            Unread
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {currentChats.map((chat) => (
            <div
              key={chat.chatId}
              className={`flex items-center gap-3 p-3 hover:bg-gray-100 cursor-pointer ${
                selectedChat?.id === chat.id ? "bg-gray-100" : ""
              }`}
              onClick={() => handleChatSelect(chat)}
            >
              <div className="w-12 h-12 bg-gray-200 rounded-full" />
              <div className="flex-1">
                <div className="flex justify-between">
                  <h3 className="font-medium">{chat.name}</h3>
                  <span className="text-sm text-gray-500">{chat.time}</span>
                </div>
                <p className="text-sm text-gray-500 truncate">{chat.lastMessage}</p>
              </div>
              {chat.unread && <div className="w-2 h-2 bg-green-500 rounded-full" />}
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
      <div className="flex-1 flex flex-col h-[80vh]">
        {selectedChat ? (
          <>
            {/* chat header */}
            <div className="p-4 bg-white border-b flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-200 rounded-full" />
                <h2 className="font-medium">{selectedChat.name}</h2>
              </div>
              <div className="flex items-end gap-2">
                <Button>Create Ticket</Button>
              </div>
            </div>

            {/* messages */}
            <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
              {messages
                .filter((f) => f.chatId === selectedChat.chatId)
                .map((message) => (
                  <div
                    key={message.contentId}
                    className={`flex mb-4 ${message.senderType === "support" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[70%] p-3 rounded-lg ${
                        message.sender === "support"
                          ? "bg-blue-500 text-white"
                          : message.sender === "system"
                          ? "bg-gray-300 text-black"
                          : "bg-white text-black"
                      }`}
                      style={{
                        borderTopLeftRadius: "1.5rem",
                        borderTopRightRadius: "1.5rem",
                        borderBottomLeftRadius: message.senderType === "guest" ? "1.5rem" : "0",
                        borderBottomRightRadius: message.senderType === "support" ? "1.5rem" : "0",
                      }}
                    >
                      <p>{message.content}</p>
                      <span
                        className={`text-xs ${
                          message.senderType === "support" ? "text-blue-100" : "text-gray-500"
                        } mt-1 block`}
                      >
                        {message.timestamp}
                      </span>
                    </div>
                  </div>
                ))}
            </div>

            {/* message input */}
            <div className="p-4 bg-white border-t">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                  placeholder="Type a message"
                  className="flex-1 p-2 rounded-lg border outline-none"
                />
                <button onClick={sendMessage} className="p-2 bg-blue-500 text-white rounded-lg">
                  <Send size={20} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">Select a chat to start messaging</div>
        )}
      </div>

      {/* success Message */}
      {successMessage && <div className="bg-green-100 text-green-700 p-4 rounded-lg">{successMessage}</div>}

      <div className="fixed bottom-8 right-8">
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-500 hover:bg-blue-600 text-white rounded-full p-4 shadow-lg"
          aria-label="Create or Edit ticket"
        >
          <PlusCircle className="h-6 w-6" />
        </button>
      </div>

      {/* ticket form modal */}
      <TicketFormModal isOpen={showModal} onClose={() => setShowModal(false)} ticket={{}} onSubmit={{}} />
    </div>
  );
};

export default SupportChatDashboard;
