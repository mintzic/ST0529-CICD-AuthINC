import { useState, useEffect, useRef } from "react";
import { MessageCircle, Send, Volume2, X } from "lucide-react";
import { io } from "socket.io-client";

const FloatingChat = ({ token }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [notification, setNotification] = useState(null);
  const [sessionInfo, setSessionInfo] = useState(null);
  const messageSound = useRef(new Audio("/message-sound.mp3"));
  const socketRef = useRef(null);

  useEffect(() => {
    // initialize Socket.IO with authentication
    socketRef.current = io("http://localhost:3000", {
      auth: {
        token,
        sessionId: localStorage.getItem("sessionId"),
      },
    });

    // handle connection
    socketRef.current.on("connect", () => {
      console.log("Connected to Socket.IO server");
    });

    // handle session details
    socketRef.current.on("session", ({ sessionId, userId, userType }) => {
      // Save the session ID in localStorage
      localStorage.setItem("sessionId", sessionId);
      setSessionInfo({ sessionId, userId, userType });
    });

    // handle incoming private messages
    socketRef.current.on("private message", (message) => {
      setMessages((prev) => [
        ...prev,
        {
          content: message.content,
          sender: message.from === sessionInfo?.userId ? "user" : "admin",
        },
      ]);

      if (message.from !== sessionInfo?.userId) {
        messageSound.current.play();
      }
    });

    // handle user connection status
    socketRef.current.on("user connected", (user) => {
      showNotification(
        `${user.userType === "support" ? "Support agent" : "User"} connected`
      );
    });

    socketRef.current.on("user disconnected", (userId) => {
      showNotification("User disconnected");
    });

    // cleanup on unmount
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [token]);

  const showNotification = (message) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 3000);
  };

  const sendMessage = async (content) => {
    if (!content) return;

    try {
      const recipientId = "SUPPORT_AGENT_ID";

      socketRef.current.emit("private message", {
        content,
        to: recipientId,
      });

      // add message to local state
      setMessages((prev) => [
        ...prev,
        {
          content,
          sender: "user",
        },
      ]);

      setInput("");
    } catch (error) {
      showNotification("Failed to send message");
      console.error("Error sending message:", error);
    }
  };

  // for all the chat bubbles
  const renderMessage = (msg) => {
    const isUser = msg.sender === "user";
    return (
      <div
        className={`p-3 rounded-3xl max-w-[75%] ${
          isUser
            ? "bg-blue-500 text-white ml-auto"
            : "bg-gray-200 text-black mr-auto"
        } shadow-sm`}
        style={{
          borderBottomRightRadius: isUser ? "0" : "1.5rem",
          borderBottomLeftRadius: isUser ? "1.5rem" : "0",
          marginLeft: isUser ? "auto" : "0",
          marginRight: isUser ? "0" : "auto",
        }}
      >
        {msg.content}
      </div>
    );
  };
  

  useEffect(() => {
    // send a welcome message and prompt the user when the chat window is opened
    if (isOpen) {
      sendAdminMessage(
        "Welcome to our support chat! How can I assist you today?"
      );
    }
  }, [isOpen]);

  const sendAdminMessage = (content) => {
    setMessages((prev) => [
      ...prev,
      {
        content,
        sender: "admin",
      },
    ]);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {isOpen ? (
        <div className="w-96 bg-white shadow-lg transform transition-transform duration-300 ease-in-out origin-bottom-right">
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <MessageCircle className="h-5 w-5" />
                <h2 className="text-lg font-semibold">Chat Support</h2>
              </div>
              <div className="flex items-center space-x-2">
                <Volume2
                  className="h-5 w-5 cursor-pointer"
                  onClick={() =>
                    (messageSound.current.muted = !messageSound.current.muted)
                  }
                />
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Updated Chat Messages Container */}
            <div className="h-96 overflow-y-auto mb-4 space-y-2 p-3 bg-white rounded-xl shadow-md">
              {messages.map((msg, idx) => (
                <div key={idx}>{renderMessage(msg)}</div>
              ))}
              {isTyping && (
                <div className="text-sm text-gray-500">Admin is typing...</div>
              )}
            </div>

            <div className="flex space-x-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Type your message..."
                onKeyPress={(e) => e.key === "Enter" && sendMessage(input)}
              />
              <button
                className="p-3 bg-blue-500 text-white hover:bg-blue-600 transition-colors duration-200"
                onClick={() => sendMessage(input)}
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-blue-500 text-white p-4 rounded-full shadow-lg hover:bg-blue-600 transition-colors duration-200"
        >
          <MessageCircle className="h-6 w-6" />
        </button>
      )}

      {notification && (
        <div className="absolute bottom-20 right-0 bg-white shadow-lg rounded-lg rounded-md p-4 flex items-center space-x-2">
          <span>{notification}</span>
          <button
            onClick={() => setNotification(null)}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default FloatingChat;
