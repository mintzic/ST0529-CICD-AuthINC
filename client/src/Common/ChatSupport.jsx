import { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, Paperclip, Volume2, X } from 'lucide-react';

const FloatingChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [chatId, setChatId] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [notification, setNotification] = useState(null);
  const messageSound = useRef(new Audio('/message-sound.mp3'));
  const fileInputRef = useRef(null);
  const ws = useRef(null);

  useEffect(() => {
    ws.current = new WebSocket('ws://localhost:3000');

    ws.current.onopen = () => {
      ws.current.send(JSON.stringify({ type: 'join', chatId }));
    };

    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'message') {
        setMessages(prev => [...prev, data.message]);
        if (data.message.sender === 'admin') {
          messageSound.current.play();
        }
      } else if (data.type === 'typing') {
        setIsTyping(true);
        setTimeout(() => setIsTyping(false), 3000);
      }
    };

    return () => {
      if (ws.current) ws.current.close();
    };
  }, [chatId]);

  const showNotification = (message) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 3000);
  };

  const sendMessage = async (content, fileInfo = null) => {
    if (!content && !fileInfo) return;

    const messageData = {
      type: 'message',
      chatId,
      content: content || '',
      sender: 'user',
      ...fileInfo
    };

    ws.current.send(JSON.stringify(messageData));
    setInput('');
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showNotification("Please upload files smaller than 5MB");
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      const fileInfo = await response.json();
      
      sendMessage(`Sent file: ${fileInfo.fileName}`, fileInfo);
    } catch (error) {
      showNotification("Failed to upload file");
    }
  };

  const renderMessage = (msg) => {
    const isUser = msg.sender === 'user';
    return (
      <div
        className={`p-2 rounded-lg max-w-[80%] ${
          isUser ? 'bg-blue-500 text-white ml-auto' : 'bg-gray-100'
        }`}
      >
        {msg.fileUrl ? (
          <div className="space-y-2">
            <div>{msg.content}</div>
            {msg.fileType?.startsWith('image/') ? (
              <img 
                src={msg.fileUrl} 
                alt={msg.fileName}
                className="max-w-full rounded"
              />
            ) : (
              <a 
                href={msg.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline"
              >
                Download {msg.fileName}
              </a>
            )}
          </div>
        ) : (
          msg.content
        )}
      </div>
    );
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {isOpen ? (
        <div className="w-96 bg-white rounded-lg shadow-lg transform transition-transform duration-300 ease-in-out origin-bottom-right">
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <MessageCircle className="h-5 w-5" />
                <h2 className="text-lg font-semibold">Chat Support</h2>
              </div>
              <div className="flex items-center space-x-2">
                <Volume2 
                  className="h-5 w-5 cursor-pointer" 
                  onClick={() => messageSound.current.muted = !messageSound.current.muted}
                />
                <button 
                  onClick={() => setIsOpen(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            
            <div className="h-96 overflow-y-auto mb-4 space-y-2">
              {messages.map((msg, idx) => (
                <div key={idx}>
                  {renderMessage(msg)}
                </div>
              ))}
              {isTyping && (
                <div className="text-sm text-gray-500">Admin is typing...</div>
              )}
            </div>

            <div className="flex space-x-2">
              <input
                type="text"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  ws.current.send(JSON.stringify({
                    type: 'typing',
                    chatId,
                    sender: 'user'
                  }));
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Type your message..."
                onKeyPress={(e) => e.key === 'Enter' && sendMessage(input)}
              />
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                onChange={handleFileUpload}
              />
              <button
                className="p-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded-md"
                onClick={() => fileInputRef.current.click()}
              >
                <Paperclip className="h-4 w-4" />
              </button>
              <button 
                className="p-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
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
        <div className="absolute bottom-20 right-0 bg-white shadow-lg rounded-lg p-4 flex items-center space-x-2">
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