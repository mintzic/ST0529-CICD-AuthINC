import { useState, useEffect, useRef } from "react";
import { MessageCircle, Send, X, Minimize2, AlertCircle } from "lucide-react";
import { io } from "socket.io-client";
import { api } from "@/interceptors/axios";

const ChatSupport = ({ socketUrl }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [notification, setNotification] = useState(null);
  const [sessionInfo, setSessionInfo] = useState(null);
  const [connectionAttempts, setConnectionAttempts] = useState(0);
  const [socketError, setSocketError] = useState(false);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  const getAccessToken = async () => {
    try {
      const response = await api.post("/user/refresh_token");
      return response.data.access_token;
    } catch (error) {
      console.error("Error getting access token:", error);
      return null;
    }
  };

  useEffect(() => {
    if (isOpen && !socketRef.current) {
      const connectSocket = async () => {
        try {
          const accessToken = await getAccessToken();
          if (!accessToken) {
            setSocketError(true);
            showNotification("Authentication failed");
            return;
          }

          console.log("Attempting to connect to:", `${socketUrl}/chat`);
          // console.log(Cookies.get("refresh_token") || localStorage.getItem("refresh_token"));

          socketRef.current = io(`${socketUrl}/chat`, {
            auth: {
              token: accessToken,
            },
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
            withCredentials: true,
            transports: ["websocket", "polling"],
          });

          socketRef.current.on("connect", () => {
            console.log("Connected to chat server");
            setSocketError(false);
            setConnectionAttempts(0);
            showNotification("Connected to support");
          });

          socketRef.current.on("connect_error", (error) => {
            console.error("Connection error:", error);
            setSocketError(true);
            setConnectionAttempts((prev) => prev + 1);

            if (connectionAttempts < 3) {
              showNotification("Attempting to reconnect...");
              setTimeout(connectSocket, 2000);
            } else {
              showNotification("Connection failed. Please try again later.");
            }
          });

          socketRef.current.on("error", (error) => {
            console.error("Socket error:", error);
            showNotification(error.message || "An error occurred");
          });

          socketRef.current.on("chat_message", handleIncomingMessage);
          socketRef.current.on("agent_typing", () => setIsTyping(true));
          socketRef.current.on("agent_stop_typing", () => setIsTyping(false));

          socketRef.current.on("disconnect", (reason) => {
            console.log("Disconnected:", reason);
            if (reason === "io server disconnect") {
              socketRef.current.connect();
            }
            showNotification("Disconnected from support");
          });
        } catch (error) {
          console.error("Socket initialization error:", error);
          setSocketError(true);
          showNotification("Unable to connect to support");
        }
      };

      connectSocket();
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        setConnectionAttempts(0);
      }
    };
  }, [isOpen, socketUrl, connectionAttempts]);

  const handleIncomingMessage = (message) => {
    setSessionInfo((prev) => ({
      ...prev,
      chatId: message.chatId,
    }));

    setMessages((prev) => [
      ...prev,
      {
        content: message.content,
        senderType: message.senderType,
        timestamp: message.timestamp,
      },
    ]);
  };

  const sendMessage = async (content) => {
    if (!content?.trim() || !socketRef.current || socketError) return;

    try {
      const messagePayload = {
        chatId: sessionInfo?.chatId,
        content: content.trim(),
      };

      socketRef.current.emit("chat_message", messagePayload);
      setInput("");

      setMessages((prev) => [
        ...prev,
        {
          content: content.trim(),
          senderType: "guest",
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (error) {
      console.error("Error sending message:", error);
      showNotification("Failed to send message. Please try again.");
    }
  };

  const showNotification = (message) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 3000);
  };

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleClose = () => {
    setIsOpen(false);
    setMessages([]);
    setSessionInfo(null);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {isOpen && !isMinimized ? (
        <div className="w-96 bg-white rounded-lg shadow-xl">
          <div className="p-4 border-b">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <MessageCircle className="h-5 w-5" />
                <h2 className="text-lg font-semibold">Chat Support</h2>
              </div>
              <div className="flex items-center space-x-2">
                <button onClick={() => setIsMinimized(true)} className="p-1 hover:bg-gray-100 rounded-full">
                  <Minimize2 className="h-4 w-4" />
                </button>
                <button onClick={handleClose} className="p-1 hover:bg-gray-100 rounded-full">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="h-96 overflow-y-auto p-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`mb-4 flex ${
                  msg.senderType === "guest" || msg.senderType === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[70%] p-3 rounded-lg ${
                    msg.senderType === "system"
                      ? "bg-gray-100 mx-auto"
                      : msg.senderType === "guest" || msg.senderType === "user"
                      ? "bg-blue-500 text-white"
                      : "bg-gray-200"
                  }`}
                >
                  <div>{msg.content}</div>
                </div>
              </div>
            ))}
            {isTyping && <div className="text-sm text-gray-500 ml-2">Agent is typing...</div>}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t">
            <div className="flex space-x-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={socketError}
                onKeyPress={(e) => e.key === "Enter" && sendMessage(input)}
              />
              <button
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || socketError}
                className="p-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
              >
                <Send className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      ) : isOpen && isMinimized ? (
        <button
          onClick={() => setIsMinimized(false)}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600"
        >
          <MessageCircle className="h-6 w-6" />
          <span>Chat Support</span>
        </button>
      ) : (
        <button onClick={() => setIsOpen(true)} className="p-3 bg-blue-500 text-white rounded-full hover:bg-blue-600">
          <MessageCircle className="h-6 w-6" />
        </button>
      )}

      {notification && (
        <div className="absolute bottom-24 right-0 w-72 bg-white rounded-lg shadow-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-blue-500 mr-2" />
            <p className="text-sm">{notification}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatSupport;
