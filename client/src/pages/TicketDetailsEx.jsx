
// import { useState, useRef, useEffect } from "react";
// import { useNavigate, useLocation } from "react-router-dom";
// import {
//   Clock,
//   Paperclip,
//   Send,
//   ArrowLeft,
//   UserCircle2,
//   MessageSquare,
//   Clock4,
// } from "lucide-react";
// import { io } from "socket.io-client";

// const TicketDetails = ({ onSendMessage }) => {
//   const [newMessage, setNewMessage] = useState("");
//   const [messages, setMessages] = useState([]);
//   const [input, setInput] = useState("");
//   const socketRef = useRef(null);
//   const ticketId = useRef(null);

//   const location = useLocation();
//   const ticket = location.state;

//   const navigate = useNavigate();

//   useEffect(() => {
//     if (ticket.conversation) {
//       setMessages(ticket.conversation);
//     }

//     socketRef.current = io("http://localhost:3000");

//     socketRef.current.on("connect", () => {
//       console.log("Connected to server");
//     });

//     socketRef.current.on("ticket message", (message) => {
//       setMessages((prev) => [
//         ...prev,
//         { content: message.content, sender: message.sender },
//       ]);
//     });

//     return () => {
//       socketRef.current.disconnect();
//     };
//   }, [ticket]);

//   const sendMessage = () => {
//     if (input.trim() && socketRef.current?.connected) {
//       const message = {
//         content: input,
//         sender: "user",
//       };

//       socketRef.current.emit("ticket message", { content: input, ticketId });
//       setMessages((prev) => [...prev, message]);
//       setInput("");
//     } else {
//       console.error("Socket not connected or message is empty");
//     }
//   };

//   const handleFileUpload = (e) => {
//     const file = e.target.files[0];
//     if (file) {
//       console.log("File selected:", file.name);
//     }
//   };

//   const renderMessage = (msg) => {
//     const isUser = msg.sender === "user";
//     return (
//       <div
//         className={`p-3 rounded-3xl max-w-[75%] ${
//           isUser ? "bg-blue-500 text-white ml-auto" : "bg-gray-200 text-black mr-auto"
//         } shadow-sm`}
//         style={{
//           borderBottomRightRadius: isUser ? "0" : "1.5rem",
//           borderBottomLeftRadius: isUser ? "1.5rem" : "0",
//         }}
//       >
//         {msg.content}
//       </div>
//     );
//   };

//   return (
//     <div className="p-6 max-w-7xl mx-auto">
//       <div className="flex justify-between items-center mb-6">
//         <button
//           onClick={() => navigate("/ts")}
//           className="flex items-center gap-2 text-blue-500 hover:text-blue-700"
//         >
//           <ArrowLeft className="h-5 w-5" />
//           Back to Dashboard
//         </button>
//         <h1 className="text-2xl font-bold">{ticket.title}</h1>
//       </div>

//       <div className="flex gap-6">
//         {/* Ticket Details */}
//         <div className="bg-white rounded-lg shadow p-4 w-1/3 h-full">
//           {/* Details like Status, Priority, etc. */}
//           <h2 className="text-lg font-semibold">Ticket Details</h2>
//           {/* Ticket info */}
//         </div>

//         {/* Conversation Section */}
//         <div className="bg-white rounded-lg shadow w-2/3 flex flex-col">
//           <h2 className="text-xl font-semibold mb-4 p-4">Conversation</h2>

//           {/* Messages Container */}
//           <div className="flex-1 overflow-y-auto p-4 space-y-4">
//             {messages.map((message, index) => (
//               <div
//                 key={index}
//                 className={`flex ${
//                   message.sender === "support" ? "justify-end" : "justify-start"
//                 }`}
//               >
//                 {renderMessage(message)}
//               </div>
//             ))}
//           </div>

//           {/* Input Section */}
//           {ticket.status === "open" && (
//             <div className="border-t border-gray-200 p-4 flex items-center space-x-2">
//               <input
//                 type="text"
//                 value={input}
//                 onChange={(e) => setInput(e.target.value)}
//                 className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 placeholder="Type your message..."
//                 onKeyPress={(e) => e.key === "Enter" && sendMessage()}
//               />
//               <label className="flex items-center cursor-pointer">
//                 <Paperclip className="h-5 w-5 text-gray-500 hover:text-blue-500" />
//                 <input
//                   type="file"
//                   className="hidden"
//                   onChange={handleFileUpload}
//                 />
//               </label>
//               <button
//                 onClick={sendMessage}
//                 className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-200"
//               >
//                 <Send className="h-5 w-5" />
//               </button>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default TicketDetails;

import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Clock,
  Paperclip,
  Send,
  ArrowLeft,
  UserCircle2,
  MessageSquare,
  Clock4,
} from "lucide-react";
import { io } from "socket.io-client";

