import { useState, useEffect, useRef } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { io } from "socket.io-client";

const ChatSupport = ({ token }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [notification, setNotification] = useState(null);
  const [sessionInfo, setSessionInfo] = useState(null);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Connect to socket when chat is opened
  useEffect(() => {
    if (isOpen && !socketRef.current) {
      // Initialize Socket.IO with authentication
      socketRef.current = io("http://localhost:3000", {
        auth: {
          token,
        },
      });

      // Handle connection
      socketRef.current.on("connect", () => {
        console.log("Connected to client Socket.IO server");
      });

      // Handle incoming private messages
      socketRef.current.on("chat_message", (message) => {
        console.log("Received message:", message);
        setSessionInfo((prev) => {
          const chatId = message.chatId;
          const newSessionInfo = !prev ? { chatId } : { ...prev, chatId };
          console.log("Updating session info to:", newSessionInfo);
          return newSessionInfo;
        });

        setMessages((prev) => [
          ...prev,
          {
            content: message.content,
            senderType: message.senderType,
            timestamp: message.timestamp,
          },
        ]);
      });
    }

    // Cleanup socket connection when chat is closed
    return () => {
      if (!isOpen && socketRef.current) {
        console.log("Disconnecting from Socket.IO server");
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [isOpen, token]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);


  const showNotification = (message) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 3000);
  };

  const sendMessage = async (content) => {
    if (!content || !socketRef.current) return;

    try {
      const msg_payload = {
        chatId: sessionInfo?.chatId,
        ticketId: null,
        content: content,
      };

      socketRef.current.emit("chat_message", msg_payload);

      // Add message to local state
      setMessages((prev) => [
        ...prev,
        {
          content: content,
          senderType: "guest", // This will be overridden by server response
          timestamp: new Date().toISOString(),
        },
      ]);

      setInput("");
    } catch (error) {
      showNotification("Failed to send message");
      console.error("Error sending message:", error);
    }
  };

  // For all the chat bubbles
  const renderMessage = (msg) => {
    // Determine message style based on sender type
    const messageStyle = () => {
      switch (msg.senderType) {
        case "system":
          return {
            bubbleClass: "bg-gray-100 text-gray-600 mx-auto",
            borderStyle: {
              borderRadius: "1.5rem",
            },
          };
        case "bot":
          return {
            bubbleClass: "bg-gray-200 text-black mr-auto",
            borderStyle: {
              borderBottomRightRadius: "1.5rem",
              borderBottomLeftRadius: "0",
            },
          };
        case "guest":
        case "user":
          return {
            bubbleClass: "bg-blue-500 text-white ml-auto",
            borderStyle: {
              borderBottomRightRadius: "0",
              borderBottomLeftRadius: "1.5rem",
            },
          };
        default:
          return {
            bubbleClass: "bg-gray-200 text-black mr-auto",
            borderStyle: {
              borderRadius: "1.5rem",
            },
          };
      }
    };

    const { bubbleClass, borderStyle } = messageStyle();

    return (
      <div className={`p-3 rounded-3xl max-w-[75%] shadow-sm ${bubbleClass}`} style={borderStyle}>
        {msg.content}
        <div ref={messagesEndRef} />
      </div>
    );
  };

  const handleClose = () => {
    setIsOpen(false);
    // Socket disconnection will be handled by the useEffect cleanup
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
                <button onClick={handleClose} className="text-gray-500 hover:text-gray-700">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="h-96 overflow-y-auto mb-4 space-y-2 p-3 bg-white rounded-xl shadow-md">
              {messages.map((msg, idx) => (
                <div key={idx}>{renderMessage(msg)}</div>
              ))}
              {isTyping && <div className="text-sm text-gray-500">Admin is typing...</div>}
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
          <button onClick={() => setNotification(null)} className="text-gray-500 hover:text-gray-700">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default ChatSupport;
