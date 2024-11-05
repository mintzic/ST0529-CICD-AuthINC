import { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // Import useNavigate
import { Clock, Paperclip, Send, CheckCircle2, AlertCircle, Clock4, UserCircle2, MessageSquare, ArrowLeft } from "lucide-react";

const TicketDetails = ({ ticket, onSendMessage }) => {
  const [newMessage, setNewMessage] = useState('');
  const [tickets, setTickets] = useState([
    {
      id: 1,
      title: "Cannot access account",
      status: "open",
      priority: "high",
      customer: "John Doe",
      created: "2024-11-05",
      lastUpdate: "2024-11-05",
      category: "Account Access",
      description:
        "User reported inability to log in despite correct credentials",
    },
    {
      id: 2,
      title: "Feature request: Dark mode",
      status: "in-progress",
      priority: "medium",
      customer: "Jane Smith",
      created: "2024-11-04",
      lastUpdate: "2024-11-05",
      category: "Feature Request",
      description: "Customer requesting dark mode implementation",
    },
    {
      id: 3,
      title: "Payment failed",
      status: "resolved",
      priority: "high",
      customer: "Bob Wilson",
      created: "2024-11-03",
      lastUpdate: "2024-11-05",
      category: "Billing",
      description: "Payment transaction failed multiple times",
    },
  ]);

  const navigate = useNavigate(); // Initialize useNavigate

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

  const sendMessage = () => {
    if (newMessage.trim() !== '') {
      onSendMessage(newMessage);
      setNewMessage('');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={() => navigate('/ts')} 
          className="flex items-center gap-2 text-blue-500 hover:text-blue-700"
        >
          <ArrowLeft className="h-5 w-5" />
          Back to Dashboard
        </button>
        <h1 className="text-2xl font-bold">{ticket.title}</h1>
      </div>

      <div className="bg-white rounded-lg shadow p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

      <div className="bg-white rounded-lg shadow p-4 mt-6">
        <h2 className="text-xl font-semibold">Conversation</h2>
        <div className="space-y-4 mt-4">
          {ticket.conversation.map((message, index) => (
            <div
              key={index}
              className={`flex ${
                message.sender === 'agent'
                  ? 'justify-end'
                  : 'justify-start'
              }`}
            >
              <div
                className={`bg-white rounded-lg shadow p-4 max-w-md ${
                  message.sender === 'agent'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100'
                }`}
              >
                <p>{message.text}</p>
                {message.attachments.length > 0 && (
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
        </div>
      </div>

      {ticket.status === 'open' && (
        <div className="mt-6">
          <textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            className="w-full rounded-lg border border-gray-300 p-2 mb-2"
          />
          <button
            onClick={sendMessage}
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
          >
            <Send className="h-5 w-5 mr-2" />
            Send
          </button>
        </div>
      )}
    </div>
  );
};

export default TicketDetails;