const TicketDetails = ({ onSendMessage }) => {
  const [newMessage, setNewMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [notification, setNotification] = useState(null);
  const socketRef = useRef(null);
  const ticketId = useRef(null);

  // used to get current ticket info
  const location = useLocation();
  const ticket = location.state;

  const navigate = useNavigate();

  const getStatusColor = (status) => {
    const colors = {
      open: "bg-yellow-500",
      "in-progress": "bg-blue-500",
      resolved: "bg-green-500",
      closed: "bg-gray-500",
    };
    return colors[status] || "bg-gray-500";
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: "bg-red-500",
      medium: "bg-yellow-500",
      low: "bg-green-500",
    };
    return colors[priority] || "bg-gray-500";
  };

  useEffect(() => {
    // Initialize socket connection with token authentication
    socketRef.current = io("http://localhost:3000", {
    });

    // Handle socket connection and incoming messages
    socketRef.current.on("connect", () => {
      console.log("Connected to server");
    });

    socketRef.current.on("ticket message", (message) => {
      setMessages((prev) => [
        ...prev,
        { content: message.content, sender: message.sender },
      ]);
    });

    // Cleanup on unmount
    return () => {
      socketRef.current.disconnect();
    };
  }, []);

  const sendMessage = () => {
    if (input.trim() && socketRef.current?.connected) {
      const message = {
        content: input,
        sender: "user",
      };

      socketRef.current.emit("ticket message", { content: input, ticketId });
      setMessages((prev) => [...prev, message]);
      setInput("");
    } else {
      console.error("Socket not connected or message is empty");
    }
  };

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

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={() => navigate("/ts")}
          className="flex items-center gap-2 text-blue-500 hover:text-blue-700"
        >
          <ArrowLeft className="h-5 w-5" />
          Back to Dashboard
        </button>
        <h1 className="text-2xl font-bold">{ticket.title}</h1>
      </div>

      <div className="flex gap-6">
        {/* Ticket Details */}
        <div className="bg-white rounded-lg shadow p-4 w-1/3">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <p className="text-gray-500">Status</p>
              <span
                className={`px-2 py-1 rounded-full text-xs text-white ${getStatusColor(
                  ticket.status
                )}`}
              >
                {ticket.status}
              </span>
            </div>
            <div>
              <p className="text-gray-500">Priority</p>
              <span
                className={`px-2 py-1 rounded-full text-xs text-white ${getPriorityColor(
                  ticket.priority
                )}`}
              >
                {ticket.priority}
              </span>
            </div>
            <div>
              <p className="text-gray-500">Customer</p>
              <div className="flex items-center gap-2">
                <UserCircle2 className="h-6 w-6" />
                <span>{ticket.customer}</span>
              </div>
            </div>
            <div>
              <p className="text-gray-500">Category</p>
              <div className="flex items-center gap-2">
                <MessageSquare className="h-6 w-6" />
                <span>{ticket.category}</span>
              </div>
            </div>
            <div>
              <p className="text-gray-500">Created</p>
              <div className="flex items-center gap-2">
                <Clock className="h-6 w-6" />
                <span>{ticket.created}</span>
              </div>
            </div>
            <div>
              <p className="text-gray-500">Last Updated</p>
              <div className="flex items-center gap-2">
                <Clock4 className="h-6 w-6" />
                <span>{ticket.lastUpdate}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Conversation */}
        <div className="bg-white rounded-lg shadow p-4 w-2/3">
          <h2 className="text-xl font-semibold">Conversation</h2>
          <div className="space-y-4 mt-4">
            {ticket.conversation &&
              ticket.conversation.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${
                    message.sender === "support"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  <div
                    className={`p-3 rounded-3xl max-w-[75%] ${
                      message.sender === "support"
                        ? "bg-blue-500 text-white ml-auto"
                        : "bg-gray-200 text-black mr-auto"
                    } shadow-sm`}
                    style={{
                      borderBottomRightRadius:
                        message.sender === "support" ? "0" : "1.5rem",
                      borderBottomLeftRadius:
                        message.sender === "support" ? "1.5rem" : "0",
                    }}
                  >
                    <p>{message.message}</p>
                    {message.attachments && message.attachments.length > 0 && (
                      <div className="mt-2 flex items-center gap-2">
                        <Paperclip className="h-4 w-4" />
                        <span>Attachments:</span>
                        {message.attachments.map((attachment, index) => (
                          <a
                            key={index}
                            href={attachment.url}
                            className="text-blue-500 hover:text-blue-700"
                            target="_blank"
                            rel="noreferrer"
                          >
                            {attachment.name}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

            {/* if the ticket is still unresolved */}
            {ticket.status === "open" && (
              <div className="mt-6">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Type your message..."
                    onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                  />
                  <button
                    onClick={sendMessage}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-200"
                  >
                    Send
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketDetails;
