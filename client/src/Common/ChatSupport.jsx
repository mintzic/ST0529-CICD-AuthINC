import { useState, useEffect, useRef } from "react";
import { MessageCircle, Send, X, Minimize2, AlertCircle } from "lucide-react";
import { Socket, io } from "socket.io-client";

const INACTIVITY_TIMEOUT = 300000; // 5 minutes

const ChatSupport = ({ token, onCreateTicket }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [notification, setNotification] = useState(null);
  const [sessionInfo, setSessionInfo] = useState(null);
  const [hasAgent, setHasAgent] = useState(false);
  const [inactivityTimer, setInactivityTimer] = useState(null);
  const [socketError, setSocketError] = useState(false);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);

  // reset inactivity timer on any user interaction
  const resetInactivityTimer = () => {
    if (inactivityTimer) {
      clearTimeout(inactivityTimer);
    }
    
    const timer = setTimeout(() => {
      showNotification("Chat will timeout due to inactivity. Please respond to keep the session active.");
      setTimeout(() => {
        if (!input.trim()) {
          handleClose();
        }
      }, 60000); // give one more minute after warning
    }, INACTIVITY_TIMEOUT);
    
    setInactivityTimer(timer);
  };

  // to connect user with support agent
  useEffect(() => {
    if (isOpen && !socketRef.current) {
      try {
        socketRef.current = io("http://localhost:3000", {
          auth: { token },
          reconnection: true,
          reconnectionAttempts: 5,
          reconnectionDelay: 1000,
        });

        socketRef.current.on("connect", () => {
          console.log("Connected to chat server");
          setSocketError(false);
          showNotification("Connected to support");
        });

        socketRef.current.on("connect_error", (error) => {
          console.error("Connection error:", error);
          setSocketError(true);
          showNotification("Unable to connect to support. Please try again later.");
        });

        socketRef.current.on("chat_message", handleIncomingMessage);
        socketRef.current.on("agent_typing", () => setIsTyping(true));
        socketRef.current.on("agent_stop_typing", () => setIsTyping(false));
        socketRef.current.on("agent_joined", handleAgentJoined);
        socketRef.current.on("agent_left", handleAgentLeft);

        resetInactivityTimer();
      } catch (error) {
        console.error("Failed to initialize socket:", error);
        setSocketError(true);
        showNotification("Unable to initialize chat. Please try again later.");
      }
    }

    return () => {
      if (!isOpen && socketRef.current) {
        clearTimeout(inactivityTimer);
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [isOpen, token]);

  const handleIncomingMessage = (message) => {
    setSessionInfo((prev) => ({
      ...prev,
      chatId: message.chatId,
    }));

    if (message.type === "bot" && message.suggestTicket) {
      handleSuggestTicket();
    }

    setMessages((prev) => [...prev, {
      content: message.content,
      senderType: message.senderType,
      timestamp: message.timestamp
    }]);

    resetInactivityTimer();
  };

  // display agent joined the chat
  const handleAgentJoined = (agentInfo) => {
    setHasAgent(true);
    showNotification(`Support agent ${agentInfo.name} has joined the chat`);
    setMessages(prev => [...prev, {
      content: `Support agent ${agentInfo.name} has joined the chat`,
      senderType: "system",
      timestamp: new Date().toISOString()
    }]);
  };

  // display agent left the chat
  const handleAgentLeft = (agentInfo) => {
    setHasAgent(false);
    showNotification(`Support agent ${agentInfo.name} has left the chat`);
    setMessages(prev => [...prev, {
      content: `Support agent ${agentInfo.name} has left the chat`,
      senderType: "system",
      timestamp: new Date().toISOString()
    }]);
  };

  // create a support ticket
  const handleSuggestTicket = () => {
    setMessages(prev => [...prev, {
      content: "Would you like to create a support ticket for better assistance?",
      senderType: "system",
      timestamp: new Date().toISOString(),
      isTicketPrompt: true
    }]);
  };

  const sendMessage = async (content) => {
    if (!content?.trim() || !socketRef.current || socketError) return;

    try {
      const msg_payload = {
        chatId: sessionInfo?.chatId,
        ticketId: null,
        content: content.trim(),
      };

      socketRef.current.emit("chat_message", msg_payload);

      setMessages((prev) => [...prev, {
        content: content.trim(),
        senderType: "guest",
        timestamp: new Date().toISOString(),
      }]);

      setInput("");
      resetInactivityTimer();
    } catch (error) {
      console.error("Error sending message:", error);
      showNotification("Failed to send message. Please try again.");
    }
  };

  // used to scroll to the bottom of the chat smoothly 
  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      const scrollHeight = messagesContainerRef.current.scrollHeight;
      const height = messagesContainerRef.current.clientHeight;
      const maxScrollTop = scrollHeight - height;
      
      messagesContainerRef.current.scrollTo({
        top: maxScrollTop,
        behavior: 'smooth'
      });
    }
  };

  const showNotification = (message) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleClose = () => {
    setIsOpen(false);
    setMessages([]);
    setSessionInfo(null);
    setSocketError(false);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // to ensure the message displays in the correct style
  const renderMessage = (msg) => {
    const messageStyle = () => {
      switch (msg.senderType) {
        case "system":
          return {
            containerClass: "flex justify-center",
            bubbleClass: "bg-gray-100 text-gray-600",
            style: { borderRadius: "1.5rem" }
          };
        case "bot":
        case "agent": 
          return {
            containerClass: "flex justify-start",
            bubbleClass: "bg-gray-200 text-black",
            style: {
              borderTopLeftRadius: "1.5rem",
              borderTopRightRadius: "1.5rem",
              borderBottomRightRadius: "1.5rem"
            }
          };
        case "guest":  
          return {
            containerClass: "flex justify-end",
            bubbleClass: "bg-blue-500 text-white",
            style: {
              borderTopLeftRadius: "1.5rem",
              borderTopRightRadius: "1.5rem",
              borderBottomLeftRadius: "1.5rem"
            }
          };
        default:
          return {
            containerClass: "flex justify-start",
            bubbleClass: "bg-gray-200 text-black",
            style: {
              borderTopLeftRadius: "1.5rem",
              borderTopRightRadius: "1.5rem",
              borderBottomRightRadius: "1.5rem"
            }
          };
      }
    };

    const { containerClass, bubbleClass, style } = messageStyle();

    return (
      <div className={`${containerClass} mb-2`}>
        <div className={`p-3 max-w-[75%] ${bubbleClass} shadow-sm`} style={style}>
          {msg.content}
          {msg.isTicketPrompt && (
            <div className="mt-2">
              <button
                onClick={() => onCreateTicket(sessionInfo?.chatId)}
                className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Create Ticket
              </button>
            </div>
          )}
        </div>
      </div>
    );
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
                <button
                  onClick={() => setIsMinimized(true)}
                  className="p-1 hover:bg-gray-100 rounded-full"
                >
                  <Minimize2 className="h-4 w-4" />
                </button>
                <button
                  onClick={handleClose}
                  className="p-1 hover:bg-gray-100 rounded-full"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="p-4">
            <div 
              ref={messagesContainerRef}
              className="h-96 overflow-y-auto space-y-2 mb-4 scroll-smooth"
            >
              {socketError && (
                <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-4">
                  <div className="flex">
                    <AlertCircle className="h-5 w-5 text-red-400" />
                    <div className="ml-3">
                      <p className="text-sm text-red-700">
                        Unable to connect to chat support. Please try again later.
                      </p>
                    </div>
                  </div>
                </div>
              )}
              {messages.map((msg, idx) => (
                <div key={idx}>
                  {renderMessage(msg)}
                </div>
              ))}
              {isTyping && (
                <div className="text-sm text-gray-500 ml-2">
                  Support agent is typing...
                </div>
              )}
            </div>
          </div>

          <div className="p-4 border-t flex space-x-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              onKeyPress={(e) => e.key === "Enter" && sendMessage(input)}
              className="flex-1 px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={socketError}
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
      ) : isOpen && isMinimized ? (
        <button
          onClick={() => setIsMinimized(false)}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600"
        >
          <MessageCircle className="h-6 w-6" />
          <span>Chat Support</span>
        </button>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className="p-3 bg-blue-500 text-white rounded-full hover:bg-blue-600"
        >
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